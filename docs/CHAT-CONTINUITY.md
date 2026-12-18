# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 01:55 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Head antes deste checkpoint documental: `5514ed31204237730b10b5c16ec1d9b747d46bf0`
- Árvore verificada: `8fe7b8c07e4266620363ce6ac51d62362c70827e` (104 entradas; recursive=true; sem truncamento).
- PR #2: aberto, Draft, base `main`; head `5514ed31204237730b10b5c16ec1d9b747d46bf0`.

## Integridade da branch
A árvore atual contém 104 entradas e inclui Android/Gradle, PWA, workflows e `tools/audit_android_runtime.py`. Os caminhos essenciais `android/.../gradlew`, `web/index.html`, `.github/workflows/codex-android-arm64.yml` e `.github/workflows/android-companion.yml` foram confirmados presentes.

O run integrado #19 foi iniciado no SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. O head atual está 6 commits à frente; o diff entre ambos contém somente `.github/workflows/android-companion.yml` e os três documentos de status. Não há alteração de código Android/runtime depois do SHA compilado pelo #19.

Regra Git: atualizar documentação usando `base_tree_sha` do head atual, criar um único commit e atualizar a ref com `expected_sha`. Nunca criar árvore do zero.

## CI às 01:55 BRT
- Integrated #19 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), ID `50213862490`, SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`. Job `build-codex-and-apk` ID `154864796869`; steps 1–5 passaram; step 6 — compilação Codex + Code Mode Host ARM64 pelo builder oficial Termux — continua `in_progress`; steps 7–18 pendentes. Sem artifacts.
- Run #19 começou por volta de 00:01 BRT e está ativo há aproximadamente 1h54. Último `updated_at` informado pelo GitHub: 03:01:26 UTC (00:01:26 BRT). O workflow define `timeout-minutes: 360`; não iniciar build duplicado enquanto estiver ativo.
- A tentativa de obter os logs do job às 01:55 BRT retornou HTTP 404 `BlobNotFound`. Logs ativos indisponíveis não constituem evidência de falha.
- **Sem mudança; run #19 segue na etapa 6.** Próximo passo: aguardar conclusão da compilação; se falhar, examinar logs finais e aplicar apenas correção comprovada.
- Integrated #18 (`50213351690`) e #17 (`50196767940`): cancelados durante substituição por builds mais recentes; sem artifacts.
- Companion #79 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), ID `50214150087`, SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`): `success`. JDK 17, SDK 36, Gradle 9.6, contratos, wrapper, build, lint, verificação de assinatura debug e upload passaram.
- Artifact Companion #79: `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`, ID `17189328442`, 2.571.699 bytes, SHA-256 `43749f4fd838163a12fb10a2d108cc0e116f7ff2cd0bb5e2803b76f0dc131b7a`, expira em 01/01/2027 03:05:45 UTC. É Companion/PWA sem runtime Codex; não é o APK integrado final.
- Import #50 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685), ID `50213351685`): `success` na validação/importação do ZIP. A reimportação substituiu 13 arquivos customizados; eles foram restaurados no SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Base técnica
- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 compilou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` não vazios.
- Auditoria estática anterior validou ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém correção de permissão do SDK, `tools/audit_android_runtime.py`, auditoria explícita e upload antecipado do runtime.
- Companion #79 não contém Codex. Nenhum APK integrado foi aprovado.

## Próximos gates
1. Acompanhar #19 sem duplicar o build; aguardar step 6 até conclusão ou timeout de 360 minutos.
2. Após o build, validar extração do pacote, bundle Android, relatório ELF e snapshot antecipado.
3. Completar JDK/SDK/Gradle, wrapper, build APK, lint, assinatura debug, provenance e artifact final.
4. Inspecionar o APK e confirmar Codex + Code Mode Host + PWA e hashes.
5. Só após todos os gates aprovados pedir instalação e teste físico no Motorola G34.

## Limites
Manter PR #2 Draft. Não fazer merge em `main`, release, secrets, keystore ou deploy. Não alegar teste físico. Login oficial e teste no dispositivo dependem do usuário.

## Automação
A automação `Avançar Pocket Dev Studio` permanece ativa para verificações horárias e sincronização destes documentos. Ela não executa trabalho contínuo entre execuções.
