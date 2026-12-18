# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 15 de dezembro de 2026

## Avanços desta atualização

- PWA e Companion versionados como 3.3.5-alpha; cache do Service Worker atualizado para não misturar recursos de versões anteriores.
- Corrigida a arquitetura do runtime Android: nenhum executável é copiado para `filesDir`/`cacheDir` nem recebe `chmod` depois da instalação.
- O Companion agora procura o Codex e o helper na área nativa extraída pelo Android (`applicationInfo.nativeLibraryDir`) e valida cada arquivo por SHA-256 antes de permitir inicialização.
- O Gradle foi configurado para empacotar arquivos nativos em `jniLibs/arm64-v8a` com extração legada (`extractNativeLibs=true`, `useLegacyPackaging=true`). Os nomes especiais `libpds_codex.so` e `libpds_codex_code_mode_host.so` permitem que Package Manager os extraia em Android API 29–35.
- O App Server recebe `PATH`, `LD_LIBRARY_PATH` e `CODEX_CODE_MODE_HOST_PATH`; o helper não depende da descoberta do executável por `termux-exec`.
- Criado patch upstream para Codex 0.177.4 que lê `CODEX_CODE_MODE_HOST_PATH` antes de tentar localizar o helper como executável irmão. O empacotador exige a presença desse marcador no binário final, evitando empacotar acidentalmente Codex sem o patch. O script de aplicação valida o contexto e é idempotente.
- O empacotador Android agora exige ELF64/AArch64 PIE (`ET_DYN`) nos executáveis, interpretador `/system/bin/linker64`, `SONAME` nas bibliotecas, fechamento de dependências e arquivos sem symlinks.
- Bibliotecas com nomes versionados como `libssl.so.3` são normalizadas para nomes extraíveis `libssl.so`, com atualização de `DT_SONAME` e referências `DT_NEEDED` via `patchelf`.
- O bundle e o diretório `jniLibs` são preparados em staging e ativados como par com rollback; backups antigos não são apagados silenciosamente.
- Criado workflow GitHub Actions para validação, build/lint do APK debug e verificação da assinatura. O workflow ainda não foi executado.
- Adicionados testes de empacotamento Android, PIE, normalização de SONAME, dependências, rollback e aplicação idempotente do patch do helper.

## Validação executada nesta sessão

- `node --check` em `web/js/app.js` e `web/js/pds-backup.js`.
- Testes Node do backup/ZIP: 15 aprovados.
- Validação estrutural da PWA: aprovada.
- Testes Python de contratos, segurança, packager e aplicação do patch: 63 aprovados.
- Total de testes automatizados: 78 (15 Node + 63 Python).
- Quatro classes Kotlin (`CodexRuntimeBundle`, `CodexAppServer`, `CodexRuntime` e `ProjectStore`) compiladas contra stubs Android/JSON mínimos; não inclui `MainActivity.kt` e não substitui o build Android Gradle.
- `tools/build_android_debug.sh` tentou iniciar, mas parou porque Gradle 9.6.0 não está instalado. Também não há Android SDK, `sdkmanager` ou ADB neste ambiente. Log completo em `reports/validation-3.3.5-alpha.log`.

## Situação que não pode ser apresentada como concluída

- Nenhum executável Codex/Code Mode host Android ARM64 foi produzido para esta entrega.
- Não existe `runtime-manifest.json` com hashes de binários reais nem bibliotecas nativas reais incluídas no Companion.
- Não foi gerado APK nesta sessão e o workflow de CI ainda não foi executado.
- Não houve build completo com Android SDK/Gradle, assinatura de distribuição ou instalação no Motorola G34.
- Não houve inicialização real do App Server, login ChatGPT por código de dispositivo, teste de Code Mode/helper, chamada de ferramenta ou ensaio da sandbox read-only.
- O patch `CODEX_CODE_MODE_HOST_PATH` foi testado com fixture local; sua integração em um build Codex 0.177.4 e o processo Android real ainda precisam ser verificados.
- Nenhum upload foi feito para a HostGator.

## Próximos marcos objetivos

1. Compilar `codex` e `codex-code-mode-host` a partir do mesmo código-fonte para `aarch64-linux-android`/`arm64-v8a`, aplicando o patch registrado.
2. Auditar as dependências `.so` exatas e preparar o bundle em `jniLibs/arm64-v8a`; não usar binários genéricos `linux-aarch64`.
3. Executar o workflow ou build local com Android SDK 36, corrigir eventuais erros Gradle/manifest/empacotamento e verificar APK.
4. Instalar no Motorola G34 e testar `codex --version`, `app-server --listen stdio://`, helper, bibliotecas, login, `account/read`, threads e ferramentas.
5. Comprovar que o sandbox read-only bloqueia gravação direta e que só as ferramentas PDS aprovadas podem alterar IndexedDB após consentimento.
6. Testar importação/exportação, backup, restauração, reinício, permissões, preview e navegação real.
7. Só depois assinar release, publicar a PWA na HostGator e tratar o Companion como versão pronta.

A PWA pode ser hospedada separadamente; o agente Codex local continua indisponível até os marcos Android acima serem comprovados.
