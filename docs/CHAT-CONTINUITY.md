# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 00:01 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Commit de restauração da implementação: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
- PR #2: aberto, Draft, base `main`.

## Integridade e recuperação
Os commits `44084efe`, `49feb8ab` e `3e86c7b` haviam deixado a branch com quatro entradas porque as árvores foram criadas sem `base_tree_sha`. A primeira restauração `dbe6d328` foi parcialmente revertida quando o importador #50 reimportou o ZIP original e alterou 13 arquivos Android/CI. A segunda restauração `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

Verificado após a segunda restauração: 104 entradas na árvore, 67 blobs; workflows, código Android, PWA e scripts presentes. Confirmados `tools/audit_android_runtime.py`, `.github/workflows/codex-android-arm64.yml` e `CodexRuntime.kt`.

**Regra obrigatória:** sempre criar tree com `base_tree_sha` do head atual e conferir ref/tree após cada escrita. O ZIP-fonte não deve ser alterado; sua reimportação substitui as correções Android customizadas.

## Estado CI às 00:01 BRT
- Integrated #17 (`50196767940`): `cancelled`, step 6; sem artifacts.
- Integrated #18 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351690), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): `in_progress`; steps 1–5 passaram; step 6 de compilação Termux ativo. Sem artifacts. Logs retornam 404 `BlobNotFound`.
- Integrated #19 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `pending`, sem job criado; aguarda concorrência.
- Companion #74 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769)): `success`; build, lint, assinatura debug e upload passaram. Artifact Companion/PWA: 2.571.695 bytes; SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Sem runtime Codex.
- Companion #75 (`50213388199`): `action_required`; não tratar como resultado de build.
- Import #50 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): sucesso na verificação/importação do ZIP; reverteu 13 arquivos Android/CI, depois restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Base técnica confirmada
- Run #16 compilou Codex 0.177.4 e Code Mode Host ARM64; pacote `codex_0.177.4-1_aarch64.deb`.
- Empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` inclui correção do Android SDK, script de auditoria ELF e upload antecipado.
- Nenhum APK Companion #73/#74 substitui o APK integrado.

## Próximo passo
Aguardar #18/#19. Não iniciar build manual duplicado. Quando houver conclusão, examinar logs, artifact antecipado, relatório ELF, manifesto, APK, lint, assinatura e conteúdo. Só após APK integrado aprovado pedir instalação, login oficial e teste no Motorola G34.

## Limites e autonomia
O usuário autorizou avançar nas etapas reversíveis. Manter PR #2 Draft; não fazer merge, release, secrets, keystore ou deploy. Teste físico, login oficial e publicação dependem do usuário.

## Automação
A automação **Avançar Pocket Dev Studio** permanece ativa. Cada execução verifica branch, workflows, jobs, logs e artifacts, avança os gates permitidos e sincroniza estes três documentos antes da mensagem. Ela agenda verificações horárias; não executa trabalho contínuo entre elas.
