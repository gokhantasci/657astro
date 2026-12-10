# -*- coding: utf-8 -*-
# gece-f-02: tum f payini tek dosyaya yazar (python -I gece_f_00_hepsi.py)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gece_f_lib as L
import gece_f_01_disiplin as d
import gece_f_02_genelge as g
import gece_f_03_gys as y
d.ana(); g.g176(); g.g124(); g.g123(); g.g25(); y.ana()
L.yaz('gys-sorular-ozgun-mevzuat-f-02.json')
