# Guia anti-404 — HostGator

Este guia foi feito para reduzir erros 404 ao publicar projetos estáticos na HostGator. Não existe uma configuração universal que impeça todo 404: o erro depende do caminho solicitado, do arquivo presente no servidor, da raiz associada ao domínio e das regras de redirecionamento.

## 1. Entenda a raiz correta do domínio

A documentação da HostGator informa que o domínio principal normalmente usa `public_html`, enquanto domínios adicionais e subdomínios podem usar outro diretório. Confirme a pasta na área **cPanel → Domínios**, olhando o diretório associado ao domínio. Não presuma que todo domínio usa a mesma pasta.

## 2. O `index.html` precisa estar diretamente na raiz publicada

Para um site estático, a estrutura esperada é:

```text
PASTA_RAIZ_DO_DOMINIO/
├── index.html
├── 404.html
├── manifest.webmanifest
├── sw.js
├── css/
│   └── app.css
├── js/
│   └── app.js
├── vendor/
│   └── jszip.min.js
└── assets/
    └── icons/
```

**Erro comum:** extrair o ZIP e enviar a pasta externa inteira, resultando em `public_html/pocket-dev-studio/index.html` quando o domínio espera `public_html/index.html`. Isso faz a URL principal procurar o arquivo no lugar errado.

Também confira se já existe um `index.php` de outro site na mesma pasta. Não o apague sem backup: a configuração `DirectoryIndex` do servidor pode priorizar outro arquivo de entrada. Se a raiz já hospeda WordPress ou outro site, prefira uma pasta/subdomínio próprio para este aplicativo em vez de misturar as aplicações.

Antes de publicar, abra o ZIP e confira se `index.html` está no primeiro nível do conteúdo que será enviado.

## 3. Não misture arquivos de versões antigas

Para atualizar o Pocket Dev Studio:

1. Faça backup da pasta atual na hospedagem.
2. Confirme a raiz do domínio.
3. Esta versão não usa configuração privada de API no servidor. A autenticação ChatGPT/Codex, quando disponível no companion Android, permanece no armazenamento privado do aparelho.
4. Remova apenas os arquivos antigos pertencentes ao Pocket Dev Studio naquela pasta — nunca apague pastas ou arquivos de outros sites/domínios.
5. Envie o conteúdo da versão nova, preservando as pastas `css`, `js`, `vendor` e `assets`.
6. Não envie arquivos de autenticação, tokens, `CODEX_HOME` ou credenciais para a hospedagem.
7. Confirme que `index.html` ficou diretamente na raiz certa.

A regra de ZIP limpo evita deixar versões antigas de scripts e folhas de estilo, mas a limpeza no servidor deve ser cuidadosa para não apagar conteúdo alheio ao projeto.

## 4. Prefira caminhos relativos e rotas por hash

Este pacote usa referências como:

```html
<link rel="stylesheet" href="./css/app.css">
<script src="./js/app.js"></script>
```

E navegação interna no formato `#/shelf` e `#/project/ID/files`.

Isso foi escolhido por dois motivos:

- `./` acompanha a localização da aplicação, inclusive quando ela fica dentro de uma subpasta.
- A parte depois de `#` não é enviada ao servidor HTTP. Portanto, mudar de tela não exige que o Apache encontre `/files`, `/editor` ou outra rota física.

Por isso, o Pocket Dev Studio não precisa de regra de rewrite no `.htaccess` apenas para suas telas internas.

## 5. Não substitua o `.htaccess` no escuro

O `.htaccess` pode controlar redirecionamentos, permissões e reescrita de URLs. Uma regra antiga ou incorreta pode provocar 404, 403, 500 ou ciclos de redirecionamento.

- Faça backup antes de editar.
- Não copie regras do WordPress para uma aplicação estática sem necessidade.
- Não substitua um `.htaccess` existente sem entender a função das regras usadas por outros conteúdos na mesma pasta.
- Este pacote não inclui um `.htaccess` obrigatório de propósito.

