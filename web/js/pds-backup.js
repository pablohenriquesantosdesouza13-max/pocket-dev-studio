/* Pocket Dev Studio backup helpers — format v1. Kept dependency-free for browser and Node tests. */
(function (root) {
  'use strict';

  const FORMAT = 'pocket-dev-studio-backup';
  const SCHEMA_VERSION = 1;
  const MAX_PROJECTS = 100;
  const MAX_FILES_PER_PROJECT = 2500;
  const MAX_FILES_TOTAL = 10000;
  const MAX_CHATS_PER_PROJECT = 100;
  const MAX_HISTORY_PER_PROJECT = 30;

  function safePath(value) {
    const raw = String(value ?? '').replace(/\\/g, '/');
    if (!raw || raw.length > 240 || raw.startsWith('/') || raw.includes('\0')) return '';
    const parts = raw.split('/').filter((part) => part !== '.');
    if (!parts.length || parts.length > 20) return '';
    for (const part of parts) {
      if (!part || part === '..' || part.length > 120) return '';
      if (['__proto__', 'prototype', 'constructor'].includes(part.toLowerCase())) return '';
      if (/[<>:"|?*\u0000-\u001f\u007f]/.test(part) || /[. ]$/.test(part)) return '';
      if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i.test(part)) return '';
    }
    return parts.join('/');
  }

  function hasFilePathConflict(files, path, ignorePath = null) {
    const normalized = String(path || '').toLocaleLowerCase('en-US');
    if (!normalized) return true;
    const keys = Object.keys(files || {});
    for (const existing of keys) {
      if (existing === ignorePath || existing === path) continue;
      const candidate = existing.toLocaleLowerCase('en-US');
      if (candidate === normalized || candidate.startsWith(`${normalized}/`)) return true;
    }
    const parts = normalized.split('/');
    let prefix = '';
    for (let index = 0; index < parts.length - 1; index++) {
      prefix = prefix ? `${prefix}/${parts[index]}` : parts[index];
      if (keys.some(existing => existing !== ignorePath && existing.toLocaleLowerCase('en-US') === prefix)) return true;
    }
    return false;
  }

  function projectFolder(project, index) {
    const slug = String(project?.name || 'projeto')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'projeto';
    const id = String(project?.id || `project-${index + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(-32) || `project-${index + 1}`;
    return `p${String(index + 1).padStart(3, '0')}-${slug}-${id}`;
  }

  function cloneJson(value, label) {
    try { return JSON.parse(JSON.stringify(value)); }
    catch { throw new Error(`${label} não pode ser serializado no backup.`); }
  }

  function validateChat(chat, projectLabel, index, fileIndex = null) {
    if (!chat || typeof chat !== 'object' || Array.isArray(chat)) {
      throw new Error(`A conversa ${index + 1} do projeto ${projectLabel} é inválida.`);
    }
    const messages = chat.messages == null ? [] : chat.messages;
    if (!Array.isArray(messages) || messages.length > 500) {
      throw new Error(`A conversa ${index + 1} do projeto ${projectLabel} excede o limite de 500 mensagens ou tem formato inválido.`);
    }
    for (let messageIndex = 0; messageIndex < messages.length; messageIndex++) {
      const message = messages[messageIndex];
      if (!message || typeof message !== 'object' || Array.isArray(message)) {
        throw new Error(`Mensagem inválida na conversa ${index + 1} do projeto ${projectLabel}.`);
      }
      if (message.role != null && !['user', 'assistant', 'system'].includes(message.role)) {
        throw new Error(`Papel de mensagem inválido na conversa ${index + 1} do projeto ${projectLabel}.`);
      }
      if (message.text != null && typeof message.text !== 'string') {
        throw new Error(`Texto de mensagem inválido na conversa ${index + 1} do projeto ${projectLabel}.`);
      }
      if (message.attachments != null && !Array.isArray(message.attachments)) {
        throw new Error(`Anexos inválidos na conversa ${index + 1} do projeto ${projectLabel}.`);
      }
      const attachments = message.attachments || [];
      if (attachments.length > 3) {
        throw new Error(`Uma mensagem da conversa ${index + 1} excede o limite de 3 imagens.`);
      }
      for (const attachment of attachments) {
        if (!attachment || typeof attachment !== 'object' || Array.isArray(attachment)) {
          throw new Error(`Anexo inválido na conversa ${index + 1} do projeto ${projectLabel}.`);
        }
        if (attachment.dataUrl != null) {
          if (typeof attachment.dataUrl !== 'string' || attachment.dataUrl.length > 6 * 1024 * 1024 || !/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(attachment.dataUrl)) {
            throw new Error(`Imagem anexada inválida ou acima do limite na conversa ${index + 1}.`);
          }
        } else if (attachment.backupFilePath != null) {
          const path = safePath(attachment.backupFilePath);
          if (!path || path !== attachment.backupFilePath) {
            throw new Error(`Referência de anexo inválida na conversa ${index + 1}.`);
          }
          const referencedFile = fileIndex?.get(path);
          if (fileIndex && (!referencedFile || !referencedFile.binary || !/^image\/(?:png|jpe?g|webp|gif)$/i.test(referencedFile.mime))) {
            throw new Error(`O arquivo do anexo ${path} não existe, não é imagem compatível ou não é binário no backup.`);
          }
          if (referencedFile && attachment.type != null && String(attachment.type).toLowerCase() !== referencedFile.mime.toLowerCase()) {
            throw new Error(`O tipo do anexo ${path} não corresponde ao arquivo do backup.`);
          }
        } else {
          throw new Error(`Anexo sem dados ou referência no backup da conversa ${index + 1}.`);
        }
        if (attachment.size != null && (!Number.isFinite(Number(attachment.size)) || Number(attachment.size) < 0 || Number(attachment.size) > 4 * 1024 * 1024)) {
          throw new Error(`Tamanho de anexo inválido na conversa ${index + 1}.`);
        }
      }
    }
    return cloneJson(chat, `A conversa ${index + 1} do projeto ${projectLabel}`);
  }

  function createManifest(projects, exportedAt = Date.now()) {
    if (!Array.isArray(projects) || projects.length < 1 || projects.length > MAX_PROJECTS) {
      throw new Error(`O backup deve conter entre 1 e ${MAX_PROJECTS} projetos.`);
    }
    const timestamp = Number(exportedAt) || Date.now();
    let totalFiles = 0;
    const manifest = {
      format: FORMAT,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: timestamp,
      projects: projects.map((project, index) => {
        if (!project || typeof project !== 'object' || Array.isArray(project)) {
          throw new Error(`Dados inválidos no projeto ${index + 1}.`);
        }
        const folder = projectFolder(project, index);
        const sourceFiles = project.files && typeof project.files === 'object' && !Array.isArray(project.files) ? project.files : {};
        const paths = Object.keys(sourceFiles);
        totalFiles += paths.length;
        if (totalFiles > MAX_FILES_TOTAL) throw new Error(`O backup excede o limite total de ${MAX_FILES_TOTAL.toLocaleString('pt-BR')} arquivos.`);
        if (paths.length > MAX_FILES_PER_PROJECT) {
          throw new Error(`O projeto "${project.name || 'sem nome'}" excede ${MAX_FILES_PER_PROJECT.toLocaleString('pt-BR')} arquivos.`);
        }
        const fileIndex = new Map();
        const files = paths.map((path) => {
          const normalized = safePath(path);
          if (!normalized || normalized !== path) throw new Error(`Caminho inválido no projeto "${project.name || 'sem nome'}": ${path}`);
          if (hasFilePathConflict(sourceFiles, normalized)) throw new Error(`O projeto "${project.name || 'sem nome'}" contém caminhos de arquivo conflitantes: ${path}`);
          const file = sourceFiles[path];
          if (!file || typeof file !== 'object' || Array.isArray(file)) throw new Error(`Metadados inválidos para o arquivo ${path}.`);
          const item = { path: normalized, binary: !!file.binary, mime: String(file.mime || 'application/octet-stream').slice(0, 200), archivePath: `projects/${folder}/${normalized}` };
          fileIndex.set(normalized, item);
          return item;
        });
        const rawChats = project.chats == null ? [] : project.chats;
        const rawHistory = project.history == null ? [] : project.history;
        if (!Array.isArray(rawChats) || rawChats.length > MAX_CHATS_PER_PROJECT) {
          throw new Error(`O projeto "${project.name || 'sem nome'}" excede o limite de ${MAX_CHATS_PER_PROJECT} conversas.`);
        }
        if (!Array.isArray(rawHistory) || rawHistory.length > MAX_HISTORY_PER_PROJECT) {
          throw new Error(`O projeto "${project.name || 'sem nome'}" excede o limite de ${MAX_HISTORY_PER_PROJECT} registros de histórico.`);
        }
        const chats = rawChats.map((chat, chatIndex) => validateChat(chat, project.name || index + 1, chatIndex, fileIndex));
        const history = rawHistory.map((entry, historyIndex) => {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error(`Registro ${historyIndex + 1} de histórico inválido no projeto ${project.name || index + 1}.`);
          return cloneJson(entry, `O histórico do projeto ${project.name || index + 1}`);
        });
        return {
          folder,
          name: String(project.name || 'Projeto sem nome').slice(0, 120),
          description: String(project.description || '').slice(0, 500),
          createdAt: Number(project.createdAt) || timestamp,
          updatedAt: Number(project.updatedAt) || timestamp,
          source: String(project.source || 'local').slice(0, 80),
          chats,
          history,
          files
        };
      })
    };
    return validateManifest(manifest);
  }

  function validateManifest(manifest) {
    if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) throw new Error('Manifesto de backup inválido.');
    if (manifest.format !== FORMAT) throw new Error('Este ZIP não é um backup completo do Pocket Dev Studio.');
    if (manifest.schemaVersion !== SCHEMA_VERSION) throw new Error(`Versão de backup não compatível: ${manifest.schemaVersion ?? 'desconhecida'}.`);
    if (!Array.isArray(manifest.projects) || manifest.projects.length < 1 || manifest.projects.length > MAX_PROJECTS) {
      throw new Error(`O backup deve conter entre 1 e ${MAX_PROJECTS} projetos.`);
    }
    const folders = new Set();
    let totalFiles = 0;
    return {
      format: FORMAT,
      schemaVersion: SCHEMA_VERSION,
      exportedAt: Number(manifest.exportedAt) || 0,
      projects: manifest.projects.map((project, index) => {
        if (!project || typeof project !== 'object' || Array.isArray(project)) throw new Error(`Metadados inválidos no projeto ${index + 1}.`);
        const folder = String(project.folder || '');
        if (!/^p\d{3}-[a-z0-9-]+-[a-zA-Z0-9_-]{1,32}$/.test(folder) || folders.has(folder)) {
          throw new Error(`Identificador de pasta inválido ou duplicado no projeto ${index + 1}.`);
        }
        folders.add(folder);
        const files = Array.isArray(project.files) ? project.files : [];
        totalFiles += files.length;
        if (totalFiles > MAX_FILES_TOTAL) throw new Error(`O backup excede o limite total de ${MAX_FILES_TOTAL.toLocaleString('pt-BR')} arquivos.`);
        if (files.length > MAX_FILES_PER_PROJECT) throw new Error(`O projeto ${project.name || index + 1} excede o limite de arquivos.`);
        const paths = new Set();
        const fileIndex = new Map();
        const seenFilePaths = {};
        const normalizedFiles = files.map((file) => {
          if (!file || typeof file !== 'object' || Array.isArray(file)) throw new Error(`Metadado de arquivo inválido no projeto ${project.name || index + 1}.`);
          const path = safePath(file.path);
          if (!path || path !== file.path || paths.has(path) || hasFilePathConflict(seenFilePaths, path)) throw new Error(`Caminho de arquivo inválido, duplicado ou conflitante: ${file.path}`);
          paths.add(path);
          seenFilePaths[path] = true;
          const expectedArchivePath = `projects/${folder}/${path}`;
          if (file.archivePath !== expectedArchivePath) throw new Error(`Referência de arquivo fora da pasta do projeto: ${path}`);
          const normalized = { path, binary: !!file.binary, mime: String(file.mime || 'application/octet-stream').slice(0, 200), archivePath: expectedArchivePath };
          fileIndex.set(path, normalized);
          return normalized;
        });
        const chats = Array.isArray(project.chats) ? project.chats : [];
        const history = Array.isArray(project.history) ? project.history : [];
        if (chats.length > MAX_CHATS_PER_PROJECT) throw new Error(`O projeto ${project.name || index + 1} excede o limite de conversas.`);
        if (history.length > MAX_HISTORY_PER_PROJECT) throw new Error(`O projeto ${project.name || index + 1} excede o limite de histórico.`);
        const normalizedChats = chats.map((chat, chatIndex) => validateChat(chat, project.name || index + 1, chatIndex, fileIndex));
        const normalizedHistory = history.map((entry, historyIndex) => {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new Error(`O projeto ${project.name || index + 1} contém metadados de histórico inválidos.`);
          return cloneJson(entry, `O histórico do projeto ${project.name || index + 1}`);
        });
        return {
          folder,
          name: String(project.name || 'Projeto restaurado').slice(0, 120),
          description: String(project.description || '').slice(0, 500),
          createdAt: Number(project.createdAt) || Date.now(),
          updatedAt: Number(project.updatedAt) || Date.now(),
          source: String(project.source || 'backup').slice(0, 80),
          chats: normalizedChats,
          history: normalizedHistory,
          files: normalizedFiles
        };
      })
    };
  }

  const api = { FORMAT, SCHEMA_VERSION, MAX_PROJECTS, MAX_FILES_PER_PROJECT, MAX_FILES_TOTAL, safePath, hasFilePathConflict, projectFolder, createManifest, validateManifest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.PDSBackup = api;
})(typeof window !== 'undefined' ? window : globalThis);
