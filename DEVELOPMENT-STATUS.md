# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 17/12/2026 23:55 BRT (America/Sao_Paulo)

Branch: `import/v3.3.5-alpha-source`
Head anterior à restauração: `3e86c7b0c0fa18689dbdd53bac78f568fcb881f4`
Árvore-fonte íntegra usada como base: `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`

## Integridade da branch — correção prioritária

Nesta revisão foi detectado um problema sério nos checkpoints de documentação anteriores: os commits `44084efe`, `49feb8ab` e `3e86c7b` foram criados com uma árvore Git sem `base_tree_sha`. A branch ficou com somente quatro entradas na árvore (três documentos e a pasta `docs`), deixando de conter os arquivos de aplicação, workflows, scripts e assets.

A restauração usa a árvore completa do commit íntegro `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c` (104 entradas). A comparação com o commit da execução integrada `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` confirmou que os arquivos de implementação e workflow relevantes são iguais; a árvore `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c` também contém o arquivo de continuidade. A restauração preserva as alterações de runtime ARM64, auditoria ELF e permissão do Android SDK.

## Estado dos pipelines antes da restauração

- **Build integrado #17**: [GitHub Actions](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940), SHA `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`, ainda `in_progress`. Steps 1–5 passaram; step 6 (`Build Codex and Code Mode Host with official Termux package builder`) continua ativo. Início aproximado: 17/12/2026 21:56 BRT; às 23:55 BRT estava ativo há cerca de 1h59. Sem artifacts. A consulta aos logs retornou HTTP 404 `BlobNotFound`; isso não comprova falha da compilação.
- **Android Companion #73**: [GitHub Actions](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50197978803), SHA `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`, concluído com `success`. JDK 17, SDK 36, Gradle 9.6, contratos, build, lint, assinatura debug e upload passaram. Artifact `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`, 2.571.693 bytes, SHA-256 `333645e6e14505dc20817c2fa4869b6bd78eabea225f6d25b65b4eca3ecb6e8b`. É Companion/PWA sem Codex integrado; não é o APK final.

A restauração da árvore completa altera muitos caminhos ausentes na branch e pode disparar novas execuções CI. A próxima verificação deve consultar os novos IDs e o estado do #17; não assumir sucesso nem iniciar builds manuais duplicados.

## Runtime Codex Android ARM64

- Codex `0.177.4` e receita Termux fixada em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 compilou `codex` e `codex-code-mode-host` e gerou `codex_0.177.4-1_aarch64.deb`.
- O empacotador validou ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém a correção de permissão do Android SDK, `tools/audit_android_runtime.py`, auditoria explícita e upload antecipado do snapshot.
- Não considerar a revalidação concluída até o relatório ELF e artifacts serem produzidos no workflow integrado.

## Regras e próximos gates

1. Verificar a restauração da árvore e os workflows acionados por ela.
2. Acompanhar o pipeline integrado mais recente sem concorrência manual; examinar logs e artifacts quando disponíveis.
3. Confirmar auditoria ELF, bundle, Gradle, lint, `apksigner verify`, APK integrado com Codex + Code Mode Host + PWA e hashes.
4. Somente com o APK integrado aprovado, solicitar instalação e testes reais no Motorola G34.
5. Manter PR #2 Draft. Não fazer merge em `main`, release, secrets, keystore ou deploy.

O Companion/PWA aprovado não substitui o APK integrado. Login oficial e validação física dependem do usuário.
