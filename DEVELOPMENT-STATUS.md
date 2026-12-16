# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 16 de dezembro de 2026

## Base importada e validada

- O pacote-fonte 3.3.5-alpha foi enviado ao repositório e conferido por SHA-256 e integridade ZIP.
- A árvore completa foi importada na branch `import/v3.3.5-alpha-source`; a branch `main` permanece sem merge.
- Testes no GitHub Actions: 15 Node + 63 Python aprovados.
- A PWA passou na validação estrutural e nos testes do backup/ZIP.

## Companion Android

- JDK 17, Android SDK 36, Build Tools 36.0.0 e Gradle 9.6.0 foram configurados no GitHub Actions.
- Migração de `onBackPressed` para AndroidX `OnBackPressedDispatcher` corrigiu o erro lint `GestureBackNavigation`.
- Um build real do Companion concluiu `assembleDebug`, `lintDebug` e `apksigner verify`.
- Artifact de depuração produzido: `Pocket-Dev-Studio-Android-3.3.5-alpha-debug` (run 49682254469). Esse APK **não contém o runtime Codex**.
- O Gradle Wrapper oficial 9.6.0 foi adicionado: `gradlew`, `gradlew.bat`, `gradle-wrapper.jar`, checksum SHA-256 do JAR e distribuição fixada por SHA-256.
- Uma nova execução está validando o Wrapper após correção do `distributionUrl`; builds anteriores falharam porque a URL tinha uma barra invertida literal a mais.

## Runtime Codex Android ARM64

- Pipeline separada preparada com a receita oficial Termux, fixada no commit `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Codex 0.177.4 e checksum do tarball de origem estão fixados.
- Patch `CODEX_CODE_MODE_HOST_PATH` é injetado na pasta de patches do pacote Termux.
- Script de coleta de dependências percorre a cadeia `DT_NEEDED` com `readelf` e coleta somente bibliotecas privadas para o bundle.
- O primeiro workflow verificou checkout, receita e preparação do patch, depois iniciou a compilação oficial Termux. A tentativa inicial foi baseada numa injeção de script corrigida depois; a pipeline corrigida está na branch e aguarda execução.
- **Ainda não existe binário Codex/Code Mode Host aprovado, runtime-manifest real nem APK com agente integrado.**

## Pendências para fechar o projeto

1. Concluir a compilação Codex + Code Mode Host com Rusty V8 no builder Termux fixado.
2. Corrigir qualquer falha de container, ferramenta, patch ou linker que apareça; não fabricar executáveis nem substituir binários Linux genéricos.
3. Auditar os ELF Android AArch64, interpretador, SONAME, dependências dinâmicas e SHA-256.
4. Preparar o runtime com `tools/prepare_android_runtime.py` e gerar o manifesto.
5. Compilar o APK debug com runtime integrado, conferir assinatura e hashes.
6. Instalar no Motorola G34 e validar inicialização, App Server stdio, helper Code Mode, login oficial, threads, mensagens e ferramentas.
7. Comprovar sandbox read-only, aprovação/recusa, rollback, backup/restore, persistência, importação de arquivos e preview.
8. Definir URL/PWA do Companion e testar o caminho final de publicação.
9. Configurar chave release com armazenamento seguro e publicar o pacote Web na HostGator depois da revisão final.

## Limite atual

O Companion Android já foi compilado sem o agente. O runtime Codex ARM64 e a validação física ainda estão pendentes. Não considerar o app pronto para uso até os testes reais no G34 passarem.
