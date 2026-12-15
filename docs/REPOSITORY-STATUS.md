# Repository status

Last reviewed: 2026-12-15

## Importação 3.3.5-alpha

- Repositório privado existente, branch principal `main`.
- Criada branch `import/v3.3.5-alpha-source` a partir de `main`.
- Registrado o SHA-256 esperado do arquivo-fonte 3.3.5-alpha.
- **O ZIP binário completo ainda não foi enviado ao repositório.** O arquivo de texto em `source-archives/` é somente um ponteiro/checksum, não o conteúdo do ZIP.
- A tentativa anterior de importar a baseline Android 3.2.0 está encerrada sem merge.
- O pacote completo 3.3.5-alpha deve ser enviado pelo GitHub Web ou Git LFS, extraído e revisado antes do PR de importação final.

## Estado técnico conhecido da versão 3.3.5-alpha

O relatório local dessa versão indica 78 testes automatizados aprovados (15 Node + 63 Python) e compilação isolada de quatro classes Kotlin contra stubs mínimos. Isso não equivale a um build Android completo.

## Pendências técnicas

1. Completar Gradle Wrapper e executar build real com Android SDK.
2. Compilar Codex e codex-code-mode-host genuínos para Android ARM64 usando receita reprodutível baseada no Termux, com versões fixadas.
3. Auditar ELF, linker, dependências, SONAME, bibliotecas privadas e SHA-256 de binários reais.
4. Gerar e verificar APK debug; depois testar instalação e inicialização em Android ARM64.
5. Validar App Server stdio, helper Code Mode, login oficial por código, account/read, threads, mensagens e ferramentas em aparelho.
6. Testar WebView, seletor de arquivos, persistência, backup/restore, aprovação/recusa e rollback.
7. Rever o acoplamento da URL PWA à HostGator e a origem permitida na WebView.
8. Configurar assinatura release segura, sem adicionar keystore ao Git.
9. Fazer teste final no Motorola G34 e somente então preparar publicação.

## Acceptance gate

Nenhum release pode ser rotulado como pronto até que CI conclua build Android real e o Companion passe por teste físico ARM64 com login, chat, helper, ferramentas, aprovação/recusa, persistência e preview.

## Limites dos checks atuais

A verificação de archive record checa apenas a existência do registro e seu hash esperado declarado. Ela NÃO valida o arquivo ZIP binário nem a árvore de fontes. O ZIP real precisa ser enviado e verificado (SHA-256 + `unzip -t`) no workflow.
