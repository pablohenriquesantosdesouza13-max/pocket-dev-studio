const test = require('node:test');
const assert = require('node:assert/strict');
const backup = require('../web/js/pds-backup.js');
const JSZip = require('../web/vendor/jszip.min.js');

test('safePath accepts portable nested project paths', () => {
  assert.equal(backup.safePath('src/game/player.js'), 'src/game/player.js');
  assert.equal(backup.safePath('./index.html'), 'index.html');
  assert.equal(backup.safePath('assets/sprite idle.png'), 'assets/sprite idle.png');
});

test('safePath rejects traversal, absolute, device and control paths', () => {
  for (const path of ['../secret.txt', 'a/../../secret', '/etc/passwd', 'C:\\Windows\\win.ini', 'CON.txt', 'bad:name.js', 'line\nfeed.txt', 'folder//file.js', 'trailing.', '__proto__', 'assets/constructor', 'prototype/manifest.json']) {
    assert.equal(backup.safePath(path), '', `expected rejection for ${JSON.stringify(path)}`);
  }
});

test('duplicate project names still receive unique archive folders', () => {
  const projects = [
    { id: 'p_aaa', name: 'Meu Jogo', files: {} },
    { id: 'p_bbb', name: 'Meu Jogo', files: {} }
  ];
  const manifest = backup.createManifest(projects, 1234);
  assert.notEqual(manifest.projects[0].folder, manifest.projects[1].folder);
  assert.equal(manifest.projects[0].folder.startsWith('p001-meu-jogo-'), true);
  assert.equal(manifest.projects[1].folder.startsWith('p002-meu-jogo-'), true);
});

test('manifest round-trip retains project files, chats and history metadata', () => {
  const source = [{
    id: 'p_abc123', name: 'Space Survivor', description: 'Jogo', createdAt: 100, updatedAt: 200,
    source: 'local', files: { 'index.html': { content: '<h1>ok</h1>', binary: false, mime: 'text/html' } },
    chats: [{ id: 'c1', title: 'Conversa', messages: [{ role: 'user', text: 'Olá' }] }],
    history: [{ id: 'h1', action: 'Arquivo atualizado', before: {} }]
  }];
  const manifest = backup.createManifest(source, 300);
  const restored = backup.validateManifest(JSON.parse(JSON.stringify(manifest)));
  assert.equal(restored.projects[0].files[0].archivePath, `projects/${manifest.projects[0].folder}/index.html`);
  assert.equal(restored.projects[0].chats[0].messages[0].text, 'Olá');
  assert.equal(restored.projects[0].history[0].action, 'Arquivo atualizado');
});

test('manifest rejects archive-path traversal and duplicate files', () => {
  const base = backup.createManifest([{ id: 'p_a', name: 'Teste', files: { 'index.html': { content: '', binary: false } } }], 1);
  const traversal = JSON.parse(JSON.stringify(base));
  traversal.projects[0].files[0].archivePath = '../../outside.txt';
  assert.throws(() => backup.validateManifest(traversal), /fora da pasta/);
  const duplicate = JSON.parse(JSON.stringify(base));
  duplicate.projects[0].files.push({ ...duplicate.projects[0].files[0] });
  assert.throws(() => backup.validateManifest(duplicate), /duplicado/);
});

test('manifest rejects invalid chats/history instead of crashing during restore', () => {
  const base = backup.createManifest([{ id: 'p_a', name: 'Teste', files: {}, chats: [{ id: 'c1', messages: [] }] }], 1);
  const invalid = JSON.parse(JSON.stringify(base));
  invalid.projects[0].chats = [null];
  assert.throws(() => backup.validateManifest(invalid), /conversa .* inválida/);
});

