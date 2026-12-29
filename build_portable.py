import hashlib,json,os,shutil,subprocess,sys,zipfile
from pathlib import Path
src=Path(__file__).resolve().parent
cache,dest=[Path(x).resolve() for x in sys.argv[1:3]]
if dest.drive.upper() in ('C:',os.environ['SystemDrive'].upper()) or dest.is_relative_to(src):raise ValueError()
dest.mkdir()
os.environ.update(TEMP=str(dest),TMP=str(dest))
root=dest/'AI-Atlas-2026'
runtime=root/'runtime'
runtime.mkdir(parents=True)
wheels=json.loads((src/'wheels.lock').read_text())
for name,h,out in [('embed9.zip','cda80a9b1e75c0f1b4f9872ca1b417f0d19bce32facc811aea9180e70fad5fb9',runtime),
    ('cpython-314.whl',wheels['cpython-314'][1],runtime/'packages'),('protobuf.whl',wheels['protobuf'][1],runtime/'packages')]:
    f=cache/name
    if hashlib.sha256(f.read_bytes()).hexdigest()!=h:raise ValueError(name)
    with zipfile.ZipFile(f) as z:z.extractall(out)
for name in ['portable.py','LICENSE','presets.js','render.js','engine/atlas.py','engine/sources.py','engine/frame.html']+[
    'assets/Atlas'+a+b for a in ('Brand','Brush','Hand','Roman','Song') for b in ('.woff2','-OFL.txt')]:
    (root/name).parent.mkdir(exist_ok=True)
    shutil.copyfile(src/name,root/name)
(root/'README.txt').write_text((src/'PORTABLE.md').read_text(encoding='utf8').replace('Unsigned build / 未签名版本','Authenticode' if len(sys.argv)>3 else 'Unsigned build / 未签名版本'),encoding='utf8')
manifest = dest/'manifest.txt'
manifest.write_text(''.join(hashlib.sha256(f.read_bytes()).hexdigest().upper()+' '+f.relative_to(root).as_posix()+'\n'
    for f in sorted(root.rglob('*')) if f.is_file()),encoding='utf8')
compiler = Path(os.environ['SystemRoot'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
subprocess.run([compiler,'/nologo','/target:winexe','/platform:x64','/codepage:65001',
                '/out:'+str(root/'AI Atlas.exe'),'/win32icon:'+str(src/'Atlas.ico'),'/resource:'+str(manifest)+',manifest',src/'Portable.cs',src/'Sky.cs'],cwd=dest,check=True)
if len(sys.argv)>3:
    # Explicit SignTool path, approved certificate thumbprint and HTTPS timestamp service.
    tool,thumb,url=sys.argv[3:]
    if not url.startswith('https://') or not Path(tool).is_absolute():raise ValueError()
    exe=root/'AI Atlas.exe'
    subprocess.run([tool,'sign','/sha1',thumb,'/fd','SHA256','/tr',url,'/td','SHA256',exe],check=True)
    subprocess.run([tool,'verify','/pa','/all',exe],check=True)
    notice=root/'README.txt'
    # Do not change any files after compilation.
archive = dest/'AI-Atlas-Windows-x64.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED) as out:
    for item in sorted(root.rglob('*')):
        if item.is_file():out.write(item,item.relative_to(dest))
print(hashlib.sha256(archive.read_bytes()).hexdigest())
