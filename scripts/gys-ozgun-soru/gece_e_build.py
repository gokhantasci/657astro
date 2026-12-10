# -*- coding: utf-8 -*-
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gece_e_00_core as c
import gece_e_01_5395, gece_e_02_aile_teslim, gece_e_03_destek, gece_e_04_1cbk
for h in c.HATA: print('HATA', h)
out = os.path.join(c.ROOT, 'src', 'data', 'gys-sorular-ozgun-mevzuat-e-02.json')
if c.HATA:
    print('yazilmadi', len(c.SORULAR)); sys.exit(1)
with open(out, 'w', encoding='utf-8') as f:
    json.dump(c.SORULAR, f, ensure_ascii=False, indent=2)
print('yazildi', len(c.SORULAR), c._sayac)
