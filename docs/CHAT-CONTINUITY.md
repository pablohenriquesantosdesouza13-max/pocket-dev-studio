# Pocket Dev Studio — continuidade entre conversas

Atualizado: 18/12/2026 22:55 (America/Sao_Paulo)

## Identificação do projeto
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch de trabalho: `import/v3.3.5-alpha-source`
- Head confirmado neste checkpoint: `44084efe167e282986c27ff68f392be00b556b12`
- PR: #2, permanece Draft e aberto contra `main`.
- Não fazer merge em `main`, não publicar release e não marcar o projeto como pronto sem os gates e teste físico.

## Estado técnico confirmado
1. **Build ARM64 inicial concluído:** run #16, https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/49877869962, commit `8d5c0d4f08c745cbd69a9d50d6c794c8f7963070`. O builder Termux produziu `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` extraídos e não vazios.
2. **Auditoria estática feita durante o empacotamento:** a etapa `Prepare Android APK runtime bundle` passou. O script `tools/prepare_android_runtime.py` valida ELF64, AArch64, ET_DYN/PIE, interpretador `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e hashes SHA-256 no manifesto.
3. **Falha de permissão identificada:** a limpeza removia `/usr/local/lib/android/sdk`; `android-actions/setup-android` não conseguia recriar o diretório como usuário runner.
4. **Correção aplicada:** commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`, o workflow recria o diretório com proprietário runner antes do setup do SDK.
5. **Companion CI independente passou:** run #63, https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196894490. Passou SDK setup, Android SDK 36, Gradle 9.6, contratos/testes, assembleDebug, lintDebug, apksigner e verificação dos assets PWA. Esse APK Companion não contém Codex integrado.
6. **Auditoria explícita adicionada:** `tools/audit_android_runtime.py` gera `codex-runtime-elf-audit.txt`; workflow adicionou etapa de auditoria e upload antecipado de pacote/runtime antes do SDK para preservar evidências.

## Execução integrada em andamento
- Run #17: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50196767940
- Commit do workflow: `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`
- Última consulta em 18/12/2026 22:55 (America/Sao_Paulo): run #17 segue `in_progress`; steps 1–5 passaram e step 6, compilação Codex + Code Mode Host, continua `in_progress` desde 21:58 BRT (aprox. 57 minutos); sem artifacts. O job não mudou de etapa desde 21:58 BRT. A consulta aos logs retornou `404 BlobNotFound`, então ainda não há saída de compilação disponível para diagnóstico.
- A execução integrada permanece run #17 ID `50196767940`, SHA `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`. Não iniciar outra execução enquanto esta estiver ativa.
- Android Companion #73: ID 50197978803, commit `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`; concluído com `success` em 18/12/2026 22:06 BRT. Passaram setup JDK 17/SDK, SDK 36, Gradle 9.6, contratos, wrapper, build, lint, `apksigner verify` e upload. Artifact `Pocket-Dev-Studio-Android-3.3.5-alpha-debug` (2.571.693 bytes; SHA-256 `333645e6e14505dc20817c2fa4869b6bd78eabea225f6d25b65b4eca3ecb6e8b`). É APK Companion/PWA, sem runtime Codex; não é o APK integrado final.
- Não iniciar outro build integrado enquanto o run #17 estiver ativo.
- Depois da compilação, a mesma execução deve extrair os binários, preparar o bundle, executar o relatório ELF explícito, fazer upload antecipado e continuar no Android SDK, Gradle, APK, lint, assinatura e upload final.

## Checkpoint 18/12/2026 22:55 BRT
- Branch head confirmado: `44084efe167e282986c27ff68f392be00b556b12`.
- Sem mudança no run integrado #17: permanece na compilação do step 6; não iniciar execução concorrente.
- Companion #73 terminou com sucesso e gerou apenas o APK-base/PWA; não substitui o artifact integrado.
- Próximo passo: aguardar mudança do step 6; assim que houver conclusão, inspecionar logs, artifact de runtime e relatório ELF antes de qualquer correção.

## Próximo gate
Aguardar e verificar run #17. Se terminar:
- Em sucesso, ler relatório ELF e manifesto; verificar artifacts e confirmar que o APK integrado contém Codex, Code Mode Host e PWA.
- Em falha, inspecionar logs do step que falhou, fazer correção mínima, atualizar os registros e reexecutar sem criar builds concorrentes.
- Só quando o APK integrado estiver disponível, passar a instalação/teste real no Motorola G34 ao usuário. O teste físico, login oficial e verificação funcional no aparelho não podem ser declarados feitos pelo assistente.

## Autonomia operacional autorizada
O usuário autorizou o assistente a escolher e executar o próximo gate técnico sem pedir aprovação a cada etapa.
- Consultar estado real da branch, workflows, jobs e artifacts antes de cada ação.
- Não tratar `in_progress` como sucesso.
- Não criar builds duplicados; não repetir etapas já comprovadas sem motivo.
- Corrigir falhas comprovadas com o menor diff possível.
- Atualizar `docs/REPOSITORY-STATUS.md`, `DEVELOPMENT-STATUS.md` e este arquivo em cada marco verificável, com run, commit, evidência e pendência.
- Manter PR #2 Draft, branch isolada, sem merge em main, release, secrets, keystore ou deploy.
- Parar e pedir ação do usuário somente para instalação/testes físicos, login oficial, segredo/assinatura de release ou publicação.

## Acompanhamento agendado
- Automação ativa: `Automation_648a34186cc48191b04f7055c180baa8`
- Título: **Avançar Pocket Dev Studio**
- Modo: verificação condicional recorrente, no máximo uma vez por hora, fuso `America/Sao_Paulo`.
- Agenda horária (máximo uma execução por hora), fuso America/Sao_Paulo. A automação está ativa; a execução agendada mais recente ainda não produziu nova atualização registrada.
- Instruções: em cada execução agendada, verificar GitHub, avançar nos gates permitidos e enviar um resumo curto de estado; registrar explicitamente quando não houver mudança.
- Antes de cada atualização enviada, sincronizar este arquivo, docs/REPOSITORY-STATUS.md e DEVELOPMENT-STATUS.md com horário, branch/commit, runs ativos, evidências e próxima ação.
- Últimos registros de status sincronizados: `docs/REPOSITORY-STATUS.md` e `DEVELOPMENT-STATUS.md`; esta instrução de continuidade é atualizada por último para refletir o estado conjunto.

## Instrução para um novo chat
Começar lendo este arquivo, `docs/REPOSITORY-STATUS.md` e `DEVELOPMENT-STATUS.md`. Em seguida consultar diretamente o status atual da branch e da execução integrada #17 (ou qualquer execução mais recente que a substitua). Não pedir ao usuário para repetir essas informações.
