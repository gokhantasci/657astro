import unittest
from queues import pages,collect

def row(n,**fields):
    return dict(dict(id=str(n),projectId='gys',status='OPEN',priority='P1',version=1,updatedAt='2026-12-20'),**fields)
def page(rows,total=None):
    return dict(pagination=dict(total=len(rows) if total is None else total),findings=rows)

class QueueTests(unittest.TestCase):
    def test_health(self):
        from health import inspect,stamp
        worker=dict(at=stamp(1000),panel=dict(lastAttempt='ok'),checks=dict(checked=10))
        queue=dict(at=stamp(900),lanes=dict(independent=[dict(link='fixture')]))
        self.assertEqual(inspect(worker,queue,1100)['alerts'],[])
        self.assertEqual(inspect(worker,queue,1100)['independent'],['fixture'])
        worker['panel']['lastAttempt']='HTTPError'
        self.assertEqual(inspect(worker,queue,1100)['independent'],[])
        self.assertEqual(inspect(worker,queue,3000)['alerts'],['WORKER_STALE','PANEL_STALE'])
    def test_second_page(self):
        result,n=pages(lambda q:page([row(i) for i in range(100)],101) if 'page=1' in q else page([row(100)],101))
        self.assertEqual((len(result),n),(101,2))
    def test_incomplete(self):
        with self.assertRaises(ValueError):pages(lambda _:page([row(1)],2))
        with self.assertRaises(ValueError):pages(lambda _:page([row(1),row(1)]))
        with self.assertRaises(ValueError):pages(lambda q:page([row(i) for i in range(100)],101) if 'page=1' in q else page([row(100)],102))
    def test_separation(self):
        shared=row(1,status='FIXED',assignedAgentId='dev-657')
        def read(agent):
            def fetch(q):
                if 'project_id=' in q:
                    return page([row(2)] if 'project_id=gys&status=OPEN' in q else [])
                return page([shared,row(2)]) if agent=='dev657' else page([shared,row(3,projectId='kickhex',status='IN_PROGRESS',assignedAgentId='b')])
            return fetch
        result=collect(read)
        self.assertEqual(result['unique'],3)
        self.assertEqual(result['lanes']['independent'][0]['id'],'1')
        self.assertIn('testResults',result['lanes']['independent'][0]['missing'])
        self.assertEqual(result['lanes']['available'][0]['id'],'2')
        self.assertEqual(result['lanes']['owned'][0]['id'],'3')
    def test_filter_drift(self):
        with self.assertRaises(ValueError):
            collect(lambda agent:lambda q:page([] if 'project_id=' in q else [row(1)]))
