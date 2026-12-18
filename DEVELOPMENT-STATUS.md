# Estado do desenvolvimento — Pocket Dev Studio 3.3.5-alpha

Data: 17/12/2026 23:58 BRT (America/Sao_Paulo)
Branch: `import/v3.3.5-alpha-source`
Head anterior à segunda restauração: `da548cd896912c9c884fcb48daf7ab301bfd436a`
Fonte de restauração das alterações Android: `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`

## Integridade da branch e restauração

Foi detectado que os checkpoints de documentação `44084efe`, `49feb8ab` e `3e86c7b` haviam deixado a branch com somente quatro entradas na árvore Git, porque os commits foram criados sem `base_tree_sha`. A primeira restauração foi feita em `dbe6d328ec2543e9879e50dfd2d700e898f763c8`, usando a árvore íntegra de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c`.

Em seguida, o workflow de importação #50 foi disparado porque a restauração reintroduziu o ZIP-fonte no diff. Ele validou o arquivo e criou `da548cd896912c9c884fcb48daf7ab301bfd436a`, mas reimportou a versão original do ZIP e substituiu 13 arquivos modificados do projeto Android/CI. A comparação de árvores identificou exatamente esses arquivos. Esta segunda restauração reaplica a árvore completa de `409267f11cdc394bf7d5018a61e8ec4b3bdf8b6c` (104 entradas), preservando as correções de Codex ARM64, auditoria ELF, SDK e Companion. O ZIP-fonte já existe na branch e não está sendo alterado nesta segunda restauração, evitando novo disparo do importador.

**Regra obrigatória para futuras atualizações:** criar árvore Git sempre com `base_tree_sha` do head atual; nunca criar uma árvore do zero para editar documentos.

## CI — estado observado antes desta segunda restauração

- **Integrated #17** (`50196767940`, SHA `953946ea7f79ce20ab1b84d4d5c36a107dae3e76`): foi cancelado quando o novo build integrado entrou no grupo de concorrência. Steps 1–5 passaram; o step 6 de compilação foi cancelado; sem artifacts.
- **Integrated #18** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351690), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): `in_progress`; setup passou e estava no step 3 de limpeza de espaço em disco; sem artifacts na consulta.
- **Companion #74** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213358769), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): `in_progress`; JDK, SDK 36 passaram; Gradle 9.6 estava sendo configurado.
- **Companion #75** (`50213388199`, SHA `da548cd896912c9c884fcb48daf7ab301bfd436a`): terminou com `action_required`; não interpretar como aprovação ou falha de build.
- **Import #50** ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50213351685), SHA `dbe6d328ec2543e9879e50dfd2d700e898f763c8`): concluiu `success` na validação do ZIP, testes e importação. A reimportação do ZIP substituiu 13 arquivos customizados, já identificados para restauração.

Os novos workflows gerados por esta segunda restauração devem ser consultados novamente; não iniciar builds manuais duplicados.

## Base técnica

- Codex `0.177.4`, builder Termux fixado em `7cee0fbc1a64329584f4c22af6c399b66c1a2897`.
- Run #16 gerou `codex_0.177.4-1_aarch64.deb`, com `codex` e `codex-code-mode-host` ARM64.
- O empacotador validou ELF64/AArch64/ET_DYN-PIE, linker `/system/bin/linker64`, SONAME, fechamento `DT_NEEDED` e SHA-256.
- Commit `953946ea7f79ce20ab1b84d4d5c36a107dae3e76` contém correção do SDK, `tools/audit_android_runtime.py`, auditoria explícita e upload antecipado.
- Companion #73 ([run](https://github.com/pablohenriquesantosdesouza13-max/pocket-dev-studio/actions/runs/50197978803)) passou e produziu APK Companion/PWA (2.571.693 bytes; SHA-256 `333645e6e14505dc20817c2fa4869b6bd78eabea225f6d25b65b4eca3ecb6e8b`), mas sem Codex integrado.

## Próximos gates

1. Confirmar a segunda restauração e a integridade de todos os arquivos.
2. Consultar novos IDs dos workflows e acompanhar o build integrado sem concorrência manual.
3. Verificar artifact de runtime, relatório ELF, Gradle, lint, `apksigner verify`, conteúdo do APK integrado e hashes.
4. Somente após APK integrado aprovado, pedir instalação e teste físico no Motorola G34.
5. Manter PR #2 Draft; sem merge em `main`, release, secrets, keystore ou deploy.
