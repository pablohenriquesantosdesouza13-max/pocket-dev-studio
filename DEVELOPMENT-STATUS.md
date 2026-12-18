# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 16 de dezembro de 2026

## Base importada

- O ZIP-fonte 3.3.5-alpha foi enviado, conferido por SHA-256, testado com `unzip -t` e extraído com validação de caminhos.
- A árvore completa está na branch `import/v3.3.5-alpha-source`; a `main` continua sem merge.
- O workflow de importação confirmou 15 testes Node e 63 testes Python aprovados.

## Companion Android

- JDK 17, Android SDK 36, Build Tools 36.0.0 e Gradle 9.6.0 já foram configurados no GitHub Actions.
- A migração de `onBackPressed` para AndroidX `OnBackPressedDispatcher` corrigiu o erro lint de navegação preditiva do Android 16.
- Um primeiro APK debug do Companion concluiu `assembleDebug`, `lintDebug` e `apksigner verify` (run `49682254469`). **Esse APK é antigo, não inclui Codex e não contém ainda a PWA local embutida; não é o APK para instalar como versão final.**
- O Gradle Wrapper oficial 9.6.0 está incluído (`gradlew`, `gradlew.bat`, JAR) com SHA-256 do JAR e da distribuição fixados.
- A PWA está sendo incorporada no APK via `WebViewAssetLoader`, em `https://appassets.androidplatform.net/assets/pocket-dev-studio-web/`. A tarefa de cópia foi migrada para a Variant Sources API do AGP após a primeira tentativa usar um `Provider` rejeitado pelo AGP 9.4. A CI mais recente precisa confirmar o novo build e os arquivos dentro do APK.
- A PWA embutida não depende da publicação HostGator para os testes Android. O deploy HostGator é apenas para a edição Web pública.

### Ajuste de memória da compilação — 16/12/2026

- A tentativa 14/1 compilou V8 e grande parte do workspace Rust, mas terminou com `SIGKILL` ao gerar o binário `codex-cli`, mesmo com um único processo Cargo. Isso confirma que limitar paralelismo, isoladamente, não foi suficiente para o pico de memória do LTO.
- A tentativa 14/2 foi iniciada no mesmo commit, mas será substituída pela execução 15 após o ajuste do workflow.
- Commit `3f9a6ec8b7e78fa7e35bfdf7e98c32d9db29b079`: além de manter um processo de compilação, o container passa a usar LTO desativado, 16 codegen units, sem debuginfo e opt-level 2 no perfil release. O objetivo é reduzir o pico de memória do `rustc` sem trocar o código upstream nem remover componentes.
- Execução de validação: [GitHub Actions run 49837020231](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49837020231).
- O resultado ainda precisa confirmar que o comando Rust recebeu esses overrides e que Codex + Code Mode Host foram realmente gerados.

## Runtime Codex Android ARM64

- Pipeline dedicada usa a receita oficial Termux fixada no commit `7cee0fbc1a64329584f4c22af6c399b66c1a2897`, Codex `0.177.4` e hash da fonte fixado.
- O patch de `CODEX_CODE_MODE_HOST_PATH` é aplicado antes da compilação, e o coletor reúne as bibliotecas privadas exigidas pela cadeia `DT_NEEDED`.
- **Etapa 1 concluída:** execução [49877869962](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49877869962), com pacote `codex_0.177.4-1_aarch64.deb` e os dois executáveis ARM64 extraídos.
- **Etapa 2 de auditoria estática concluída:** a etapa `Prepare Android APK runtime bundle` passou. O empacotador validou ELF64, AArch64, ET_DYN/PIE, interpretador `/system/bin/linker64`, SONAME, dependências dinâmicas resolvidas e SHA-256 no manifesto.
- A falha subsequente de provisionamento Android SDK foi identificada como permissão na recriação de `/usr/local/lib/android/sdk`. Correção aplicada no commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`, recriando a pasta com propriedade do usuário `runner`.
- Também foi criado `tools/audit_android_runtime.py` para produzir um relatório ELF legível e acrescentado upload antecipado do pacote, manifesto, bibliotecas e relatório.
- A revalidação da permissão do SDK e do relatório está em andamento na execução [50196767940](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940), commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`. Ainda não há confirmação de APK integrado gerado por essa execução.

## Pendências obrigatórias

1. Concluir Codex + Code Mode Host ARM64 no builder Termux; corrigir falhas reais do builder, patch ou linker.
2. Auditar ELF64/AArch64, PIE, interpretador Android, `DT_NEEDED`, SONAME e SHA-256.
3. Preparar o bundle com `tools/prepare_android_runtime.py`, gerar o manifesto e confirmar as dependências.
4. Gerar APK com runtime e PWA embutidos; verificar assinatura e presença dos assets.
5. Instalar no Motorola G34 e testar linker, `codex --version`, App Server stdio, helper Code Mode, login oficial e chat.
6. Comprovar sandbox read-only, chamadas de ferramentas, aprovação/recusa, rollback, backup/restore, persistência e seletor de arquivos.
7. Só depois gerar a assinatura release permanente e publicar a PWA na HostGator.

## O que depende do usuário

- Instalar o APK integrado e executar testes no Motorola G34.
- Realizar o login oficial no próprio aparelho.
- Guardar/configurar a chave de assinatura release e os segredos no GitHub, sem enviar credenciais ao repositório.
- Publicar a PWA na HostGator, caso queira a versão Web pública.

O PR nº 2 permanece Draft. Não fazer merge na `main` nem chamar o projeto de pronto até a CI atual e os testes físicos serem aprovados.
