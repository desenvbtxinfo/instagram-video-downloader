# Backend gratuito no Cloudflare Workers (sem instalar nada)

1. Crie uma conta grátis em https://dash.cloudflare.com
2. Menu **Workers & Pages → Create → Create Worker** (pode usar o nome `instagram-video`) → **Deploy**.
3. Clique em **Edit code**, apague o exemplo, cole todo o conteúdo de `worker.js` e clique em **Deploy**.
4. Copie a URL do Worker, algo como `https://instagram-video.SEU-USUARIO.workers.dev`.
5. No GitHub, edite `index.html` (e `frontend/index.html`) e troque `COLOQUE_A_URL_DO_BACKEND_AQUI`
   por essa URL, sem barra no final.

Opcional: em **Settings → Variables**, crie `ALLOWED_ORIGIN` com `https://desenvbtxinfo.github.io`
para só a sua página poder usar o Worker.

Limites: o plano grátis permite 100 mil requisições por dia. O Instagram pode bloquear
a busca ou exigir login; nesses casos o vídeo não é encontrado. Use só em vídeos seus
ou com autorização.
