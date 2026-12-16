# Compilar o Android Companion — 3.3.5-alpha

Este diretório gera um APK de depuração. Ele ainda não inclui o runtime Codex Android, portanto o Companion abre a PWA e informa corretamente que o agente nativo não está disponível.

## Build local

Instale JDK 17, Android SDK 36, Android Build Tools 36.0.0 e Gradle 9.6.0. Configure `JAVA_HOME` e `ANDROID_HOME` (ou `ANDROID_SDK_ROOT`) e execute na raiz do pacote-fonte:

```bash
./tools/build_android_debug.sh
```

O script verifica as versões, compila `:app:assembleDebug` e `:app:lintDebug`, confere a assinatura debug com `apksigner` e grava o SHA-256 ao lado do APK.

O projeto contém `gradle-wrapper.properties`, mas não inclui os scripts/JAR do Gradle Wrapper. Por isso, o script local exige Gradle 9.6.0 instalado no sistema. Não foi incluído um wrapper incompleto ou um JAR não verificado.

## Build automatizado no GitHub

O workflow `.github/workflows/android-companion.yml` instala JDK 17, Android SDK 36 e Gradle 9.6.0, executa os testes web/contratos, compila o Companion e envia `app-debug.apk` e seu SHA-256 como artefato de CI. O workflow inicia em `workflow_dispatch`, push e pull request quando os caminhos Android/testes relevantes mudam.

O workflow existe no pacote-fonte, mas só será executado depois de o projeto ser colocado em um repositório GitHub e o workflow ser acionado. Nenhum APK foi produzido por esta sessão.

## Publicação

O APK debug não é uma versão de distribuição assinada com chave própria. Antes de distribuir, ainda será necessário configurar assinatura release, validar o pacote e executar o checklist do Motorola G34.