Se o domínio estiver dentro de subpasta e você quiser uma página 404 personalizada, configure a página de erro no cPanel para o caminho correto daquela aplicação. Não adicione um `ErrorDocument` com caminho absoluto sem confirmar o caminho público do domínio/subpasta.

## 6. Verificação pós-upload

Faça os testes nesta ordem:

1. Abra a URL exata do domínio e confirme que a página inicial carrega.
2. Abra `https://SEU-DOMINIO/css/app.css` (ou o caminho equivalente se estiver em subpasta). Deve carregar CSS, não uma página 404.
3. Abra `https://SEU-DOMINIO/js/app.js`.
4. Abra `https://SEU-DOMINIO/vendor/jszip.min.js`.
5. Teste criar projeto, salvar um arquivo e exportar ZIP.
6. Atualize a página e confirme que a estante continua salva.
7. Instale/abra a PWA e teste novamente.

Se a home abrir, mas CSS/JS derem 404, a causa costuma estar no caminho, na capitalização do nome, na pasta enviada ou em cache antigo — não na rota da página inicial.

## 7. Checklist de investigação para um 404 persistente

Registre a URL exata que falhou. Depois:

- Confirme se o domínio está ativo e apontando para a hospedagem correta.
- Confirme no cPanel qual é a pasta raiz associada ao domínio.
- Verifique se o arquivo solicitado existe exatamente naquele caminho.
- Confira cada segmento do caminho, incluindo letras maiúsculas/minúsculas. Em Linux, `Assets/Logo.png` e `assets/logo.png` podem ser caminhos diferentes.
- Veja se o ZIP criou uma pasta extra.
- Confira permissões de leitura e acesso das pastas/arquivos.
- Revise redirecionamentos e `.htaccess`, sempre com backup.
- Teste em janela anônima/outro navegador para descartar cache.
- Se o domínio foi configurado recentemente, verifique DNS/propagação.
- Se persistir, use os logs de acesso/erro do cPanel ou peça à HostGator o caminho físico resolvido para a URL que retornou 404.

## 8. Diferencie os códigos

- **404:** o recurso/caminho pedido não foi encontrado.
- **403:** o servidor encontrou o caminho, mas não permite acesso.
- **500:** erro interno, frequentemente relacionado a configuração ou código do servidor.
- **ERR_TOO_MANY_REDIRECTS:** ciclo de redirecionamentos; não é um 404.

Não tente resolver todos esses erros mexendo no `.htaccess` da mesma maneira.

## Fontes oficiais consultadas

- HostGator — Como corrigir o erro 404 no seu site: https://suporte.hostgator.com.br/hc/pt-br/articles/30812760076179-Como-corrigir-o-erro-404-no-seu-site
- HostGator — Como conferir se há arquivos do site na hospedagem: https://suporte.hostgator.com.br/hc/pt-br/articles/30807230913939-Como-conferir-se-h%C3%A1-arquivos-do-site-na-hospedagem
- HostGator — O que é e para que serve o arquivo .htaccess?: https://suporte.hostgator.com.br/hc/pt-br/articles/30817263758355-O-que-%C3%A9-e-para-que-serve-o-arquivo-htaccess
- HostGator — Como corrigir o erro ERR_TOO_MANY_REDIRECTS: https://suporte.hostgator.com.br/hc/pt-br/articles/30807166327699-Como-corrigir-o-erro-ERR-TOO-MANY-REDIRECTS

## 9. Atualização de versão e cache do navegador

A versão 3.3.5-alpha usa o cache `pocket-dev-studio-v3.3.5-alpha` no Service Worker. Depois do upload, abra a aplicação novamente com conexão ativa para que o navegador instale a versão nova. Esta release não contém endpoints PHP nem chamadas à OpenAI API. Se a interface continuar antiga, feche as abas/PWA abertas, reabra o endereço e, se necessário, limpe somente os dados em cache deste site. Não apague os dados de armazenamento do site sem exportar os projetos, pois eles ficam no IndexedDB local.
