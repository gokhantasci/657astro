"""All I/O boundaries are mocked. No remote requests, real questions or production writes."""
from unittest import TestCase
from unittest.mock import patch
from contextlib import ExitStack
import sqlite3, tempfile, json
from pathlib import Path
from worker import tick, ProviderUnavailable, sha, norm, claim

class Cycle(TestCase):
    def setUp(self):
        s=ExitStack()
        self.addCleanup(s.close)
        root=Path(s.enter_context(tempfile.TemporaryDirectory()))
        self.root=root
        self.c=sqlite3.connect(':memory:',isolation_level=None)
        s.callback(self.c.close)
        self.c.row_factory=sqlite3.Row
        self.c.executescript("""
            create table candidate(id text primary key,status,owner,lease,checkpoint,rev int default 0,token);
            create table audit(id,rev,stage,actor,payload,ts default(unixepoch()),primary key(id,rev));
            create table jobs(id,rule,ts);
            create table meta(k,v);
            insert into candidate(id,status) values('fixture','IMPROVE');
            insert into jobs values('fixture','104/B',unixepoch()-2000);
        """)
        s.enter_context(patch('worker.OUT',root))
        s.enter_context(patch('worker.inputs',return_value=[]))
        s.enter_context(patch('coverage.batch_local'))
        s.enter_context(patch('worker.gate',return_value=[True]))
        self.reserve=s.enter_context(patch('worker.reserve',side_effect=lambda *_:(
            claim(self.c,'fixture','local-gys-worker'),'104/B','PUBLIC_FIXTURE')))
        self.output=s.enter_context(patch('worker.subprocess.check_output'))
        self.data=dict(question='fixture '*10+'?',correct='alpha',wrong=['beta','gamma','delta','epsilon'],
            explanation='fixture '*5)
    def run_cycle(self):
        self.output.side_effect=[b'{"status":"CONNECTED"}',json.dumps(dict(
            status='PASSED',selectedModel='gemini-4-hydrogen-low',data=self.data)).encode()]
        tick(self.c,allow_generation=True)
        return tuple(self.c.execute("select checkpoint,status,owner from candidate where id='fixture'").fetchone())
    def test_passive_only(self):
        self.assertEqual(self.run_cycle(),('DRAFT_PENDING_INDEPENDENT_REVIEW','HOLD',None))
        with patch('worker.audit_next') as review:
            tick(self.c,allow_generation=True)
            review.assert_called_once()
            self.reserve.assert_called_once()
        self.assertEqual(self.output.call_args.kwargs['input'],b'104/B PUBLIC_FIXTURE')
    def test_duplicate(self):
        self.c.execute("insert into candidate(id) values(?)",(sha(norm(self.data['question'])),))
        self.assertEqual(self.run_cycle(),('DUPLICATE_CHECK','HOLD',None))
    def test_bad_choices(self):
        self.data['wrong'][1]='alpha'
        self.assertEqual(self.run_cycle(),('INCOMPLETE_CHOICES','REVISION',None))
    def test_no_quota_no_claim(self):
        self.output.return_value=b'{"status":"PROVIDER_UNAVAILABLE"}'
        with self.assertRaises(ProviderUnavailable):tick(self.c,allow_generation=True)
        self.reserve.assert_not_called()
    def test_exhausted_waits(self):
        self.output.return_value=b'{"status":"CONNECTED"}'
        self.reserve.side_effect=None
        self.reserve.return_value=None
        tick(self.c,allow_generation=True)
        tick(self.c,allow_generation=True)
        self.output.assert_called_once()
    def test_expired_lease(self):
        self.c.execute("update candidate set owner='local-gys-worker',lease=0,status='WORK'")
        self.output.return_value=b'{"status":"PROVIDER_UNAVAILABLE"}'
        with self.assertRaises(ProviderUnavailable):tick(self.c,allow_generation=True)
        self.assertEqual(tuple(self.c.execute("select status,checkpoint,owner from candidate").fetchone()),('HOLD','INTERRUPTED',None))
    def test_real_status_file_twice_without_provider_or_network(self):
        from worker import run
        from checks import scan
        self.c.executescript("""alter table candidate add column topic;
            alter table candidate add column match;
            create table trace(id,answer_hash);create table errors(id);
            insert into meta values('sig','empty-bank');""")
        (self.root/'gys-sorular-fixture.json').write_text(json.dumps([dict(id='a'),dict(id='b')]))
        with patch('worker.db',return_value=self.c),patch('progress.OUT',self.root),patch('progress.publish') as publish,patch(
                'worker.scan',side_effect=lambda c:scan(c,self.root,limit=1)):
            for i in (1,2):
                run()
                state=json.loads((self.root/'worker.json').read_text('utf8'))
                self.assertEqual(state['checks']['checked'],i)
                self.assertEqual(state['mode'],'checks-only')
                self.assertIsNone(state['error'])
                self.assertEqual(state['next'],'generation disabled')
            self.output.assert_not_called()
            publish.assert_not_called()
