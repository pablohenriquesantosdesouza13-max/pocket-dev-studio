# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 01:55 BRT (America/Sao_Paulo)
Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
Branch: `import/v3.3.5-alpha-source`
Head antes deste checkpoint documental: `5514ed31204237730b10b5c16ec1d9b747d46bf0`
Árvore verificada: `8fe7b8c07e4266620363ce6ac51d62362c70827e` (104 entradas, recursive=true, sem truncamento)
PR #2: aberto e Draft contra `main`

## Integridade do repositório

A árvore Git contém 104 entradas e preserva Android/Gradle, PWA, workflows e `tools/audit_android_runtime.py`. Os caminhos essenciais foram conferidos diretamente na árvore.

O build integrado #19 está executando o SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. O head atual está seis commits à frente; a comparação confirma que os únicos arquivos alterados depois desse SHA são `.github/workflows/android-companion.yml` e os três documentos de status. Não houve alteração de código Android/runtime depois do checkout do #19.

Regra para commits documentais: sempre usar `base_tree_sha` do head atual, criar um único commit e atualizar a ref com `expected_sha`. Nunca criar árvore Git do zero.

## CI — estado às 01:55 BRT

- **Integrated #19** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490), ID `50213862490`, SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`): `in_progress`. Job `build-codex-and-apk`, ID `154864796869`; steps 1–5 passaram; step 6 (compilação Codex + Code Mode Host ARM64 com builder oficial Termux) continua ativo; steps 7–18 pendentes. Nenhum artifact.
- Run iniciado por volta de 00:01 BRT; duração aproximada de 1h54. Última atualização reportada pelo GitHub: 03:01:26 UTC (00:01:26 BRT). O workflow tem timeout de 360 minutos.
- Consulta dos logs do job às 01:55 BRT retornou HTTP 404 `BlobNotFound`; não há logs disponíveis e isso não comprova falha.
- **Sem mudança; run #19 segue na etapa 6.** Não iniciar build duplicado.
- Integrated #18 (`50213351690`) e #17 (`50196767940`): cancelados, sem artifacts.
- **Companion #79** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50214150087), ID `50214150087`, SHA `3fb903d5897ac5cee6b52069580599fc16b597c4`): `success`. JDK 17, SDK 36, Gradle 9.6, contratos, wrapper, build, lint, assinatura debug e upload passaram.
- Artifact Companion #79: ID `17189328442`, 2.571.699 bytes, SHA-256 `43749f4fd838163a12fb10a2d108cc0e116f7ff2cd0bb5e2803b76f0dc131b7a`; expira em 01/01/2027 03:05:45 UTC. É Companion/PWA sem Codex integrado.
- Import #50 (`50213351685`) concluiu validação/importação com sucesso. A reimportação substituiu 13 arquivos customizados, restaurados no SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.

## Runtime Codex Android ARM64

- Codex `0.177.4`; builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, contendo `codex` e `codex-code-mode-host`.
- Auditoria estática anterior passou em ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém a correção de permissão do SDK, `tools/audit_android_runtime.py`, auditoria explícita e upload antecipado.
- A revalidação #19 ainda não chegou à extração/auditoria; nenhum APK integrado está aprovado.

## Próximos gates

1. Acompanhar o step 6 do #19 sem iniciar build concorrente; aguardar conclusão ou timeout.
2. Validar pacote ARM64, bundle Android, relatório ELF e snapshot antecipado.
3. Completar Gradle, lint, assinatura debug, provenance e inspeção do APK integrado.
4. Confirmar presença de Codex + Code Mode Host + PWA e conferir hashes.
5. Somente após aprovação completa solicitar instalação e teste físico no Motorola G34.
6. Manter PR #2 Draft; sem merge em `main`, release, secrets, keystore ou deploy.
