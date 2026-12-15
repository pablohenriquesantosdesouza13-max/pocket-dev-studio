# Pocket Dev Studio

IDE mobile-first para organizar projetos, editar arquivos, visualizar aplicações e integrar o Codex executado localmente no Android.

## Status atual

Esta é uma base **3.3.0-alpha**. O código web e Android foi atualizado e está em validação. Ainda não existe APK pronto para uso: falta integrar e verificar um runtime Codex ARM64 compatível/licenciado e testar o login oficial num aparelho real.

- A PWA funciona como estúdio web e continua hospedada na HostGator.
- O Companion Android hospeda a PWA e, quando o runtime correto estiver presente, inicia Codex App Server local.
- O login projetado usa o fluxo oficial de código de dispositivo do Codex, sem API key.
- O filesystem do Codex fica em modo read-only; alterações ao projeto passam pelas ferramentas de revisão do Pocket Dev Studio.
- O histórico do projeto não deve conter senhas, tokens, cookies ou dados privados.

## Build Android

A workflow `Android alpha source build` compila o código para um APK debug de validação. Mesmo se o build passar, o APK não será utilizável como agente até a integração e validação do runtime ARM64.

Consulte `docs/ANDROID-ALPHA-ACCEPTANCE.md` e `docs/REPOSITORY-STATUS.md` antes de considerar qualquer versão pronta.

## Princípios de release

1. Não anunciar recursos como concluídos só porque a interface existe.
2. Não distribuir APK antes de validar build, runtime e login real.
3. Preservar mudanças em branches/commits revisáveis.
4. Nunca armazenar credenciais, tokens, keystores ou arquivos .env neste repositório.
5. Cada release deve incluir testes, limitações conhecidas e instruções claras.
