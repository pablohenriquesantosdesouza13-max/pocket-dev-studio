# Repository status

Last reviewed: 2026-12-17

## Importação 3.3.5-alpha

- ZIP-fonte verdadeiro na branch `import/v3.3.5-alpha-source`; SHA-256, `unzip -t`, inspeção de caminhos e extração segura passaram.
- A árvore-fonte completa foi importada; `main` continua sem merge.
- A última verificação de fonte reportou 15 testes Node e 63 testes Python aprovados.
- O importador é acionado só quando o ZIP é alterado ou por despacho manual, para não sobrescrever correções.

## Companion Android

- JDK 17, Android SDK 36, Build Tools 36.0.0 e Gradle 9.6.0 provisionados em CI.
- Wrapper oficial Gradle 9.6.0 e hashes do JAR/distribuição incluídos.
- O workflow Android Companion [#63](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196894490) passou no commit `f3868aea75b77cd925cb977ebd99f2084f2a11fc`: SDK setup, instalação do SDK 36, Gradle 9.6.0, contratos/testes, `assembleDebug`, `lintDebug`, `apksigner verify` e inspeção dos assets PWA no APK.
- A revalidação Android Companion [#66](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50197473991), commit `7d37ca3856fd683eaf0e48963bcdb57a4f04093b`, estava em `Build and lint debug Companion` na última consulta; SDK, SDK 36, Gradle e validações anteriores passaram. Continua sendo workflow Companion separado, sem runtime Codex.
- O artifact Companion #63 é apenas APK-base com PWA; ele **não contém o runtime Codex**, pois é um workflow separado. Não entregar como APK integrado.
- A PWA é incorporada via tarefa Gradle de assets gerados registrada em `variant.sources.assets.addGeneratedSourceDirectory`, com bridge WebView via `WebViewAssetLoader`.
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

1. Aguardar a execução integrada [#17](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940): na última consulta (17/12/2026 22:03 BRT), steps 1–5 passaram e o step 6 `Build Codex and Code Mode Host with official Termux package builder` continuava `in_progress`; ainda sem artifacts.
2. Quando o run #17 concluir, confirmar o passo explícito `Audit Android ARM64 ELF, linker, dependencies and SHA-256` e o artifact antecipado.
2. Confirmar APK integrado com runtime Codex + Code Mode Host + PWA, Gradle build/lint, apksigner e inspeção de conteúdo. O APK do workflow Companion #63 não serve como substituto.
3. Entregar o APK integrado para instalação e validação no Motorola G34: linker, `codex --version`, App Server stdio, helper Code Mode, login oficial e chat.
4. Comprovar chamadas de ferramentas, sandbox read-only, aprovações/recusas, rollback, backup/restore, persistência e seletor de arquivos no aparelho.
5. Somente após os testes físicos: assinatura release permanente guardada em segredo e publicação HostGator, mediante aprovação do mantenedor.

O PR nº 2 permanece Draft. Nenhum merge em `main` e nenhum rótulo de release pronto antes dos gates acima.
