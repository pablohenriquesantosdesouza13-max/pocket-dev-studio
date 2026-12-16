# Pocket Dev Studio — versão 3.3.5-alpha

Estúdio mobile-first para organizar projetos, editar arquivos, visualizar aplicações e conectar o Codex local pelo Companion Android.

## Funcionalidades da PWA

- Estante de projetos, editor, prévia, diagnóstico e biblioteca de imagens/sprites.
- ZIP individual para transportar os arquivos de um projeto.
- **Backup completo** da estante: projetos, arquivos, conversas, histórico e anexos de imagem em formato suportado.
- Restauração dos backups completos por transação única no IndexedDB. Threads nativas não são transferidas entre aparelhos; o histórico é preservado como contexto de conversa restaurado.
- Validação centralizada de caminhos para editor, importação e ferramentas do agente, com bloqueio de traversal, nomes reservados e propriedades especiais de objetos.
- Limites uniformes do backup: até 100 projetos, 2.500 arquivos por projeto, 10.000 arquivos no total, 25 MB por arquivo e 150 MB de arquivos descompactados. Conversas e histórico também têm limites explícitos para impedir truncamento silencioso.

## Integração Codex prevista

- A integração principal usa Codex App Server local, com login oficial ChatGPT por código de dispositivo (`account/login/start`, `type: chatgptDeviceCode`), sem chave OpenAI API.
- O Android Companion incorpora a PWA a partir desta pasta `web/` dentro do APK via Gradle e fornece a ponte local para o App Server. A versão Web publicada na HostGator continua independente.
- Conversas recebem ferramentas de leitura; agentes recebem ferramentas de criação/edição/renomeação/exclusão.
- Cada mutação via agente passa por um painel de revisão no PWA antes de alterar o projeto. Mudanças aprovadas são serializadas por projeto.
- O filesystem visto pelo Codex permanece em sandbox `readOnly`; solicitações de alteração direta/expansão de permissões são bloqueadas para evitar mudanças fora do fluxo de aprovação.

## Estado real de entrega

**Esta é uma base de código alpha, não uma release Android pronta.** A estratégia de execução no armazenamento gravável foi descartada: Android 10+ exige que o código nativo executável venha incorporado ao APK. O Companion agora usa `jniLibs/arm64-v8a`, verifica os arquivos extraídos em `nativeLibraryDir` por SHA-256 e prepara caminho explícito para o helper Code Mode. O patch upstream do helper foi testado em fixture, mas ainda não foi integrado em um build Codex Android real.

A validação desta sessão aprovou 78 testes automatizados (15 Node + 63 Python), a validação estrutural da PWA e a compilação isolada de quatro classes Kotlin contra stubs. Não havia Gradle nem Android SDK no ambiente; portanto, nenhum APK foi compilado. Também faltam binários Codex Android ARM64, login real, App Server/helper funcionais e testes de sandbox no Motorola G34.

Os testes estáticos e de backup não substituem navegação real na interface, compilação Android, execução do App Server ou testes de OAuth.

## Publicação web

A HostGator continua responsável pela interface PWA em `public_html/pocket-dev-studio/`. Não foi feito upload desta versão. A publicação web não ativa, por si só, o Codex local. O PWA isolado funciona como estúdio web; o login Codex local exige o Android Companion e o runtime correspondente.

Não apague o IndexedDB sem exportar os projetos. Os dados locais do PWA não são automaticamente compartilhados com o Chrome fora do WebView; use importação/exportação ZIP para migrar projetos entre instalações.
