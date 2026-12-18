# Repository status

Last reviewed: 2026-12-16

## Importação 3.3.5-alpha

- ZIP-fonte verdadeiro na branch `import/v3.3.5-alpha-source`; SHA-256, `unzip -t`, inspeção de caminhos e extração segura passaram.
- A árvore-fonte completa foi importada; `main` continua sem merge.
- A última verificação de fonte reportou 15 testes Node e 63 testes Python aprovados.
- O importador é acionado só quando o ZIP é alterado ou por despacho manual, para não sobrescrever correções.

## Companion Android

- JDK 17, Android SDK 36, Build Tools 36.0.0 e Gradle 9.6.0 provisionados em CI.
- Wrapper oficial Gradle 9.6.0 e hashes do JAR/distribuição incluídos.
- Um APK debug anterior passou `assembleDebug`, `lintDebug` e `apksigner verify`, mas não contém Codex nem a integração final da PWA embutida.
- A PWA será incorporada via tarefa Gradle de assets gerados registrada em `variant.sources.assets.addGeneratedSourceDirectory`; a primeira versão usava o SourceSet API antigo e foi rejeitada pelo AGP 9.4. A correção Variant API está aguardando CI.
- A bridge WebView usa a origem local `appassets.androidplatform.net`, restrita ao frame principal. A publicação HostGator não é requisito para abrir o APK de teste.

## Runtime Codex Android ARM64

- Pipeline dedicada baseada no Termux commit `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Codex `0.177.4` e SHA-256 da fonte fixados.
- Patch PDS `CODEX_CODE_MODE_HOST_PATH` entregue na pasta de patches de nível superior do pacote Termux, conforme o mecanismo oficial.
- Coletor resolve dependências `DT_NEEDED` e copia apenas bibliotecas privadas necessárias.
- **Etapa 1 — compilação ARM64: concluída** na execução [#16](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49877869962), commit `8d5c0d4f08c745cbd69a9d50d6c794c8f7963070`. O builder Termux concluiu a compilação release de `codex` e `codex-code-mode-host`; gerou `codex_0.177.4-1_aarch64.deb`. A extração confirmou exatamente um binário de cada tipo, ambos não vazios.
- **Etapa 2 — auditoria estática ELF: validada** na mesma execução: a etapa `Prepare Android APK runtime bundle` concluiu com `PASS`. O empacotador exige ELF64/AArch64/ET_DYN (PIE), interpretador `/system/bin/linker64`, SONAME consistente para bibliotecas privadas, resolução integral de `DT_NEEDED` e SHA-256 dos binários e bibliotecas no manifesto.
- **Correção da falha posterior no Android SDK:** os logs mostraram que a limpeza apagava `/usr/local/lib/android/sdk` e o instalador não conseguia recriar a pasta. No commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`, o workflow recria a pasta com propriedade do usuário `runner` antes de chamar `android-actions/setup-android`.
- Foi acrescentado `tools/audit_android_runtime.py`, um passo explícito para gerar `codex-runtime-elf-audit.txt` e um upload antecipado do pacote/manifesto/bibliotecas. A revalidação da auditoria e da correção do SDK está na execução [#17](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940), commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`.

## Próximos gates

1. Auditar os binários ELF64/AArch64, PIE, interpretador Android, `DT_NEEDED`, SONAME e SHA-256.
2. Preparar e validar o runtime pelo empacotador PDS; gerar APK com Codex e PWA embutidos.
3. Build/lint/apksigner CI verde e teste de que APK contém os assets PWA.
4. Teste físico Motorola G34: iniciar Codex e helper, App Server stdio, login, chat, ferramentas, sandbox read-only, aprovações, backup/restore e persistência.
5. Assinatura release permanente guardada em segredo e publicação HostGator, somente após aprovação.

O PR nº 2 permanece Draft. Nenhum merge em `main` e nenhum rótulo de release pronto antes dos gates acima.
