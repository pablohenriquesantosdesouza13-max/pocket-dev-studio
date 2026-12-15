# Pocket Dev Studio

IDE mobile-first para organizar projetos, editar arquivos, visualizar aplicações e integrar o Codex executado localmente no Android.

## Status do repositório

Este repositório privado contém documentação de arquitetura, regras de release e registros de validação. Os pacotes-fonte alpha v3.3.0 foram preparados separadamente nesta sessão, mas ainda não foram importados para este repositório.

A PWA pode funcionar como estúdio web por conta própria. A automação Codex requer o Android Companion e um runtime ARM64 compatível/licenciado, que ainda não está incluído.

## Estado da integração Android

- O código-fonte do Companion v3.3.0-alpha foi preparado e passou por compilação Kotlin isolada contra stubs.
- Não foi executado um build Android completo com Android SDK/Gradle real.
- Não existe APK validado.
- O runtime Codex ARM64 não está presente na fonte.
- O login oficial por código de dispositivo ainda não foi testado com uma conta real num aparelho físico.

## Princípios de release

1. Não anunciar recursos como concluídos só porque a interface existe.
2. Não distribuir APK antes de validar build, runtime e login real.
3. Preservar mudanças em branches/commits revisáveis.
4. Nunca armazenar credenciais, tokens, cookies, keystores ou arquivos .env no repositório.
5. Cada release deve incluir testes, limitações conhecidas e instruções claras.

Veja docs/REPOSITORY-STATUS.md e docs/ANDROID-ALPHA-ACCEPTANCE.md para o estado detalhado.
