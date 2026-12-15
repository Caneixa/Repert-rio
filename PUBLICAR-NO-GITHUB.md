# Como publicar o app no GitHub Pages (grátis, sem instalar nada)

A pasta **`site/`** é a que vai para a internet. Ela contém só o app
(sem o servidor Python e sem os arquivos do jogo).

## Passo 1 — Criar a conta no GitHub

1. Abra https://github.com/signup
2. Use um e-mail, crie um nome de usuário (ex.: `andersongondin`)
3. Confirme o e-mail

## Passo 2 — Criar o repositório

1. Abra https://github.com/new
2. Em **Repository name**, digite: `repertorio`
3. Marque **Public**
4. Clique em **Create repository**

## Passo 3 — Enviar os arquivos

1. Na página do repositório, clique no link **uploading an existing file**
2. Abra a pasta `site/` no computador (ela fica em:
   `Documentos\Packia Agente\Meu primeiro projeto\site`)
3. Selecione **todos os arquivos de dentro dela** (Ctrl+A) e arraste para a
   área de upload do GitHub
   - Atenção: arraste os ARQUIVOS, não a pasta.
     O `index.html` tem que ficar na raiz do repositório.
4. Escreva uma mensagem qualquer (ex.: "primeira versão")
5. Clique em **Commit changes**

Arquivos que devem aparecer no repositório:
`index.html`, `estilo.css`, `app.js`, `letras.js`, `manifest.json`,
`service-worker.js`, `icone.svg`

## Passo 4 — Ligar o GitHub Pages

1. No repositório, clique em **Settings** (menu de cima)
2. No menu da esquerda, clique em **Pages**
3. Em **Source**, escolha **Deploy from a branch**
4. Em **Branch**, escolha **main** e a pasta **/ (root)**
5. Clique em **Save**

Espere de 1 a 3 minutos. Atualize a página de Pages até aparecer o aviso
verde com o endereço.

## Passo 5 — Abrir no celular

O endereço será:

```
https://SEU-USUARIO.github.io/repertorio/
```

Exemplo: `https://andersongondin.github.io/repertorio/`

1. Abra esse endereço no navegador do celular
2. Menu do navegador → **Adicionar à tela inicial**
3. Pronto: ícone na tela do celular, abre em tela cheia, na vertical
   e funciona sem internet.

## Para atualizar as letras depois

1. Rode `python converter-letras.py` na pasta do projeto
2. Copie o `letras.js` novo para a pasta `site/`
3. No GitHub, entre em `letras.js` → ícone de lápis → cole o novo conteúdo
   → **Commit changes**
