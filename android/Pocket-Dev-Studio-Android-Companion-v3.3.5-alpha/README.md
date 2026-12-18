# Pocket Dev Studio Android Companion — 3.3.5-alpha

Este host Android abre a PWA Pocket Dev Studio e está preparado para iniciar o Codex App Server local somente quando um runtime Android ARM64 revisado estiver incorporado ao APK e verificado.

## Estado honesto do build

- Este diretório contém código-fonte, não um APK.
- Nenhum executável Codex, helper, biblioteca privada ou manifesto de runtime está incluído.
- `tools/prepare_android_runtime.py` só empacota arquivos de um build Android já concluído. Verifica ELF64/AArch64, interpretador, SONAME, fechamento de dependências, hashes e nomes extraíveis pelo Android.
- Android 10+ bloqueia execução de binários copiados para armazenamento gravável do app. Por isso os executáveis precisam ser incorporados como entradas `lib*.so` em `app/src/main/jniLibs/arm64-v8a/`, extraídos pelo PackageManager para `nativeLibraryDir` e verificados ali. O Companion não copia executáveis para `filesDir` nem usa `setExecutable`.
- O Companion passa `CODEX_CODE_MODE_HOST_PATH` para o helper com o caminho físico dentro de `nativeLibraryDir`. O Codex usado no build precisa incluir o patch em `patches/codex-android-code-mode-host-path.patch`; o empacotador exige o marcador compilado desse patch no executável final.
- O workflow GitHub Actions compila/linta o APK debug com JDK 17, SDK 36, AGP 9.4.0 e Gradle 9.6.0, mas ainda não foi executado nesta sessão.
- Nenhum build Android completo nem teste físico/login real foi feito aqui.

## Requisitos

- Android Gradle Plugin 9.4.0, Gradle 9.6.0, JDK 17 e Android SDK 36.
- Android 10 / API 29 ou mais recente.
- Codex e `codex-code-mode-host` construídos juntos para `aarch64-linux-android` / `arm64-v8a`.
- Todas as bibliotecas privadas exigidas por `DT_NEEDED`, vindas do mesmo build e com SONAME conferido.
- `readelf` e `patchelf` no ambiente de preparação do runtime.

## Preparar runtime

1. Obtenha/compile um checkout Codex Android ARM64 revisado. A cadeia de build Termux é uma referência técnica, não um binário Linux ARM64 comum.
2. Aplique o patch de descoberta do helper antes de compilar:

```bash
./tools/apply_codex_android_patch.sh /path/to/codex-source
```

3. Prepare o bundle com executáveis e todas as bibliotecas privadas:

```bash
python3 tools/prepare_android_runtime.py \
  --codex /path/to/codex \
  --code-mode-host /path/to/codex-code-mode-host \
  --library libc++_shared.so=/path/to/libc++_shared.so \
  --library libssl.so.3=/path/to/libssl.so.3 \
  --library libcrypto.so.3=/path/to/libcrypto.so.3 \
  --version 0.177.4
```

Passe somente dependências realmente exigidas. O empacotador coloca os dois executáveis e bibliotecas em `jniLibs/arm64-v8a/`, renomeia os SONAMEs versionados para nomes extraíveis pelo PackageManager, atualiza `DT_NEEDED` com patchelf e gera um manifesto SHA-256 em `assets/codex/`. Revise `DEPENDENCIES-TO-REVIEW.txt`.

## Arquitetura

1. O WebView carrega `https://pablolab.com.br/pocket-dev-studio/`.
2. `WebViewCompat.addWebMessageListener` expõe uma ponte restrita ao host confiável e ao frame principal.
3. O app verifica os binários dentro de `applicationInfo.nativeLibraryDir`, nunca executa código copiado para armazenamento gravável.
4. O App Server inicia `libpds_codex.so app-server --listen stdio://`; recebe `CODEX_HOME`, `HOME`, `TMPDIR`, `PATH`, `LD_LIBRARY_PATH` e `CODEX_CODE_MODE_HOST_PATH`.
5. Login ChatGPT usa `account/login/start` com `chatgptDeviceCode`; só abre `https://auth.openai.com/codex/device`.
6. Threads usam filesystem em modo read-only. Inspeção/mutações de projetos ocorrem pelas ferramentas dinâmicas PDS; mutações exigem aprovação explícita.
7. O IndexedDB do browser continua sendo a fonte autoritativa; o espelho nativo é sincronizado antes de cada turno.

## Compilar APK

- Build local: instalar JDK 17, SDK 36, Build Tools 36.0.0 e Gradle 9.6.0; executar `tools/build_android_debug.sh`.
- CI: `.github/workflows/android-companion.yml` compila e publica o APK debug como artefato. O workflow ainda precisa ser executado.
- `gradle-wrapper.properties` fixa Gradle 9.6.0; os scripts/JAR do wrapper não estão incluídos. O script local usa Gradle 9.6.0 instalado e o CI provisiona a versão explicitamente.

## Segurança

- Nenhuma chave OpenAI API é solicitada.
- Não adicionar `CODEX_HOME`, `auth.json`, cookies, tokens, keystores, `.env` ou credenciais ao repositório.
- Solicitações nativas de alteração de arquivos são recusadas. Mutação de arquivos só passa pelas ferramentas PDS aprovadas.
- A ausência de executáveis, helper, biblioteca, login ou sandbox válido mantém o agente indisponível; o app não simula funcionamento.
