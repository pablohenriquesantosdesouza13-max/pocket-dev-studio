# Pocket Dev Studio — continuidade entre conversas

Atualizado: 17/12/2026 23:58 BRT (America/Sao_Paulo)

## Identificação
- Repositório: https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio
- Branch: `import/v3.3.5-alpha-source`
- Head anterior à segunda restauração: `da548cd896912c9c884fcb48daf7ab301bfd436a`
- Fonte íntegra para restaurar o projeto Android: `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`
- PR #2 permanece aberto e Draft contra `main`.

## Incidentes de integridade detectados e correções
1. Os commits de documentação `44084efe`, `49feb8ab` e `3e86c7b` foram criados sem `base_tree_sha`; a branch ficou com apenas quatro entradas e perdeu aplicação, workflows, scripts e assets.
2. A primeira restauração `dbe6d328ec2543e9879e50dfd2d700e898f763c8` usou a árvore íntegra `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.
3. O importador #50 foi acionado porque o ZIP-fonte entrou no diff. Validou o ZIP e criou `da548cd896912c9c884fcb48daf7ab301bfd436a`, mas reimportou o código-fonte original e substituiu 13 arquivos customizados Android/CI.
4. A comparação de árvores identificou os 13 caminhos; esta segunda restauração reaplica a árvore íntegra de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`. O ZIP já está presente e não é alterado nesta correção.

**Nunca criar tree sem base:** usar sempre o tree SHA do head atual em `create_tree(base_tree_sha=...)`. Após qualquer commit, verificar o branch ref e a contagem/caminhos da árvore.

## Estado CI verificado às 23:58 BRT antes da segunda restauração
- Integrated #17 (`50196767940`): `cancelled` no step 6 quando o #18 assumiu o grupo de concorrência; sem artifacts.
- Integrated #18 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351690), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): `in_progress`, step 3 (limpeza de disco); sem artifacts.
- Companion #74 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769), mesmo SHA): `in_progress`; JDK e SDK 36 passaram; Gradle 9.6 em setup.
- Companion #75 (`50213388199`, SHA `da548cd896912c9c884fcb48daf7ab301bfd436a`): `action_required`; não é resultado de build.
- Import #50 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685)): `success`, mas reimportou o ZIP e reverteu 13 arquivos Android/CI, que estão sendo restaurados.

## Estado técnico de base
- Run #16 compilou Codex 0.177.4 e Code Mode Host ARM64; pacote `codex_0.177.4-1_aarch64.deb`.
- Empacotador passou em ELF64/AArch64/ET_DYN-PIE, linker Android, SONAME, DT_NEEDED e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` inclui correção de permissão SDK, `tools/audit_android_runtime.py`, auditoria explícita e upload antecipado.
- Companion #73 passou e gerou APK Companion/PWA, sem Codex. Não entregar como APK final.

## Próximo passo
1. Verificar branch e tree após esta restauração.
2. Consultar workflows #18/#74 e quaisquer novos runs disparados pela correção.
3. Aguardar compilação integrada, depois auditar ELF, bundle, APK, lint, assinatura debug e conteúdo interno.
4. Só com APK integrado aprovado, solicitar instalação, login oficial e teste no Motorola G34.

## Autonomia e limites
O usuário autorizou avançar automaticamente nas etapas reversíveis. Não iniciar builds duplicados; não tratar `in_progress` como sucesso. Manter PR #2 Draft, sem merge, release, secrets, keystore ou deploy. Teste físico, login oficial e publicação dependem do usuário.

## Automação
A automação **Avançar Pocket Dev Studio** permanece ativa. Em cada execução: verificar branch, workflows, jobs, logs e artifacts atuais; avançar gates permitidos; atualizar estes três documentos antes da mensagem, mesmo sem progresso. A agenda executa verificações horárias, não trabalho contínuo entre execuções.
