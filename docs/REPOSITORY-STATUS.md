# Repository status

Last reviewed: 2026-12-16

## Importação 3.3.5-alpha

- O ZIP verdadeiro `source-archives/Pocket-Dev-Studio-v3.3.5-alpha-source.zip` está presente na branch `import/v3.3.5-alpha-source`.
- GitHub Actions confirmou o SHA-256 esperado, validou `unzip -t`, inspecionou caminhos e executou a extração segura.
- 15 testes Node e 63 testes Python passaram.
- Os fontes estão importados na branch dedicada; `main` continua sem merge.
- O importador foi restringido para executar novamente somente se o ZIP de origem mudar, evitando sobrescrever futuras correções.

## Build Android Companion

- Wrapper oficial Gradle 9.6.0: `gradlew`, `gradlew.bat` e `gradle-wrapper.jar` estão incluídos.
- A distribuição Gradle 9.6.0 está fixada por SHA-256 oficial em `gradle-wrapper.properties`.
- Workflow Android concluiu `:app:assembleDebug`, `:app:lintDebug` e verificação `apksigner` com sucesso.
- Artifact debug disponível no GitHub Actions: `Pocket-Dev-Studio-Android-3.3.5-alpha-debug`.
- Esse APK inicial ainda não inclui Codex/Code Mode Host; é apenas a validação do Companion.

## Runtime Codex Android ARM64

- Pipeline dedicada criada usando o repositório Termux fixado no commit `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Receita Codex fixada em `0.177.4`, com SHA-256 do fonte verificado.
- Patch PDS `CODEX_CODE_MODE_HOST_PATH` é aplicado pelo mecanismo oficial de patches do pacote Termux.
- Coletor percorre a cadeia de `DT_NEEDED` e inclui somente bibliotecas privadas requeridas, sem substituir bibliotecas do sistema Android.
- Workflow de compilação está em execução; ainda não há binários aprovados nem runtime-manifest real.

## Pendências obrigatórias

1. Concluir build Codex + Code Mode Host com Rusty V8 no pacote Termux.
2. Corrigir erros que apareçam no ambiente de build e verificar o patch upstream no checkout compilado.
3. Passar os executáveis e bibliotecas reais pelo `prepare_android_runtime.py`.
4. Gerar APK com runtime integrado e verificar assinatura/hash.
5. Instalar no Motorola G34 e validar linker, `codex --version`, App Server stdio, helper e Code Mode.
6. Testar login oficial, `account/read`, threads, chat, ferramentas, sandbox read-only, aprovações e rollback.
7. Verificar no APK final que a PWA foi incorporada por `WebViewAssetLoader` e que a interface abre sem rede; testar o service worker e IndexedDB no Motorola G34.
8. Fazer assinatura release permanente e implantação HostGator somente após aprovação.

Nenhum APK sem runtime deve ser apresentado como Pocket Dev Studio com agente funcional.
