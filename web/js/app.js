(() => {
  'use strict';

  const DB_NAME = 'pocket-dev-studio';
  const DB_VERSION = 1;
  const STORE = 'projects';
  // The browser IndexedDB is the authoritative project store. The Android filesystem is only a staged Codex working mirror; stale mirror data must never overwrite them with the current project records.
  const APP = document.getElementById('app');
  const state = { projects: [], currentProjectId: null, selectedFile: '', selectedAsset: '', toastTimer: null, previewUrls: [], assetUrls: [], editorDirty: false, lastHash: '', autosaveTimer: null, fileQuery: '', previewErrors: [], previewDevice: 'wide', editorWrap: false, editorFont: 13, focusMode: false, projectSearchQuery: '', projectSearchResults: [], pendingCursorLine: null, currentChatId: null, pendingAttachments: [], spriteRows: 1, spriteCols: 1, codexStatus: { nativeAvailable: false, runtimeAvailable: false, authenticated: false, planType: null, message: 'Abra pelo aplicativo Android para conectar o Codex.' }, busyAgent: false, zipImportMode: 'new' };
  const SVG = {
    shelf:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5m8-5v5"/>',
    folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    files:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    code:'<path d="m8 17-5-5 5-5m8 10 5-5-5-5m-2-7-4 16"/>',
    preview:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4m-4-13 3 3 5-5"/>',
    bug:'<path d="M8 8h8v9a4 4 0 0 1-8 0zM9 8a3 3 0 0 1 6 0M12 2v3M4 11h4m8 0h4M4 17h4m8 0h4M6 5l3 3m9-3-3 3"/>',
    bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4m-3 5h.01M15 13h.01M9 17h6M2 13h2m16 0h2"/>',
    settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9L6.7 12l1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.9Z" transform="translate(-1 -1) scale(1.08)"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    upload:'<path d="M12 16V4m-4 4 4-4 4 4M4 16v4h16v-4"/>',
    download:'<path d="M12 4v12m-4-4 4 4 4-4M4 20h16"/>',
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    back:'<path d="m15 18-6-6 6-6"/>',
    close:'<path d="m18 6-12 12M6 6l12 12"/>',
    save:'<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
    alert:'<path d="M10.3 3.9 2.5 17.4A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.6L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
    info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4m0-4h.01"/>',
    trash:'<path d="M3 6h18m-2 0-.9 14H5.9L5 6m4 0V4h6v2m-5 4v6m4-6v6"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    terminal:'<path d="m4 17 6-6-6-6m8 14h8"/>',
    clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    fileplus:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6m-8 4v6m-3-3h6"/>',
    external:'<path d="M14 3h7v7m0-7-9 9"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    package:'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 8 9 5 9-5m-18 0v10l9 5 9-5V8M12 13v10"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    sparkle:'<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    focus:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M8 8h8v8H8z"/>',
    shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M8 16h8"/>'
  };
  const icon = (name, cls='') => `<span class="icon ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24">${SVG[name] || SVG.info}</svg></span>`;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const uid = () => `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;
  const fmtDate = value => new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value || Date.now()));
  const bytesLabel = n => n < 1024 ? `${n} B` : n < 1024*1024 ? `${(n/1024).toFixed(1)} KB` : `${(n/1024/1024).toFixed(1)} MB`;
  const getExt = path => (path.split('/').pop().split('.').pop() || '').toLowerCase();
  const isTextPath = path => /\.(html?|css|js|mjs|cjs|json|xml|svg|txt|md|php|py|ts|tsx|jsx|yml|yaml|toml|webmanifest|sh|sql|csv|java|c|cpp|h|hpp|go|rs)$/i.test(path);
  const mimeFor = path => ({html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',avif:'image/avif',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',mp4:'video/mp4',webmanifest:'application/manifest+json',txt:'text/plain',pdf:'application/pdf'}[getExt(path)] || 'application/octet-stream');

  function openDB(){
    return new Promise((resolve,reject)=>{
      const request = indexedDB.open(DB_NAME,DB_VERSION);
      request.onupgradeneeded = () => { const db = request.result; if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE,{keyPath:'id'}); };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Não foi possível abrir o armazenamento local.'));
    });
  }
  async function dbAll(){ const db=await openDB(); return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);}); }
  async function dbGet(id){ const db=await openDB(); return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readonly');const req=tx.objectStore(STORE).get(id);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);}); }
  async function dbPut(project){ const db=await openDB(); return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(project);tx.oncomplete=()=>resolve(project);tx.onerror=()=>reject(tx.error);}); }
  async function dbPutMany(projects){
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      for(const project of projects)tx.objectStore(STORE).put(project);
      tx.oncomplete=()=>resolve(projects);
      tx.onerror=()=>reject(tx.error||new Error('Falha ao gravar os projetos restaurados.'));
      tx.onabort=()=>reject(tx.error||new Error('A restauração foi cancelada; nenhum projeto foi importado.'));
    });
  }
  async function dbDelete(id){ const db=await openDB(); return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);}); }
  async function refreshProjects(){ state.projects=(await dbAll()).sort((a,b)=>b.updatedAt-a.updatedAt); }
  const currentProject = () => state.projects.find(project=>project.id===state.currentProjectId) || null;

  function route(){
    const raw=(location.hash||'#/shelf').replace(/^#\/?/,'').split('/').filter(Boolean);
    if(raw[0]==='project' && raw[1]) return {page:raw[2]||'overview',id:raw[1]};
    return {page:raw[0]||'shelf'};
  }
  function go(page,id){
    if(state.editorDirty){
      clearTimeout(state.autosaveTimer);
      saveEditor(true).then(()=>navigate(page,id)).catch(error=>toast(error.message||'Não foi possível salvar antes de sair.','error'));
      return;
    }
    navigate(page,id);
  }
  function navigate(page,id){
    const nextHash=id?`#/project/${encodeURIComponent(id)}/${page||'overview'}`:`#/${page}`;
    if(location.hash===nextHash){state.lastHash=nextHash;render();return;}
    location.hash=nextHash;
    state.lastHash=nextHash;
  }
  function navItem(page,label,ico,active){return `<button class="nav-item ${active?'active':''}" data-go="${page}">${icon(ico,'nav-icon')}<span>${label}</span></button>`;}
  function layout(content,activePage='shelf',crumb='Seu espaço de trabalho'){
    return `<div class="app-layout">
      <aside class="sidebar">
        <div class="brand-lockup"><div class="brand-mark">p</div><div><div class="brand-name">Pocket Dev Studio</div><div class="brand-sub">Seu espaço de criação</div></div></div>
        <div><div class="nav-label">ESPAÇO DE TRABALHO</div><div class="nav-list">${navItem('shelf','Estante','shelf',activePage==='shelf')}${navItem('project-files','Arquivos','files',activePage==='files')}${navItem('project-editor','Editor','code',activePage==='editor')}${navItem('project-preview','Prévia','preview',activePage==='preview')}</div></div>
        <div><div class="nav-label">FERRAMENTAS</div><div class="nav-list">${navItem('project-diagnostics','Diagnóstico','bug',activePage==='diagnostics')}${navItem('assistant','Central de IA','bot',activePage==='assistant')}${navItem('settings','Configurações','settings',activePage==='settings')}</div></div>
        <div class="sidebar-bottom"><div class="tag green">${icon('check')} Estrutura local</div><p>Seus projetos ficam armazenados neste navegador. Exporte backups ZIP para guardar uma cópia fora do celular.</p></div>
      </aside>
      <main class="main-area">
        <header class="topbar"><div class="crumb">${esc(crumb)}</div><div class="topbar-right"><div class="status-chip"><span class="dot"></span> Armazenamento local</div><div class="avatar">PD</div></div></header>
        <section class="content">${content}</section>
      </main>
      <nav class="mobile-nav">
        <button class="${activePage==='shelf'?'active':''}" data-go="shelf">${icon('shelf')}<span>Estante</span></button>
        <button class="${activePage==='files'?'active':''}" data-go="project-files">${icon('files')}<span>Arquivos</span></button>
        <button class="${activePage==='editor'?'active':''}" data-go="project-editor">${icon('code')}<span>Editor</span></button>
        <button class="${activePage==='preview'?'active':''}" data-go="project-preview">${icon('preview')}<span>Prévia</span></button>
        <button class="${activePage==='assistant'?'active':''}" data-go="assistant">${icon('bot')}<span>IA</span></button>
      </nav>
      <div class="toast-region" id="toast-region" aria-live="polite"></div>
      <input id="zip-input" type="file" accept=".zip,application/zip" hidden>
      <input id="file-input" type="file" multiple hidden>
    </div>`;
  }
  function toast(message,type='success'){
    const region=document.getElementById('toast-region'); if(!region)return;
    const item=document.createElement('div');item.className=`toast ${type==='error'?'error':''}`;item.textContent=message;region.appendChild(item);
    setTimeout(()=>item.remove(),3400);
  }
  function fileIcon(path){const ext=getExt(path);let cls='';let glyph='files';if(['html','htm','php'].includes(ext)){cls='html';glyph='code';}else if(['js','mjs','ts','json'].includes(ext)){cls='js';glyph='code';}else if(ext==='css'){cls='css';glyph='code';}else if(['png','jpg','jpeg','svg','webp','gif'].includes(ext)){cls='image';glyph='image';}return `<span class="file-type ${cls}">${icon(glyph)}</span>`;}
  function fileList(files,selected='',query=''){
    const paths=Object.keys(files||{}).sort((a,b)=>a.localeCompare(b,'pt-BR'));
    const q=String(query||'').trim().toLowerCase();
    const filtered=q?paths.filter(path=>path.toLowerCase().includes(q)):paths;
    if(!paths.length)return '<div class="empty-state compact-empty"><div class="empty-icon">'+icon('files')+'</div><h3>Nenhum arquivo ainda</h3><p>Adicione arquivos ou importe um ZIP para começar.</p></div>';
    if(!filtered.length)return `<div class="empty-state compact-empty"><div class="empty-icon">${icon('search')}</div><h3>Nenhum resultado</h3><p>Não encontrei arquivos com “${esc(query)}”.</p></div>`;
    let out='',seen=new Set();
    for(const path of filtered){
      const bits=path.split('/');let prefix='';
      if(!q){for(let i=0;i<bits.length-1;i++){prefix=prefix?`${prefix}/${bits[i]}`:bits[i];if(!seen.has(prefix)){seen.add(prefix);out+=`<div class="tree-folder" style="padding-left:${10+i*14}px">${icon('folder')} <span>${esc(bits[i])}</span></div>`;}}}
      const depth=q?0:bits.length-1;const info=files[path];const size=info?.binary?bytesLabel(Math.round((info.content||'').length*.75)):bytesLabel(new Blob([info?.content||'']).size);
      out+=`<button class="file-row ${selected===path?'selected':''}" data-file="${esc(path)}" style="padding-left:${10+depth*14}px">${fileIcon(path)}<span class="file-name">${esc(q?path:bits[bits.length-1])}</span><span class="file-size">${size}</span></button>`;
    }
    return `<div class="file-list">${out}</div>`;
  }
  function shelfView(){
    const projects=state.projects;
    const cards=projects.map(project=>{
      const count=Object.keys(project.files||{}).length;
      const totalBytes=Object.values(project.files||{}).reduce((sum,file)=>sum+(file.binary?Math.floor((file.content||'').length*.75):new Blob([file.content||'']).size),0);
      return `<article class="project-card"><div class="project-card-top"><div class="project-symbol">${icon('package')}</div><span class="tag">${project.source==='import'?'Importado':'Projeto'}</span></div><h3>${esc(project.name)}</h3><p>${esc(project.description||'Sem descrição adicionada.')}</p><div class="project-meta"><span>${icon('files')} ${count} arquivos</span><span>${icon('package')} ${bytesLabel(totalBytes)}</span><span>${icon('clock')} ${fmtDate(project.updatedAt)}</span></div><div class="project-card-footer"><span class="tag green">${project.source==='demo'?'Demonstração':'Salvo neste aparelho'}</span><button class="text-link" data-open="${project.id}">Abrir projeto ${icon('arrow')}</button></div></article>`;
    }).join('');
    return `<div class="page-heading"><div><p class="eyebrow">SEU AMBIENTE</p><h1>Estante de projetos</h1><p>Um lugar organizado para guardar, explorar e desenvolver seus projetos pelo celular.</p></div><div class="actions"><button class="button" data-action="import-zip">${icon('upload')} Importar ZIP</button><button class="button button-primary" data-action="new-project">${icon('plus')} Novo projeto</button></div></div>
      <section class="hero-panel"><p class="eyebrow">UM ESPAÇO MAIS SIMPLES PARA CRIAR</p><h2>Seus projetos, arquivos e ferramentas em um só lugar.</h2><p>Comece pela estante. Abra um projeto para editar arquivos, visualizar a aplicação e verificar caminhos quebrados antes de publicar.</p><div class="hero-actions"><button class="button" data-action="new-project">${icon('plus')} Criar projeto</button><button class="button button-secondary" data-action="import-zip">${icon('upload')} Trazer projeto existente</button></div></section>
      <div class="stats-grid"><div class="stat-card"><small>Projetos na estante</small><strong>${projects.length}</strong></div><div class="stat-card"><small>Arquivos organizados</small><strong>${projects.reduce((n,p)=>n+Object.keys(p.files||{}).length,0)}</strong></div><div class="stat-card"><small>Ambiente</small><strong>Android</strong></div></div>
      <div class="section-head"><h2>Seus projetos</h2><span>${projects.length} ${projects.length===1?'projeto':'projetos'}</span></div>
      ${projects.length?`<div class="project-grid">${cards}</div>`:`<div class="empty-state"><div class="empty-icon">${icon('shelf')}</div><h3>Sua estante está vazia</h3><p>Crie um projeto de teste ou importe um ZIP existente. Seus arquivos ficarão salvos neste navegador.</p><button class="button button-primary" data-action="new-project">${icon('plus')} Criar primeiro projeto</button></div>`}`;
  }
  function projectHeading(project,section){
    const labels={overview:'Visão geral',files:'Arquivos',editor:'Editor',preview:'Prévia',assets:'Imagens e sprites',diagnostics:'Diagnóstico',history:'Histórico',assistant:'Assistente'};
    return `<div class="workspace-header"><div class="workspace-title"><button class="button button-quiet" data-go="shelf" title="Voltar">${icon('back')}</button><div><h1>${esc(project.name)}</h1><p>${labels[section]||'Projeto'} · atualizado em ${fmtDate(project.updatedAt)}</p></div></div><div class="actions"><button class="button" data-action="export-zip">${icon('download')} Exportar ZIP</button><button class="button" data-action="project-menu">${icon('more')}</button></div></div>
      <div class="workspace-tabs">${['overview','files','editor','preview','assets','diagnostics','history','assistant'].map(key=>`<button class="workspace-tab ${section===key?'active':''}" data-project-tab="${key}">${labels[key]}</button>`).join('')}</div>`;
  }
  function overviewView(project){
    const paths=Object.keys(project.files||{});const entry=paths.includes('index.html')?'index.html':paths.find(p=>/\.html?$/i.test(p))||null;
    return `<div class="workspace-grid"><div class="panel"><div class="panel-head"><h3>Arquivos do projeto</h3><button class="text-link" data-project-tab="files">Ver todos ${icon('arrow')}</button></div>${paths.length?fileList(project.files||{},state.selectedFile):`<div class="mini-empty">${icon('files')}<strong>Projeto vazio</strong><span>Adicione arquivos ou importe um ZIP para começar.</span></div>`}<div class="divider"></div><div class="actions"><button class="button" data-action="add-file">${icon('fileplus')} Novo arquivo</button><button class="button" data-action="import-files">${icon('upload')} Adicionar arquivos</button></div></div><div class="panel"><div class="panel-head"><h3>Atalhos</h3><span>Trabalho rápido</span></div><div class="quick-actions"><button class="quick-action" data-project-tab="editor">${icon('code')}<strong>Editar código</strong><span>Abrir o editor</span></button><button class="quick-action" data-project-tab="preview">${icon('preview')}<strong>Visualizar</strong><span>Executar prévia local</span></button><button class="quick-action" data-project-tab="diagnostics">${icon('bug')}<strong>Verificar caminhos</strong><span>Procurar riscos de 404</span></button><button class="quick-action" data-project-tab="assistant">${icon('bot')}<strong>Agente do projeto</strong><span>Conversas e programação assistida</span></button><button class="quick-action" data-project-tab="assets">${icon('layers')}<strong>Imagens e sprites</strong><span>Biblioteca visual do projeto</span></button><button class="quick-action" data-project-tab="history">${icon('clock')}<strong>Histórico de alterações</strong><span>Revisar e restaurar mudanças da IA</span></button></div><div class="divider"></div><div class="notice">${icon('info')}<div><strong>Entrada detectada:</strong><br>${entry?`<code>${esc(entry)}</code>`:'Nenhum arquivo HTML de entrada foi encontrado.'}</div></div><div class="divider"></div><button class="button button-danger" data-action="delete-project">${icon('trash')} Excluir projeto</button></div></div>`;
  }
  function filesView(project){
    const paths=Object.keys(project.files||{});
    return `<div class="files-workspace">
      <div class="panel files-panel">
        <div class="panel-head"><div><p class="eyebrow">EXPLORADOR</p><h3>Arquivos do projeto</h3><span>${paths.length} ${paths.length===1?'arquivo':'arquivos'} · organizado por caminho</span></div><div class="actions"><button class="button" data-action="search-project">${icon('search')} Buscar código</button><button class="button" data-action="add-file">${icon('fileplus')} Novo</button><button class="button" data-action="import-zip-into-project">${icon('package')} ZIP</button><button class="button button-primary" data-action="import-files">${icon('upload')} Arquivos</button></div></div>
        <label class="file-search"><span>${icon('search')}</span><input id="file-search" type="search" value="${esc(state.fileQuery)}" placeholder="Buscar pelo nome ou pasta…" autocomplete="off"><kbd>/</kbd></label>
        ${state.projectSearchQuery?`<div class="project-search-results"><div class="search-results-head"><strong>Resultados para “${esc(state.projectSearchQuery)}”</strong><span>${state.projectSearchResults.length}${state.projectSearchResults.length===100?'+':''} ocorrências</span><button class="text-link" data-action="clear-project-search">Limpar</button></div>${state.projectSearchResults.length?state.projectSearchResults.map(item=>`<button class="search-result" data-search-result="${esc(item.path)}" data-search-line="${item.line}"><span class="result-path">${esc(item.path)} <small>linha ${item.line}</small></span><code>${esc(item.snippet)}</code></button>`).join(''):'<p class="search-no-results">Nenhuma ocorrência encontrada nos arquivos de texto.</p>'}</div>`:''}<div id="file-list-container">${fileList(project.files||{},state.selectedFile,state.fileQuery)}</div>
        <div class="files-foot"><span>${icon('info')} Toque em um arquivo para editar.</span><span>Pastas são criadas pelo caminho</span></div>
      </div>
      <div class="files-side-panel"><div class="panel"><div class="panel-head"><h3>Ações rápidas</h3></div><div class="quick-actions"><button class="quick-action" data-action="add-file">${icon('fileplus')}<strong>Novo arquivo</strong><span>Criar HTML, CSS, JS, JSON…</span></button><button class="quick-action" data-action="import-files">${icon('upload')}<strong>Importar arquivos</strong><span>Adicionar vários de uma vez</span></button><button class="quick-action" data-project-tab="editor">${icon('code')}<strong>Abrir editor</strong><span>Continuar onde parou</span></button><button class="quick-action" data-project-tab="diagnostics">${icon('bug')}<strong>Checar caminhos</strong><span>Procurar referências quebradas</span></button></div></div><div class="notice">${icon('shield')}<div><strong>Seus arquivos ficam no aparelho.</strong><br>Exporte um ZIP para manter uma cópia externa. A importação não envia seus arquivos para nenhum servidor.</div></div></div>
    </div>`;
  }
  function editorView(project){
    const file=project.files?.[state.selectedFile];
    if(!file)return `<div class="empty-state"><div class="empty-icon">${icon('code')}</div><h3>Escolha um arquivo</h3><p>Abra o explorador e selecione um arquivo de texto para editar.</p><button class="button button-primary" data-project-tab="files">Ver arquivos</button></div>`;
    if(file.binary)return `<div class="empty-state"><div class="empty-icon">${icon('image')}</div><h3>Este arquivo é binário</h3><p>Ele permanece preservado no projeto e será incluído no ZIP exportado.</p><button class="button" data-project-tab="files">Voltar aos arquivos</button></div>`;
    const content=file.content||'';const lineCount=Math.max(1,content.split('\n').length);
    return `<div class="editor-page ${state.focusMode?'is-focused':''}">
      <div class="editor-heading"><div class="editor-location"><span class="editor-location-kicker">EDITANDO</span><div class="editor-file">${fileIcon(state.selectedFile)}<strong>${esc(state.selectedFile.split('/').pop())}</strong></div><span class="editor-path">${esc(state.selectedFile)}</span></div><div class="editor-heading-actions"><span class="save-indicator" id="editor-status"><i></i> Salvo</span><button class="icon-button" data-action="toggle-focus" title="Modo foco">${icon('focus')}</button></div></div>
      <div class="editor-toolbar"><div class="editor-tools-left"><button class="tool-button" data-action="find-in-file">${icon('search')} Localizar</button><button class="tool-button" data-action="decrease-font" title="Diminuir fonte">A−</button><button class="tool-button" data-action="increase-font" title="Aumentar fonte">A+</button></div><div class="editor-tools-right"><button class="tool-button ${state.editorWrap?'active':''}" data-action="toggle-wrap">Quebra de linha</button><button class="tool-button" data-action="rename-file">Renomear</button><button class="tool-button danger-tool" data-action="delete-file">Excluir</button></div></div>
      <div class="editor-shell v2-editor"><div class="editor-tabs"><span class="editor-tab active">${fileIcon(state.selectedFile)} ${esc(state.selectedFile.split('/').pop())}<span class="tab-dot ${state.editorDirty?'unsaved':''}" id="editor-tab-dot"></span></span><span class="editor-tab-hint">UTF-8 · ${esc(getExt(state.selectedFile).toUpperCase()||'TEXTO')}</span></div>
        <div class="code-stage"><pre class="line-numbers" id="editor-lines" data-lines="${lineCount}" aria-hidden="true">${Array.from({length:lineCount},(_,i)=>i+1).join('\n')}</pre><textarea id="code-editor" class="editor-area v2-code" style="font-size:${state.editorFont}px" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="Conteúdo de ${esc(state.selectedFile)}">${esc(content)}</textarea></div>
        <div class="editor-foot"><span id="editor-cursor">Linha 1, coluna 1</span><span id="editor-count">${lineCount} linhas · ${content.length} caracteres</span></div>
      </div>
      <div class="editor-bottom-row"><span>${icon('keyboard')} Dica: use Tab para indentar e Ctrl+S para salvar.</span><div class="actions"><button class="button" data-action="revert-editor">Reverter</button><button class="button button-primary" data-action="save-editor">${icon('save')} Salvar agora</button></div></div>
    </div>`;
  }
  function previewView(project){
    const entries=Object.keys(project.files||{}).filter(path=>/\.html?$/i.test(path)).sort();
    return `<div class="preview-workspace"><div class="preview-toolbar panel"><div><p class="eyebrow">AMBIENTE DE EXECUÇÃO</p><h3>Prévia do projeto</h3><span>Teste a interface sem publicar na hospedagem.</span></div><div class="preview-controls"><label class="preview-select-label">Página<select id="preview-entry" class="select-control" aria-label="Arquivo de entrada">${entries.map(path=>`<option value="${esc(path)}" ${path===(entries.includes('index.html')?'index.html':entries[0])?'selected':''}>${esc(path)}</option>`).join('')}</select></label><label class="preview-select-label">Tela<select id="preview-device" class="select-control"><option value="wide" ${state.previewDevice==='wide'?'selected':''}>Ampla</option><option value="mobile" ${state.previewDevice==='mobile'?'selected':''}>Celular</option><option value="tablet" ${state.previewDevice==='tablet'?'selected':''}>Tablet</option></select></label><button class="button" data-action="open-preview-fullscreen">${icon('expand')} Tela cheia</button><button class="button button-primary" data-action="run-preview">${icon('preview')} Executar</button></div></div>
      <div class="preview-frame-wrap device-${state.previewDevice}"><div class="preview-frame-top"><span><i></i><i></i><i></i></span><small id="preview-status">Aguardando execução</small><button class="tool-button" data-action="clear-preview-console">Limpar avisos</button></div><iframe id="preview-frame" class="preview-frame" title="Prévia do projeto" sandbox="allow-scripts allow-forms allow-modals allow-popups"></iframe></div>
      <div class="preview-console panel"><div class="panel-head"><div><h3>Console da prévia</h3><span>Erros e avisos capturados durante a execução</span></div><span class="console-count" id="preview-console-count">${state.previewErrors.length} registros</span></div><div id="preview-console-list" class="console-list">${state.previewErrors.length?state.previewErrors.map(item=>`<div class="console-entry ${item.level}"><span>${esc(item.level.toUpperCase())}</span><code>${esc(item.message)}</code></div>`).join(''):'<div class="console-empty">Nenhum erro capturado nesta sessão.</div>'}</div></div>
      <p class="small muted preview-note">A prévia usa um iframe isolado. Scripts do próprio projeto podem rodar, mas não têm acesso direto ao armazenamento do Pocket Dev Studio. Recursos remotos continuam dependendo da internet.</p>
    </div>`;
  }
  function isImagePath(path){return /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(path||'');}
  function assetsView(project){
    state.assetUrls.forEach(url=>URL.revokeObjectURL(url));state.assetUrls=[];
    const paths=Object.keys(project.files||{}).filter(isImagePath).sort((a,b)=>a.localeCompare(b,'pt-BR'));
    const selected=paths.includes(state.selectedAsset)?state.selectedAsset:(paths[0]||'');state.selectedAsset=selected;
    if(!paths.length)return `<div class="page-heading"><div><p class="eyebrow">BIBLIOTECA VISUAL</p><h1>Imagens e sprites</h1><p>Visualize artes, texturas, ícones e spritesheets do projeto.</p></div><button class="button button-primary" data-action="import-files">${icon('upload')} Importar imagens</button></div><div class="empty-state"><div class="empty-icon">${icon('image')}</div><h3>Nenhuma imagem encontrada</h3><p>Importe PNG, JPG, WEBP, GIF ou SVG para montar a biblioteca visual do projeto.</p><button class="button button-primary" data-action="import-files">${icon('upload')} Importar imagens</button></div>`;
    const selectedFile=project.files[selected];const url=createBlobUrl(selectedFile);state.assetUrls.push(url);
    const rows=Math.max(1,Math.min(32,Number(state.spriteRows)||1));const cols=Math.max(1,Math.min(32,Number(state.spriteCols)||1));
    const grid=Array.from({length:rows*cols},(_,i)=>`<span class="sprite-cell" aria-hidden="true">${i+1}</span>`).join('');
    return `<div class="page-heading"><div><p class="eyebrow">BIBLIOTECA VISUAL</p><h1>Imagens e sprites</h1><p>Confira os recursos visuais antes de pedir alterações à IA.</p></div><div class="actions"><button class="button" data-project-tab="files">${icon('files')} Arquivos</button><button class="button button-primary" data-action="import-files">${icon('upload')} Importar imagens</button></div></div>
      <div class="assets-layout"><div class="panel asset-library"><div class="panel-head"><div><h3>Biblioteca</h3><span>${paths.length} imagens e sprites</span></div></div><div class="asset-grid">${paths.map(path=>{const f=project.files[path];const thumb=createBlobUrl(f);state.assetUrls.push(thumb);return `<button class="asset-card ${path===selected?'selected':''}" data-asset="${esc(path)}"><span class="asset-thumb"><img src="${thumb}" alt=""></span><strong>${esc(path.split('/').pop())}</strong><small>${esc(path)}</small></button>`;}).join('')}</div></div>
      <div class="panel asset-inspector"><div class="panel-head"><div><h3>Visualizador de sprite</h3><span>${esc(selected)}</span></div><span class="tag green">Prévia local</span></div><div class="sprite-stage"><img id="asset-inspect-image" src="${url}" alt="Prévia de ${esc(selected)}"><div class="sprite-grid-overlay" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${grid}</div></div><div class="asset-facts"><span id="asset-dimensions">Lendo dimensões…</span><span>${bytesLabel(selectedFile.binary?Math.round((selectedFile.content||'').length*.75):new Blob([selectedFile.content||'']).size)}</span><span>${esc(selectedFile.mime||mimeFor(selected))}</span></div><div class="sprite-controls"><label class="field"><span>Colunas</span><input id="sprite-cols" type="number" min="1" max="32" value="${cols}"></label><label class="field"><span>Linhas</span><input id="sprite-rows" type="number" min="1" max="32" value="${rows}"></label><button class="button" data-action="apply-sprite-grid">Aplicar grade</button></div><p class="small muted">A grade ajuda a inspecionar spritesheets. Ela não corta nem altera o arquivo original.</p><div class="sprite-animation-test" id="sprite-animation-test"><strong>Teste de animação horizontal</strong><div id="sprite-animation-frame" class="sprite-animation-frame" style="background-image:url('${url}');--sprite-columns:${cols};--sprite-rows:${rows};--sprite-y:0%"></div></div><div class="actions"><button class="button" data-action="toggle-sprite-animation">${icon('preview')} Testar animação</button><button class="button button-secondary" data-action="attach-selected-asset">${icon('paperclip')} Anexar à IA</button></div></div></div>`;
  }
  function diagnosticView(project){
    const results=analyzeProject(project);const errors=results.filter(r=>r.level==='error').length;const warnings=results.filter(r=>r.level==='warning').length;
    return `<div class="page-heading"><div><p class="eyebrow">PUBLICAÇÃO SEGURA</p><h1>Verificação do projeto</h1><p>Confira arquivos de entrada e referências locais antes de enviar para a hospedagem.</p></div><button class="button button-primary" data-action="run-diagnostics">${icon('bug')} Verificar novamente</button></div><div class="stats-grid"><div class="stat-card"><small>Erros</small><strong>${errors}</strong></div><div class="stat-card"><small>Avisos</small><strong>${warnings}</strong></div><div class="stat-card"><small>Status</small><strong style="font-size:15px;margin-top:9px;color:${errors?'#a34e47':warnings?'#996c27':'#527451'}">${errors?'Corrigir':warnings?'Revisar':'Pronto'}</strong></div></div><div class="panel"><div class="panel-head"><h3>Resultados da análise</h3><span>${results.length} verificações</span></div><div class="diagnostic-list">${results.map(item=>`<div class="diagnostic-item ${item.level}"><div class="diagnostic-icon">${icon(item.level==='error'?'alert':item.level==='warning'?'info':'check')}</div><div><strong>${esc(item.title)}</strong><p>${esc(item.message)}${item.path?` <code>${esc(item.path)}</code>`:''}</p></div></div>`).join('')}</div></div><div class="notice warning" style="margin-top:13px">${icon('info')}<div><strong>Importante:</strong> esta análise encontra referências estáticas comuns. Chamadas montadas dinamicamente em JavaScript, endpoints externos e permissões do servidor precisam de teste adicional depois da publicação.</div></div>`;
  }
  function historyView(project){
    const history=Array.isArray(project.history)?project.history:[];
    return `<div class="page-heading"><div><p class="eyebrow">SEGURANÇA DO PROJETO</p><h1>Histórico de alterações</h1><p>Reveja mudanças feitas pelo agente e restaure arquivos anteriores.</p></div><span class="tag green">Até 30 operações</span></div>
      <div class="notice">${icon('shield')}<div>O histórico registra alterações de arquivos feitas pelo agente depois da sua aprovação. Ele não substitui exportar backups ZIP regularmente.</div></div>
      <div class="panel history-panel"><div class="panel-head"><h3>Atividade do agente</h3><span>${history.length} registros</span></div>
      ${history.length?`<div class="history-list">${history.map(item=>`<article class="history-item"><div class="history-marker">${icon(item.action==='Restauração'?'clock':'check')}</div><div class="history-body"><div class="history-meta"><strong>${esc(item.action||'Alteração')}</strong><span>${fmtDate(item.date)}</span></div><p>${esc(item.path||item.summary||'Arquivos do projeto')}</p><small>${item.revertedAt?'Esta alteração foi revertida.':`${Object.keys(item.before||{}).length} arquivo(s) preservado(s) para restauração.`}</small></div>${!item.revertedAt?`<button class="button" data-action="restore-history" data-history-id="${esc(item.id)}">Restaurar</button>`:''}</article>`).join('')}</div>`:`<div class="mini-empty">${icon('clock')}<strong>Nenhuma alteração registrada ainda</strong><span>Quando o agente alterar um arquivo e você aprovar, uma cópia anterior ficará disponível aqui.</span></div>`}</div>`;
  }
  function cloneFileRecord(file){return file?{content:file.content||'',binary:!!file.binary,mime:file.mime||'application/octet-stream'}:null;}
  function recordAgentChange(project,action,paths){
    if(!Array.isArray(project.history))project.history=[];
    const before={};for(const path of paths)before[path]=cloneFileRecord(project.files?.[path]);
    project.history.unshift({id:uid(),date:Date.now(),action,path:paths.join(' → '),before});
    project.history=project.history.slice(0,30);
  }
  async function restoreHistoryEntry(project,historyId){
    const entry=(project.history||[]).find(item=>item.id===historyId);if(!entry||entry.revertedAt)return;
    const paths=Object.keys(entry.before||{});if(!paths.length)throw new Error('Este registro não contém uma cópia restaurável.');
    if(!confirm(`Restaurar ${paths.join(', ')} para o estado anterior a esta alteração?`))return;
    recordAgentChange(project,'Restauração',paths);
    for(const path of paths){const previous=entry.before[path];if(previous===null)delete project.files[path];else project.files[path]=cloneFileRecord(previous);}
    entry.revertedAt=Date.now();project.updatedAt=Date.now();await dbPut(project);await refreshProjects();
    if(paths.includes(state.selectedFile)&&!project.files[state.selectedFile])state.selectedFile='';
    render();toast('Arquivos restaurados. Uma nova entrada foi criada no histórico.');
  }
  function ensureChats(project){if(!Array.isArray(project.chats))project.chats=[];return project.chats;}
  function activeChat(project){const chats=ensureChats(project);return chats.find(chat=>chat.id===state.currentChatId)||chats[0]||null;}
  function startNewChat(project,mode='conversation'){
    const chats=ensureChats(project);const chat={id:uid(),title:mode==='agent'?'Agente do projeto':'Nova conversa',mode,createdAt:Date.now(),updatedAt:Date.now(),messages:[],remoteResponseId:null};chats.unshift(chat);state.currentChatId=chat.id;project.updatedAt=Date.now();return chat;
  }
  function assistantHubView(){
    const cards=state.projects.map(project=>`<button class="assistant-project-card" data-open-assistant-project="${esc(project.id)}"><span class="project-symbol">${icon('package')}</span><span><strong>${esc(project.name)}</strong><small>${Object.keys(project.files||{}).length} arquivos · ${esc(project.description||'Projeto sem descrição')}</small></span>${icon('arrow')}</button>`).join('');
    const connected=state.codexStatus.authenticated;
    return `<div class="page-heading"><div><p class="eyebrow">CENTRAL DE DESENVOLVIMENTO</p><h1>Conversar com o Codex</h1><p>Escolha um projeto para abrir uma conversa ou transformá-la em agente programador.</p></div><div class="tag ${connected?'green':'amber'}">${connected?'ChatGPT conectado':'Login ChatGPT pelo Android'}</div></div><div class="panel"><div class="panel-head"><h3>Escolha o projeto</h3><span>Contexto separado por projeto</span></div>${cards||'<div class="mini-empty"><strong>Nenhum projeto na estante</strong><span>Crie ou importe um projeto antes de iniciar uma conversa.</span></div>'}<div class="divider"></div><div class="notice">${icon('info')}<div>O agente Codex trabalha no ambiente local do Android, usando a conta ChatGPT conectada. Ele consulta o projeto selecionado e pede aprovação para ações sensíveis.</div></div><button class="button button-primary" style="margin-top:12px" data-action="connect-chatgpt">${icon('shield')} ${connected?'Conta ChatGPT conectada':'Conectar conta ChatGPT'}</button><p class="field-help">Sem chave de API e sem configuração de cobrança por token. O uso segue os limites do Codex disponíveis no seu plano ChatGPT.</p></div>`;
  }
  function assistantView(project){
    const chats=ensureChats(project);let chat=activeChat(project);
    const options=chats.map(item=>`<option value="${esc(item.id)}" ${item.id===chat?.id?'selected':''}>${esc(item.title||'Conversa')} · ${item.mode==='agent'?'Agente':'Conversa'}</option>`).join('');
    const messages=chat?.messages||[];
    const messageHtml=messages.map(message=>`<div class="chat-message ${message.role==='user'?'user':'assistant'}"><div class="chat-message-label">${message.role==='user'?'Você':'Pocket Dev · IA'}</div><div class="chat-bubble">${esc(message.text||'').replace(/\n/g,'<br>')}${(message.attachments||[]).map(a=>`<div class="chat-attachment"><img src="${a.dataUrl}" alt="${esc(a.name)}"><small>${esc(a.name)}</small></div>`).join('')}</div></div>`).join('')+(state.busyAgent?'<div class="chat-message assistant"><div class="chat-message-label">Pocket Dev · IA</div><div class="chat-bubble agent-thinking"><span></span><span></span><span></span> Analisando o projeto…</div></div>':'');
    const chatReady=state.codexStatus.nativeAvailable&&state.codexStatus.runtimeAvailable&&state.codexStatus.authenticated;
    return `<div class="assistant-intro"><p class="eyebrow">AGENTE DO PROJETO</p><h2>Uma conversa que conhece este projeto.</h2><p>Converse sobre a ideia, peça investigações e, quando ativar o modo agente, autorize alterações nos arquivos com comparação antes/depois.</p></div>
      <div class="panel chat-panel">
        <div class="chat-topline"><div><p class="eyebrow">${esc(project.name)}</p><h3>Área de conversas</h3><span class="small muted">${chatReady?'ChatGPT conectado · Codex local'+(state.codexStatus.planType?' · '+esc(state.codexStatus.planType):''):state.codexStatus.nativeAvailable?(state.codexStatus.runtimeAvailable?'Conecte sua conta ChatGPT':'Runtime Codex Android ainda não instalado'):'Abra no Pocket Dev Studio Android para conectar'}</span></div><button class="button" data-action="new-project-chat">${icon('plus')} Nova conversa</button></div>
        <div class="chat-project-actions"><button class="button button-secondary" data-project-tab="preview">${icon('preview')} Ver resultado</button><button class="button button-secondary" data-project-tab="assets">${icon('image')} Imagens e sprites</button><button class="button" data-action="connect-chatgpt">${icon('shield')} ${state.codexStatus.authenticated?'Conta conectada':'Conectar ChatGPT'}</button></div><div class="chat-toolbar"><label class="field chat-select-field"><span>Conversa</span><select id="chat-select" ${chats.length?'':'disabled'}>${options||'<option>Nenhuma conversa</option>'}</select></label><div class="chat-mode-switch"><button class="${chat?.mode!=='agent'?'active':''}" data-set-chat-mode="conversation" ${chat?'':'disabled'}>Conversar sobre o projeto</button><button class="${chat?.mode==='agent'?'active':''}" data-set-chat-mode="agent" ${chat?'':'disabled'}>Agente programador</button></div></div>
        ${chat?`<div class="chat-mode-note ${chat.mode==='agent'?'agent':''}">${icon(chat.mode==='agent'?'code':'info')}<span>${chat.mode==='agent'?'Modo agente: pode propor mudanças em arquivos, mas precisa da sua aprovação para aplicá-las.':'Modo conversa: pode ler e analisar o projeto, mas não altera arquivos.'}</span></div>`:''}
        ${chat?.restoredTranscriptOnly?`<div class="notice warning">${icon('info')}<div><strong>Histórico recuperado de backup.</strong> As mensagens antigas continuam disponíveis para consulta. A sessão interna do Codex não foi transferida; ao enviar uma nova mensagem, o Pocket Dev Studio iniciará uma sessão nova e enviará as últimas mensagens como contexto.</div></div>`:''}
        <div class="chat-messages" id="chat-messages">${messages.length?messageHtml:`<div class="chat-empty"><div class="empty-icon">${icon('bot')}</div><strong>${chat?'Comece contando o que você quer fazer.':'Nenhuma conversa aberta'}</strong><span>${chat?'Você pode pedir uma explicação, análise de código ou investigação de erro.':'Crie uma conversa e escolha entre conversar sobre o projeto ou transformá-la em agente programador.'}</span></div>`}</div>
        <div class="chat-attachments" id="chat-attachments">${state.pendingAttachments.map((a,i)=>`<div class="attachment-chip"><img src="${a.dataUrl}" alt=""><span>${esc(a.name)}</span><button data-remove-chat-attachment="${i}" aria-label="Remover imagem">×</button></div>`).join('')}</div>
        <div class="chat-composer"><textarea id="chat-input" rows="2" placeholder="Descreva o que você precisa…" ${chat&&chatReady?'':'disabled'}></textarea><div class="chat-composer-actions"><div><button class="tool-button" data-action="attach-chat-images" ${chat?'':'disabled'}>${icon('paperclip')} Imagem/sprite</button><span class="small muted">Até 3 imagens · 4 MB no total</span></div><button class="button button-primary" data-action="send-chat" ${chat&&chatReady&&!state.busyAgent?'':'disabled'}>${icon('send')} Enviar</button></div>
        ${!chatReady?`<div class="notice warning chat-config-warning">${icon('shield')}<div><strong>${state.codexStatus.nativeAvailable?(state.codexStatus.runtimeAvailable?'Conecte sua conta ChatGPT para começar.':'O aplicativo Android precisa de um runtime Codex comprovadamente compatível com Android.'):'A versão web organiza e visualiza seus projetos, mas não consegue executar o Codex local.'}</strong><br>${esc(state.codexStatus.message||'Abra o Pocket Dev Studio pelo aplicativo Android Companion para usar o login oficial do ChatGPT.')}</div></div><div class="actions" style="margin-top:8px"><button class="button" data-go="settings">Ver conexão</button><button class="button button-primary" data-action="connect-chatgpt" ${state.codexStatus.runtimeAvailable?'':'disabled'}>Conectar ChatGPT</button></div>`:''}
        <input id="chat-image-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden>
        </div>
      </div>
      <div class="panel agent-context-panel"><div class="panel-head"><h3>Contexto do projeto</h3><span>Atualizado localmente</span></div><div class="context-pills"><span>${icon('files')} ${Object.keys(project.files||{}).length} arquivos</span><span>${icon('image')} ${Object.keys(project.files||{}).filter(isImagePath).length} imagens</span><span>${icon('message-square')} ${chats.length} conversas</span></div><p class="small muted">O agente começa pelo mapa de arquivos e consulta trechos sob demanda. Para analisar uma imagem ou sprite, anexe-a à conversa ou selecione-a na biblioteca visual.</p><button class="text-link" data-project-tab="assets">Abrir biblioteca visual ${icon('arrow')}</button></div>`;
  }
  function settingsView(){
    const status=state.codexStatus;
    const statusLabel=status.authenticated?'Conectado':status.runtimeAvailable?'Pronto para conectar':status.nativeAvailable?'Runtime ausente':'Aplicativo Android necessário';
    return `<div class="page-heading"><div><p class="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1><p>Armazenamento local e conexão oficial com o Codex.</p></div></div>
      <div class="settings-grid">
        <div class="panel"><div class="panel-head"><h3>Armazenamento neste aparelho</h3><span>IndexedDB</span></div><div class="notice">${icon('info')}<div>Os projetos ficam neste navegador e neste aparelho. Eles não são enviados automaticamente para a nuvem. Exporte backups ZIP regularmente para evitar perda de dados.</div></div><div class="divider"></div><button class="button" data-action="export-all">${icon('download')} Exportar todos os projetos</button></div>
        <div class="panel"><div class="panel-head"><h3>Conta ChatGPT / Codex</h3><span class="tag ${status.authenticated?'green':'amber'}">${statusLabel}</span></div><p class="small muted" style="line-height:1.65">A conexão desejada é pelo login oficial da conta ChatGPT, executado localmente pelo Codex App Server no Android. Não usamos chave de API nem proxy PHP.</p><div class="notice ${status.runtimeAvailable?'':'warning'}" style="margin-top:10px">${icon('shield')}<div><strong>${status.authenticated?'Conta ChatGPT conectada':status.nativeAvailable?'Aplicativo Android detectado':'Esta página está aberta como site/PWA no navegador.'}</strong><br>${esc(status.message||'Para autenticar e executar o Codex, é necessário o companion Android com runtime nativo compatível com Android.')}</div></div><div class="divider"></div><div class="actions"><button class="button" data-action="refresh-codex-status">${icon('refresh')} Verificar ambiente</button><button class="button button-primary" data-action="connect-chatgpt" ${status.runtimeAvailable?'':'disabled'}>${icon('shield')} Entrar com ChatGPT</button>${status.authenticated?`<button class="button button-secondary" data-action="logout-chatgpt">Sair da conta</button>`:''}</div><p class="field-help" style="margin-top:10px">O Codex está incluído nos planos ChatGPT, inclusive Go e Free, mas os limites variam por plano. O uso local depende de um cliente Android compatível e do runtime Codex compatível com Android.</p></div>
        <div class="panel"><div class="panel-head"><h3>Sobre esta versão</h3><span>3.3.5-alpha</span></div><p class="small muted" style="line-height:1.65">Estante de projetos, editor, prévia, biblioteca de imagens e sprites, conversas isoladas por projeto e preparação para agente Codex local com aprovação de ações.</p><div class="divider"></div><span class="tag green">Mobile-first</span> <span class="tag">Sem API key</span> <span class="tag">Codex local</span></div>
      </div>`;
  }
  function render(){
    const r=route();
    if(r.page==='project-files')r.page='files';if(r.page==='project-editor')r.page='editor';if(r.page==='project-preview')r.page='preview';if(r.page==='project-diagnostics')r.page='diagnostics';if(r.page==='project-assistant')r.page='assistant';
    if(r.page==='settings'){APP.innerHTML=layout(settingsView(),'settings','Configurações');return;}
    if(r.page==='assistant'&&!r.id){APP.innerHTML=layout(assistantHubView(),'assistant','Central de desenvolvimento');return;}
    if(r.page==='shelf'||!r.id){APP.innerHTML=layout(shelfView(),'shelf','Sua estante');return;}
    state.currentProjectId=decodeURIComponent(r.id);
    const project=currentProject();
    if(!project){APP.innerHTML=layout(`<div class="empty-state"><div class="empty-icon">${icon('alert')}</div><h3>Projeto não encontrado</h3><p>Ele pode ter sido removido ou estar salvo em outro navegador.</p><button class="button button-primary" data-go="shelf">Voltar à estante</button></div>`,'shelf','Projeto indisponível');return;}
    if(!['overview','files','editor','preview','assets','diagnostics','history','assistant'].includes(r.page))r.page='overview';
    let body=r.page==='overview'?overviewView(project):r.page==='files'?filesView(project):r.page==='editor'?editorView(project):r.page==='preview'?previewView(project):r.page==='assets'?assetsView(project):r.page==='diagnostics'?diagnosticView(project):r.page==='history'?historyView(project):assistantView(project);
    APP.innerHTML=layout(projectHeading(project,r.page)+body,r.page,`Projeto / ${project.name}`);
    if(r.page==='assets'){const img=document.getElementById('asset-inspect-image');if(img){const update=()=>{const info=document.getElementById('asset-dimensions');if(info)info.textContent=`${img.naturalWidth} × ${img.naturalHeight}px`;const frame=document.getElementById('sprite-animation-frame');if(frame){frame.style.setProperty('--frame-width',Math.max(1,img.naturalWidth/(state.spriteCols||1))+'px');frame.style.setProperty('--frame-height',Math.max(1,img.naturalHeight/(state.spriteRows||1))+'px');}};img.onload=update;if(img.complete)update();}}
    if(r.page==='editor' && state.pendingCursorLine){const editor=document.getElementById('code-editor');if(editor){const lines=editor.value.split('\n');const target=Math.max(1,Math.min(state.pendingCursorLine,lines.length));const start=lines.slice(0,target-1).reduce((sum,line)=>sum+line.length+1,0);editor.focus();editor.setSelectionRange(start,start);const lineHeight=parseFloat(getComputedStyle(editor).lineHeight)||22;editor.scrollTop=Math.max(0,(target-3)*lineHeight);updateEditorMetrics();}state.pendingCursorLine=null;}
    if(r.page==='preview') runPreview(false);
  }

  async function createProject(name,description=''){
    const project={id:uid(),name:name.trim(),description:description.trim(),createdAt:Date.now(),updatedAt:Date.now(),source:'local',files:{},chats:[],history:[]};
    await dbPut(project);await refreshProjects();state.currentProjectId=project.id;state.selectedFile='';state.currentChatId=null;go('overview',project.id);
  }
  function openModal(title,body,onSubmit,submitLabel='Criar projeto'){
    const overlay=document.createElement('div');overlay.className='modal-backdrop';overlay.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>${title}</h2><button class="modal-close" data-modal-close>${icon('close')}</button></div><form id="modal-form">${body}<div class="modal-actions"><button type="button" class="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${submitLabel}</button></div></form></div>`;
    document.body.appendChild(overlay);overlay.addEventListener('click',e=>{if(e.target===overlay||e.target.closest('[data-modal-close]'))overlay.remove();});
    overlay.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();try{await onSubmit(new FormData(e.currentTarget));overlay.remove();}catch(error){toast(error.message||'Não foi possível concluir.','error');}});
    setTimeout(()=>overlay.querySelector('input,textarea')?.focus(),50);
  }
  function newProjectModal(){openModal('Criar projeto',`<div class="form-grid"><div class="field"><label for="project-name">Nome do projeto</label><input id="project-name" name="name" required maxlength="60" placeholder="Ex.: Meu jogo 2D"></div><div class="field"><label for="project-description">Descrição (opcional)</label><textarea id="project-description" name="description" maxlength="180" placeholder="O que você está construindo?"></textarea></div><p class="field-help">O projeto será criado vazio. Você poderá importar um ZIP ou adicionar somente os arquivos de que precisa.</p></div>`,async data=>{if(!data.get('name').trim())throw new Error('Digite um nome para o projeto.');await createProject(data.get('name'),data.get('description'));toast('Projeto criado.');});}
  function addFileModal(){openModal('Adicionar arquivo',`<div class="form-grid"><div class="field"><label for="file-path">Caminho e nome</label><input id="file-path" name="path" required placeholder="src/player.js"></div><p class="field-help">Use barras para criar pastas, por exemplo: assets/sprites/player.png. Para esta ação, crie um arquivo de texto.</p></div>`,async data=>{const project=currentProject();const path=safePath(data.get('path'));if(!path)throw new Error('Informe um caminho válido.');if(project.files[path]||hasFilePathConflict(project.files,path))throw new Error('Esse caminho já existe ou conflita com outro arquivo/pasta.');if(!isTextPath(path))throw new Error('Por enquanto, crie arquivos de texto. Imagens e outros binários podem ser importados.');project.files[path]={content:'',binary:false,mime:mimeFor(path)};project.updatedAt=Date.now();await dbPut(project);await refreshProjects();state.selectedFile=path;render();toast('Arquivo criado.');},'Adicionar arquivo');}
  function safePath(path){
    // Keep editor/import/agent paths aligned with the hardened backup validator.
    // PDSBackup is loaded before this application module in index.html.
    return window.PDSBackup?.safePath(path) || '';
  }
  function hasFilePathConflict(files,path,ignorePath=null){
    return window.PDSBackup?.hasFilePathConflict(files,path,ignorePath) ?? true;
  }
  async function importPdsBackup(zip,manifestEntry){
    const manifestSize=Number(manifestEntry?._data?.uncompressedSize||0);
    if(manifestSize>50*1024*1024)throw new Error('O manifesto do backup ultrapassa 50 MB.');
    const raw=await manifestEntry.async('string');
    if(raw.length>50*1024*1024)throw new Error('O manifesto do backup ultrapassa 50 MB.');
    let parsed;try{parsed=JSON.parse(raw);}catch{throw new Error('O manifesto do backup está corrompido.');}
    const manifest=window.PDSBackup?.validateManifest(parsed);
    if(!manifest)throw new Error('O módulo de restauração não foi carregado. Atualize a página e tente novamente.');
    const restored=[];let totalBytes=0,totalFiles=0;
    for(const item of manifest.projects){
      const files={};
      for(const meta of item.files){
        const entry=zip.file(meta.archivePath);if(!entry||entry.dir)throw new Error(`Arquivo ausente no backup: ${meta.path}`);
        const declaredSize=Number(entry._data?.uncompressedSize||0);
        if(declaredSize>25*1024*1024)throw new Error(`O arquivo ${meta.path} ultrapassa 25 MB.`);
        const bytes=await entry.async('uint8array');
        if(bytes.byteLength>25*1024*1024)throw new Error(`O arquivo ${meta.path} ultrapassa 25 MB.`);
        totalBytes+=bytes.byteLength;totalFiles++;
        if(totalBytes>150*1024*1024)throw new Error('O backup ultrapassa 150 MB descompactados. Divida seus projetos em backups menores.');
        if(totalFiles>10000)throw new Error('O backup excede o limite de 10.000 arquivos somados.');
        files[meta.path]=meta.binary
          ?{content:arrayBufferToBase64(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),binary:true,mime:meta.mime}
          :{content:new TextDecoder('utf-8',{fatal:false}).decode(bytes),binary:false,mime:meta.mime};
      }
      const chats=item.chats.map(chat=>{
        const copy=JSON.parse(JSON.stringify(chat));
        for(const message of copy.messages||[]){
          for(const attachment of message.attachments||[]){
            const path=attachment.backupFilePath;
            if(path&&files[path]?.binary){attachment.dataUrl=`data:${files[path].mime||attachment.type||'application/octet-stream'};base64,${files[path].content}`;}
            delete attachment.backupFilePath;
          }
        }
        const hadSession=!!copy.nativeThreadId||!!copy.nativeThreadPolicy||!!(copy.messages||[]).length;
        copy.id=uid();copy.nativeThreadId=null;copy.nativeThreadPolicy=null;
        copy.restoredTranscriptOnly=hadSession&&(copy.messages||[]).length>0;
        return copy;
      });
      restored.push({
        id:uid(),name:item.name,description:item.description,createdAt:item.createdAt,updatedAt:item.updatedAt,
        source:'backup',files,chats,history:item.history,backupRestoredAt:Date.now()
      });
    }
    await dbPutMany(restored);await refreshProjects();state.currentProjectId=null;state.currentChatId=null;state.selectedFile='';
    go('shelf');toast(`${restored.length} ${restored.length===1?'projeto restaurado':'projetos restaurados'} com arquivos, conversas e histórico.`);
  }
  async function importZip(file, mode='new'){
    if(!window.JSZip)throw new Error('A biblioteca ZIP não foi carregada. Recarregue o site e tente novamente.');
    if(file.size>100*1024*1024)throw new Error('O ZIP ultrapassa o limite de 100 MB desta versão.');
    const zip=await JSZip.loadAsync(file,{checkCRC32:false});
    const fullBackup=zip.file('pocket-dev-studio-backup.json');
    if(fullBackup){if(mode!=='new')throw new Error('Para restaurar um backup completo, volte à Estante e importe o ZIP por lá.');return importPdsBackup(zip,fullBackup);}
    const entries=Object.entries(zip.files).filter(([name,entry])=>!entry.dir&&!name.split('/').some(part=>['__MACOSX','.git','.svn'].includes(part))&&!['.DS_Store','Thumbs.db','desktop.ini'].includes(name.split('/').pop()));
    if(entries.length>10000)throw new Error('O ZIP contém mais de 10.000 entradas. Remova arquivos extras e tente novamente.');
    const realNames=entries.map(([name])=>name.replace(/\\/g,'/'));
    const firstParts=realNames.map(name=>name.split('/').filter(Boolean));
    const first=firstParts[0]?.[0];
    const hasCommonWrapper=!!first&&firstParts.every(parts=>parts.length>1&&parts[0]===first);
    const files={};let count=0,ignored=0,totalUncompressed=0;
    for(const [entryName,entry] of entries){
      let normalized=entryName.replace(/\\/g,'/');if(hasCommonWrapper)normalized=normalized.split('/').slice(1).join('/');
      const path=safePath(normalized);if(!path){ignored++;continue;}
      if(path.split('/').some(part=>['__MACOSX','.git','.svn'].includes(part))||['.DS_Store','Thumbs.db','desktop.ini'].includes(path.split('/').pop())){ignored++;continue;}
      if(files[path]||hasFilePathConflict(files,path))throw new Error(`O ZIP contém caminhos duplicados ou conflitantes: ${path}`);
      const declaredSize=Number(entry._data?.uncompressedSize||0);
      if(declaredSize>25*1024*1024){ignored++;continue;}
      const bytes=await entry.async('uint8array');
      if(bytes.byteLength>25*1024*1024){ignored++;continue;}
      totalUncompressed+=bytes.byteLength;
      if(totalUncompressed>150*1024*1024)throw new Error('O conteúdo descompactado ultrapassa 150 MB. Importe os arquivos em partes menores para proteger a memória do celular.');
      if(isTextPath(path))files[path]={content:new TextDecoder('utf-8',{fatal:false}).decode(bytes),binary:false,mime:mimeFor(path)};
      else files[path]={content:arrayBufferToBase64(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),binary:true,mime:mimeFor(path)};
      count++;if(count>2500)throw new Error('O ZIP contém arquivos demais para esta versão (limite: 2.500).');
    }
    if(!count)throw new Error('Não encontrei arquivos válidos dentro deste ZIP.');
    if(mode==='merge'||mode==='replace'){
      const project=currentProject();if(!project)throw new Error('Abra um projeto antes de importar um ZIP nele.');
      if(mode==='replace'&&!confirm(`Substituir todos os arquivos atuais por ${count} arquivos do ZIP? Esta ação remove do projeto os arquivos que não estiverem no ZIP. Exporte um backup antes.`))return;
      if(mode==='merge')for(const path of Object.keys(files))if(hasFilePathConflict(project.files||{},path))throw new Error(`O arquivo ${path} conflita com outro caminho existente no projeto.`);
      project.files=mode==='replace'?files:{...(project.files||{}),...files};project.updatedAt=Date.now();
      await dbPut(project);await refreshProjects();
      const keys=Object.keys(project.files);state.selectedFile=keys.includes('index.html')?'index.html':keys.find(path=>/\.html?$/i.test(path))||keys.find(path=>!project.files[path].binary)||keys[0]||'';
      render();toast(`${count} arquivos ${mode==='replace'?'extraídos e substituídos':'extraídos e mesclados'}.${ignored?` ${ignored} itens extras ignorados.`:''}`);return;
    }
    const name=file.name.replace(/\.zip$/i,'').replace(/[_-]+/g,' ').trim()||'Projeto importado';
    const project={id:uid(),name,description:'Importado de um arquivo ZIP.',createdAt:Date.now(),updatedAt:Date.now(),source:'import',files,chats:[],history:[]};
    await dbPut(project);await refreshProjects();state.currentProjectId=project.id;state.selectedFile=Object.keys(files).includes('index.html')?'index.html':Object.keys(files).find(p=>/\.html?$/i.test(p))||Object.keys(files).find(p=>!files[p].binary)||Object.keys(files)[0];go('overview',project.id);toast(`${count} arquivos importados.${ignored?` ${ignored} itens extras ignorados.`:''}`);
  }
  async function importIndividualFiles(fileList){
    const project=currentProject();if(!project)return;
    const selected=Array.from(fileList||[]);if(selected.length>2500)throw new Error('Selecione no máximo 2.500 arquivos por importação.');
    const nextFiles={...(project.files||{})};let count=0,totalBytes=0;
    for(const file of selected){
      const path=safePath(file.webkitRelativePath||file.name);if(!path)throw new Error(`Nome ou caminho inválido: ${file.webkitRelativePath||file.name}`);
      if(file.size>25*1024*1024)throw new Error(`O arquivo ${file.name} ultrapassa 25 MB.`);
      totalBytes+=file.size;if(totalBytes>150*1024*1024)throw new Error('A importação ultrapassa 150 MB. Divida os arquivos em partes menores.');
      if(hasFilePathConflict(nextFiles,path))throw new Error(`O arquivo ${path} conflita com outro caminho existente no projeto.`);
      if(isTextPath(path))nextFiles[path]={content:await file.text(),binary:false,mime:file.type||mimeFor(path)};
      else {const buffer=await file.arrayBuffer();nextFiles[path]={content:arrayBufferToBase64(buffer),binary:true,mime:file.type||mimeFor(path)};}
      count++;
    }
    if(!count)throw new Error('Nenhum arquivo válido foi selecionado.');
    project.files=nextFiles;project.updatedAt=Date.now();await dbPut(project);await refreshProjects();render();toast(`${count} arquivos adicionados.`);
  }
  function arrayBufferToBase64(buffer){let binary='';const bytes=new Uint8Array(buffer);const chunk=0x8000;for(let i=0;i<bytes.length;i+=chunk)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+chunk,bytes.length)));return btoa(binary);}
  function base64ToUint8(base64){const binary=atob(base64);const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return bytes;}
  async function exportProject(project){
    if(state.busyAgent)throw new Error('Finalize a tarefa atual do agente antes de exportar o projeto.');
    if(state.editorDirty){clearTimeout(state.autosaveTimer);await saveEditor(true);}
    const latest=await dbGet(project.id)||project;
    if(!window.JSZip)throw new Error('A biblioteca ZIP não foi carregada.');const zip=new JSZip();let totalBytes=0;
    for(const [path,file] of Object.entries(latest.files||{})){
      const safe=safePath(path);if(!safe||safe!==path)throw new Error(`Caminho inválido no projeto: ${path}`);
      const bytes=file.binary?base64ToUint8(file.content||''):new TextEncoder().encode(file.content||'');
      if(bytes.byteLength>25*1024*1024)throw new Error(`O arquivo ${path} ultrapassa 25 MB e não pode ser incluído neste ZIP.`);
      totalBytes+=bytes.byteLength;if(totalBytes>150*1024*1024)throw new Error('O projeto ultrapassa 150 MB descompactados. Exporte menos arquivos por vez.');
      zip.file(path,bytes);
    }
    const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
    if(blob.size>100*1024*1024)throw new Error('O ZIP final ultrapassa 100 MB. Reduza o tamanho dos assets e tente novamente.');
    downloadBlob(blob,`${fileSlug(latest.name)}-pocket-dev-studio.zip`);toast('ZIP do projeto exportado.');
  }
  async function exportAll(){
    if(state.busyAgent)throw new Error('Finalize a tarefa atual do agente antes de criar um backup.');
    if(state.editorDirty){clearTimeout(state.autosaveTimer);await saveEditor(true);}
    await refreshProjects();
    if(!state.projects.length)throw new Error('A estante está vazia; não há projetos para incluir no backup.');
    if(!window.JSZip||!window.PDSBackup)throw new Error('Os módulos de backup não foram carregados. Atualize a página.');
    const zip=new JSZip();const snapshot=state.projects.map(project=>JSON.parse(JSON.stringify(project)));
    for(const project of snapshot){
      for(const chat of project.chats||[]){
        for(const message of chat.messages||[]){
          for(const attachment of message.attachments||[]){
            const match=String(attachment.dataUrl||'').match(/^data:([^;,]+);base64,(.*)$/);
            if(!match)continue;
            const sourcePath=Object.entries(project.files||{}).find(([,file])=>file.binary&&String(file.content||'')===match[2]&&(file.mime||'')===match[1])?.[0];
            if(sourcePath){attachment.backupFilePath=sourcePath;delete attachment.dataUrl;}
          }
        }
      }
    }
    const manifest=window.PDSBackup.createManifest(snapshot);
    const manifestText=JSON.stringify(manifest);
    const manifestBytes=new TextEncoder().encode(manifestText);
    if(manifestBytes.byteLength>50*1024*1024)throw new Error('O histórico e os metadados do backup ultrapassam 50 MB. Exporte menos conversas ou projetos por vez.');
    let totalBytes=0;
    for(let index=0;index<snapshot.length;index++){
      const project=snapshot[index],meta=manifest.projects[index];
      for(const [path,file] of Object.entries(project.files||{})){
        const safe=safePath(path);if(!safe||safe!==path)throw new Error(`Caminho inválido no projeto ${project.name}: ${path}`);
        const bytes=file.binary?base64ToUint8(file.content||''):new TextEncoder().encode(file.content||'');
        if(bytes.byteLength>25*1024*1024)throw new Error(`O arquivo ${path} ultrapassa 25 MB e não pode ser incluído nesta versão do backup.`);
        totalBytes+=bytes.byteLength;if(totalBytes>150*1024*1024)throw new Error('Os arquivos do backup ultrapassam 150 MB descompactados. Exporte projetos separadamente.');
        zip.file(`projects/${meta.folder}/${path}`,bytes);
      }
    }
    zip.file('pocket-dev-studio-backup.json',manifestBytes);
    const blob=await zip.generateAsync({type:'blob',compression:'DEFLATE',compressionOptions:{level:6}});
    if(blob.size>100*1024*1024)throw new Error('O backup compactado ultrapassa 100 MB, limite de importação desta versão. Exporte menos projetos por vez.');
    downloadBlob(blob,'pocket-dev-studio-backup-completo.zip');toast('Backup completo exportado: arquivos, conversas e histórico.');
  }
  function fileSlug(name){return String(name||'projeto').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'projeto';}
  function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}

  async function saveEditor(silent=false){
    const project=currentProject(),editor=document.getElementById('code-editor');if(!project||!editor||!project.files[state.selectedFile])return;
    try{
      project.files[state.selectedFile].content=editor.value;project.updatedAt=Date.now();
      await dbPut(project);await refreshProjects();state.editorDirty=false;
      const status=document.getElementById('editor-status');if(status){status.innerHTML='<i></i> Salvo';status.classList.remove('saving','unsaved');}
      const dot=document.getElementById('editor-tab-dot');if(dot)dot.classList.remove('unsaved');
      updateEditorMetrics();if(!silent)toast('Alterações salvas neste aparelho.');
    }catch(error){if(!silent)toast(error.message||'Não foi possível salvar.','error');throw error;}
  }
  function scheduleAutosave(){
    clearTimeout(state.autosaveTimer);const status=document.getElementById('editor-status');if(status){status.innerHTML='<i></i> Salvando…';status.classList.add('saving');}
    const dot=document.getElementById('editor-tab-dot');if(dot)dot.classList.add('unsaved');
    state.autosaveTimer=setTimeout(()=>saveEditor(true).catch(()=>{const s=document.getElementById('editor-status');if(s){s.textContent='Falha ao salvar';s.classList.add('unsaved');}}),950);
  }
  function updateEditorMetrics(){
    const editor=document.getElementById('code-editor');if(!editor)return;const value=editor.value;const lines=Math.max(1,value.split('\n').length);
    const gutter=document.getElementById('editor-lines');if(gutter){if(Number(gutter.dataset.lines)!==lines){gutter.textContent=Array.from({length:lines},(_,i)=>i+1).join('\n');gutter.dataset.lines=String(lines);}gutter.scrollTop=editor.scrollTop;}
    const count=document.getElementById('editor-count');if(count)count.textContent=`${lines} linhas · ${value.length} caracteres`;
    const before=value.slice(0,editor.selectionStart);const row=before.split('\n').length;const col=before.length-(before.lastIndexOf('\n')+1)+1;
    const cursor=document.getElementById('editor-cursor');if(cursor)cursor.textContent=`Linha ${row}, coluna ${col}`;
  }
  function revertEditor(){
    clearTimeout(state.autosaveTimer);const editor=document.getElementById('code-editor');const file=currentProject()?.files?.[state.selectedFile];
    if(editor&&file){editor.value=file.content||'';state.editorDirty=false;const status=document.getElementById('editor-status');if(status){status.innerHTML='<i></i> Salvo';status.classList.remove('saving','unsaved');}const dot=document.getElementById('editor-tab-dot');if(dot)dot.classList.remove('unsaved');updateEditorMetrics();toast('Editor restaurado para a última versão salva.');}
  }
  function findInFileModal(){
    openModal('Localizar no arquivo',`<div class="form-grid"><div class="field"><label for="find-term">Texto para localizar</label><input id="find-term" name="term" required placeholder="Digite uma palavra ou trecho"></div><p class="field-help">A busca percorre o arquivo aberto e seleciona a primeira ocorrência.</p></div>`,async data=>{
      const editor=document.getElementById('code-editor');if(!editor)throw new Error('Editor não está disponível.');const term=String(data.get('term')||'');const index=editor.value.toLowerCase().indexOf(term.toLowerCase());if(index<0)throw new Error('Texto não encontrado neste arquivo.');editor.focus();editor.setSelectionRange(index,index+term.length);const line=editor.value.slice(0,index).split('\n').length;toast(`Encontrado na linha ${line}.`);
    },'Localizar');
  }
  function searchProjectModal(){
    const project=currentProject();if(!project)return;
    openModal('Buscar em todo o projeto',`<div class="form-grid"><div class="field"><label for="project-search-term">Palavra ou trecho</label><input id="project-search-term" name="term" required placeholder="Ex.: player, collision, 404"></div><p class="field-help">A busca percorre o conteúdo dos arquivos de texto do projeto e mostra o arquivo e a linha de cada ocorrência.</p></div>`,async data=>{
      const term=String(data.get('term')||'').trim();if(!term)throw new Error('Digite o que deseja procurar.');const matches=[];const needle=term.toLocaleLowerCase('pt-BR');
      for(const [path,file] of Object.entries(project.files||{})){
        if(file.binary)continue;const lines=String(file.content||'').split(/\r?\n/);
        for(let i=0;i<lines.length;i++){if(lines[i].toLocaleLowerCase('pt-BR').includes(needle)){matches.push({path,line:i+1,snippet:lines[i].trim().slice(0,220)||'(linha vazia)'});if(matches.length>=100)break;}}
        if(matches.length>=100)break;
      }
      state.projectSearchQuery=term;state.projectSearchResults=matches;state.fileQuery='';render();toast(`${matches.length}${matches.length===100?'+':''} ocorrência(s) encontrada(s).`);
    },'Buscar');
  }
  function clearProjectSearch(){state.projectSearchQuery='';state.projectSearchResults=[];render();}
  function renameFileModal(){
    const project=currentProject();const oldPath=state.selectedFile;if(!project?.files?.[oldPath])return;
    openModal('Renomear arquivo',`<div class="form-grid"><div class="field"><label for="rename-path">Novo caminho e nome</label><input id="rename-path" name="path" required value="${esc(oldPath)}"></div><p class="field-help">Você pode mover o arquivo para uma pasta digitando, por exemplo, src/${esc(oldPath.split('/').pop())}. As referências no código não serão alteradas automaticamente.</p></div>`,async data=>{
      const newPath=safePath(data.get('path'));if(!newPath)throw new Error('Informe um caminho válido.');if(newPath===oldPath)return;if(hasFilePathConflict(project.files,newPath,oldPath))throw new Error('O novo caminho já existe ou conflita com outro arquivo/pasta.');project.files[newPath]=project.files[oldPath];delete project.files[oldPath];state.selectedFile=newPath;project.updatedAt=Date.now();await dbPut(project);await refreshProjects();state.fileQuery='';render();toast('Arquivo renomeado. Revise as referências que apontavam para o nome anterior.');
    },'Renomear');
  }
  async function deleteCurrentFile(){
    const project=currentProject();const path=state.selectedFile;if(!project?.files?.[path])return;
    if(!confirm(`Excluir o arquivo “${path}” deste projeto? Esta ação não pode ser desfeita, a menos que você tenha um backup.`))return;
    delete project.files[path];project.updatedAt=Date.now();await dbPut(project);await refreshProjects();const next=Object.keys(project.files).find(p=>!project.files[p].binary)||Object.keys(project.files)[0]||'';state.selectedFile=next;render();toast('Arquivo excluído.');
  }
  function setPreviewConsole(){
    const list=document.getElementById('preview-console-list');const count=document.getElementById('preview-console-count');if(count)count.textContent=`${state.previewErrors.length} registros`;
    if(list)list.innerHTML=state.previewErrors.length?state.previewErrors.map(item=>`<div class="console-entry ${item.level}"><span>${esc(item.level.toUpperCase())}</span><code>${esc(item.message)}</code></div>`).join(''):'<div class="console-empty">Nenhum erro capturado nesta sessão.</div>';
  }
  function resolveLocal(fromPath,requested,paths){
    const raw=String(requested||'').trim();if(!raw||raw.startsWith('#')||/^(?:[a-z]+:|\/\/)/i.test(raw))return {kind:'external'};
    const clean=raw.split(/[?#]/)[0];let combined;
    try{combined=decodeURIComponent(clean);}catch{combined=clean;}
    let parts=combined.startsWith('/')?[]:fromPath.split('/').slice(0,-1);for(const part of combined.replace(/^\//,'').split('/')){if(!part||part==='.')continue;if(part==='..')parts.pop();else parts.push(part);}
    const candidate=parts.join('/');if(paths.has(candidate))return {kind:'found',path:candidate};
    const lower=candidate.toLowerCase();for(const path of paths){if(path.toLowerCase()===lower)return {kind:'case',path};}
    return {kind:'missing',path:candidate};
  }
  function analyzeProject(project){
    const files=project.files||{};const paths=new Set(Object.keys(files));const results=[];
    if(paths.has('index.html'))results.push({level:'ok',title:'Arquivo de entrada encontrado',message:'index.html está na raiz do pacote.'});
    else {const nested=[...paths].filter(path=>/\/index\.html$/i.test(path));results.push({level:nested.length?'warning':'error',title:nested.length?'Possível pasta extra no ZIP':'index.html não encontrado na raiz',message:nested.length?'Encontrei um index.html dentro de uma subpasta. Se essa pasta inteira for enviada para public_html, o domínio pode não encontrar a página inicial.':'Para um site estático simples, coloque index.html diretamente na pasta raiz configurada para o domínio. Ex.: public_html ou a raiz específica do domínio.',path:nested[0]||''});}
    if(paths.has('Index.html')||paths.has('INDEX.HTML'))results.push({level:'warning',title:'Maiúsculas no arquivo de entrada',message:'O servidor pode diferenciar maiúsculas e minúsculas. Padronize o nome exatamente como index.html.'});
    const htmlFiles=[...paths].filter(path=>/\.html?$/i.test(path));let missing=0,caseMismatch=0,rootAbsolute=0;
    for(const htmlPath of htmlFiles){const source=files[htmlPath]?.content||'';const doc=new DOMParser().parseFromString(source,'text/html');
      for(const el of doc.querySelectorAll('[src],[href],[poster]')){const attr=el.hasAttribute('src')?'src':el.hasAttribute('href')?'href':'poster';const ref=el.getAttribute(attr)||'';const resolved=resolveLocal(htmlPath,ref,paths);if(resolved.kind==='missing'){missing++;results.push({level:'error',title:'Referência local sem arquivo correspondente',message:`A página ${htmlPath} aponta para um recurso que não aparece no projeto:`,path:ref});}else if(resolved.kind==='case'){caseMismatch++;results.push({level:'warning',title:'Diferença de maiúsculas/minúsculas',message:`O caminho pedido não tem a mesma capitalização do arquivo existente (${resolved.path}).`,path:ref});}if(ref.startsWith('/')&&!ref.startsWith('//')&&!/^(?:https?:|data:)/i.test(ref)){rootAbsolute++;}}
      const styleTags=[...doc.querySelectorAll('style')].map(el=>el.textContent||'').join('\n');const inlineCss=[...source.matchAll(/url\(([^)]+)\)/gi)].map(match=>match[1].trim().replace(/^['"]|['"]$/g,''));for(const ref of inlineCss){const resolved=resolveLocal(htmlPath,ref,paths);if(resolved.kind==='missing'){missing++;results.push({level:'error',title:'Arquivo de CSS não encontrado',message:`Uma regra CSS em ${htmlPath} referencia um recurso ausente:`,path:ref});}else if(resolved.kind==='case'){caseMismatch++;results.push({level:'warning',title:'Capitalização diferente em CSS',message:`O arquivo existe como ${resolved.path}, mas o caminho está escrito de outra forma.`,path:ref});}}
    }
    for(const cssPath of [...paths].filter(path=>/\.css$/i.test(path))){const source=files[cssPath]?.content||'';const refs=[...source.matchAll(/url\(([^)]+)\)/gi)].map(match=>match[1].trim().replace(/^['"]|['"]$/g,''));for(const ref of refs){const resolved=resolveLocal(cssPath,ref,paths);if(resolved.kind==='missing'){missing++;results.push({level:'error',title:'Recurso de CSS ausente',message:`A folha ${cssPath} referencia um arquivo que não foi encontrado:`,path:ref});}else if(resolved.kind==='case'){caseMismatch++;results.push({level:'warning',title:'Capitalização diferente em CSS',message:`O arquivo existe como ${resolved.path}, mas o caminho está escrito de outra forma.`,path:ref});}}}
    if(!missing)results.push({level:'ok',title:'Referências locais verificadas',message:'Não encontrei imagens, scripts, estilos ou links locais ausentes nas referências estáticas analisadas.'});
    if(rootAbsolute)results.push({level:'warning',title:'Caminhos iniciados por barra',message:`Encontrei ${rootAbsolute} referência(s) começando com /. Em publicação dentro de uma subpasta, elas podem apontar para a raiz do domínio em vez da pasta do projeto.`});
    if(!rootAbsolute)results.push({level:'ok',title:'Caminhos relativos',message:'As referências HTML analisadas não usam caminhos absolutos iniciados por barra.'});
    if(paths.has('.htaccess'))results.push({level:'warning',title:'Arquivo .htaccess incluído',message:'Revise as regras antes de publicar e faça backup do arquivo existente na hospedagem. Uma regra de rewrite incorreta pode causar erros ou redirecionamentos.'});
    if(!paths.has('.htaccess'))results.push({level:'ok',title:'Sem regras .htaccess próprias no projeto',message:'Bom para uma aplicação estática com hash-routing: não é necessário adicionar rewrite só para navegar pelas telas internas.'});
    if(!htmlFiles.length)results.push({level:'warning',title:'Nenhum HTML para prévia',message:'O projeto não contém arquivos .html. A prévia desta versão funciona com páginas HTML.'});
    if(!caseMismatch&&!missing)results.push({level:'ok',title:'Capitalização de referências',message:'Não foram encontradas diferenças de maiúsculas/minúsculas nas referências estáticas verificadas.'});
    return results;
  }
  function createBlobUrl(file){if(file.binary)return URL.createObjectURL(new Blob([base64ToUint8(file.content||'')],{type:file.mime||'application/octet-stream'}));return URL.createObjectURL(new Blob([file.content||''],{type:file.mime||mimeFor('file.txt')}));}
  async function runPreview(showToast=true){
    const project=currentProject();const frame=document.getElementById('preview-frame');if(!project||!frame)return;
    if(state.editorDirty)await saveEditor(true);
    const entry=document.getElementById('preview-entry')?.value||(project.files['index.html']?'index.html':Object.keys(project.files).find(path=>/\.html?$/i.test(path)));
    if(!entry||!project.files[entry]){frame.srcdoc='<main style="font:15px system-ui;padding:24px;color:#445">Nenhum arquivo HTML disponível para prévia.</main>';return;}
    state.previewUrls.forEach(url=>URL.revokeObjectURL(url));state.previewUrls=[];state.previewErrors=[];setPreviewConsole();
    const pathSet=new Set(Object.keys(project.files));const urlMap=new Map();
    for(const path of pathSet){const url=createBlobUrl(project.files[path]);urlMap.set(path,url);state.previewUrls.push(url);}
    const resolveUrl=(from,ref)=>{const found=resolveLocal(from,ref,pathSet);if(found.kind==='found'||found.kind==='case')return urlMap.get(found.path)||ref;return ref;};
    const doc=new DOMParser().parseFromString(project.files[entry].content||'','text/html');
    for(const el of [...doc.querySelectorAll('script[src],img[src],source[src],audio[src],video[src],iframe[src],a[href],link[href],video[poster]')]){
      const attr=el.hasAttribute('src')?'src':el.hasAttribute('href')?'href':'poster';const old=el.getAttribute(attr)||'';const resolved=resolveUrl(entry,old);if(resolved!==old)el.setAttribute(attr,resolved);
      if(el.tagName.toLowerCase()==='link'&&(el.getAttribute('rel')||'').toLowerCase()==='stylesheet'&&resolved.startsWith('blob:')){
        const cssPath=resolveLocal(entry,old,pathSet);const cssFile=project.files[cssPath.path];if(cssFile&&!cssFile.binary){
          const style=doc.createElement('style');let text=cssFile.content||'';text=text.replace(/url\(([^)]+)\)/gi,(all,value)=>{const raw=value.trim().replace(/^['"]|['"]$/g,'');return `url("${resolveUrl(cssPath.path,raw)}")`;});style.textContent=text;el.replaceWith(style);
        }
      }
    }
    for(const style of doc.querySelectorAll('style'))style.textContent=(style.textContent||'').replace(/url\(([^)]+)\)/gi,(all,value)=>{const raw=value.trim().replace(/^['"]|['"]$/g,'');return `url("${resolveUrl(entry,raw)}")`;});
    const capture=`<script>(function(){function send(level,message){try{parent.postMessage({type:'pds-preview-log',level:level,message:String(message).slice(0,1200)},'*')}catch(e){}}window.addEventListener('error',function(e){send('error',(e.message||'Erro de execução')+' ('+(e.filename||'script')+':'+(e.lineno||'?')+')')});window.addEventListener('unhandledrejection',function(e){send('error','Promise rejeitada: '+(e.reason&&e.reason.message||e.reason||'erro desconhecido'))});var old=console.error;console.error=function(){send('error',Array.from(arguments).map(function(x){return typeof x==='string'?x:(x&&x.message)||String(x)}).join(' '));old.apply(console,arguments)};var warn=console.warn;console.warn=function(){send('warning',Array.from(arguments).join(' '));warn.apply(console,arguments)}})();<\/script>`;
    if(doc.head)doc.head.insertAdjacentHTML('afterbegin',capture);else doc.documentElement.insertAdjacentHTML('afterbegin',capture);
    const output='<!doctype html>\n'+doc.documentElement.outerHTML;frame.srcdoc=output;
    const status=document.getElementById('preview-status');if(status)status.textContent=`Executando ${entry}`;
    if(showToast)toast(`Prévia iniciada: ${entry}`);
  }
  function convertImageDataUrl(dataUrl){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas');canvas.width=img.naturalWidth||1;canvas.height=img.naturalHeight||1;const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);resolve(canvas.toDataURL('image/png'));};img.onerror=()=>reject(new Error('Não foi possível converter o SVG para PNG.'));img.src=dataUrl;});}
  const nativePending = new Map();
  let nativeRequestCounter = 0;
  window.PDSNativeCallbacks = {
    resolve(id, payload){const pending=nativePending.get(String(id));if(!pending)return;nativePending.delete(String(id));clearTimeout(pending.timer);let result=payload;try{if(typeof payload==='string')result=JSON.parse(payload);}catch{}if(result&&result.ok===false)pending.reject(new Error(result.error||'O aplicativo Android informou uma falha.'));else pending.resolve(result?.data??result);},
    event(payload){let event=payload;try{if(typeof payload==='string')event=JSON.parse(payload);}catch{}window.dispatchEvent(new CustomEvent('pds-codex-event',{detail:event}));}
  };
  function nativeInvoke(method,payload={},timeoutMs=30000){
    if(!window.PocketDevNative||typeof window.PocketDevNative.invoke!=='function')return Promise.reject(new Error('Este navegador não tem a ponte nativa do Pocket Dev Studio. Abra o aplicativo Android Companion.'));
    const id=String(++nativeRequestCounter);
    return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{nativePending.delete(id);reject(new Error('O aplicativo Android não respondeu a tempo.'));},timeoutMs);nativePending.set(id,{resolve,reject,timer});try{window.PocketDevNative.invoke(id,method,payload);}catch(error){clearTimeout(timer);nativePending.delete(id);reject(error);}});
  }
  async function refreshCodexStatus(){
    if(!window.PocketDevNative||typeof window.PocketDevNative.invoke!=='function'){
      state.codexStatus={nativeAvailable:false,runtimeAvailable:false,authenticated:false,planType:null,message:'No Chrome ou navegador, o site funciona como estúdio web. O login com ChatGPT exige o aplicativo Android local com o Codex App Server.'};return;
    }
    try{state.codexStatus=await nativeInvoke('status',{},10000);}catch(error){state.codexStatus={nativeAvailable:true,runtimeAvailable:false,authenticated:false,planType:null,message:error.message||'Não foi possível consultar o runtime local.'};}
  }
  async function connectChatGPT(){
    if(!window.PocketDevNative){toast('O login com ChatGPT só fica disponível dentro do aplicativo Android Companion.','error');return;}
    const result=await nativeInvoke('connectChatGPT',{},60000);
    const verificationUrl=String(result?.verificationUrl||'');
    const userCode=String(result?.userCode||'');
    if(!/^https:\/\/auth\.openai\.com\/codex\/device(?:[?#]|$)/.test(verificationUrl)||! /^[A-Z0-9-]{4,20}$/.test(userCode))throw new Error('O fluxo de autenticação não retornou um endereço e código válidos.');
    const overlay=document.createElement('div');overlay.className='modal-backdrop';
    overlay.innerHTML=`<div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><div><p class="eyebrow">LOGIN OFICIAL DO CODEX</p><h2>Conectar sua conta ChatGPT</h2></div><button class="modal-close" data-login-close aria-label="Fechar">×</button></div><div class="notice"><span class="icon">${icon('shield')}</span><div>Este código é temporário e será usado somente na página oficial da OpenAI. Não envie o código para ninguém.</div></div><div class="field" style="margin-top:16px"><label for="codex-device-code">Seu código de autorização</label><div class="device-code-row"><input id="codex-device-code" value="${esc(userCode)}" readonly spellcheck="false"><button class="button" type="button" data-copy-login-code>Copiar</button></div></div><div class="modal-actions"><button class="button" data-login-close>Depois</button><button class="button button-primary" data-open-device-login>Abrir página oficial</button></div><p class="field-help">Na página que abrir, informe este código e autorize o ChatGPT. Depois volte ao aplicativo; a conexão será confirmada automaticamente.</p></div>`;
    document.body.appendChild(overlay);
    const close=()=>overlay.remove();overlay.querySelectorAll('[data-login-close]').forEach(button=>button.addEventListener('click',close));overlay.addEventListener('click',event=>{if(event.target===overlay)close();});
    overlay.querySelector('[data-copy-login-code]').addEventListener('click',async()=>{const input=overlay.querySelector('#codex-device-code');try{await navigator.clipboard.writeText(userCode);toast('Código copiado.','success');}catch{input.focus();input.select();try{document.execCommand('copy');toast('Código copiado.','success');}catch{toast('Selecione e copie o código manualmente.','info');}}});
    overlay.querySelector('[data-open-device-login]').addEventListener('click',()=>{window.location.href=verificationUrl;});
    toast('Código de autorização criado.','info');
  }
  function newProjectChatModal(){
    const project=currentProject();if(!project)return;
    openModal('Nova conversa',`<div class="form-grid"><div class="field"><label for="chat-title">Nome da conversa</label><input id="chat-title" name="title" maxlength="70" placeholder="Ex.: Corrigir colisão do jogador"></div><div class="field"><label for="chat-mode">Como deseja trabalhar?</label><select id="chat-mode" name="mode"><option value="conversation">Conversar sobre o projeto (somente leitura)</option><option value="agent">Agente programador (pode propor mudanças)</option></select></div><p class="field-help">As conversas ficam separadas por projeto. Você também pode transformar uma conversa existente em agente depois.</p></div>`,async data=>{const chat=startNewChat(project,data.get('mode'));const title=String(data.get('title')||'').trim();if(title)chat.title=title;await dbPut(project);await refreshProjects();render();toast('Nova conversa criada.');},'Iniciar conversa');
  }
  function renderChatAttachments(){const host=document.getElementById('chat-attachments');if(host)host.innerHTML=state.pendingAttachments.map((a,i)=>`<div class="attachment-chip"><img src="${a.dataUrl}" alt=""><span>${esc(a.name)}</span><button data-remove-chat-attachment="${i}" aria-label="Remover imagem">×</button></div>`).join('');}
  async function addChatImages(fileList){
    const files=Array.from(fileList||[]).filter(file=>/^image\/(png|jpeg|webp|gif)$/.test(file.type));if(!files.length)return;
    for(const file of files){if(state.pendingAttachments.length>=3)break;if(file.size>4*1024*1024)throw new Error('Cada imagem deve ter até 4 MB.');const total=state.pendingAttachments.reduce((sum,a)=>sum+a.size,0);if(total+file.size>4*1024*1024)throw new Error('O total de imagens anexadas deve ficar abaixo de 4 MB.');const dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Não foi possível ler a imagem.'));reader.readAsDataURL(file);});state.pendingAttachments.push({name:file.name,type:file.type,size:file.size,dataUrl});}
    renderChatAttachments();
  }
  function getAgentTools(mode){
    const tools=[
      {type:'function',name:'get_project_manifest',description:'Liste os arquivos, tamanhos, tipos e pastas do projeto atual. Não leia todo o conteúdo.',strict:true,parameters:{type:'object',properties:{},required:[],additionalProperties:false}},
      {type:'function',name:'read_project_file',description:'Leia um arquivo de texto do projeto. Use apenas quando necessário e solicite trechos relevantes.',strict:true,parameters:{type:'object',properties:{path:{type:'string'}},required:['path'],additionalProperties:false}},
      {type:'function',name:'search_project',description:'Procure um texto ou símbolo nos arquivos de texto do projeto.',strict:true,parameters:{type:'object',properties:{query:{type:'string'}},required:['query'],additionalProperties:false}},
      {type:'function',name:'inspect_visual_assets',description:'Liste as imagens, spritesheets e dimensões de arquivos de imagem do projeto.',strict:true,parameters:{type:'object',properties:{},required:[],additionalProperties:false}},
      {type:'function',name:'get_dependency_map',description:'Mostre um mapa das referências entre páginas, scripts, estilos e imagens do projeto.',strict:true,parameters:{type:'object',properties:{},required:[],additionalProperties:false}},
      {type:'function',name:'run_project_diagnostics',description:'Execute a análise estática local para encontrar referências quebradas e riscos comuns de 404.',strict:true,parameters:{type:'object',properties:{},required:[],additionalProperties:false}}
    ];
    if(mode==='agent')tools.push(
      {type:'function',name:'create_project_file',description:'Crie um novo arquivo de texto. Esta ação sempre exige aprovação do usuário.',strict:true,parameters:{type:'object',properties:{path:{type:'string'},content:{type:'string'}},required:['path','content'],additionalProperties:false}},
      {type:'function',name:'write_project_file',description:'Substitua o conteúdo de um arquivo de texto existente. Esta ação sempre exige aprovação e mostra comparação antes/depois.',strict:true,parameters:{type:'object',properties:{path:{type:'string'},content:{type:'string'}},required:['path','content'],additionalProperties:false}},
      {type:'function',name:'rename_project_file',description:'Renomeie um arquivo, preservando seu conteúdo. Esta ação exige aprovação.',strict:true,parameters:{type:'object',properties:{from_path:{type:'string'},to_path:{type:'string'}},required:['from_path','to_path'],additionalProperties:false}},
      {type:'function',name:'delete_project_file',description:'Exclua um arquivo do projeto. Esta ação exige aprovação explícita.',strict:true,parameters:{type:'object',properties:{path:{type:'string'}},required:['path'],additionalProperties:false}}
    );
    return tools;
  }
  function getCodexDynamicTools(mode){
    return getAgentTools(mode).map(tool=>({name:tool.name,description:tool.description,inputSchema:tool.parameters}));
  }
  function approvalDialog(title,path,before,after,confirmLabel='Aplicar alteração'){
    return new Promise(resolve=>{
      const overlay=document.createElement('div');overlay.className='modal-backdrop';
      const beforeText=String(before??''),afterText=String(after??'');
      overlay.innerHTML=`<div class="modal approval-modal" role="dialog" aria-modal="true"><div class="modal-head"><div><p class="eyebrow">REVISÃO DE ALTERAÇÃO</p><h2>${esc(title)}</h2><small>${esc(path)}</small></div><button class="modal-close" data-approval-no>×</button></div><div class="diff-grid"><div><strong>Antes</strong><pre>${esc(beforeText||'(arquivo vazio ou inexistente)')}</pre></div><div><strong>Proposta</strong><pre>${esc(afterText||'(arquivo será removido)')}</pre></div></div><p class="field-help">O conteúdo completo está disponível nas áreas roláveis. Nada será gravado antes da sua aprovação.</p><div class="modal-actions"><button class="button" data-approval-no>Cancelar</button><button class="button button-primary" data-approval-yes>${esc(confirmLabel)}</button></div></div>`;
      document.body.appendChild(overlay);const finish=value=>{overlay.remove();resolve(value);};overlay.querySelectorAll('[data-approval-no]').forEach(el=>el.addEventListener('click',()=>finish(false)));overlay.querySelector('[data-approval-yes]').addEventListener('click',()=>finish(true));overlay.addEventListener('click',e=>{if(e.target===overlay)finish(false);});
    });
  }
  function buildDependencyMap(project){
    const files=project.files||{},paths=new Set(Object.keys(files)),links=[];
    const add=(from,ref,kind)=>{const raw=String(ref||'').trim().replace(/^['"]|['"]$/g,'');if(!raw||raw.startsWith('#')||/^(?:[a-z]+:|\/\/|data:|blob:)/i.test(raw))return;if(kind==='module'&&!raw.startsWith('./')&&!raw.startsWith('../')&&!raw.startsWith('/')){links.push({from,to:raw,kind,status:'package'});return;}const resolved=resolveLocal(from,raw,paths);links.push({from,to:resolved.path||raw,kind,status:resolved.kind});};
    for(const [path,file] of Object.entries(files)){
      if(file.binary||isAgentSensitivePath(path))continue;const source=String(file.content||'');
      if(/\.html?$/i.test(path)){try{const doc=new DOMParser().parseFromString(source,'text/html');for(const el of doc.querySelectorAll('[src],[href],[poster]')){const attr=el.hasAttribute('src')?'src':el.hasAttribute('href')?'href':'poster';add(path,el.getAttribute(attr),el.tagName.toLowerCase());}}catch{}}
      if(/\.css$/i.test(path)){for(const m of source.matchAll(/url\(([^)]+)\)|@import\s+(?:url\()?['"]?([^'")\s;]+)/gi))add(path,m[1]||m[2],'css');}
      if(/\.(?:m?js|cjs|ts|tsx|jsx)$/i.test(path)){for(const m of source.matchAll(/(?:from\s*|import\s*\(|require\s*\()\s*['"]([^'"]+)['"]/g))add(path,m[1],'module');}
      if(/\.php$/i.test(path)){for(const m of source.matchAll(/(?:include|require)(?:_once)?\s*\(?\s*['"]([^'"]+)['"]/gi))add(path,m[1],'php');}
    }
    return {totalFiles:paths.size,totalReferences:links.length,found:links.filter(x=>x.status==='found').length,missing:links.filter(x=>x.status==='missing').length,caseMismatch:links.filter(x=>x.status==='case').length,references:links.slice(0,250)};
  }
  async function measureImageFile(file){
    try{
      const url=createBlobUrl(file);const image=new Image();
      const dimensions=await new Promise(resolve=>{const timer=setTimeout(()=>resolve(null),3500);image.onload=()=>{clearTimeout(timer);resolve({width:image.naturalWidth,height:image.naturalHeight});};image.onerror=()=>{clearTimeout(timer);resolve(null);};image.src=url;});
      URL.revokeObjectURL(url);return dimensions;
    }catch{return null;}
  }
  function isAgentSensitivePath(path){
    const parts=String(path||'').toLowerCase().split('/');const name=parts[parts.length-1]||'';
    return parts.some(part=>['.ssh','.aws','.gnupg'].includes(part)) ||
      name==='.env'||name.startsWith('.env.')||
      ['auth.json','credentials.json','.netrc','.npmrc','.pypirc','.git-credentials','id_rsa','id_ed25519'].includes(name)||
      name.endsWith('.pem')||name.endsWith('.key')||name.endsWith('.p12')||name.endsWith('.pfx')||name.includes('secret')||name.includes('credential');
  }
  function sameAgentFile(a,b){if(!a||!b)return a===b;return !!a.binary===!!b.binary&&(a.mime||'')===(b.mime||'')&&String(a.content||'')===String(b.content||'');}
  async function executeAgentToolNow(project,name,args){
    if(!project)throw new Error('O projeto desta conversa não está disponível.');
    project=await dbGet(project.id)||project;
    const files=project.files||{};
    if(name==='get_project_manifest')return {project:project.name,files:Object.entries(files).filter(([path])=>!isAgentSensitivePath(path)).map(([path,file])=>({path,type:file.binary?'binary':'text',mime:file.mime||mimeFor(path),size:file.binary?Math.round((file.content||'').length*.75):new Blob([file.content||'']).size})).slice(0,1500)};
    if(name==='read_project_file'){
      const path=safePath(args.path);const file=files[path];if(!file)return {error:'Arquivo não encontrado',path};if(isAgentSensitivePath(path)||/(^|\/)config\.php$/i.test(path))return {error:'Arquivo potencialmente sensível bloqueado para leitura pelo agente.',path};if(file.binary)return {error:'Arquivo binário; use a biblioteca visual ou anexe a imagem à conversa.',path,mime:file.mime};const content=String(file.content||'');return {path,content:content.slice(0,60000),truncated:content.length>60000,totalCharacters:content.length};
    }
    if(name==='search_project'){
      const query=String(args.query||'').toLowerCase();if(!query)return {results:[]};const results=[];for(const [path,file] of Object.entries(files)){if(file.binary||isAgentSensitivePath(path)||/(^|\/)config\.php$/i.test(path))continue;const lines=String(file.content||'').split(/\r?\n/);lines.forEach((line,index)=>{if(line.toLowerCase().includes(query)&&results.length<100)results.push({path,line:index+1,snippet:line.slice(0,240)});});}return {query,total:results.length,results};
    }
    if(name==='get_dependency_map')return buildDependencyMap(project);
    if(name==='inspect_visual_assets'){
      const allImages=Object.entries(files).filter(([path])=>isImagePath(path));const images=allImages.slice(0,20);const measured=await Promise.all(images.map(async ([path,file])=>({path,file,dimensions:await measureImageFile(file)})));const assets=measured.map(({path,file,dimensions})=>({path,mime:file.mime||mimeFor(path),bytes:file.binary?Math.round((file.content||'').length*.75):new Blob([file.content||'']).size,width:dimensions?.width||null,height:dimensions?.height||null,possibleSpriteSheet:!!(dimensions&&dimensions.width>=dimensions.height*2)}));
      return {assets,totalImages:allImages.length,hasMore:allImages.length>20,note:'A lista inclui dimensões quando o navegador consegue decodificar a imagem. Para análise visual real, anexe o sprite/imagem à conversa.'};
    }
    if(name==='run_project_diagnostics')return {results:analyzeProject(project)};
    if(name==='create_project_file'||name==='write_project_file'){
      const path=safePath(args.path);if(!path||!isTextPath(path)||isAgentSensitivePath(path))return {error:'Caminho inválido, sensível ou tipo não textual bloqueado.',path:args.path};
      const exists=!!files[path];if(name==='create_project_file'&&(exists||hasFilePathConflict(files,path)))return {error:'O caminho já existe ou conflita com outro arquivo/pasta.',path};if(name==='write_project_file'&&(!exists||files[path].binary))return {error:'O arquivo não existe ou não é de texto.',path};
      const priorFile=exists?cloneFileRecord(files[path]):null;const before=exists?String(files[path].content||''):'';const after=String(args.content??'');if(after.length>250000)return {error:'Conteúdo acima do limite de 250.000 caracteres.',path};
      const approved=await approvalDialog(exists?'Substituir arquivo':'Criar arquivo',path,before,after);if(!approved)return {approved:false,message:'O usuário recusou a alteração. Não tente aplicar novamente sem nova autorização.'};
      const latest=await dbGet(project.id);if(!latest)throw new Error('O projeto foi removido enquanto a proposta estava aberta.');const latestFiles=latest.files||{};
      if(name==='create_project_file'&&(latestFiles[path]||hasFilePathConflict(latestFiles,path)))return {error:'O caminho foi ocupado por outra ação enquanto a proposta estava aberta. Gere uma nova proposta.',path};
      if(name==='write_project_file'&&!sameAgentFile(latestFiles[path],priorFile))return {error:'O arquivo mudou enquanto a proposta estava aberta. A alteração foi cancelada para evitar sobrescrever trabalho mais recente.',path};
      recordAgentChange(latest,exists?'Arquivo atualizado':'Arquivo criado',[path]);latest.files[path]={content:after,binary:false,mime:mimeFor(path)};latest.updatedAt=Date.now();await dbPut(latest);await refreshProjects();return {approved:true,path,action:exists?'updated':'created',characters:after.length};
    }
    if(name==='rename_project_file'){
      const from=safePath(args.from_path),to=safePath(args.to_path);if(!from||!to||!files[from])return {error:'Arquivo de origem não encontrado.'};if(isAgentSensitivePath(from)||isAgentSensitivePath(to))return {error:'Renomeação de arquivos sensíveis bloqueada.'};if(files[from].binary)return {error:'Por segurança, o agente renomeia apenas arquivos de texto. Use o explorador para renomear imagens e outros binários.'};if(hasFilePathConflict(files,to,from))return {error:'O destino já existe ou conflita com outro arquivo/pasta.'};const priorFile=cloneFileRecord(files[from]);const approved=await approvalDialog('Renomear arquivo',`${from} → ${to}`,`Origem: ${from}`,`Destino: ${to}`);if(!approved)return {approved:false,message:'Renomeação recusada pelo usuário.'};const latest=await dbGet(project.id);if(!latest)throw new Error('O projeto foi removido enquanto a proposta estava aberta.');const latestFiles=latest.files||{};if(!sameAgentFile(latestFiles[from],priorFile)||hasFilePathConflict(latestFiles,to,from))return {error:'Os arquivos mudaram enquanto a proposta estava aberta. A renomeação foi cancelada para preservar as alterações mais recentes.'};recordAgentChange(latest,'Arquivo renomeado',[from,to]);latestFiles[to]=latestFiles[from];delete latestFiles[from];latest.updatedAt=Date.now();await dbPut(latest);await refreshProjects();if(state.selectedFile===from)state.selectedFile=to;return {approved:true,from,to};
    }
    if(name==='delete_project_file'){
      const path=safePath(args.path);if(!path||!files[path])return {error:'Arquivo não encontrado.',path};if(isAgentSensitivePath(path))return {error:'Exclusão de arquivos sensíveis bloqueada.',path};if(files[path].binary)return {error:'Por segurança, o agente não exclui imagens ou outros arquivos binários. Use o explorador para removê-los manualmente.'};const priorFile=cloneFileRecord(files[path]);const before=String(files[path].content||'');const approved=await approvalDialog('Excluir arquivo',path,before,'(arquivo será removido)');if(!approved)return {approved:false,message:'Exclusão recusada pelo usuário.'};const latest=await dbGet(project.id);if(!latest)throw new Error('O projeto foi removido enquanto a proposta estava aberta.');const latestFiles=latest.files||{};if(!sameAgentFile(latestFiles[path],priorFile))return {error:'O arquivo mudou enquanto a proposta estava aberta. A exclusão foi cancelada para preservar as alterações mais recentes.',path};recordAgentChange(latest,'Arquivo excluído',[path]);delete latestFiles[path];latest.updatedAt=Date.now();await dbPut(latest);await refreshProjects();if(state.selectedFile===path)state.selectedFile='';return {approved:true,path,deleted:true};
    }
    return {error:'Ferramenta desconhecida.'};
  }
  // Codex may issue independent dynamic-tool calls concurrently. Serialize every
  // project mutation so two approved writes cannot overwrite each other's snapshot.
  const agentMutationQueues=new Map();
  function executeAgentTool(project,name,args){
    const mutationNames=new Set(['create_project_file','write_project_file','rename_project_file','delete_project_file']);
    if(!mutationNames.has(name))return executeAgentToolNow(project,name,args);
    if(!project) return Promise.reject(new Error('O projeto desta conversa não está disponível.'));
    const key=String(project.id);
    const previous=agentMutationQueues.get(key)||Promise.resolve();
    const operation=previous.catch(()=>undefined).then(()=>executeAgentToolNow(project,name,args));
    const tail=operation.then(()=>undefined,()=>undefined);
    agentMutationQueues.set(key,tail);
    tail.then(()=>{if(agentMutationQueues.get(key)===tail)agentMutationQueues.delete(key);});
    return operation;
  }
  async function sendProjectChat(){
    const project=currentProject();const chat=activeChat(project);const input=document.getElementById('chat-input');const text=String(input?.value||'').trim();
    if(!project||!chat||(!text&&!state.pendingAttachments.length)||state.busyAgent)return;
    if(!window.PocketDevNative){toast('Para usar sua assinatura ChatGPT, abra o Pocket Dev Studio pelo aplicativo Android Companion. O site no Chrome não executa o Codex local.','error');return;}
    await refreshCodexStatus();if(!state.codexStatus.authenticated){toast('Conecte primeiro sua conta ChatGPT nas Configurações.','error');return;}

    const projectId=project.id,chatId=chat.id;
    const previousMessages=(chat.messages||[]).slice(-8).map(message=>({role:message.role==='user'?'Usuário':'Assistente',text:String(message.text||'').slice(0,2500)}));
    const attachments=state.pendingAttachments.splice(0);const attachmentPaths=[];
    for(const attachment of attachments){
      const match=String(attachment.dataUrl||'').match(/^data:([^;,]+);base64,(.*)$/);if(!match)continue;
      const safeName=String(attachment.name||'imagem.png').split('/').pop().replace(/[^a-zA-Z0-9._-]/g,'_');
      const path=`.pds-chat-attachments/${Date.now()}_${uid().slice(2)}_${safeName}`;
      project.files[path]={binary:true,mime:match[1],content:match[2],size:attachment.size||0,updatedAt:Date.now()};attachmentPaths.push(path);
    }
    const userText=[text,...(attachmentPaths.length?['Imagens anexadas ao projeto para inspeção visual: '+attachmentPaths.join(', ')]:[])].filter(Boolean).join('\n\n');
    const userMessage={role:'user',text:userText,attachments:attachments.map(a=>({name:a.name,type:a.type,dataUrl:a.dataUrl,size:a.size})),createdAt:Date.now()};
    chat.messages.push(userMessage);chat.updatedAt=Date.now();if(chat.title==='Nova conversa'&&text)chat.title=text.slice(0,46);
    await dbPut(project);await refreshProjects();
    state.busyAgent=true;render();
    try{
      const latestBeforeSync=await dbGet(projectId);if(!latestBeforeSync)throw new Error('O projeto foi removido antes de iniciar a tarefa.');
      const files=Object.entries(latestBeforeSync.files||{}).map(([path,file])=>({path,binary:!!file.binary,mime:file.mime||mimeFor(path),content:String(file.content||'')}));
      const synced=await nativeInvoke('syncProject',{projectId,projectName:latestBeforeSync.name,files},120000);
      const threadPolicy=`dynamic-tools-readonly-v1:${chat.mode}`;
      let persistedProject=await dbGet(projectId);if(!persistedProject)throw new Error('O projeto deixou de existir durante a sincronização.');
      let persistedChat=(persistedProject.chats||[]).find(item=>item.id===chatId);if(!persistedChat)throw new Error('A conversa original não foi encontrada no projeto.');
      const policyChanged=persistedChat.nativeThreadPolicy!==threadPolicy;
      if(policyChanged&&persistedChat.nativeThreadId){persistedChat.nativeThreadId='';persistedChat.restoredTranscriptOnly=true;}
      if(policyChanged)persistedChat.nativeThreadPolicy=threadPolicy;
      const needsTranscriptContext=!!persistedChat.restoredTranscriptOnly||policyChanged||!persistedChat.nativeThreadId;
      const restoredContext=needsTranscriptContext&&previousMessages.length
        ?`Contexto recuperado de mensagens anteriores (o histórico é uma transcrição; não é a sessão nativa original):\n${previousMessages.map(item=>`${item.role}: ${item.text}`).join('\n\n').slice(-8000)}\n\nNovo pedido do usuário:\n${userText}`
        :userText;
      if(!persistedChat.nativeThreadId){
        const thread=await nativeInvoke('startThread',{projectId,chatId,mode:chat.mode,cwd:synced.cwd,dynamicTools:getCodexDynamicTools(chat.mode)},60000);
        const threadId=String(thread.threadId||'');if(!threadId)throw new Error('O Codex não retornou o identificador da conversa.');
        // Persist the thread-to-project mapping before turn/start. Dynamic tool calls
        // can arrive immediately after turn/start and must resolve to this project.
        persistedProject=await dbGet(projectId);if(!persistedProject)throw new Error('O projeto foi removido ao preparar a conversa do Codex.');
        persistedChat=(persistedProject.chats||[]).find(item=>item.id===chatId);if(!persistedChat)throw new Error('A conversa foi removida ao preparar o Codex.');
        persistedChat.nativeThreadId=threadId;persistedChat.nativeThreadPolicy=threadPolicy;persistedChat.restoredTranscriptOnly=false;
        persistedChat.updatedAt=Date.now();persistedProject.updatedAt=Date.now();
        await dbPut(persistedProject);await refreshProjects();
      }else if(persistedChat.restoredTranscriptOnly){
        persistedChat.restoredTranscriptOnly=false;await dbPut(persistedProject);await refreshProjects();
      }
      const result=await nativeInvoke('sendTurn',{projectId,chatId,threadId:persistedChat.nativeThreadId,cwd:synced.cwd,mode:chat.mode,text:restoredContext,imagePaths:attachmentPaths},300000);
      const answer=String(result.text||result.answer||'O Codex concluiu a tarefa sem retornar texto.');
      const latestAfterTurn=await dbGet(projectId);if(!latestAfterTurn)throw new Error('O projeto foi removido antes de salvar a resposta do Codex.');
      const finalChat=(latestAfterTurn.chats||[]).find(item=>item.id===chatId);if(!finalChat)throw new Error('A conversa foi removida antes de salvar a resposta do Codex.');
      finalChat.messages.push({role:'assistant',text:answer,createdAt:Date.now()});finalChat.updatedAt=Date.now();latestAfterTurn.updatedAt=Date.now();
      if(synced.skippedPaths?.length)finalChat.messages.push({role:'assistant',text:'Por segurança, estes arquivos não foram enviados ao ambiente local do Codex: '+synced.skippedPaths.join(', '),createdAt:Date.now()});
      // Always persist onto the latest IndexedDB snapshot. Dynamic tools may have
      // changed files during the turn; writing the pre-turn object here would undo them.
      await dbPut(latestAfterTurn);await refreshProjects();
    }catch(error){
      const message=`Não consegui concluir pelo Codex local: ${error.message||'erro desconhecido'}`;
      try{
        const latestAfterError=await dbGet(projectId);
        const failedChat=(latestAfterError?.chats||[]).find(item=>item.id===chatId);
        if(latestAfterError&&failedChat){failedChat.messages.push({role:'assistant',text:message,error:true,createdAt:Date.now()});failedChat.updatedAt=Date.now();latestAfterError.updatedAt=Date.now();await dbPut(latestAfterError);await refreshProjects();}
      }catch(saveError){toast(`Falha ao salvar o resultado: ${saveError.message||'erro de armazenamento'}`,'error');}
    }finally{state.busyAgent=false;state.pendingAttachments=[];render();}
  }
  async function handleAction(action){
    try{
      if(action==='new-project')return newProjectModal();
      if(action==='new-project-chat')return newProjectChatModal();
      if(action==='attach-chat-images'){document.getElementById('chat-image-input')?.click();return;}
      if(action==='send-chat')return sendProjectChat();
      if(action==='refresh-codex-status'){await refreshCodexStatus();render();toast(state.codexStatus.authenticated?'ChatGPT conectado ao Codex local.':state.codexStatus.message,'info');return;}
      if(action==='connect-chatgpt')return connectChatGPT();
      if(action==='logout-chatgpt'){await nativeInvoke('logoutChatGPT',{},30000);await refreshCodexStatus();render();toast('Sessão ChatGPT encerrada neste aparelho.');return;}
      if(action==='import-zip-into-project'){state.zipImportMode='merge';openModal('Importar ZIP para o projeto',`<div class="form-grid"><p>Escolha como os arquivos do ZIP serão extraídos.</p><div class="notice">${icon('info')}<div><strong>Mesclar:</strong> mantém os arquivos atuais e substitui somente os que tiverem o mesmo caminho.</div></div><div class="notice warning">${icon('alert')}<div><strong>Substituir tudo:</strong> remove os arquivos atuais que não estiverem no ZIP. Exporte um backup antes.</div></div><div class="field"><label for="zip-import-mode">Modo de extração</label><select id="zip-import-mode" name="mode"><option value="merge">Mesclar arquivos</option><option value="replace">Substituir conteúdo do projeto</option></select></div></div>`,async data=>{state.zipImportMode=data.get('mode')||'merge';document.getElementById('zip-input')?.click();},'Escolher ZIP');return;}
      if(action==='apply-sprite-grid'){state.spriteCols=Math.max(1,Math.min(32,Number(document.getElementById('sprite-cols')?.value)||1));state.spriteRows=Math.max(1,Math.min(32,Number(document.getElementById('sprite-rows')?.value)||1));render();return;}
      if(action==='toggle-sprite-animation'){const host=document.getElementById('sprite-animation-test');const frame=document.getElementById('sprite-animation-frame');if(host){host.classList.toggle('active');frame?.classList.toggle('playing',host.classList.contains('active'));}return;}
      if(action==='attach-selected-asset'){const project=currentProject();const path=state.selectedAsset;const file=project?.files?.[path];if(!file)return;let dataUrl=file.binary?`data:${file.mime||mimeFor(path)};base64,${file.content}`:`data:${file.mime||mimeFor(path)};base64,${btoa(unescape(encodeURIComponent(file.content||'')))}`;let type=file.mime||mimeFor(path);if(type==='image/svg+xml'){dataUrl=await convertImageDataUrl(dataUrl);type='image/png';}const attachmentSize=Math.round(dataUrl.length*.75);const pendingSize=state.pendingAttachments.reduce((sum,item)=>sum+(item.size||0),0);if(attachmentSize>4*1024*1024||pendingSize+attachmentSize>4*1024*1024)throw new Error('O total de imagens anexadas deve ficar abaixo de 4 MB.');if(state.pendingAttachments.length>=3)throw new Error('O limite é de 3 imagens por mensagem.');state.pendingAttachments.push({name:path,type,size:attachmentSize,dataUrl});if(!activeChat(project)){startNewChat(project,'conversation');await dbPut(project);await refreshProjects();}go('assistant',project.id);setTimeout(renderChatAttachments,80);return;}
      if(action==='open-preview-fullscreen'){const frame=document.getElementById('preview-frame');if(frame?.requestFullscreen)await frame.requestFullscreen();else toast('Tela cheia não está disponível neste navegador.','error');return;}
      if(action==='import-zip'){document.getElementById('zip-input')?.click();return;}
      if(action==='import-files'){document.getElementById('file-input')?.click();return;}
      if(action==='add-file')return addFileModal();
      if(action==='export-zip'){const project=currentProject();if(project)await exportProject(project);return;}
      if(action==='export-all'){await exportAll();return;}
      if(action==='save-editor')return saveEditor();
      if(action==='revert-editor')return revertEditor();
      if(action==='run-preview')return runPreview(true);
      if(action==='find-in-file')return findInFileModal();
      if(action==='search-project')return searchProjectModal();
      if(action==='clear-project-search')return clearProjectSearch();
      if(action==='rename-file')return renameFileModal();
      if(action==='delete-file')return deleteCurrentFile();
      if(action==='toggle-wrap'){state.editorWrap=!state.editorWrap;document.getElementById('code-editor')?.classList.toggle('wrapped',state.editorWrap);document.querySelector('[data-action=toggle-wrap]')?.classList.toggle('active',state.editorWrap);return;}
      if(action==='increase-font'){state.editorFont=Math.min(20,state.editorFont+1);const editor=document.getElementById('code-editor');if(editor)editor.style.fontSize=state.editorFont+'px';return;}
      if(action==='decrease-font'){state.editorFont=Math.max(11,state.editorFont-1);const editor=document.getElementById('code-editor');if(editor)editor.style.fontSize=state.editorFont+'px';return;}
      if(action==='toggle-focus'){state.focusMode=!state.focusMode;document.querySelector('.editor-page')?.classList.toggle('is-focused',state.focusMode);return;}
      if(action==='clear-preview-console'){state.previewErrors=[];setPreviewConsole();return;}
      if(action==='run-diagnostics'){render();toast('Verificação concluída.');return;}
      if(action==='delete-project'){
        const project=currentProject();if(!project)return;if(!confirm(`Excluir "${project.name}" deste aparelho? Exporte um ZIP antes se quiser guardar uma cópia.`))return;
        await dbDelete(project.id);await refreshProjects();state.currentProjectId=null;go('shelf');toast('Projeto excluído.');return;
      }
      if(action==='project-menu'){const project=currentProject();if(!project)return;openModal('Opções do projeto',`<div class="form-grid"><div class="notice">${icon('info')}<div>O projeto será mantido neste aparelho até você excluí-lo ou limpar os dados do navegador.</div></div><button class="button" type="button" data-modal-export>${icon('download')} Exportar ZIP</button><button class="button button-danger" type="button" data-modal-delete>${icon('trash')} Excluir projeto</button></div>`,async()=>{},'Fechar');const modal=document.querySelector('.modal-backdrop');modal?.querySelector('[data-modal-export]')?.addEventListener('click',()=>exportProject(project));modal?.querySelector('[data-modal-delete]')?.addEventListener('click',()=>{modal.remove();handleAction('delete-project');});}
    }catch(error){console.error(error);toast(error.message||'Ocorreu um erro inesperado.','error');}
  }

  APP.addEventListener('click',async event=>{
    const action=event.target.closest('[data-action]');if(action){event.preventDefault();if(action.dataset.action==='restore-history'){const project=currentProject();if(project)await restoreHistoryEntry(project,action.dataset.historyId);return;}await handleAction(action.dataset.action);return;}
    const openAssistant=event.target.closest('[data-open-assistant-project]');if(openAssistant){state.currentProjectId=openAssistant.dataset.openAssistantProject;state.currentChatId=null;go('assistant',state.currentProjectId);return;}
    const asset=event.target.closest('[data-asset]');if(asset){state.selectedAsset=asset.dataset.asset;render();return;}
    const mode=event.target.closest('[data-set-chat-mode]');if(mode){const project=currentProject();const chat=activeChat(project);if(chat){chat.mode=mode.dataset.setChatMode;chat.updatedAt=Date.now();dbPut(project).then(refreshProjects).then(render);}return;}
    const removeAttachment=event.target.closest('[data-remove-chat-attachment]');if(removeAttachment){state.pendingAttachments.splice(Number(removeAttachment.dataset.removeChatAttachment),1);renderChatAttachments();return;}
    const open=event.target.closest('[data-open]');if(open){go('overview',open.dataset.open);return;}
    const goBtn=event.target.closest('[data-go]');if(goBtn){const target=goBtn.dataset.go;if(target.startsWith('project-')){if(!state.currentProjectId){toast('Abra um projeto primeiro.','error');return;}go(target.replace('project-',''),state.currentProjectId);}else go(target);return;}
    const tab=event.target.closest('[data-project-tab]');if(tab){go(tab.dataset.projectTab,state.currentProjectId);return;}
    const file=event.target.closest('[data-file]');if(file){state.selectedFile=file.dataset.file;go('editor',state.currentProjectId);return;}
  });
  APP.addEventListener('input',event=>{
    if(event.target.id==='code-editor'){state.editorDirty=true;updateEditorMetrics();scheduleAutosave();}
    if(event.target.id==='file-search'){state.fileQuery=event.target.value;const project=currentProject();const host=document.getElementById('file-list-container');if(project&&host)host.innerHTML=fileList(project.files||{},state.selectedFile,state.fileQuery);}
    if(event.target.id==='chat-input'&&event.target.value.length>12000)event.target.value=event.target.value.slice(0,12000);
  });
  APP.addEventListener('scroll',event=>{if(event.target.id==='code-editor'){const gutter=document.getElementById('editor-lines');if(gutter)gutter.scrollTop=event.target.scrollTop;}},true);
  APP.addEventListener('click',event=>{const searchResult=event.target.closest('[data-search-result]');if(searchResult){state.selectedFile=searchResult.dataset.searchResult;state.pendingCursorLine=Number(searchResult.dataset.searchLine||1);go('editor',state.currentProjectId);}});
  APP.addEventListener('keydown',event=>{
    if(event.target.id==='code-editor'){
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='s'){event.preventDefault();clearTimeout(state.autosaveTimer);saveEditor();return;}
      if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='f'){event.preventDefault();findInFileModal();return;}
      if(event.key==='Tab'){event.preventDefault();const el=event.target;const start=el.selectionStart;el.setRangeText('  ',start,el.selectionEnd,'end');el.dispatchEvent(new Event('input',{bubbles:true}));}
    }
    if(event.target.id==='file-search'&&event.key==='/'){event.preventDefault();}
    if(event.target.id==='chat-input'&&event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();sendProjectChat();}
  });
  APP.addEventListener('keyup',event=>{if(event.target.id==='code-editor')updateEditorMetrics();});
  APP.addEventListener('change',event=>{
    if(event.target.id==='preview-device'){state.previewDevice=event.target.value;const wrap=document.querySelector('.preview-frame-wrap');if(wrap)wrap.className=`preview-frame-wrap device-${state.previewDevice}`;}
    if(event.target.id==='zip-input'&&event.target.files?.[0]){importZip(event.target.files[0],state.zipImportMode).catch(error=>toast(error.message,'error')).finally(()=>{event.target.value='';state.zipImportMode='new';});}
    if(event.target.id==='chat-select'){const project=currentProject();state.currentChatId=event.target.value;render();}
    if(event.target.id==='chat-image-input'&&event.target.files?.length){addChatImages(event.target.files).catch(error=>toast(error.message,'error')).finally(()=>event.target.value='');}
    if(event.target.id==='asset-inspect-image'){/* image load is handled below */}
    if(event.target.id==='file-input'&&event.target.files?.length){importIndividualFiles(event.target.files).catch(error=>toast(error.message,'error')).finally(()=>event.target.value='');}
  });
  window.addEventListener('message',event=>{if(!event.data||event.data.type!=='pds-preview-log')return;state.previewErrors.push({level:event.data.level==='warning'?'warning':'error',message:event.data.message||'Erro sem descrição'});if(state.previewErrors.length>80)state.previewErrors.shift();if(document.getElementById('preview-console-list'))setPreviewConsole();});
  window.addEventListener('pds-codex-event',event=>{
    const detail=event.detail||{};
    if(detail.type==='turn-progress'&&detail.text){
      const host=document.getElementById('chat-messages');
      if(host){let progress=document.getElementById('codex-live-progress');if(!progress){progress=document.createElement('div');progress.id='codex-live-progress';progress.className='chat-message assistant';progress.innerHTML='<div class="chat-message-label">Codex · trabalhando</div><div class="chat-bubble"></div>';host.appendChild(progress);}const bubble=progress.querySelector('.chat-bubble');bubble.textContent=(bubble.textContent||'')+detail.text;host.scrollTop=host.scrollHeight;}
    }
    if(detail.type==='dynamic-tool-call'){
      const params=detail.params||{};
      const threadId=String(params.threadId||'');
      const project=state.projects.find(candidate=>(candidate.chats||[]).some(chat=>chat.nativeThreadId===threadId));
      let args=params.arguments||{};
      if(typeof args==='string'){try{args=JSON.parse(args);}catch{args={};}}
      const execute=project?executeAgentTool(project,String(params.tool||''),args):Promise.reject(new Error('Não foi possível associar a ferramenta ao projeto original. A chamada foi bloqueada.'));
      Promise.resolve(execute).then(result=>
        nativeInvoke('respondToolCall',{requestId:detail.requestId,success:true,contentItems:[{type:'inputText',text:JSON.stringify(result)}]},30000)
      ).catch(error=>nativeInvoke('respondToolCall',{requestId:detail.requestId,success:false,contentItems:[{type:'inputText',text:JSON.stringify({error:error.message||'Falha ao executar ferramenta no Pocket Dev Studio.'})}]},30000).catch(replyError=>toast(replyError.message,'error')));
    }
    if(detail.type==='permission-blocked'||detail.type==='direct-file-change-blocked')toast('Uma tentativa de alteração fora da revisão do Pocket Dev Studio foi bloqueada. Use as ferramentas de edição com aprovação.','warning');
    if(detail.type==='codex-process-exited')toast('O processo local do Codex foi encerrado. Verifique o status antes de iniciar outra tarefa.','error');
    if(detail.type==='approval-required'){
      const isFile=detail.method==='item/fileChange/requestApproval';
      const title=isFile?'O Codex quer alterar arquivos':'O Codex quer executar um comando';
      const params=detail.params||{};
      const summary=params.reason||params.command||params.networkApprovalContext?.host||'O Codex solicitou uma permissão para continuar.';
      approvalDialog(title,params.cwd||params.grantRoot||'Projeto atual',String(summary),JSON.stringify(params,null,2),'Autorizar')
        .then(approved=>nativeInvoke('respondApproval',{requestId:detail.requestId,decision:approved?'accept':'decline'}))
        .catch(error=>toast(error.message,'error'));
    }
    if(detail.type==='login-completed'){refreshCodexStatus().then(render);if(detail.success)toast('Login ChatGPT concluído.','success');else toast(detail.error||'O login ChatGPT não foi concluído.','error');}
    if(detail.type==='account-updated')refreshCodexStatus().then(render);
    if(detail.type==='codex-error')toast(detail.message||'O Codex encontrou um erro.','error');
  });
  window.addEventListener('hashchange',()=>{
    if(state.editorDirty){
      const nextHash=location.hash;clearTimeout(state.autosaveTimer);
      saveEditor(true).then(()=>{state.lastHash=nextHash;render();}).catch(()=>{if(state.lastHash)location.hash=state.lastHash;});
      return;
    }
    state.lastHash=location.hash;render();
  });
  window.addEventListener('keydown',event=>{if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey){const target=event.target;if(target&&(target.tagName==='INPUT'||target.tagName==='TEXTAREA'||target.isContentEditable))return;const search=document.getElementById('file-search');if(search){event.preventDefault();search.focus();}}});
  window.addEventListener('beforeunload',event=>{if(state.editorDirty){event.preventDefault();event.returnValue='';}});

  async function init(){
    try{
      if(!('indexedDB' in window))throw new Error('Este navegador não oferece armazenamento local compatível.');
      await refreshProjects();
      await refreshCodexStatus();
      if(!location.hash)location.hash='#/shelf';
      state.lastHash=location.hash;
      render();
      if('serviceWorker' in navigator && location.hostname!=='appassets.androidplatform.net' && (location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Service worker não registrado:',error));
    }catch(error){APP.innerHTML=`<div class="error-page"><div class="error-card"><div class="brand-mark">p</div><p class="eyebrow">POCKET DEV STUDIO</p><h1>Não foi possível iniciar.</h1><p>${esc(error.message)}</p><p>Abra este projeto por HTTPS ou localhost e tente novamente.</p></div></div>`;}
  }
  init();
})();
