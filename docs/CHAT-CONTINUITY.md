# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 00:55 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Head antes deste checkpoint documental: `b300bd883295f2f17909c45effdcaa1bc09f4225`
- Árvore Git verificada antes deste checkpoint: `afd5546214791191db7e6febdb29533faa9caff1` (104 entradas; não truncada).
- PR #2: aberto e Draft contra `main`.

## Integridade da branch
A árvore contém 104 entradas e preserva Android, PWA, workflows e ferramentas, incluindo `tools/audit_android_runtime.py`. O commit `b300bd883295f2f17909c45effdcaa1bc09f4225` alterou somente os três documentos de status; não modificou código nem runtime. O ajuste do CI Companion está em `3fb903d5897ac5cee6b52069580599fc16b597c4`.

Regra Git: ao atualizar documentos, usar sempre `base_tree_sha` do head atual, criar um único commit e atualizar a ref com `expected_sha`. Nunca criar uma árvore do zero.

## CI às 00:55 BRT
- Integrated #19 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), run ID `50213862490`, SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`. Job `build-codex-and-apk` (`154864796869`); steps 1–5 passaram; step 6 — build Codex + Code Mode Host pelo builder oficial Termux — segue `in_progress`; steps 7–18 pendentes. Sem artifacts. Última atualização reportada pelo GitHub: 03:01:26 UTC. Consulta de logs às 03:55:27 UTC retornou 404 `BlobNotFound`; isso significa que os logs ativos não estão disponíveis pelo endpoint, não que o build falhou.
- **Sem mudança; run #19 segue na etapa 6.** O workflow permite até 360 minutos; não iniciar build duplicado enquanto estiver ativo.
- Integrated #18 (`50213351690`) e #17 (`50196767940`): cancelados no step 6, sem artifacts.
- Companion #79 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), run ID `50214150087`, SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`): `success`. JDK 17, SDK 36, Gradle 9.6, contratos, wrapper, build, lint, assinatura debug e upload passaram.
- Artifact Companion #79: `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`, ID `17189328442`, 2.571.699 bytes, digest SHA-256 `43749f4fd838163a12fb10a2d108cc0e116f7ff2cd0bb5e2803b76f0dc131b7a`, expira em 01/01/2027 03:05:45 UTC. É APK Companion/PWA sem runtime Codex; não é o APK integrado final.
- Companion #78 (`50214065626`), #77 (`50213985494`) e #76 (`50213870413`): cancelados durante as atualizações sucessivas do PR. Companion #75 (`50213388199`): `action_required`, sem build aprovado.
- Import #50 (`50213351685`): validou o ZIP, mas reimportou 13 arquivos customizados; os arquivos foram restaurados no commit `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Base técnica
- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 compilou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` não vazios.
- A auditoria estática anterior validou ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém correção de permissão do SDK, auditoria explícita e upload antecipado do runtime.
- O APK Companion #79 não contém Codex. Nenhum APK integrado foi aprovado nesta execução.

## Próximo passo
Acompanhar #19 sem duplicar o build. Quando o step 6 terminar, verificar extração do pacote, bundle, relatório ELF, snapshot antecipado, Gradle, lint, assinatura, APK integrado, conteúdo Codex + Code Mode Host + PWA e hashes. Só após todos os gates aprovados pedir instalação e teste físico no Motorola G34.

## Limites
Manter PR #2 Draft. Não fazer merge em `main`, release, secrets, keystore ou deploy. Não alegar teste físico. Login oficial e teste no dispositivo dependem do usuário.

## Automação
A automação **Avançar Pocket Dev Studio** permanece ativa para verificações horárias e sincronização destes documentos. Ela não executa trabalho contínuo entre execuções.
