# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 00:03 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Implementação restaurada: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`
- Ajuste do workflow Companion: `3fb903d5897ac5cee6b52069580599fc16b597c4`
- PR #2: aberto e Draft contra `main`.

## Integridade da branch
Os commits `44084efe`, `49feb8ab` e `3e86c7b` haviam criado árvores sem `base_tree_sha`, reduzindo a branch a quatro entradas. O importador #50 reimportou o ZIP original após a primeira restauração e substituiu 13 arquivos Android/CI. O commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10` reaplicou a árvore íntegra de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

Verificação após restauração: 104 entradas, 67 blobs; workflows, Android, PWA e ferramentas presentes. O ZIP não foi alterado na segunda restauração.

**Regra Git:** usar sempre `base_tree_sha` do head atual; nunca criar árvore do zero para atualizar documentos. Conferir ref e árvore após cada escrita.

## Ajuste do workflow Companion
O commit `3fb903d5897ac5cee6b52069580599fc16b597c4` restringiu o evento `pull_request` a `opened/reopened` e habilitou `push` em `main` e `import/**` com filtro de arquivos de código. Isso evita que commits somente de documentação em um PR já aberto iniciem/cancelem builds Companion; mudanças reais de código continuam testadas por push.

## CI às 00:03 BRT
- Integrated #19 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`; steps 1–2 passaram; step 3 de limpeza de disco ativo; sem artifacts. Logs retornam 404 `BlobNotFound`.
- Integrated #18 (`50213351690`) e #17 (`50196767940`): cancelados no step 6, sem artifacts.
- Companion #78 (`50214065626`): cancelado no build/lint, sem artifact.
- Companion #79 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087)): `pending`, job aguardando.
- Companion #74 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769)): `success`; artifact Companion/PWA de 2.571.695 bytes, SHA-256 `409edd5ca7167175a0209b98ac977c70cdedf5a3ee94e5c28a5eaf58d2371194`. Não contém Codex.
- Companion #75 (`50213388199`): `action_required`, sem resultado de build.
- Import #50 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): sucesso na verificação/importação do ZIP; reverteu 13 arquivos, depois restaurados em `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Base técnica
- Run #16 compilou Codex 0.177.4 e Code Mode Host ARM64; pacote `codex_0.177.4-1_aarch64.deb`.
- Empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` inclui correção SDK, auditoria explícita e upload antecipado.
- Nenhum APK Companion #74 substitui o APK integrado.

## Próximo passo
Acompanhar #19 e #79; não iniciar builds manuais duplicados. Quando #19 concluir, examinar logs, artifact antecipado, relatório ELF, manifesto, APK, lint, assinatura e conteúdo. Só após APK integrado aprovado pedir instalação, login oficial e teste no Motorola G34.

## Autonomia e limites
O usuário autorizou avançar em etapas reversíveis. Manter PR #2 Draft; sem merge, release, secrets, keystore ou deploy. Teste físico, login oficial e publicação dependem do usuário.

## Automação
A automação **Avançar Pocket Dev Studio** permanece ativa. Cada execução verifica branch, workflows, jobs, logs e artifacts, avança os gates permitidos e sincroniza estes três documentos antes da mensagem. Ela agenda verificações horárias; não executa trabalho contínuo entre elas.
