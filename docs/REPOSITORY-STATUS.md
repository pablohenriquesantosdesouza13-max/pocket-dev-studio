# Repository status

Last reviewed: 2026-12-16

## Importação 3.3.5-alpha

- O ZIP verdadeiro `source-archives/Pocket-Dev-Studio-v3.3.5-alpha-source.zip` está presente na branch `import/v3.3.5-alpha-source`.
- O GitHub Actions confirmou o SHA-256 esperado: `045458e4f4ad4a208e0de7025fafc9b9df3659773500140008a2f5da425e2ccf`.
- `unzip -t` passou, a inspeção de caminhos rejeita path traversal e symlinks, e a extração segura foi aprovada.
- Os testes Node e Python passaram na validação do workflow de importação: 15 testes Node e 63 testes Python.
- A árvore-fonte 3.3.5-alpha foi importada na branch dedicada, sem alterações em `main`.
- O workflow Android Companion será adicionado separadamente através da API do GitHub devido à permissão especial para criar arquivos em `.github/workflows/`.

## Estado técnico conhecido

- O relatório original registra 78 testes automatizados aprovados (15 Node + 63 Python) e quatro classes Kotlin compiladas contra stubs mínimos.
- Isso não equivale a um build Android completo ou teste físico.
- O Gradle Wrapper completo (scripts e JAR) ainda não existe no pacote importado.
- O runtime Codex Android ARM64 real e suas bibliotecas não estão presentes no ZIP; o empacotador apenas prepara e valida artefatos fornecidos.
- Nenhum APK foi gerado ou testado nesta etapa.

## Pendências

1. Executar o workflow de build Android com Android SDK e Gradle fixados.
2. Corrigir eventuais erros reais de Gradle, AGP, Kotlin, manifest ou dependências.
3. Compilar Codex e codex-code-mode-host para Android ARM64 usando processo reprodutível baseado na receita Termux, com commit e dependências fixados.
4. Auditar ELF, linker, DT_NEEDED, SONAME, bibliotecas privadas e SHA-256 dos binários reais.
5. Empacotar runtime real, gerar APK debug, verificar assinatura e instalar em aparelho Android ARM64.
6. Validar App Server stdio, helper Code Mode, login ChatGPT por código, account/read, threads, mensagens e ferramentas no aparelho.
7. Testar WebView, seletor de arquivos, persistência, backup/restore, aprovação/recusa, rollback e preview.
8. Rever URL/origens da PWA e publicar somente após testes.
9. Preparar assinatura release segura e testar no Motorola G34.

## Critério de aceite

Não declarar release estável até que CI complete o build Android real e o app funcione em aparelho ARM64 com login, chat, helper, chamadas de ferramentas, aprovação/recusa, persistência e preview.

A validação do ZIP e os testes de fonte não comprovam runtime Codex nem APK funcional.
