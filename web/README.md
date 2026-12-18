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

**A base continua alpha; ainda não existe uma versão Android pronta com agente funcional.** Um primeiro APK debug do Companion foi compilado, passou no lint e teve assinatura verificada, mas não continha Codex ARM64 e não deve ser tratado como release.

O Gradle Wrapper oficial 9.6.0 está incluído e verificado por checksum. O Companion está sendo ajustado para incorporar esta pasta `web/` ao APK usando a Variant Sources API do Android Gradle Plugin e carregar a interface pela origem local segura `WebViewAssetLoader`. A primeira implementação da tarefa de assets foi rejeitada pelo AGP 9.4; a API foi corrigida e a nova CI precisa confirmar a compilação e a presença dos assets no APK.

O ZIP-fonte foi validado no GitHub Actions. A validação de fonte mais recente reportou 15 testes Node e 63 testes Python aprovados. Isso não substitui build Android, runtime real ou teste no aparelho.

A pipeline do runtime está compilando os dois executáveis verdadeiros — `codex` e `codex-code-mode-host` — com a receita Termux fixada, incluindo Rusty V8 e as dependências nativas. Ainda não há binários ARM64 aprovados, manifesto de hashes real, App Server iniciado, login confirmado nem execução de Code Mode no Motorola G34.

A PWA embutida permitirá testar o Companion sem publicar primeiro na HostGator. A versão Web pública continua independente.

## Publicação web

A HostGator continua responsável pela interface PWA em `public_html/pocket-dev-studio/`. Não foi feito upload desta versão. A publicação web não ativa, por si só, o Codex local. O PWA isolado funciona como estúdio web; o login Codex local exige o Android Companion e o runtime correspondente.

Não apague o IndexedDB sem exportar os projetos. Os dados locais do PWA não são automaticamente compartilhados com o Chrome fora do WebView; use importação/exportação ZIP para migrar projetos entre instalações.
