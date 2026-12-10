import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gece_c_elektronik, gece_c_ozel, gece_c_cezai_segbis
from gece_c_lib import ROOT
L = (gece_c_elektronik.uretim() + gece_c_ozel.ozel() + gece_c_ozel.kaza() +
     gece_c_cezai_segbis.cezai() + gece_c_cezai_segbis.segbis_ceza() + gece_c_cezai_segbis.segbis_hukuk())
out = os.path.join(ROOT, 'src', 'data', 'gys-sorular-ozgun-mevzuat-c-02.json')
json.dump(L, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
import collections
print(len(L), collections.Counter(q['bolum'] for q in L))
