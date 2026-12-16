# Integração ChatGPT/Codex por login — Pocket Dev Studio 3.3.5-alpha

## Objetivo

Usar a autenticação oficial do Codex associada à conta ChatGPT. Não usar OpenAI API key, endpoint PHP, proxy de tokens ou cobrança separada de API.

## Fluxo de login implementado no código

1. O Companion inicia `account/login/start` com `type: chatgptDeviceCode`.
2. O App Server retorna `verificationUrl` e `userCode`.
3. O app valida que o endereço é `https://auth.openai.com/codex/device`, mostra o código temporário e abre a página oficial no navegador.
4. O App Server emite `account/login/completed` e `account/updated`; o PWA atualiza o estado da conta ao receber o evento.

Esse fluxo evita depender de callback `localhost` no Android. O código implementado ainda não foi testado com uma conta real neste aparelho.

## Arquitetura

- PWA na HostGator: estante, editor, preview, ZIP e interface de conversa.
- Aplicativo Android local: WebView restrito ao domínio e caminho confiáveis, ponte JavaScript limitada e armazenamento privado.
- Runtime Codex Android: executável e manifesto de integridade específicos para Android/arm64-v8a; não estão incluídos nesta base alpha. Não usar binário genérico Linux ARM64.
- Codex App Server: processo local por stdio/JSONL, sob `CODEX_HOME` privado do aplicativo.

## Segurança de edição

- Conversa: ferramentas dinâmicas de leitura/inspeção.
- Agente: pode propor alterações por ferramentas do Pocket Dev Studio.
- O filesystem do Codex permanece `readOnly`; criação, escrita, renomeação e exclusão passam pela interface de aprovação do PWA.
- Alterações são serializadas por projeto e revalidam os arquivos após a confirmação. Se o arquivo mudar enquanto o diálogo está aberto, a operação é cancelada para evitar sobrescrever mudanças recentes.
- Tokens e credenciais nunca devem ir para IndexedDB, site, Git ou ZIP exportado.

## Limitações atuais

A integração só poderá ser considerada operacional após integrar um runtime compatível/licenciado, compilar e instalar o APK, testar login real, `account/read`, threads, dynamic tool calls, aprovar/recusar alterações e confirmar persistência em dispositivo ARM64.
