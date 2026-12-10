# -*- coding: utf-8 -*-
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gece_b_01_core as C
import gece_b_02_5188
import gece_b_02b_5188
import importlib
for m in ('gece_b_03_7126', 'gece_b_04_adli', 'gece_b_05_3071'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), m + '.py')):
        importlib.import_module(m)
DROP = {'gece-b-ad-035','gece-b-og-033','gece-b-og-032','gece-b-ad-005','gece-b-ad-004','gece-b-ad-030','gece-b-ad-042','gece-b-ad-037','gece-b-ad-041','gece-b-og-006'}
C.SORULAR[:] = [q for q in C.SORULAR if q['id'] not in DROP]
if C.HATA:
    print('HATA:'); [print(' ', h) for h in C.HATA]; sys.exit(1)
out = os.path.join(C.ROOT, 'src', 'data', 'gys-sorular-ozgun-mevzuat-b-02.json')
with open(out, 'w', encoding='utf-8', newline='\n') as f:
    json.dump(C.SORULAR, f, ensure_ascii=False, indent=2); f.write('\n')
from collections import Counter
print(len(C.SORULAR), Counter(s['bolum'] for s in C.SORULAR))
