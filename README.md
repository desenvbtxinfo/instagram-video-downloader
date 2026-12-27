<p align="center"><img src="docs/banner.svg" width="100%" alt="Instagram Downloader"></p>

<p align="center"><strong>Instagram Video Downloader</strong><br>
GitHub Pages &nbsp; · &nbsp; Cloudflare Workers ou Flask com yt-dlp</p>

<p align="center">
  <a href="https://github.com/desenvbtxinfo/instagram-video-downloader/commits/main"><img src="https://img.shields.io/github/last-commit/desenvbtxinfo/instagram-video-downloader?label=atualizado&labelColor=161D25&color=F77737&style=flat" alt="Último commit"></a>
  <a href="https://github.com/desenvbtxinfo/instagram-video-downloader"><img src="https://img.shields.io/github/stars/desenvbtxinfo/instagram-video-downloader?label=estrelas&labelColor=161D25&color=F77737&style=flat" alt="Estrelas"></a>
</p>

<p align="center"><a href="#primeiros-passos">Primeiros passos</a> &nbsp; · &nbsp; <a href="#arquivos">Arquivos</a> &nbsp; · &nbsp; <a href="#limitações">Limitações</a></p>

<p align="center"><strong><a href="https://desenvbtxinfo.github.io/instagram-video-downloader/">Abrir a página</a> &nbsp; · &nbsp; <a href="#primeiros-passos">Configurar o backend</a></strong></p>

Página para colar o link de um Reel ou vídeo público e salvar o arquivo. A interface fica no GitHub Pages e a busca do vídeo roda em um backend separado.

> **Ainda falta configurar:** a página publicada está sem o endereço do backend, então o download não funciona até você seguir os passos abaixo.

|  | O que você precisa |
| --- | --- |
| **GitHub** | Para publicar a página |
| **Backend** | Conta grátis no Cloudflare (recomendado) ou um serviço Python como o Render |
| **Link** | De conteúdo público |

## Primeiros passos

**Opção A: Cloudflare Workers (sem instalar nada)**

1. Crie uma conta em <https://dash.cloudflare.com>.
2. Em **Workers & Pages → Create → Create Worker**, use o nome `instagram-video` e clique em **Deploy**.
3. Em **Edit code**, apague o exemplo, cole o conteúdo de [`cloudflare-worker/worker.js`](cloudflare-worker/worker.js) e clique em **Deploy**.
4. Copie a URL do Worker.
5. Em `index.html` e `frontend/index.html`, troque `COLOQUE_A_URL_DO_BACKEND_AQUI` por essa URL, sem barra no final.
6. Opcional: em **Settings → Variables**, crie `ALLOWED_ORIGIN` com `https://desenvbtxinfo.github.io`.

**Opção B: Flask no Render**

1. Em <https://render.com>, escolha **New → Blueprint** e selecione este repositório (usa o `render.yaml`).
2. Sem Blueprint, crie um Web Service na pasta `backend`, com build `pip install -r requirements.txt` e start `gunicorn app:app`.
3. Coloque a URL gerada no `index.html`, como no passo 5 acima.
4. Em **Environment**, defina `FRONTEND_ORIGIN` como `https://desenvbtxinfo.github.io` e refaça o deploy.

## Arquivos

| Caminho | O que é |
| --- | --- |
| `index.html` | Página publicada |
| `frontend/` | Cópia da interface |
| `cloudflare-worker/` | Backend em JavaScript |
| `backend/` | Backend em Flask com yt-dlp |

## Limitações

- O Instagram pode bloquear a busca ou exigir login, e conteúdo privado não é baixado
- O plano grátis do Cloudflare permite 100 mil requisições por dia
- O plano grátis do Render pode suspender o serviço por inatividade
- Antes de divulgar, adicione limite de uso e de tamanho, e não exponha cookies ou credenciais
- Marcas-d'água já gravadas no vídeo não são removidas

## Contribuir

| O que você quer fazer? | Onde ir |
| --- | --- |
| Relatar um erro | [Abrir uma issue](https://github.com/desenvbtxinfo/instagram-video-downloader/issues/new) |
| Sugerir uma função | [Abrir uma issue](https://github.com/desenvbtxinfo/instagram-video-downloader/issues/new) |
| Ver o código | [Arquivos](https://github.com/desenvbtxinfo/instagram-video-downloader/tree/main) · [Histórico](https://github.com/desenvbtxinfo/instagram-video-downloader/commits/main) |

## Licença e avisos

Use somente em vídeos que você publicou ou tem autorização para baixar. Projeto independente, sem vínculo com o Instagram ou a Meta.

Este repositório ainda não tem um arquivo de licença.
