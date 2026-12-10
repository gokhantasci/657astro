# -*- coding: utf-8 -*-
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib
from gece_d_02_lib import yaz, SORULAR
for m in ['gece_d_02_q63', 'gece_d_02_q6245', 'gece_d_02_qmisc', 'gece_d_02_q5510']:
    try:
        importlib.import_module(m)
    except ModuleNotFoundError as e:
        if m not in str(e): raise
# mevcut sorularla ayni bilgiyi soran kayitlar cikarilir
ATLA = {'gece-d-6245-003','gece-d-6245-014','gece-d-6245-021','gece-d-6245-022','gece-d-2802-008','gece-d-4982-001','gece-d-4982-002','gece-d-4982-003'}
SORULAR[:] = [q for q in SORULAR if q['id'] not in ATLA]
yaz()
