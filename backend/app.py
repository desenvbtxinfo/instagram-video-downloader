from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from werkzeug.middleware.proxy_fix import ProxyFix
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from urllib.parse import urlparse
import os, tempfile, shutil, threading, time
import yt_dlp

app = Flask(__name__)
# O Render fica atrás de um proxy: usa o IP informado por ele.
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1)
# Contagem em memória: vale por processo e zera quando o serviço reinicia.
limiter = Limiter(get_remote_address, app=app, storage_uri="memory://")

# Sem FRONTEND_ORIGIN, nenhum outro site é autorizado pelo CORS.
# CORS não impede chamadas diretas à API.
allowed_origin = os.environ.get("FRONTEND_ORIGIN", "").strip()
if allowed_origin:
    CORS(app, resources={r"/download": {"origins": allowed_origin}})

ALLOWED_HOSTS = {"instagram.com", "www.instagram.com", "m.instagram.com"}
MAX_URL_LENGTH = 2000
MAX_FILE_BYTES = int(os.environ.get("MAX_FILE_MB", "100")) * 1024 * 1024
RATE_LIMIT = os.environ.get("RATE_LIMIT", "5 per minute")

def valid_instagram_url(value):
    if not isinstance(value, str) or len(value) > MAX_URL_LENGTH:
        return False
    try:
        parsed = urlparse(value.strip())
        return parsed.scheme in {"http", "https"} and (parsed.hostname or "").lower() in ALLOWED_HOSTS
    except Exception:
        return False

def remove_later(path, delay=600):
    def cleanup():
        time.sleep(delay)
        shutil.rmtree(path, ignore_errors=True)
    threading.Thread(target=cleanup, daemon=True).start()

@app.get("/")
def health():
    return jsonify({"status": "ok", "service": "instagram-video-backend"})

@app.errorhandler(429)
def too_many_requests(_error):
    return jsonify({"error": "Muitos pedidos. Aguarde um pouco e tente de novo."}), 429

@app.post("/download")
@limiter.limit(RATE_LIMIT)
def download():
    payload = request.get_json(silent=True) or {}
    url = (payload.get("url") or "").strip()
    if not valid_instagram_url(url):
        return jsonify({"error": "Insira uma URL válida do Instagram."}), 400

    workdir = tempfile.mkdtemp(prefix="ig_")
    try:
        opts = {
            "outtmpl": os.path.join(workdir, "%(title).80s-%(id)s.%(ext)s"),
            "format": "best[ext=mp4]/best",
            "merge_output_format": "mp4",
            "noplaylist": True,
            "quiet": True,
            "no_warnings": True,
            "restrictfilenames": True,
            "socket_timeout": 20,
            "max_filesize": MAX_FILE_BYTES,
        }
        with yt_dlp.YoutubeDL(opts) as ydl:
            ydl.download([url])
        candidates = [
            os.path.join(workdir, name) for name in os.listdir(workdir)
            if os.path.isfile(os.path.join(workdir, name))
            and not name.endswith((".part", ".ytdl"))
        ]
        if not candidates:
            raise RuntimeError("Nenhum arquivo de vídeo foi gerado.")
        video = max(candidates, key=os.path.getsize)
        name = secure_filename(os.path.basename(video)) or "video-instagram.mp4"
        response = send_file(video, as_attachment=True, download_name=name)
        remove_later(workdir)
        return response
    except Exception:
        shutil.rmtree(workdir, ignore_errors=True)
        return jsonify({
            "error": "Não foi possível baixar. O vídeo pode ser privado, exigir login, "
                     "estar restrito ou a URL pode estar incorreta."
        }), 422

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="0.0.0.0", port=port)
