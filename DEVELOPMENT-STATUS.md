# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 00:02 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Commit que restaurou a implementação Android: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
Checkpoint de documentação iniciado no head: `2203ede07232b8bca57040c0aa910b273a543b5b`

## Integridade da branch

A árvore-fonte completa foi restaurada e conferida: 104 entradas Git, 67 blobs. Estão presentes o workflow Codex ARM64, o projeto Android, a PWA e `tools/audit_android_runtime.py`.

Os checkpoints `44084efe`, `49feb8ab` e `3e86c7b` haviam criado árvores sem `base_tree_sha`, deixando a branch com apenas quatro entradas. A primeira restauração foi parcialmente revertida pelo importador #50, que reimportou o ZIP original e substituiu 13 arquivos customizados. O commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`. O ZIP não foi alterado nesta segunda correção.

Regra permanente: todo `create_tree` deve usar o tree SHA do head atual em `base_tree_sha`; verificar head e contagem/caminhos da árvore depois de cada escrita.

## CI — estado às 00:02 BRT

- **Integrated #19** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`; steps 1–2 passaram e step 3 (`Free runner disk space for Rusty V8 and Chromium sources`) está ativo. Steps de compilação ainda pendentes. Sem artifacts. Logs retornam HTTP 404 `BlobNotFound`; isso não prova falha.
- **Integrated #18** (`50213351690`): `cancelled` no step 6 quando #19 entrou no grupo de concorrência; sem artifacts.
- **Integrated #17** (`50196767940`): `cancelled` no step 6; sem artifacts.
- **Companion #76** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213870413), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`; JDK 17, SDK 36, Gradle 9.6, contratos e wrapper passaram; step `Build and lint debug Companion` está ativo. Sem artifact ainda.
- **Companion #74** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769)): `success`; build, lint, assinatura debug e upload passaram. Artifact Companion/PWA: 2.571.695 bytes; SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Não contém Codex integrado.
- **Companion #75** (`50213388199`): `action_required`; não é resultado de build.
- **Import #50** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): `success` na validação do ZIP/testes; reimportou a fonte original e reverteu 13 arquivos customizados, depois restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Runtime Codex Android ARM64

- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` ARM64.
- O empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém correção de permissão do SDK, auditoria explícita `tools/audit_android_runtime.py` e upload antecipado.
- Ainda não há relatório ELF ou artifact integrado nesta revalidação.

## Próximos gates

1. Acompanhar #19 sem iniciar outro build manual.
2. Quando terminar a compilação, conferir pacote ARM64, bundle, relatório ELF, snapshot e depois Gradle, lint, assinatura e APK integrado.
3. Verificar que o APK contém Codex + Code Mode Host + PWA e conferir hashes.
4. Só com o APK integrado aprovado, solicitar instalação e teste físico no Motorola G34.
5. PR #2 permanece Draft; sem merge em `main`, release, secrets, keystore ou deploy.
