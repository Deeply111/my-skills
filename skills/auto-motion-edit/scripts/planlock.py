"""分镜.json 的文件锁：几个组并行写同一份分镜时，读-改-写必须在锁里做完，避免互相覆盖。"""
import contextlib, json, os, time
from pathlib import Path


@contextlib.contextmanager
def locked(path: Path, timeout: float = 60):
    lock = Path(str(path) + '.lock')
    t0 = time.time()
    while True:
        try:
            fd = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.close(fd); break
        except FileExistsError:
            if time.time() - lock.stat().st_mtime > 120:  # 进程崩溃留下的旧锁
                lock.unlink(missing_ok=True); continue
            if time.time() - t0 > timeout:
                raise SystemExit(f'{lock} 被占用超过 {timeout:.0f} 秒；确认没有别的进程在写后删掉它')
            time.sleep(0.2)
    try:
        yield
    finally:
        lock.unlink(missing_ok=True)


def update(path: Path, fn):
    """在锁里读出分镜 → fn(data) 原地修改 → 写回。"""
    with locked(path):
        data = json.loads(path.read_text(encoding='utf-8'))
        fn(data)
        tmp = Path(str(path) + '.tmp')
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')
        os.replace(tmp, path)
        return data
