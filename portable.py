"""Entry point for the self-contained Windows distribution."""
import sys
def offline(event, args):
    if event.startswith('socket.'):
        raise PermissionError()
sys.addaudithook(offline)

import ctypes, os, runpy, stat, tempfile
from pathlib import Path

def main():
    root = Path(__file__).absolute().parent
    base = root.parent
    if (root.drive.upper() in ('C:', os.environ['SystemDrive'].upper())
        or ctypes.windll.kernel32.GetDriveTypeW(root.anchor) != 3
        or not sys.flags.isolated or not sys.flags.no_site):
        raise ValueError()
    for part in (root, *root.parents):
        if part.lstat().st_file_attributes & (stat.FILE_ATTRIBUTE_REPARSE_POINT | stat.FILE_ATTRIBUTE_OFFLINE):
            raise ValueError()
        if part.name.lower().startswith(('onedrive','dropbox','google drive','icloud','百度网盘','坚果云')):
            raise ValueError()
    for key in ('OneDrive','OneDriveCommercial','OneDriveConsumer'):
        if os.getenv(key) and root.is_relative_to(Path(os.environ[key])):
            raise ValueError()
    os.chdir(root)
    sys.path.insert(0,str(root/'runtime'/'packages'))
    import zstandard, google.protobuf.empty_pb2, google.protobuf.unknown_fields
    # A new, unpredictable sibling for every run. Never modify an older report.
    target = base / ('AI-Atlas-Private-' + os.urandom(10).hex())
    if target.exists():
        raise ValueError()
    sys.argv = ['atlas.py', str(target)]
    try:
        runpy.run_path(str(root/'engine'/'atlas.py'),run_name='__main__')
    except SystemExit as status:
        if status.code != 0:
            return 1
        print(target.name)
        return 0
    return 1

if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception:
        sys.exit(1)
