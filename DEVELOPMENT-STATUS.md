# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 18/12/2026 02:55 BRT (America/Sao_Paulo)
Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
Branch: `import/v3.3.5-alpha-source`
Head da branch antes deste checkpoint documental: `cf8a78114eeed84a0ba5cd6870bc7e630a5143eb`
Árvore verificada: `185809643e5c2438a153d3f3d06e07dde52ef3d3` (104 entradas; recursive=true; sem truncamento)
PR #2: aberto e Draft contra `main`; não mesclado.

## Resultado — APK integrado aprovado para teste no aparelho

O build integrado #19 terminou com sucesso:
- Run: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490
- ID: `50213862490`; SHA compilado: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.
- Job `build-codex-and-apk`, ID `154864796869`: `success`.
- Todos os steps principais 1–18 e as etapas de encerramento passaram.
- Codex 0.177.4 e Code Mode Host ARM64 compilados pelo builder Termux fixado.
- Extração, preparação do bundle Android, auditoria ELF, JDK 17, SDK 36, Gradle 9.6, Gradle Wrapper, build APK, lint, assinatura debug, provenance e upload concluídos.

## Artifacts
- APK integrado: [artifact #19](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490/artifacts/17197393978), ID `17197393978`.
  - ZIP: 274.709.569 bytes.
  - Digest ZIP: `sha256:5c4909604962ed4f8a49c661777865730fe1890d69fc1aed29d7890b898ffded`.
  - Expira em 17/01/2027 02:31:46 BRT.
- Arquivo `app-debug.apk` dentro do ZIP: 185.568.640 bytes (~177 MiB).
  - SHA-256: `d2e95b9751e275cb9022a9f2b6ca2cc8c9b15f1292d09e3f02aee9256ca37d4c`.
  - Assinatura verificada pelo `apksigner`; APK Signature Scheme v2; um signer.
- Relatório/snapshot de auditoria: [artifact #19 audit](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490/artifacts/17197537913), ID `17197537913`, 266.597.807 bytes.
  - Digest: `sha256:028dbe4f9af3cef1cc066e54774acd6485923f312fed552570ced45787fae9b0`.
  - Expira em 17/01/2027 02:29:30 BRT.

## Evidências técnicas
- Relatório `codex-runtime-elf-audit.txt`: `RESULT: PASS`.
- Codex e Code Mode Host: ELF64, AArch64, ET_DYN/PIE e interpretador `/system/bin/linker64`.
- `libcrypto.so` e `libssl.so`: SONAME, arquitetura e SHA-256 conferidos.
- Todas as dependências `DT_NEEDED` resolvidas por bibliotecas privadas empacotadas ou bibliotecas de sistema Android.
- Inspecionei o ZIP final: arquivo íntegro, APK com Codex, Code Mode Host, bibliotecas privadas, manifesto e PWA (`index.html`, `js/app.js`, `sw.js`).
- Os hashes das quatro bibliotecas nativas dentro do APK coincidem com o manifesto; o hash do APK coincide com `app-debug.apk.sha256`.
- O código Android verifica os binários em `nativeLibraryDir`, inicia o Codex dali e configura `CODEX_CODE_MODE_HOST_PATH` para o helper validado.
- O Companion #79 é um APK separado sem runtime Codex; o artifact #19 acima é o integrado.

## Correspondência com o código atual
O build foi feito no SHA `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. O head da branch estava sete commits à frente, mas a comparação do GitHub mostrou somente alterações em `.github/workflows/android-companion.yml` e nos três documentos de status. Não houve alteração de código Android/runtime após o build. O APK corresponde ao código Android/runtime atual da branch.

## Única etapa pendente: teste físico do usuário

Ainda não houve execução em aparelho real. Próximas ações:
1. Baixar o artifact integrado #19 pelo link acima e extrair o ZIP.
2. Instalar `app-debug.apk` no Motorola G34.
3. Abrir o Pocket Dev Studio e conferir se o runtime Codex e o Code Mode Host aparecem como disponíveis.
4. Fazer login pelo fluxo oficial de código de dispositivo do Codex.
5. Testar uma conversa/leitura simples e uma alteração de arquivo com aprovação explícita.

Não vou declarar o teste físico concluído sem o resultado do aparelho. Se algo falhar, envie a mensagem exata ou o log para correção baseada em evidência.

## Limites
PR #2 continua Draft. Sem merge em `main`, release, secrets, keystore privada ou deploy. APK assinado com chave debug, destinado ao teste controlado.

## Automação
A automação horária foi desativada porque o APK integrado atingiu o gate solicitado. O desenvolvimento automático deve aguardar o teste físico e o retorno do usuário.