test('manifest enforces project and file-count limits', () => {
  assert.throws(() => backup.createManifest(Array.from({ length: 101 }, (_, i) => ({ id: `p${i}`, name: 'P', files: {} }))), /100 projetos/);
  const huge = { id: 'p1', name: 'P', files: {} };
  for (let i = 0; i < 2501; i++) huge.files[`file-${i}.txt`] = { content: '', binary: false };
  assert.throws(() => backup.createManifest([huge]), /2.500 arquivos/);
});


test('createManifest does not silently discard conversations or history beyond limits', () => {
  const chats = Array.from({ length: 101 }, (_, i) => ({ id: `c${i}`, messages: [] }));
  assert.throws(() => backup.createManifest([{ id: 'p1', name: 'P', files: {}, chats }]), /100 conversas/);
  const history = Array.from({ length: 31 }, (_, i) => ({ id: `h${i}` }));
  assert.throws(() => backup.createManifest([{ id: 'p1', name: 'P', files: {}, history }]), /30 registros de histórico/);
});

test('manifest validates message objects, attachment caps and backup file references', () => {
  const withBadMessage = backup.createManifest([{ id: 'p1', name: 'P', files: {}, chats: [{ id: 'c1', messages: [{ role: 'user', text: 'ok' }] }] }], 1);
  const badMessage = JSON.parse(JSON.stringify(withBadMessage));
  badMessage.projects[0].chats[0].messages = [null];
  assert.throws(() => backup.validateManifest(badMessage), /Mensagem inválida/);

  assert.throws(() => backup.createManifest([{ id: 'p1', name: 'P', files: {}, chats: [{ id: 'c1', messages: [{ role: 'user', attachments: [{ backupFilePath: 'assets/missing.png' }] }] }] }], 1), /não existe, não é imagem compatível ou não é binário/);

  assert.throws(() => backup.createManifest([{ id: 'p1', name: 'P', files: { 'assets/note.txt': { content: 'x', binary: false } }, chats: [{ id: 'c1', messages: [{ role: 'user', attachments: [{ backupFilePath: 'assets/note.txt' }] }] }] }], 1), /não existe, não é imagem compatível ou não é binário/);
});


test('hasFilePathConflict rejects case-only and file/directory collisions', () => {
  assert.equal(backup.hasFilePathConflict({ 'src/app.js': {} }, 'src'), true);
  assert.equal(backup.hasFilePathConflict({ 'src': {} }, 'src/app.js'), true);
  assert.equal(backup.hasFilePathConflict({ 'Readme.md': {} }, 'README.md'), true);
  assert.equal(backup.hasFilePathConflict({ 'src/app.js': {} }, 'src/app.js'), false);
  assert.equal(backup.hasFilePathConflict({ 'src/app.js': {} }, 'src/main.js'), false);
  assert.equal(backup.hasFilePathConflict({ 'src/app.js': {} }, 'src'), true);
  assert.equal(backup.hasFilePathConflict({ 'src/app.js': {}, 'src/main.js': {} }, 'app.js', 'src/app.js'), false);
});


test('createManifest rejects file/directory and case-only path collisions', () => {
  assert.throws(() => backup.createManifest([{
    id: 'p1', name: 'P', files: {
      'src': { content: 'file', binary: false },
      'src/app.js': { content: 'child', binary: false }
    }
  }]), /caminhos de arquivo conflitantes/);
  assert.throws(() => backup.createManifest([{
    id: 'p1', name: 'P', files: {
      'Readme.md': { content: 'one', binary: false },
      'README.md': { content: 'two', binary: false }
    }
  }]), /caminhos de arquivo conflitantes/);
});

test('validateManifest rejects file/directory collisions from untrusted archives', () => {
  const base = backup.createManifest([{
    id: 'p1', name: 'P', files: { 'index.html': { content: '', binary: false } }
  }], 1);
  const collision = JSON.parse(JSON.stringify(base));
  const folder = collision.projects[0].folder;
  collision.projects[0].files.push({
    path: 'index.html/assets.css', binary: false, mime: 'text/css',
    archivePath: `projects/${folder}/index.html/assets.css`
  });
  assert.throws(() => backup.validateManifest(collision), /conflit/);
});


