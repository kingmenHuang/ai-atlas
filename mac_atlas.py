"""macOS preview. No history or report contents are passed to the UI."""
import os, sys, subprocess, secrets, stat
from pathlib import Path

def offline(event, args):
    if event.startswith("socket."):
        raise PermissionError()
sys.addaudithook(offline)

def run():
    if sys.platform != "darwin":
        return 1
    os.umask(0o077)
    home = Path.home()
    folder = home/"Library/Application Support/AI Atlas"
    check = sys.argv[1:] == ["--check"]
    try:
        for p in (home, home/"Library", folder.parent, folder):
            if p.is_symlink():
                raise ValueError()
            p.mkdir(mode=0o700, exist_ok=True)
            if p.stat().st_dev != home.stat().st_dev or p.stat().st_uid != os.getuid():
                raise ValueError()
        if stat.S_IMODE(folder.stat().st_mode) != 0o700:
            raise ValueError()
        target = folder/("AI-Atlas-Private-"+secrets.token_hex(10))
        sys.argv = ["AI Atlas", str(target)]
        from engine import atlas
        status = atlas.run()
        file = target/"AI-Atlas-2026.html"
        if not file.is_file() or status not in ("READY", "READY_PARTIAL"):
            raise ValueError()
        if not check:
            subprocess.run(["/usr/bin/open", "-R", file], check=True)
        return 0 if status == "READY" else 2
    except Exception:
        if not check:
            subprocess.run(["/usr/bin/osascript","-e",'display alert "AI Atlas" message "未找到可用记录，或无法在本机保存年报。No usable history or private output unavailable."'])
        return 1

if __name__ == "__main__":
    sys.exit(run())
