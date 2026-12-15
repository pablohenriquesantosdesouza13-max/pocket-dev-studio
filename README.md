# Pocket Dev Studio

Projeto pessoal de IDE mobile-first com estante de projetos, editor, prévia e integração local com Codex.

## Estado do repositório

Este repositório foi criado para centralizar o desenvolvimento do Pocket Dev Studio. O código-fonte ainda será importado e revisado antes de qualquer release.

- Web/PWA: baseline disponível localmente na versão 3.2.0.
- Android Companion: existe um pacote de código-fonte 3.2.0, ainda sem APK validado.
- Codex App Server: integração Android não deve ser considerada funcional até concluir build, teste de runtime e login real.
- Nenhuma chave de API deve ser necessária; o objetivo é usar o fluxo oficial de login ChatGPT/Codex.

## Regras de release

1. Não anunciar recursos como prontos só porque a interface existe.
2. Não distribuir APK antes de validar build, runtime e login.
3. Preservar histórico e trabalhar em branches/commits revisáveis.
4. Nunca armazenar credenciais, tokens ou dados privados no repositório.
5. Cada release deve incluir testes, limitações conhecidas e instruções claras.

## Próxima etapa

Importar os fontes reais da PWA e do Android Companion, revisar a arquitetura e adicionar CI para validações e build Android.