test('manifest accepts only supported image attachments and matching MIME metadata', () => {
  assert.throws(() => backup.createManifest([{
    id: 'p1', name: 'P', files: { 'uploads/payload.bin': { content: 'AAAA', binary: true, mime: 'application/octet-stream' } },
    chats: [{ id: 'c1', messages: [{ role: 'user', attachments: [{ name: 'payload.bin', type: 'application/octet-stream', size: 4, backupFilePath: 'uploads/payload.bin' }] }] }]
  }]), /imagem compatível/);
  assert.throws(() => backup.createManifest([{
    id: 'p1', name: 'P', files: { 'uploads/image.png': { content: 'AAAA', binary: true, mime: 'image/png' } },
    chats: [{ id: 'c1', messages: [{ role: 'user', attachments: [{ name: 'image.png', type: 'image/jpeg', size: 4, backupFilePath: 'uploads/image.png' }] }] }]
  }]), /não corresponde/);
});




test('complete backup enforces the same 10,000-file total limit on export and restore', () => {
  const projects = Array.from({ length: 5 }, (_, projectIndex) => {
    const files = {};
    for (let index = 0; index < 2001; index++) files[`file-${projectIndex}-${index}.txt`] = { content: '', binary: false };
    return { id: `p${projectIndex}`, name: `P${projectIndex}`, files };
  });
  assert.throws(() => backup.createManifest(projects), /limite total de 10.000 arquivos/);

  const base = backup.createManifest([{ id: 'p1', name: 'P', files: {} }], 1);
  const oversized = JSON.parse(JSON.stringify(base));
  oversized.projects[0].files = Array.from({ length: 10001 }, (_, index) => ({
    path: `f${index}.txt`, binary: false, mime: 'text/plain',
    archivePath: `projects/${oversized.projects[0].folder}/f${index}.txt`
  }));
  assert.throws(() => backup.validateManifest(oversized), /limite total de 10.000 arquivos/);
});


test('vendored JSZip archive round-trips manifest, text and binary project files', async () => {
  const imageBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 1, 2, 3]);
  const project = {
    id: 'p_zip_01', name: 'Archive round-trip', description: 'integration',
    files: {
      'index.html': { content: '<h1>ready</h1>', binary: false, mime: 'text/html' },
      'assets/test.png': { content: imageBytes.toString('base64'), binary: true, mime: 'image/png' }
    },
    chats: [{ id: 'chat-1', messages: [{ role: 'user', text: 'image attached', attachments: [{ name: 'test.png', type: 'image/png', size: imageBytes.length, backupFilePath: 'assets/test.png' }] }] }],
    history: [{ id: 'history-1', action: 'created' }]
  };
  const manifest = backup.createManifest([project], 123456);
  const zip = new JSZip();
  zip.file('pocket-dev-studio-backup.json', JSON.stringify(manifest));
  zip.file(`projects/${manifest.projects[0].folder}/index.html`, project.files['index.html'].content);
  zip.file(`projects/${manifest.projects[0].folder}/assets/test.png`, imageBytes);
  const archiveBytes = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const loaded = await JSZip.loadAsync(archiveBytes, { checkCRC32: false });
  const restoredManifest = backup.validateManifest(JSON.parse(await loaded.file('pocket-dev-studio-backup.json').async('string')));
  const textFile = await loaded.file(restoredManifest.projects[0].files[0].archivePath).async('string');
  const binaryFile = await loaded.file(restoredManifest.projects[0].files[1].archivePath).async('nodebuffer');
  assert.equal(textFile, '<h1>ready</h1>');
  assert.deepEqual(binaryFile, imageBytes);
  assert.equal(restoredManifest.projects[0].chats[0].messages[0].attachments[0].backupFilePath, 'assets/test.png');
  assert.equal(restoredManifest.projects[0].history[0].action, 'created');
});
