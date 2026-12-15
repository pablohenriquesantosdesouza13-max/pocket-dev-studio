# Pocket Dev Studio

IDE mobile-first para Android, com estante de projetos, editor, pré-visualização e integração local planejada com Codex.

## Importação 3.3.5-alpha

A branch `import/v3.3.5-alpha-source` prepara a revisão da versão 3.3.5-alpha.

**SHA-256 esperado do pacote-fonte completo:**
`045458e4f4ad4a208e0de7025fafc9b9df3659773500140008a2f5da425e2ccf`

O arquivo binário ZIP ainda precisa ser enviado pelo GitHub Web ou Git LFS. O registro em `source-archives/` é apenas um ponteiro de integridade; não representa o ZIP como armazenado.

## Regras de desenvolvimento

1. Trabalhar em branches e Pull Requests revisáveis; não fazer merge automático.
2. Não declarar recursos prontos apenas porque a interface ou os contratos estáticos existem.
3. Não publicar APK antes de build Android real, runtime ARM64, login e testes em aparelho.
4. Nunca versionar credenciais, tokens, cookies, keystores ou dados pessoais.
5. Não simular executáveis, resultados de autenticação ou chamadas do App Server.
6. Preservar testes, backups, rollback, aprovações explícitas e restrições de segurança.

## Estado

Consultar `docs/REPOSITORY-STATUS.md`. O runtime Codex Android ARM64, o APK e os testes reais em dispositivo ainda não estão validados.
