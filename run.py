import subprocess
import sys
import os
import signal
import time
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = ROOT_DIR / "frontend"

def main():
    print("=" * 60)
    print("  MAILTRACE: Starting Backend & Frontend Unified Runner")
    print("=" * 60)

    # 1. Start Backend
    print("[1/2] Launching FastAPI Backend on http://127.0.0.1:8000 ...")
    backend_cmd = [
        sys.executable,
        "-m",
        "uvicorn",
        "app.main:app",
        "--app-dir",
        "backend",
        "--host",
        "127.0.0.1",
        "--port",
        "8000",
        "--reload"
    ]
    backend_proc = subprocess.Popen(
        backend_cmd,
        cwd=str(ROOT_DIR)
    )

    # 2. Start Frontend
    print("[2/2] Launching Vite Frontend on http://localhost:5173 ...")
    # On Windows, npm is npm.cmd
    npm_cmd = "npm.cmd" if os.name == "nt" else "npm"
    frontend_proc = subprocess.Popen(
        [npm_cmd, "run", "dev"],
        cwd=str(FRONTEND_DIR)
    )

    print("\n" + "=" * 60)
    print("  SYSTEM READY!")
    print("  - Frontend UI:  http://localhost:5173")
    print("  - Backend Docs: http://127.0.0.1:8000/docs")
    print("  Press Ctrl+C to terminate both servers safely.")
    print("=" * 60 + "\n")

    def signal_handler(sig, frame):
        print("\nStopping MailTrace servers...")
        try:
            backend_proc.terminate()
            frontend_proc.terminate()
        except Exception:
            pass
        sys.exit(0)

    signal.signal(signal.SIGINT, signal_handler)
    if hasattr(signal, "SIGTERM"):
        signal.signal(signal.SIGTERM, signal_handler)

    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        signal_handler(None, None)

if __name__ == "__main__":
    main()
