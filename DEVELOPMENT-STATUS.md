# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 00:03 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Implementação restaurada em: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
Ajuste de CI Companion: `3fb903d5897ac5cee6b52069580599fc16b597c4`

## Integridade da branch

A árvore-fonte completa está restaurada e verificada: 104 entradas Git, 67 blobs. Workflows, Android, PWA e scripts estão presentes, incluindo `tools/audit_android_runtime.py`.

Os commits de documentação `44084efe`, `49feb8ab` e `3e86c7b` haviam reduzido a árvore a quatro entradas por falta de `base_tree_sha`. A primeira restauração foi parcialmente revertida pelo importador #50, que reimportou o ZIP original e substituiu 13 arquivos customizados. A segunda restauração `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra. O ZIP-fonte não foi alterado nesta segunda correção.

Regra permanente: sempre usar o tree SHA do head atual em `base_tree_sha`; nunca criar uma árvore do zero para atualizar documentos.

## Ajuste de CI para evitar cancelamentos desnecessários

No commit `3fb903d5897ac5cee6b52069580599fc16b597c4`, o workflow Companion passou a executar em:
- `push` para `main` e `import/**`, filtrado por arquivos de código/build;
- `pull_request` apenas em `opened` e `reopened`.

Assim, novos commits somente de documentação não devem mais disparar Companion nem cancelar um build em andamento. Mudanças reais de código na branch continuam acionando o pipeline por `push`.

## CI — estado às 00:03 BRT

- **Integrated #19** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`; steps 1–2 passaram; step 3 (`Free runner disk space for Rusty V8 and Chromium sources`) permanece ativo. Steps de compilação ainda pendentes. Sem artifacts. Logs retornam HTTP 404 `BlobNotFound`, sem evidência de falha.
- **Integrated #18** (`50213351690`) e **#17** (`50196767940`): cancelados no step 6 por substituição no grupo de concorrência; sem artifacts.
- **Companion #78** (`50214065626`): cancelado durante `Build and lint debug Companion` após nova atualização da branch; sem artifact.
- **Companion #79** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`): `pending`, job ainda aguardando.
- **Companion #74** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769)): `success`; JDK 17, SDK 36, Gradle 9.6, contratos, wrapper, build, lint, assinatura debug e upload passaram. Artifact Companion/PWA: 2.571.695 bytes; SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Sem Codex integrado.
- **Companion #75** (`50213388199`): `action_required`; não é resultado de build.
- **Import #50** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): `success` na verificação do ZIP/testes; a reimportação reverteu 13 arquivos customizados, depois restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Runtime Codex Android ARM64

- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` ARM64.
- O empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém correção do Android SDK, auditoria explícita `tools/audit_android_runtime.py` e upload antecipado.
- A revalidação integrada ainda não produziu relatório ELF ou artifact; nenhum APK integrado está aprovado.

## Próximos gates

1. Acompanhar #19 sem iniciar outro build manual.
2. Após a compilação, conferir pacote ARM64, bundle, relatório ELF, snapshot e depois Gradle, lint, assinatura e APK integrado.
3. Confirmar Codex + Code Mode Host + PWA no APK e verificar hashes.
4. Só após o APK integrado aprovado, solicitar instalação e teste físico no Motorola G34.
5. PR #2 permanece Draft; sem merge em `main`, release, secrets, keystore ou deploy.
