"""Only synthetic records. Exercise the packaged app in a fresh private profile."""
import json, os, subprocess, sys
from pathlib import Path
base = Path(sys.argv[1]).resolve()
home = base/'fixture'
data = home/'.workbuddy/projects/sample'
data.mkdir(parents=True)
for i in (1, 2):
    event = dict(role='user', type='message', content=f'fixture text stays private {i}', sessionId=f'test-{i}',
                 userId=f'fixture-id-{i}', timestamp=f'2026-01-0{i}T12:00:00Z', id=f'id-{i}')
    (data/f'{i}.jsonl').write_text(json.dumps(event)+'\n', encoding='utf8')
env = dict(os.environ, HOME=str(home), USERPROFILE=str(home), APPDATA=str(home/'AppData'))
win = sys.platform=='win32'
exe = base/'AI-Atlas-2026/AI Atlas.exe' if win else base/'AI Atlas.app/Contents/MacOS/AI Atlas'
r = subprocess.run([exe, '--check'], env=env, timeout=120)
assert r.returncode in (0,2), r.returncode
reports = base if win else home/'Library/Application Support/AI Atlas'
page, = reports.glob('AI-Atlas-Private-*/AI-Atlas-2026.html')
html = page.read_text(encoding='utf8')
record = json.loads(html.split('const dataset=')[1].split(';')[0])
assert record['all']['accounts']==2 and record['all']['n']==2
assert 'fixture-id-' not in html and 'fixture text stays private' not in html
assert 'function portrait(' in html and 'const qrBits=' in html and 'id="highlights"' in html
print('PASS anonymous fixture')
