# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 00:04 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Implementação restaurada: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
Ajuste de CI Companion: `3fb903d5897ac5cee6b52069580599fc16b597c4`
Head antes deste checkpoint documental: `680eb8303c1abaf5143f750518272e28dd94380a`

## Integridade da branch

A árvore completa está restaurada e verificada: 104 entradas Git, 67 blobs. Workflows, Android, PWA e scripts estão presentes, incluindo `tools/audit_android_runtime.py`.

Os commits `44084efe`, `49feb8ab` e `3e86c7b` haviam reduzido a árvore a quatro entradas por falta de `base_tree_sha`. O importador #50 reimportou o ZIP original após a primeira restauração e substituiu 13 arquivos customizados. O commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra. O ZIP não foi alterado na segunda correção.

Regra permanente: sempre usar o tree SHA do head atual em `base_tree_sha`; nunca criar uma árvore do zero para atualizar documentos.

## Ajuste do CI Companion

O commit `3fb903d5897ac5cee6b52069580599fc16b597c4` restringiu o evento `pull_request` a `opened/reopened` e habilitou `push` em `main` e `import/**` com filtro de arquivos de código. Assim, commits apenas documentais não devem mais disparar nem cancelar o Companion; mudanças de código continuam testadas pelo push.

## CI — estado às 00:04 BRT

- **Integrated #19** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`; steps 1–5 passaram; step 6 (`Build Codex and Code Mode Host with official Termux package builder`) está ativo. Sem artifacts. Consulta dos logs retornou HTTP 404 `BlobNotFound`; isso não comprova falha.
- **Integrated #18** (`50213351690`) e **#17** (`50196767940`): cancelados no step 6 por substituição no grupo de concorrência; sem artifacts.
- **Companion #79** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`): `in_progress`; setup JDK 17, SDK 36, Gradle 9.6, contratos e wrapper passaram; step `Build and lint debug Companion` está ativo. Sem artifact ainda.
- **Companion #78** (`50214065626`), **#77** (`50213985494`) e **#76** (`50213870413`): cancelados durante build/lint ou após atualização subsequente; sem artifacts.
- **Companion #74** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769)): `success`; build, lint, assinatura debug e upload passaram. Artifact Companion/PWA: 2.571.695 bytes; SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Sem Codex integrado.
- **Companion #75** (`50213388199`): `action_required`; não é resultado de build.
- **Import #50** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): `success` na validação do ZIP/testes; a reimportação reverteu 13 arquivos customizados, depois restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Runtime Codex Android ARM64

- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` ARM64.
- O empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém correção de permissão do SDK, auditoria explícita `tools/audit_android_runtime.py` e upload antecipado.
- A revalidação integrada ainda não produziu relatório ELF ou artifact; nenhum APK integrado está aprovado.

## Próximos gates

1. Acompanhar o step 6 do #19 sem iniciar outro build manual.
2. Após a compilação, conferir pacote ARM64, bundle, relatório ELF, snapshot e depois Gradle, lint, assinatura e APK integrado.
3. Confirmar Codex + Code Mode Host + PWA no APK e verificar hashes.
4. Só após o APK integrado aprovado, solicitar instalação e teste físico no Motorola G34.
5. PR #2 permanece Draft; sem merge em `main`, release, secrets, keystore ou deploy.
