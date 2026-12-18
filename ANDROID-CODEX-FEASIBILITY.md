# Pocket Dev Studio — viabilidade do Codex no Android

**Revisado em:** 15 de dezembro de 2026  
**Versão do projeto:** 3.3.5-alpha

## Conclusão técnica

É tecnicamente possível compilar Codex para Android ARM64 usando a cadeia Android/NDK do Termux, que constrói separadamente `codex` e `codex-code-mode-host` para `aarch64-linux-android` e inclui dependências como `libc++` e OpenSSL. Isso não é o mesmo que um binário genérico Linux ARM64 e não prova, sozinho, integração com um APK separado.

A estratégia anterior — copiar binários para `filesDir` e marcar como executáveis — é incompatível com a política W^X do Android 10+ para apps modernos. A arquitetura foi corrigida: executáveis e bibliotecas devem entrar no APK em `app/src/main/jniLibs/arm64-v8a/`, ser extraídos pelo Package Manager para `applicationInfo.nativeLibraryDir` e executados a partir daí. O Companion não copia nem usa `setExecutable` em código nativo após a instalação.

## Evidências e riscos

1. **Restrição W^X do Android.** A partir do Android 10, aplicações que miram API 29+ não podem executar via `execve()` arquivos colocados em diretórios graváveis privados. Código executável deve ser incorporado ao pacote APK. A pasta nativa extraída pelo Package Manager é a estratégia adotada.
2. **Nomes de bibliotecas extraídas.** Em Android API 29–35, o Package Manager extrai bibliotecas de ABI com padrão `lib*.so`. Por isso os executáveis usam os nomes `libpds_codex.so` e `libpds_codex_code_mode_host.so`, embora sejam executáveis PIE, e as bibliotecas privadas precisam terminar com `.so`.
3. **Dependências versionadas.** Um SONAME como `libssl.so.3` não é um nome de arquivo extraível no padrão tradicional. O empacotador cria `libssl.so`, atualiza o SONAME e troca as referências `DT_NEEDED` em todos os ELF afetados com `patchelf`. O hash é calculado depois da alteração.
4. **Helper Code Mode.** Codex procura `codex-code-mode-host` ao lado do executável ou em `codex-resources`. Como o APK exige o nome extraível `libpds_codex_code_mode_host.so`, foi criado patch para Codex 0.177.4 que aceita `CODEX_CODE_MODE_HOST_PATH`. O launcher fornece esse caminho absoluto da área nativa do APK. O empacotador também procura o marcador `CODEX_CODE_MODE_HOST_PATH` dentro do executável final e rejeita binários sem a alteração compilada.
5. **Problema reportado no Termux.** A issue #34235 relata que, usando `termux-exec`/`linker64`, `current_exe()` pode resolver para `/apex/com.android.runtime/bin`, levando o Codex a procurar o helper no local errado. O Companion não usa a camada Termux para iniciar o processo, mas o caminho corrigido pelo patch ainda precisa de um teste Android real.
6. **Bibliotecas dinâmicas.** Não basta empacotar só os dois executáveis. Todas as dependências privadas de `DT_NEEDED` precisam ser fornecidas pelo mesmo build, com SONAME e ABI corretos. O empacotador rejeita dependência não resolvida.
7. **Sandbox.** A configuração `readOnly` é necessária, mas a validade do isolamento e as chamadas do Code Mode têm de ser comprovadas no Android real. Não remover a proteção para forçar o agente a iniciar.

## Arquitetura da versão 3.3.5-alpha

- Codex e helper compilados como ELF64/AArch64 PIE (`ET_DYN`) com interpretador `/system/bin/linker64`.
- Executáveis e bibliotecas em `app/src/main/jniLibs/arm64-v8a/` com nomes `lib*.so`.
- `android:extractNativeLibs="true"` e `packaging.jniLibs.useLegacyPackaging = true` para extração no diretório nativo do APK.
- Manifesto em `assets/codex/runtime-manifest.json`, com target, ABI, nomes e SHA-256 de cada arquivo final.
- Companion confere arquivos, diretório canônico, permissões e hashes antes de habilitar o runtime.
- App Server é iniciado com `stdio://`; `CODEX_HOME`, `HOME` e `TMPDIR` permanecem em diretórios graváveis próprios; `PATH` e `LD_LIBRARY_PATH` incluem `nativeLibraryDir`.
- `CODEX_CODE_MODE_HOST_PATH` aponta ao helper com o nome real do APK, usando um patch aplicado antes do build Codex.
- Codex fica em sandbox read-only; mutações de projeto passam somente pelas ferramentas dinâmicas PDS com aprovação visual.

## Ferramentas

`tools/prepare_android_runtime.py`:

- exige executáveis ELF64/AArch64 PIE e interpretador Android;
- exige bibliotecas ELF `DYN` com `DT_SONAME` consistente;
- rejeita symlinks e arquivos duplicados;
- verifica o fechamento `DT_NEEDED`, permitindo apenas uma lista explícita de libs públicas Android e bibliotecas privadas fornecidas;
- normaliza SONAMEs versionados, atualiza `DT_NEEDED` e calcula SHA-256 sobre os arquivos finais;
- prepara assets e `jniLibs` em staging e usa rollback para não perder o runtime anterior.

`tools/apply_codex_android_patch.sh` aplica o patch de caminho do helper ao checkout Codex 0.177.4 e permite execução repetida sem duplicar a mudança.

## Critérios mínimos para aprovar o runtime

1. Build reproduzível de ambos os executáveis para Android ARM64 com versão, revisão, toolchain, patches e licenças registrados.
2. Dependências dinâmicas auditadas e incluídas; manifesto SHA-256 produzido.
3. APK compilado pelo Android SDK real e verificado por `apksigner`.
4. APK instalado no Motorola G34; `codex --version` e início `app-server --listen stdio://` concluídos.
5. Helper iniciado pelo caminho explícito; teste de execução de ferramenta Code Mode.
6. Login por código, `account/read`, criação/retomada de thread e uma chamada dinâmica PDS concluídos.
7. Sandbox read-only comprovado contra tentativas de alteração direta; aprovação PDS testada.
8. Reinício, persistência, memória, importação/exportação e restauração validados.

## Fontes de referência

- Android Developers — Native libraries e `nativeLibraryDir`: https://developer.android.com/ndk/guides/jni-libs
- Android Developers — segurança e execução de código: https://developer.android.com/privacy-and-security/security-best-practices
- Termux — regra W^X e armazenamento de binários nativos no APK: https://github.com/termux/termux-packages/wiki/Termux-execution-environment
- Termux — build Codex Android: https://github.com/termux/termux-packages/blob/master/packages/codex/build.sh
- Termux — issue de localização do helper #34235: https://github.com/termux/termux-packages/issues/34235
- Codex — App Server protocol: https://developers.openai.com/codex/app-server
- Android Gradle Plugin / Gradle: https://developer.android.com/build/releases/about-agp

**Decisão:** manter o runtime e o agente indisponíveis até o APK e o fluxo inteiro serem provados em aparelho Android real. A PWA e a infraestrutura de integração estão em desenvolvimento; não se declara o Companion concluído.
