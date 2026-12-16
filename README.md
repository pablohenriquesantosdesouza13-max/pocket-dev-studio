# Pocket Dev Studio — pacote de desenvolvimento 3.3.5-alpha

IDE mobile-first com PWA hospedável na HostGator e Companion Android em código-fonte. Esta atualização corrige a estratégia de empacotamento do runtime Codex para respeitar as restrições de execução de código do Android 10+.

## Estrutura

- `web/`: PWA, editor, estante de projetos, preview, biblioteca de assets, importação/exportação e integração com o Companion.
- `android/Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha/`: projeto Android Companion em código-fonte.
- `tests/`: testes de backup, segurança, contratos do Companion e preparação do runtime Android.
- `reports/`: log reproduzível da validação automatizada desta versão.
- `tools/validate.sh`: validação reproduzível da PWA, backup, contratos estáticos e núcleo Kotlin isolado.
- `tools/prepare_android_runtime.py`: audita ELF Android ARM64 PIE, dependências, SONAME e hashes; exige o marcador compilado `CODEX_CODE_MODE_HOST_PATH`, normaliza bibliotecas versionadas e prepara executáveis na pasta `jniLibs/arm64-v8a` do APK.
- `tools/apply_codex_android_patch.sh`: aplica o patch do Codex que permite apontar o Code Mode host pelo caminho incluído no APK.
- `tools/build_android_debug.sh`: build local do APK debug com JDK 17, Android SDK 36 e Gradle 9.6.0 instalados.
- `.github/workflows/android-companion.yml`: workflow para build/lint do APK debug e publicação do artefato de CI.
- `ANDROID-CODEX-FEASIBILITY.md`: evidências, arquitetura e limites da cadeia de runtime Codex no Android.

## O que esta base oferece

- Backup completo da estante com projetos, arquivos, conversas, histórico e anexos de imagem suportados.
- Restauração em transação única do IndexedDB; threads nativas são recriadas/descartadas com segurança, mantendo o histórico textual como contexto recuperável.
- Validação de caminhos portáveis, rejeição de traversal/prototype paths e limites compatíveis entre exportação e restauração.
- Fluxo de agente com ferramentas dinâmicas PDS, revisão explícita das mutações e filesystem Codex em modo read-only.
- Companion Android com verificação de runtime incorporado ao APK: executável Codex, helper, bibliotecas privadas e SHA-256.
- `PATH`, `LD_LIBRARY_PATH` e `CODEX_CODE_MODE_HOST_PATH` configurados para o runtime Android empacotado.
- Workflow de CI preparado para compilar e verificar o APK debug.

## Estado de entrega

**ALPHA — não instalar nem publicar como release final.** O pacote continua sem binários Codex Android, sem `runtime-manifest.json`, sem APK compilado nesta sessão e sem login App Server testado em dispositivo. A camada de runtime agora evita a estratégia incompatível de executar código copiado para armazenamento gravável, mas ainda depende de um build Android ARM64 real e da validação do linker/Code Mode host no aparelho.

A HostGator continua sendo o destino da PWA em `public_html/pocket-dev-studio/`. Não foi feito upload desta versão. A publicação web não ativa, por si só, o Codex local.

## Preparar runtime (somente após build Android revisado)

1. Compile `codex` e `codex-code-mode-host` para `aarch64-linux-android` na mesma versão e com as dependências dinâmicas exatas.
2. No checkout Codex usado para compilar, aplique `tools/apply_codex_android_patch.sh /caminho/do/checkout-codex`. O patch inclui o suporte ao `CODEX_CODE_MODE_HOST_PATH` usado pelo Companion; o empacotador rejeita executáveis sem esse marcador compilado.
3. Execute `tools/prepare_android_runtime.py` com os dois executáveis, cada `.so` privada e a versão exata. O empacotador utiliza `readelf` e `patchelf` quando precisa normalizar SONAMEs versionados.
4. Revise `app/src/main/assets/codex/DEPENDENCIES-TO-REVIEW.txt`, compile o APK e teste a instalação/execução em Android físico.

Não use executáveis genéricos `linux-aarch64`, binários de outra versão ou bibliotecas de outro build. O empacotador não compila Codex, não prova o funcionamento no aparelho e não substitui a integração real do upstream 0.177.4.

## Validar

Requisitos: Node.js, Python 3 e Kotlin compiler para a etapa Kotlin opcional.

```bash
./tools/validate.sh
```

Para compilar o Companion localmente, instale JDK 17, Android SDK 36, Build Tools 36.0.0 e Gradle 9.6.0 e execute:

```bash
./tools/build_android_debug.sh
```

Ou envie o projeto a um repositório GitHub para usar `.github/workflows/android-companion.yml`. O workflow foi adicionado ao código-fonte, mas ainda não foi executado nesta sessão.

A validação local e o build de CI não substituem execução do runtime Android, login OAuth, testes do sandbox, assinatura de distribuição ou testes físicos no Motorola G34.
