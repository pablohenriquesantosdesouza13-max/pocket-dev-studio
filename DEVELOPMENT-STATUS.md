# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18 de dezembro de 2026 — 22:55 BRT

Branch head confirmado: `44084efe167e282986c27ff68f392be00b556b12`

## Base importada

- O ZIP-fonte 3.3.5-alpha foi enviado, conferido por SHA-256, testado com `unzip -t` e extraído com validação de caminhos.
- A árvore completa está na branch `import/v3.3.5-alpha-source`; a `main` continua sem merge.
- O workflow de importação confirmou 15 testes Node e 63 testes Python aprovados.

## Companion Android

- JDK 17, Android SDK 36, Build Tools 36.0.0 e Gradle 9.6.0 já foram configurados no GitHub Actions.
- A migração de `onBackPressed` para AndroidX `OnBackPressedDispatcher` corrigiu o erro lint de navegação preditiva do Android 16.
- O workflow Android Companion #63 passou em 17/12/2026: SDK setup, Android SDK 36, Gradle 9.6.0, testes de contrato, `assembleDebug`, `lintDebug`, `apksigner verify` e inspeção dos assets PWA no APK. Artifact: [run #63](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196894490). **Esse APK continua sendo apenas o Companion com PWA; não contém runtime Codex integrado.**
- A revalidação Android Companion #66 (run 50197473991) foi cancelada por atualizações posteriores da branch antes de concluir; não é evidência de APK integrado.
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

- Pipeline usa a receita oficial Termux fixada no commit `7cee0fbc1a64329584f4c22af6c399b66c1a2897`, Codex `0.177.4` e SHA-256 do source fixado.
- Patch `CODEX_CODE_MODE_HOST_PATH` aplicado antes da compilação; coletor reúne bibliotecas privadas da cadeia `DT_NEEDED`.
- **Etapa 1 concluída:** [run #16](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49877869962) compilou Codex e Code Mode Host ARM64 e gerou `codex_0.177.4-1_aarch64.deb`; a extração localizou os dois executáveis não vazios.
- **Etapa 2 — validação ELF estática concluída no empacotador:** a etapa `Prepare Android APK runtime bundle` passou no run #16. Foram verificadas características ELF64/AArch64/ET_DYN, interpretador Android `/system/bin/linker64`, SONAME, fechamento de dependências e hashes SHA-256 no manifesto.
- A falha de SDK foi corrigida no commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`: o workflow recria `/usr/local/lib/android/sdk` com propriedade do usuário `runner`. O Companion #63 confirmou setup e instalação do SDK sem erro e concluiu o build independente.
- Criados `tools/audit_android_runtime.py`, etapa dedicada de relatório ELF e upload antecipado do pacote/runtime para evidência reproduzível.
- **Revalidação integrada:** [run #17](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940), commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`; consulta 18/12/2026 22:55 BRT: steps 1–5 passaram, compilação Termux (step 6) segue `in_progress` desde 21:58 BRT (aprox. 57 min), sem artifacts. A consulta dos logs retornou `404 BlobNotFound` enquanto o job continua ativo; não há evidência de erro ou conclusão.
- Android Companion [run #73](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50197978803), commit `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`, concluiu com `success` em 18/12/2026 22:06 BRT: contratos, wrapper, build, lint, `apksigner verify` e upload passaram. Artifact `Pocket-Dev-Studio-Android-3.3.5-alpha-debug` (2.571.693 bytes; SHA-256 `333645e6e14505dc20817c2fa4869b6bd78eabea225f6d25b65b4eca3ecb6e8b`). Este APK é somente Companion/PWA, sem runtime Codex, e não é o integrado final.
- O próximo gate integrado permanece a conclusão da compilação, seguida da auditoria ELF explícita e upload antecipado. Não iniciar outro build enquanto #17 estiver ativo.
- APK integrado final e teste físico no Motorola G34 ainda não foram confirmados.

## Autonomia e continuidade

- O assistente deve consultar o estado real dos workflows e artefatos antes de escolher o próximo gate; nunca iniciar build duplicado se houver execução ativa no mesmo pipeline.
- Quando um gate passa, avançar automaticamente para o próximo gate tecnicamente permitido, sem pedir confirmação para tarefas reversíveis dentro da branch de desenvolvimento.
- Ao falhar, ler logs, aplicar somente a correção mínima relacionada ao erro comprovado e reexecutar. Não esconder falhas nem considerar execução em andamento como sucesso.
- Atualizar este arquivo, `docs/REPOSITORY-STATUS.md` e `docs/CHAT-CONTINUITY.md` em cada mensagem enviada ao usuário e em cada marco, mantendo commit, run, evidências, estado e próximo gate consistentes. A automação está configurada para enviar uma atualização breve a cada verificação horária, inclusive quando não houver avanço; nesse caso, deve dizer que não houve mudança e identificar a etapa ativa.
- Manter o PR #2 Draft, não fazer merge em `main`, não publicar release e não criar/usar secrets ou keystore por conta própria.
- Teste físico, login oficial, credenciais, assinatura release e publicação HostGator dependem do mantenedor; preparar instruções e solicitar ação apenas nesses pontos.

## Pendências obrigatórias

1. Concluir a execução integrada #17 e confirmar relatório ELF + artifact antecipado + correção do SDK.
2. Construir/verificar APK com runtime real e PWA embutidos; confirmar build, lint, apksigner e conteúdo interno.
3. Entregar o APK integrado para o mantenedor instalar no Motorola G34.
4. Validar no aparelho linker, Codex, helper, App Server stdio, login/chat, ferramentas, sandbox read-only, aprovações/recusas, rollback, backup/restore e persistência.
5. Após aprovação física, planejar assinatura release permanente e publicação HostGator.

## O que depende do usuário

- Instalar o APK integrado e executar testes no Motorola G34.
- Realizar o login oficial no próprio aparelho.
- Guardar/configurar a chave de assinatura release e os segredos no GitHub, sem enviar credenciais ao repositório.
- Publicar a PWA na HostGator, caso queira a versão Web pública.

O PR nº 2 permanece Draft. Não fazer merge na `main` nem chamar o projeto de pronto até a CI atual e os testes físicos serem aprovados.
