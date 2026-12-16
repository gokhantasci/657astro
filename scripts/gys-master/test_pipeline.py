import unittest,concurrent.futures,tempfile
from pipeline import *
class Test(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.path=P(self.tmp.name)/'test.db'
        self.c=self.conn()
        self.c.executescript("""create table candidate(id text primary key,status text,owner text,token text,lease int,rev int default 0,checkpoint text);
        insert into candidate(id,status) values('x','INVENTORY');create table trace(id text,answer_hash text);""")
        setup(self.c)
    def conn(self):return sqlite3.connect(self.path,isolation_level=None)
    def tearDown(self):self.c.close();self.tmp.cleanup()
    def test_race(self):
        def take(i):
            c=self.conn()
            try:return claim(c,'x',str(i))
            finally:c.close()
        with concurrent.futures.ThreadPoolExecutor(8) as ex:self.assertEqual(sum(bool(j) for j in ex.map(take,range(8))),1)
    def test_restart(self):
        a=claim(self.c,'x','A');checkpoint(self.c,a,'CAT','657')
        self.c.execute('update candidate set lease=0')
        b=claim(self.c,'x','B')
        self.assertEqual(b[2:],[1,'CAT'])
        with self.assertRaises(RuntimeError):checkpoint(self.c,a,'BAD','bad')
        checkpoint(self.c,b,'DONE',{},'HOLD')
        self.assertIsNone(claim(self.c,'x','A'))
    def test_k17(self):
        q=draft(batch[0])
        self.assertEqual(gate([q,dict(q,category='5271:koruma-arama')]),[True,False])
    def test_decision(self):
        q=draft(batch[0]);r=dict(provider='other',score=85,answer=q['correct'],approved=True)
        self.assertEqual(decision(q,r,True,True,True),'READY')
        for k,v in [('score',84),('answer',-1)]:self.assertEqual(decision(q,{**r,k:v},True,True,True),'REVISION')
        for args in [(True,False,True),(True,True,False),(False,True,True),(True,True,True,True)]:self.assertEqual(decision(q,r,*args),'HOLD')
        self.assertEqual(decision(q,dict(r,provider=q['producer']),True,True,True),'HOLD')
    def test_duplicate(self):
        self.assertEqual(norm('İzin, süresi?'),norm('izin süresi'))
        self.assertEqual(concept(norm('Memurun ücretsiz izin müddeti kaç gün')),concept(norm('Personelin aylıksız izin süresi kaç gün')))
    def test_labels_are_not_choices(self):
        from worker import complete
        q=dict(question=batch[0][2],correct='A',wrong=list('BCDE'),explanation=batch[0][-1])
        self.assertFalse(complete(q))
        self.assertTrue(complete(dict(q,correct=batch[0][3],wrong=batch[0][4:-1])))
    def test_snapshot_integrity(self):
        from refresh import validate_snapshot
        c=sqlite3.connect(':memory:')
        c.execute("attach database ':memory:' as snap")
        for schema in ('main','snap'):
            c.executescript(f"""create table {schema}.manifest(file,info);
             create table {schema}.candidate(id,rev,match,lease);
             create table {schema}.trace(file,line,id,ref,answer_hash);
             insert into {schema}.candidate values('id',1,'bank:1',null);""")
        validate_snapshot(c)
        c.execute("update snap.candidate set match='bank:2'")
        with self.assertRaisesRegex(RuntimeError,'target drift'):validate_snapshot(c)
        c.execute("insert into snap.trace values('x',1,'id','ref','a')")
        with self.assertRaisesRegex(RuntimeError,'archive drift'):validate_snapshot(c)
        c.close()
    def test_unit_conflict(self):
        from coverage import group_units
        c=sqlite3.connect(':memory:')
        c.executescript("""create table candidate(id,topic);create table trace(id,file,unit);
        insert into candidate values('a','?'),('b','?');
        insert into trace values('a','sorular.txt','Türkiye Cumhuriyeti Anayasası'),
        ('b','sorular.txt','Matematik'),('b','sorular.txt','Türkçe');""")
        group_units(c);group_units(c)
        self.assertEqual(dict(c.execute('select id,code from local_subject')),{'a':'Anayasa','b':'HOLD'})
        c.close()
    def test_choices(self):
        self.assertTrue(valid_choices(['a','b','c'],list('defghi')))
        self.assertFalse(valid_choices(['a'],list('abcd')))
        self.assertFalse(valid_choices(['a','b'],list('cdefgh')))
if __name__=='__main__':unittest.main()

