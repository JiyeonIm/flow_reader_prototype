"""Playwright(Python) 인프라. 백엔드(8000)와 프런트 dev(5173)를 자동 기동한다."""
import shutil
import signal
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


def _wait(url: str, timeout: float = 60) -> None:
    end = time.time() + timeout
    while time.time() < end:
        try:
            urllib.request.urlopen(url, timeout=2).read()
            return
        except Exception:
            time.sleep(0.5)
    raise RuntimeError(f"server not ready: {url}")


BACKEND_STOP_TIMEOUT = 30  # 정상 종료(lifespan shutdown) 대기 상한(초). DEC-047


def _kill_tree(p: subprocess.Popen) -> None:
    if sys.platform == "win32":
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True)
    else:
        p.kill()


def _stop_backend(p: subprocess.Popen, log_path: Path) -> None:
    """백엔드를 정상 종료한다(lifespan shutdown 실행). 시간 초과 시 강제 종료하고 실패로 알린다."""
    if p.poll() is None:
        if sys.platform == "win32":
            p.send_signal(signal.CTRL_BREAK_EVENT)  # 새 프로세스 그룹으로 띄웠으므로 pytest에는 닿지 않는다
        else:
            p.terminate()
        try:
            p.wait(timeout=BACKEND_STOP_TIMEOUT)
        except subprocess.TimeoutExpired:
            _kill_tree(p)
            p.wait()
            raise RuntimeError(f"backend did not shut down within {BACKEND_STOP_TIMEOUT}s; force-killed")
    log = log_path.read_text(encoding="utf-8", errors="replace") if log_path.exists() else ""
    if "Application shutdown complete" not in log:
        raise RuntimeError("backend exited without 'Application shutdown complete'; log: " + log[-2000:])


@pytest.fixture(scope="session")
def servers(tmp_path_factory):
    log_path = tmp_path_factory.mktemp("e2e-logs") / "backend.log"
    log_file = open(log_path, "wb")
    backend = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", "8000"],
        cwd=ROOT / "backend",
        stdout=log_file,
        stderr=subprocess.STDOUT,
        creationflags=getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0),
    )
    front = None
    try:
        front = subprocess.Popen([shutil.which("npm"), "run", "dev"], cwd=ROOT / "frontend")
        _wait("http://127.0.0.1:8000/api/health")
        _wait("http://127.0.0.1:5173/")
        yield
    finally:
        try:
            if front is not None:
                _kill_tree(front)  # 프런트는 앱 상태가 없다: npm->node->vite 트리를 강제 종료
        finally:
            try:
                _stop_backend(backend, log_path)
            finally:
                log_file.close()


@pytest.fixture()
def page(servers):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        ctx = browser.new_context(viewport={"width": 390, "height": 844})
        pg = ctx.new_page()
        pg.chrome_version = browser.version
        yield pg
        browser.close()
