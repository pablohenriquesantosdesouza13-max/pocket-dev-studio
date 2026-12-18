# Relatório de validação — Pocket Dev Studio 3.3.5-alpha

Data: 15 de dezembro de 2026

## Resultados executados nesta sessão

| Verificação | Resultado |
|---|---|
| `node --check web/js/app.js` | Aprovado |
| `node --check web/js/pds-backup.js` | Aprovado |
| `node --test tests/test_backup_core.cjs` | 15 testes aprovados |
| `python3 web/docs/validate_release.py` | Aprovado |
| `python3 -m unittest discover -s tests -p 'test_*.py' -v` | 63 testes aprovados |
| `tools/validate-kotlin-core.sh` | 4 classes Kotlin compiladas contra stubs Android/JSON mínimos |
| `tools/build_android_debug.sh` | Não executado: Gradle 9.6.0 ausente neste ambiente |

**Total: 78 testes automatizados aprovados (15 Node + 63 Python).** A suíte completa `tools/validate.sh` terminou com sucesso. A compilação isolada incluiu `CodexRuntimeBundle.kt`, `CodexAppServer.kt`, `CodexRuntime.kt` e `ProjectStore.kt`; não inclui `MainActivity.kt` nem equivale a um build Android completo.

## Cobertura desta versão

- ZIP/backup: caminhos, colisões de arquivo/pasta, arquivos binários, anexos, histórico, conversas, limites agregados e restauração.
- PWA: sintaxe JS, cache/versionamento Service Worker e validação estrutural.
- Segurança: sandbox read-only no contrato do Codex, aprovação explícita das mutações, paths sensíveis, bloqueio de alteração nativa direta, serialização de ferramentas e persistência da thread.
- Android runtime packager: ELF64/AArch64, PIE (`ET_DYN`), interpretador Android, SONAME, fechamento `DT_NEEDED`, rejeição de symlinks, nomes `lib*.so`, normalização de nomes versionados, hashes e rollback.
- Patch do helper: teste de aplicação em fixture e segunda execução idempotente; empacotador exige que o executável Codex contenha o marcador compilado `CODEX_CODE_MODE_HOST_PATH`.
- Kotlin: compilação isolada das quatro classes listadas contra stubs.

Os testes do empacotador simulam a saída de `readelf` e `patchelf` por fixtures/mocks; não analisam binários Codex reais. A execução do patch em fixture não substitui aplicá-lo e compilar o checkout upstream 0.177.4.

## Não executado / limitações

- Build Android completo com Android SDK/Gradle real. Neste ambiente há Java e `kotlinc`, mas não há Gradle, Android SDK, `sdkmanager` ou ADB.
- APK debug ou release, verificação `apksigner` e instalação do Companion.
- Binários Android ARM64 reais de `codex` e `codex-code-mode-host`, bibliotecas privadas e manifesto de runtime.
- Execução do App Server `stdio://`, inicialização do helper, teste real de Code Mode e teste de bibliotecas no linker Android.
- Login ChatGPT, OAuth por código, `account/read`, criação/retomada de threads e ferramentas dinâmicas em aparelho.
- Prova de que a sandbox read-only bloqueia tentativas de escrita direta no Motorola G34.
- Teste end-to-end visual da PWA em navegador: a sessão anterior do ambiente reportou bloqueio do Chromium para navegação local (`ERR_BLOCKED_BY_ADMINISTRATOR`).
- Publicação da PWA na HostGator.

**Conclusão:** base alpha com 78 testes automatizados aprovados, validação estrutural da PWA e quatro classes Kotlin compiladas isoladamente. Não é APK pronto nem integração Codex operacional. Não instalar/publicar como versão final.

O log detalhado reproduzível desta execução está em `reports/validation-3.3.5-alpha.log`.
