#!/usr/bin/env python3
from pathlib import Path
import json, re, sys
ROOT=Path(__file__).resolve().parents[1]
required=['index.html','404.html','manifest.webmanifest','sw.js','VERSION.txt','README.md','css/app.css','js/app.js','js/pds-backup.js','vendor/jszip.min.js','vendor/LICENSE-JSZip.markdown','assets/icons/icon.svg','assets/icons/icon-192.png','assets/icons/icon-512.png','docs/HOSTGATOR-404.md','docs/TEST-REPORT.md','docs/CHATGPT-LOGIN-ARCHITECTURE.md']
errors=[]
for rel in required:
    if not (ROOT/rel).is_file(): errors.append(f'Arquivo obrigatório ausente: {rel}')
if (ROOT/'api').exists(): errors.append('Pasta api/ não pode fazer parte desta release (login ChatGPT local, sem API key).')
index=(ROOT/'index.html').read_text(encoding='utf-8') if (ROOT/'index.html').exists() else ''
for attr,path in re.findall(r'\b(href|src)="([^"#]+)',index):
    if re.match(r'^(?:[a-z]+:|//)',path,re.I): continue
    target=(ROOT/path.split('?',1)[0]).resolve()
    if not target.is_relative_to(ROOT.resolve()): errors.append(f'Caminho fora do pacote: {path}')
    elif not target.exists(): errors.append(f'Referência quebrada no index: {path}')
try:
    manifest=json.loads((ROOT/'manifest.webmanifest').read_text(encoding='utf-8'))
    for icon in manifest.get('icons',[]):
        if not (ROOT/icon['src'].replace('./','',1)).is_file(): errors.append(f'Ícone ausente: {icon["src"]}')
except Exception as exc: errors.append(f'Manifesto inválido: {exc}')
sw=(ROOT/'sw.js').read_text(encoding='utf-8') if (ROOT/'sw.js').exists() else ''
for rel in re.findall(r"'\./([^']+)'",sw):
    if not (ROOT/rel).exists(): errors.append(f'Recurso do cache SW ausente: {rel}')
if 'v3.3.5-alpha' not in sw: errors.append('Service Worker sem versão 3.3.5-alpha.')
for rel in ['js/app.js','README.md','docs/CHATGPT-LOGIN-ARCHITECTURE.md']:
    text=(ROOT/rel).read_text(encoding='utf-8') if (ROOT/rel).exists() else ''
    if 'api/agent.php' in text or 'api/config.php' in text: errors.append(f'Referência obsoleta de API em {rel}.')
if (ROOT/'.htaccess').exists(): errors.append('Não incluir .htaccess de raiz sem revisão específica.')
version=(ROOT/'VERSION.txt').read_text(encoding='utf-8') if (ROOT/'VERSION.txt').exists() else ''
if '3.3.5-alpha' not in version: errors.append('VERSION.txt não identifica 3.3.5-alpha.')
if '3.2.0' in (ROOT/'js/app.js').read_text(encoding='utf-8'): errors.append('Interface ainda exibe a versão antiga 3.2.0.')
if errors:
    print('FAIL'); [print('ERROR:',e) for e in errors]; sys.exit(1)
print('PASS: arquivos, caminhos, manifesto, Service Worker e ausência de endpoints/chaves API conferidos.')
