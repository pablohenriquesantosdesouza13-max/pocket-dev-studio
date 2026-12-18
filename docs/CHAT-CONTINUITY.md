# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 02:55 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Head da branch antes deste checkpoint: `cf8a78114eeed84a0ba5cd6870bc7e630a5143eb`
- Árvore verificada: `185809643e5c2438a153d3f3d06e07dde52ef3d3` (104 entradas; recursive=true; sem truncamento).
- PR #2: aberto, Draft, base `main`; não mesclado.

## Resultado atual — APK integrado aprovado para teste físico
O build integrado #19 concluiu com sucesso:
- Run: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490
- ID: `50213862490`; SHA de origem: `c2c48c7ee6f75b365906b1b176254dc68bf11a10`.
- Job `build-codex-and-apk`, ID `154864796869`: conclusão `success`.
- Steps principais 1–18 e etapas de cleanup concluídos com sucesso.
- Step 6 compilou Codex 0.177.4 e Code Mode Host ARM64 pelo builder Termux fixado.
- Steps 7–10 extraíram o pacote, prepararam o bundle, passaram a auditoria ELF e enviaram o snapshot de auditoria.
- Steps 11–15 configuraram JDK 17, Android SDK 36, Gradle 9.6 e validaram o Gradle Wrapper.
- Step 16 compilou, executou lint e verificou a assinatura do APK; Step 18 publicou os artifacts.

## Artifacts e hashes
- Artifact final: [Pocket-Dev-Studio-Codex-Android-ARM64-19](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490/artifacts/17197393978)
  - ID `17197393978`; ZIP: 274.709.569 bytes.
  - Digest do artifact: `sha256:5c4909604962ed4f8a49c661777865730fe1890d69fc1aed29d7890b898ffded`.
  - Expira em 17/01/2027 02:31:46 BRT.
- APK dentro do ZIP: `app-debug.apk`, 185.568.640 bytes (~177 MiB).
  - SHA-256: `d2e95b9751e275cb9022a9f2b6ca2cc8c9b15f1292d09e3f02aee9256ca37d4c`.
  - Assinatura debug verificada por `apksigner`; esquema APK Signature v2 aprovado; 1 signer.
- Snapshot de auditoria: [Pocket-Dev-Studio-Codex-ARM64-Audit-19](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213862490/artifacts/17197537913)
  - ID `17197537913`; ZIP: 266.597.807 bytes.
  - Digest: `sha256:028dbe4f9af3cef1cc066e54774acd6485923f312fed552570ced45787fae9b0`.
  - Expira em 17/01/2027 02:29:30 BRT.

## Evidências da auditoria
- Relatório `codex-runtime-elf-audit.txt`: `RESULT: PASS`.
- Codex e Code Mode Host: ELF64, AArch64, ET_DYN/PIE e PT_INTERP `/system/bin/linker64`.
- Bibliotecas privadas `libcrypto.so` e `libssl.so`: ELF64/AArch64/ET_DYN, SONAME correto e SHA-256 conferido.
- Todas as entradas `DT_NEEDED` resolvidas por bibliotecas privadas empacotadas ou bibliotecas de sistema Android.
- O ZIP final foi baixado e inspecionado: integridade ZIP aprovada; APK contém Codex, Code Mode Host, as duas bibliotecas privadas, manifesto e assets PWA (`index.html`, `js/app.js`, `sw.js`).
- Os quatro hashes das bibliotecas nativas extraídas do APK coincidem com `runtime-manifest.json`; SHA-256 do APK coincide com `app-debug.apk.sha256`.
- O código Android verifica hashes em `nativeLibraryDir`, inicia Codex por `ProcessBuilder` e aponta `CODEX_CODE_MODE_HOST_PATH` para o helper validado.
- O Companion #79 é um artifact separado, apenas Companion/PWA; não confundir com o artifact integrado #19.

## Correspondência com a branch
O SHA compilado pelo #19 é `c2c48c7ee6f75b365906b1b176254dc68bf11a10`. A branch estava em `cf8a78114eeed84a0ba5cd6870bc7e630a5143eb`, sete commits à frente. A comparação confirmou que as mudanças posteriores se limitam a `.github/workflows/android-companion.yml` e aos três documentos de status; não houve alteração de código Android/runtime após o build. O APK corresponde, portanto, ao código Android/runtime atualmente presente na branch.

## Próximo gate — depende do usuário
A validação estática e de artifact terminou. Ainda não houve execução em aparelho físico.
1. Baixar o artifact final #19 pelo link acima e extrair o ZIP.
2. Instalar `app-debug.apk` no Motorola G34.
3. Abrir o app e verificar se o status informa runtime Codex disponível e Code Mode Host disponível.
4. Realizar login pelo fluxo oficial de código de dispositivo do Codex e confirmar conta autenticada.
5. Executar uma tarefa simples de leitura/conversa e, depois, um teste de alteração de arquivo com aprovação explícita.

Não declarar o teste físico concluído até o usuário relatar o resultado. Se a instalação, inicialização ou login falhar, coletar a mensagem/log exato e corrigir com base nessa evidência.

## Limites
Manter PR #2 Draft. Não fazer merge em `main`, release, secrets, keystore ou deploy. Nenhuma chave privada foi criada ou solicitada. O teste físico e o login oficial são dependências do usuário.

## Automação
A automação horária foi desativada após atingir o gate de APK integrado aprovado, conforme a regra de parar e aguardar o teste físico do usuário. Não executar novos builds até que o teste no dispositivo indique uma correção necessária ou o usuário solicite retomada.
