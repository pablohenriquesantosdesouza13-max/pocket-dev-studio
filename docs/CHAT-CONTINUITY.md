# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 00:02 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Commit de restauração da implementação: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
- Checkpoint de documentação baseado no head `2203ede07232b8bca57040c0aa910b273a543b5b`
- PR #2: aberto e Draft contra `main`.

## Integridade da branch
Os commits `44084efe`, `49feb8ab` e `3e86c7b` criaram árvores sem `base_tree_sha` e reduziram a branch a quatro entradas. O importador #50 reimportou o ZIP original e substituiu 13 arquivos Android/CI depois da primeira restauração. O commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra do commit `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

Verificação: 104 entradas, 67 blobs; workflows, Android, PWA e ferramentas presentes, incluindo `tools/audit_android_runtime.py`. O ZIP-fonte não foi alterado na segunda restauração.

**Regra Git:** sempre usar `base_tree_sha` do head atual ao criar árvores. Nunca criar árvore do zero para atualizar documentos. Conferir branch ref e árvore após cada escrita.

## CI às 00:02 BRT
- Integrated #19 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`; steps 1–2 passaram, step 3 de limpeza de disco está ativo; sem artifacts. Logs retornam 404 `BlobNotFound`.
- Integrated #18 (`50213351690`): `cancelled` no step 6, sem artifacts.
- Integrated #17 (`50196767940`): `cancelled` no step 6, sem artifacts.
- Companion #76 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213870413`): `in_progress`; SDK/Gradle/contratos/wrapper passaram; build e lint ativos; sem artifact.
- Companion #74 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769)): `success`; artifact Companion/PWA de 2.571.695 bytes, SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Não contém Codex.
- Companion #75 (`50213388199`): `action_required`, sem resultado de build.
- Import #50 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): validação/importação do ZIP concluída; reverteu 13 arquivos customizados, depois restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Base técnica confirmada
- Run #16 compilou Codex 0.177.4 e Code Mode Host ARM64; pacote `codex_0.177.4-1_aarch64.deb`.
- Empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` inclui correção SDK, auditoria explícita e upload antecipado.
- APK Companion #74 é somente PWA/Companion; não é o APK integrado.

## Próximo passo
Acompanhar #19 e #76; não iniciar builds manuais duplicados. Quando #19 concluir, examinar logs, artifact antecipado, relatório ELF, manifesto, APK, lint, assinatura e conteúdo. Só após APK integrado aprovado pedir instalação, login oficial e teste no Motorola G34.

## Autonomia e limites
O usuário autorizou avançar em etapas reversíveis. Manter PR #2 Draft; sem merge, release, secrets, keystore ou deploy. Teste físico, login oficial e publicação dependem do usuário.

## Automação
A automação **Avançar Pocket Dev Studio** permanece ativa. Cada execução verifica branch, workflows, jobs, logs e artifacts, avança os gates permitidos e sincroniza estes três documentos antes da mensagem. Ela agenda verificações horárias; não executa trabalho contínuo entre elas.
