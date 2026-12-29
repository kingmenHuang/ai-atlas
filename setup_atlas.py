"""Windows x64. Fetch only pinned public wheels before offline analysis."""
import ctypes, hashlib, io, json, os, re, subprocess, sys, tempfile, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def setup():
    key = sys.implementation.cache_tag
    wheels = json.loads((ROOT / 'wheels.lock').read_text('ascii'))
    if (sys.platform != 'win32' or not sys.flags.isolated or not sys.flags.no_site
            or key not in wheels or ROOT.drive.upper() in ('C:', os.environ['SystemDrive'].upper())
            or ctypes.windll.kernel32.GetDriveTypeW(ROOT.anchor) != 3):
        raise ValueError()
    system = Path(os.environ['SystemRoot']) / 'System32'
    home = Path(tempfile.mkdtemp(prefix='AtlasLocal-', dir=ROOT.parent))
    sid = re.search(rb'S-1-[0-9-]+', subprocess.check_output(
        [system/'whoami.exe','/user','/fo','csv','/nh'])).group().decode()
    subprocess.run([system/'icacls.exe',home,'/inheritance:r','/grant:r','*'+sid+':(OI)(CI)F'],
                   capture_output=True, check=True)
    os.environ.update(TMP=str(home), TEMP=str(home))
    lib = home/'packages'
    for name in ('protobuf', key):
        url, digest = wheels[name]
        if not url.startswith('https://files.pythonhosted.org/'):
            raise ValueError()
        data = subprocess.run([system/'curl.exe','-q','-fsS','--retry','2','--max-time','60',url],
                              check=True, capture_output=True).stdout
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError()
        with zipfile.ZipFile(io.BytesIO(data)) as wheel:
            wheel.extractall(lib)
    # Separate process. No network calls or installer code during history access.
    code = """import sys,runpy
def offline(event,args):
    if event.startswith('socket.'): raise PermissionError()
sys.addaudithook(offline)
sys.path.insert(0,sys.argv.pop(1))
import zstandard,google.protobuf.empty_pb2,google.protobuf.unknown_fields
runpy.run_path('engine/atlas.py',run_name='__main__')
"""
    result = subprocess.run([sys.executable,'-I','-B','-S','-c',code,lib,home/'Report'],
                            cwd=ROOT,capture_output=True)
    status = result.stdout.strip()
    if result.returncode or status not in (b'READY',b'READY_PARTIAL'):
        raise RuntimeError()
    print(status.decode(),home/'Report'/'AI-Atlas-2026.html')

if __name__ == '__main__':
    try:
        setup()
    except Exception:
        print('SETUP_FAILED')
        sys.exit(1)
