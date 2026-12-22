"""下载已过专属期的 FredTalk 会员素材：走官方 www 地址，只跟随到 *.fred-fu.com 的跳转，按清单校验大小和 SHA-256。不带任何令牌。"""
import json, hashlib, sys, urllib.request
from urllib.parse import urlsplit
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
ROOT = Path(sys.argv[1]); OBJ = ROOT / '.artifacts/objects'; OBJ.mkdir(parents=True, exist_ok=True)
m = json.loads((ROOT / 'library/media-manifest.json').read_text(encoding='utf-8'))['files']
recs = {v['sha256']: v for v in m.values() if v.get('access') == 'members' and v.get('status') == 'reviewed' and v.get('delivery') == 'website'}
class R(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, hdrs, newurl):
        u = urlsplit(newurl)
        if u.scheme != 'https' or not (u.hostname == 'fred-fu.com' or u.hostname.endswith('.fred-fu.com')): raise ValueError('off-site redirect')
        return super().redirect_request(req, fp, code, msg, hdrs, newurl)
op = urllib.request.build_opener(R)
def get(v):
    d = OBJ / v['sha256']
    if d.is_file() and d.stat().st_size == v['size']: return 'have'
    try:
        data = op.open(urllib.request.Request(v['url'], headers={'Accept': 'application/octet-stream'}), timeout=120).read()
    except Exception as e: return f'fail {type(e).__name__}'
    if len(data) != v['size'] or hashlib.sha256(data).hexdigest() != v['sha256']: return 'mismatch'
    d.write_bytes(data); return 'ok'
from collections import Counter
with ThreadPoolExecutor(6) as ex: res = list(ex.map(get, recs.values()))
print(len(recs), Counter(r.split()[0] for r in res), Counter(r for r in res if r.startswith('fail')))
