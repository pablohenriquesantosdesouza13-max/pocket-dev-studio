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
- **Etapa 1 — compilação ARM64: concluída** na execução [#16](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49877869962), commit `8d5c0d4f08c745cbd69a9d50d6c794c8f7963070`. O builder Termux concluiu a compilação release de `codex` e `codex-code-mode-host`; gerou `codex_0.177.4-1_aarch64.deb`. A etapa de extração confirmou exatamente um binário `bin/codex` e um `bin/codex-code-mode-host`, ambos não vazios.
- A execução completa do workflow falhou depois, no passo `Set up Android SDK`, com `EACCES: permission denied, mkdir '/usr/local/lib/android/sdk'`. Essa falha posterior não altera o resultado aprovado da Etapa 1; não foi corrigida nesta etapa.
- A Etapa 2 (auditoria ELF64/AArch64, PIE, linker Android, dependências e SHA-256) ainda não foi executada.

## Próximos gates

1. Auditar os binários ELF64/AArch64, PIE, interpretador Android, `DT_NEEDED`, SONAME e SHA-256.
2. Preparar e validar o runtime pelo empacotador PDS; gerar APK com Codex e PWA embutidos.
3. Build/lint/apksigner CI verde e teste de que APK contém os assets PWA.
4. Teste físico Motorola G34: iniciar Codex e helper, App Server stdio, login, chat, ferramentas, sandbox read-only, aprovações, backup/restore e persistência.
5. Assinatura release permanente guardada em segredo e publicação HostGator, somente após aprovação.

O PR nº 2 permanece Draft. Nenhum merge em `main` e nenhum rótulo de release pronto antes dos gates acima.
