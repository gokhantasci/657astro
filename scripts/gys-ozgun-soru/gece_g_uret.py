# -*- coding: utf-8 -*-
import json, os, sys, collections
sys.path.insert(0, os.path.dirname(__file__))
import gece_g_u, gece_g_k
from gece_g_lib import ROOT
L = gece_g_u.uets() + gece_g_u.tebyon() + gece_g_k.iyuk() + gece_g_k.mali() + gece_g_k.ihale()
out = os.path.join(ROOT, 'src', 'data', 'gys-sorular-ozgun-mevzuat-g-02.json')
json.dump(L, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print(len(L), dict(collections.Counter(q['bolum'] for q in L)))
