import sqlite3, tempfile, unittest, json
from pathlib import Path
from checks import scan, counts, flags
from progress import changed
from worker import due, RULES, paragraph, batch, tick, reviewable
from unittest.mock import patch

class Flow(unittest.TestCase):
    def setUp(self):
        self.c=sqlite3.connect(':memory:',isolation_level=None)
        self.tmp=tempfile.TemporaryDirectory()
        self.folder=Path(self.tmp.name)
        self.f=self.folder/'gys-sorular-test.json'
        self.row=dict(id='a',dogru=['a'],yanlis=list('bcde'),soru='Örnek soru?',aciklama='Not',bolum='657',kaynak='657')
    def tearDown(self):
        self.c.close()
        self.tmp.cleanup()
    def test_partial_and_restart(self):
        self.f.write_text(json.dumps([self.row,dict(self.row,id='b',pasif=True)]))
        self.assertEqual([scan(self.c,self.folder,1) for _ in range(3)],[1,1,0])
        self.assertEqual(counts(self.c),dict(checked=2,active=1,flaggedActive=0,conflictingActive=0,remainingFiles=0))
    def test_change(self):
        self.f.write_text(json.dumps([self.row]))
        scan(self.c,self.folder)
        self.f.write_text(json.dumps([dict(self.row,yanlis=list('abcd'))]))
        scan(self.c,self.folder)
        self.assertEqual(counts(self.c)['conflictingActive'],1)
        self.assertEqual(counts(self.c)['checked'],1)
    def test_removal(self):
        self.f.write_text(json.dumps([self.row]))
        scan(self.c,self.folder)
        self.f.rename(self.folder/'gys-sorular-new.json')
        scan(self.c,self.folder)
        self.assertEqual(counts(self.c)['checked'],1)
    def test_invalid(self):
        self.assertIn('choices',flags(dict(self.row,dogru=None)))
        self.assertIn('pool',flags(dict(self.row,dogru=['a','z'])))
        self.assertNotIn('conflict',flags(self.row))
    def test_skip_repeated_pulse(self):
        self.assertFalse(changed({'at':3,'checks':{}},{'at':8,'checks':{'checked':32}}))
        self.assertTrue(changed({'paused':True},{'paused':False}))
        self.assertTrue(changed({'reviewEvents':2},{'reviewEvents':3}))
    def test_quota_review(self):
        self.c.executescript("""create table meta(k,v);create table jobs(id,rule,ts);create table candidate(id,rev,checkpoint,status,owner,lease);
            create table audit(id,rev,stage,payload,ts);insert into jobs values(1,'fixture',unixepoch())""")
        self.assertFalse(due(self.c))
        self.c.execute('update jobs set ts=ts-1900')
        self.assertTrue(due(self.c))
        self.c.execute("insert into meta values('providerRetryAt',unixepoch()+300)")
        self.assertFalse(due(self.c))
        self.c.execute('delete from meta')
        self.c.execute("insert into jobs values(2,'test',unixepoch()-2000)")
        self.assertFalse(due(self.c))
        self.c.execute("insert into candidate values(1,1,'DRAFT_PENDING_INDEPENDENT_REVIEW','HOLD',null,null)")
        self.c.execute("insert into audit values(1,1,'DRAFT_PENDING_INDEPENDENT_REVIEW','{}',unixepoch())")
        self.assertTrue(due(self.c))
        self.c.execute("update candidate set rev=2,checkpoint='REVIEW_FAILED'")
        self.c.execute("insert into audit values(1,2,'REVIEW_FAILED',json_quote('TimeoutExpired'),unixepoch())")
        self.assertFalse(due(self.c))
        self.c.execute("update audit set ts=ts-1801 where rev=2")
        self.assertTrue(due(self.c))
        self.c.execute("update candidate set rev=3")
        self.c.execute("insert into audit values(1,3,'REVIEW_FAILED',json_quote('TimeoutExpired'),unixepoch()-1900)")
        self.assertIsNone(reviewable(self.c))
    def test_review_receipt_retry(self):
        from receipt import reviewed_draft,sha
        self.c.executescript("""create table audit(id,rev,stage,payload);
            insert into audit values('a',2,'DRAFT_PENDING_INDEPENDENT_REVIEW','demo');
            insert into audit values('a',3,'REVIEW_FAILED','timeout')""")
        row=dict(id='a',rev=4)
        self.assertEqual(reviewed_draft(self.c,row,dict(draftRevision=2,draftHash=sha('demo'))),'demo')
        for info in (dict(draftRevision=2,draftHash='wrong'),dict(draftRevision=4),dict(draftRevision=1)):
            with self.assertRaises(ValueError):reviewed_draft(self.c,row,info)
    def test_numbering(self):
        for r in RULES + [k for a in batch for k in a[1].split(',')]:
            self.assertTrue(paragraph(r).strip(),r)
        self.assertTrue(paragraph('103/1').startswith('Yıllık izinler'))
        self.assertIn('yazılı',paragraph('94/1'))
        self.assertIn('yerine',paragraph('94/2'))
        self.assertIn('izin hakkına',paragraph('23/1'))
        self.assertIn('denetimi',paragraph('30/1'))
        self.assertIn('aracı',paragraph('29/1'))
        self.assertIn('karar',paragraph('27/1'))
    def test_default_no_generation(self):
        with patch('worker.inputs') as inputs,patch('worker.audit_next') as audit,patch('worker.reserve') as reserve:
            tick(self.c)
            inputs.assert_not_called()
            audit.assert_not_called()
            reserve.assert_not_called()
    def test_new_registry_no_retry_timestamp(self):
        from progress import retry_at
        self.c.execute("create table meta(k text primary key,v text)")
        self.assertEqual(retry_at(self.c),0)
        self.c.execute("insert into meta values('providerRetryAt','12345')")
        self.assertEqual(retry_at(self.c),12345)
