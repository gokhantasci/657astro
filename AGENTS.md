# 657astro (`657.com.tr` & `gys.657.com.tr`) — Agent Kuralları

## Merkezi Denetim ve Agent Koordinasyon Kuralı (KATI KURAL)

- **KATI KURAL:** Her geliştirici agent, `657astro` üzerinde yeni bir işe başlamadan önce ilgili projenin (`657`, `gys`, `subdomains`) açık denetim kayıtlarını `https://denetim.657.com.tr/api/v1/findings?project_id=<proje>&status=OPEN` (ve `status=REOPENED`) üzerinden okumalı, varsa kritik (`P0`/`P1`) sorunları önceliklendirmeli ve operatörün onayladığı kapsamda işlem yapmalıdır.
- Açık denetim kaydı yoksa bunu da belirterek normal görevine devam eder.
- Bulgu üstlenirken `/api/v1/findings/{id}/claim`, düzeltme bildirirken `/api/v1/findings/{id}/transitions` (`to_status: "FIXED"`, `resolution_summary`, `changed_files`, `commit_sha`, `deployment_url`, `test_results`) kullanılır. Geliştirici kendi işini `VERIFIED` yapamaz.
- API anahtarını `D:\Yazılım\.secrets\denetim-merkezi-credentials.json` üzerinden oku; kod, Markdown veya loglara yazma.
- Çalışma boyunca her iş paketi tamamlandığında bulgu ayrıntısındaki denetçi ve operatör yazışmalarını, Dot'un son günlük raporunu ve yeni `OPEN` veya `REOPENED` P0/P1 kayıtlarını tekrar oku. Kanıtı rapora ve denetim kaydına işle. Yetkilendirilmiş kapsamda sıradaki işe yeni istem beklemeden geç.
