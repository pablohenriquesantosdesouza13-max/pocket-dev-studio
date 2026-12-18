# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 00:55 BRT (America/Sao_Paulo)
Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
Branch: `import/v3.3.5-alpha-source`
Head antes deste checkpoint documental: `b300bd883295f2f17909c45effdcaa1bc09f4225`
Árvore verificada: `afd5546214791191db7e6febdb29533faa9caff1` (104 entradas, sem truncamento)
PR #2: aberto e Draft contra `main`

## Integridade do repositório

A árvore atual contém 104 entradas e preserva Android, PWA, workflows e ferramentas, incluindo `tools/audit_android_runtime.py`. O commit `b300bd883295f2f17909c45effdcaa1bc09f4225` alterou somente os três documentos de status. O ajuste de triggers do Companion está no commit `3fb903d5897ac5cee6b52069580599fc16b597c4`.

Regra: atualizar documentação em uma única árvore baseada no `base_tree_sha` atual, criar um commit e atualizar a ref com `expected_sha`. Nunca criar árvore do zero.

## CI — estado às 00:55 BRT

- **Integrated #19** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), ID `50213862490`, SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`. Job `build-codex-and-apk` ID `154864796869`; steps 1–5 passaram; step 6 (build Codex + Code Mode Host com builder oficial Termux) continua ativo; steps 7–18 pendentes. Nenhum artifact.
- Última atualização do run reportada pelo GitHub: 03:01:26 UTC. A consulta dos logs às 03:55:27 UTC retornou HTTP 404 `BlobNotFound`; os logs ativos não estão acessíveis pelo endpoint, sem evidência de falha de build.
- **Sem mudança; run #19 segue na etapa 6.** Timeout configurado: 360 minutos. Não iniciar compilação duplicada.
- Integrated #18 (`50213351690`) e #17 (`50196767940`): cancelados no step 6, sem artifacts.
- **Companion #79** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), ID `50214150087`, SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`): `success`. Setup JDK 17, SDK 36, Gradle 9.6, contratos, wrapper, build, lint, verificação de assinatura e upload passaram.
- Artifact Companion #79: ID `17189328442`, 2.571.699 bytes, SHA-256 `43749f4fd838163a12fb10a2d108cc0e116f7ff2cd0bb5e2803b76f0dc131b7a`; expira em 01/01/2027 03:05:45 UTC. É somente Companion/PWA, sem Codex integrado.
- Companion #78 (`50214065626`), #77 (`50213985494`) e #76 (`50213870413`) foram cancelados durante atualizações sucessivas do PR. Companion #75 (`50213388199`) terminou `action_required`.

## Runtime Codex Android ARM64

- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, contendo os binários `codex` e `codex-code-mode-host`.
- Auditoria estática anterior passou em ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém a correção de permissão do SDK, a auditoria explícita `tools/audit_android_runtime.py` e o upload antecipado do runtime.
- A revalidação #19 ainda não chegou à extração nem à auditoria; nenhum APK integrado está aprovado.

## Próximos gates

1. Acompanhar step 6 do #19, sem iniciar build concorrente.
2. Após a compilação, validar pacote ARM64, bundle Android, relatório ELF e snapshot antecipado.
3. Completar Gradle, lint, assinatura debug e inspeção do APK integrado.
4. Confirmar presença de Codex + Code Mode Host + PWA e conferir hashes.
5. Somente após aprovação completa solicitar instalação e teste físico no Motorola G34.
6. Manter PR #2 Draft; sem merge em `main`, release, secrets, keystore ou deploy.
