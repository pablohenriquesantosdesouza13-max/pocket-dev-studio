# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 00:01 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Commit de restauração da implementação: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`

## Integridade da branch

A árvore completa foi restaurada. O head `c2c48c7ee6f75b365906b1b176254dc68bf11a10` contém 104 entradas Git (67 blobs), incluindo workflows, projeto Android, PWA e scripts. Estão presentes `tools/audit_android_runtime.py`, `.github/workflows/codex-android-arm64.yml` e o código Kotlin do runtime.

Histórico do incidente:
- Os commits `44084efe`, `49feb8ab` e `3e86c7b` foram criados sem `base_tree_sha` e deixaram a branch com somente quatro entradas.
- A primeira restauração `dbe6d328` reintroduziu a árvore íntegra.
- O importador #50 revalidou o ZIP e reimportou a fonte original, revertendo 13 arquivos customizados Android/CI.
- A segunda restauração `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`. O ZIP permaneceu inalterado.
- Regra permanente: todos os commits de documentação devem usar `create_tree` com `base_tree_sha` do head atual. A verificação de árvore é obrigatória após cada escrita.

## Estado CI verificado às 00:01 BRT

- **Integrated #17** (`50196767940`): `cancelled` no step 6 após a concorrência com a execução seguinte; sem artifacts.
- **Integrated #18** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351690), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): `in_progress`; steps 1–5 passaram; step 6 (`Build Codex and Code Mode Host with official Termux package builder`) segue ativo. Sem artifacts. Logs retornam HTTP 404 `BlobNotFound`, sem evidência de falha.
- **Integrated #19** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `pending`, ainda sem job criado; aguarda o grupo de concorrência. Não iniciar outro build manual.
- **Companion #74** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): `success`. Setup JDK 17/SDK 36, Gradle 9.6, contratos, wrapper, build, lint, `apksigner verify` e upload passaram. Artifact `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`, 2.571.695 bytes, SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. É Companion/PWA, sem Codex integrado.
- **Companion #75** (`50213388199`): `action_required`; não é aprovação nem falha de build.
- **Import #50** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): `success` na verificação do ZIP e testes. A reimportação reverteu 13 arquivos customizados, posteriormente restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Runtime Codex Android ARM64

- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` ARM64.
- O empacotador passou nas verificações ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` inclui a correção de permissão do SDK, auditoria explícita `tools/audit_android_runtime.py` e upload antecipado.
- A revalidação integrada ainda precisa produzir relatório ELF e artifacts; nenhum APK integrado está aprovado.

## Próximos gates

1. Aguardar #18 e #19, acompanhando o estado real e evitando builds manuais duplicados.
2. Confirmar pacote ARM64, auditoria ELF, snapshot, Gradle, lint, `apksigner verify`, APK integrado Codex + Code Mode Host + PWA e hashes.
3. Só após o APK integrado aprovado, solicitar instalação e teste físico no Motorola G34.
4. PR #2 permanece Draft; sem merge em `main`, release, secrets, keystore ou deploy.
