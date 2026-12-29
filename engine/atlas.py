"""AI ATLAS 2026. Windows and macOS Python 3.11+. Only fixed status codes go to stdout."""
from pathlib import Path
from collections import Counter,defaultdict
from datetime import date,timedelta
import sys,json,base64,re,statistics,os,subprocess,contextlib,tempfile,ctypes
studio=Path(__file__).resolve().parent
pub=studio.parent
def run():
 if sys.platform not in ('win32','darwin') or not __debug__:raise RuntimeError()
 sys.path.insert(0,str(studio))
 import sources as collect
 out=Path(sys.argv[1])
 if not out.is_absolute() or not collect.local(out) or out.drive.upper()=='C:' or out.resolve().is_relative_to(pub) or not collect.ok(out.parent):raise ValueError()
 if not out.exists():
  out.mkdir(mode=0o700)
  if sys.platform=='win32':
   sid=subprocess.check_output(['whoami','/user','/fo','csv','/nh'])
   uid=re.search(rb'S-1-5-21-[0-9-]+',sid)[0].decode()
   subprocess.run(['icacls',str(out),'/inheritance:r','/grant:r','*'+uid+':(OI)(CI)F'],check=True,capture_output=True)
  (out/'.atlas-private').touch()
 if sys.platform=='darwin' and (out.stat().st_uid!=os.getuid() or out.stat().st_mode&0o077):raise ValueError()
 if not collect.ok(out) or not (out/'.atlas-private').is_file():raise RuntimeError()
 tempfile.tempdir=str(out)
 exports=[Path(p) for p in sys.argv[2:]]
 if any(not collect.ok(p) or p.suffix.lower()!='.json' for p in exports):raise ValueError()
 collect.catalog(exports)
 d=collect.finalize()
 ev=d['data']
 def rng(x):return [min(x)[5:],max(x)[5:]]
 def daynum(x):return (date.fromisoformat(x)-date(2026,1,1)).days
 def streak(ds):
  best=run=0;prev=-100
  for v in sorted(ds):
   n=daynum(v)
   run=run+1 if n-prev==1 else 1
   if run>best:best=run;end=v
   prev=n
  return [best,(date.fromisoformat(end)-timedelta(days=best-1)).isoformat()[5:],end[5:]]
 def account(t,a):return t+' · '+('账号 %02d'%a if a else '归属未知')
 groups=defaultdict(list);subs=defaultdict(list)
 for r in ev:
  t,a,s,day,h,z,n,m,k,p=r
  assert re.fullmatch('[A-Za-z ]+',t) and all(re.fullmatch(r'[\w.\- ]+',v) for v in m)
  assert isinstance(a,int) and re.fullmatch(r'2026-\d\d-\d\d',day) and re.fullmatch(r'[\u4e00-\u9fffA-Z ]+',z)
  groups[t].append(r);subs[t,a].append(r)
 def overview(title,rows):
  daily=Counter();hours=[0]*24;topics=Counter();months=[0]*12;sess=defaultdict(set);multi=defaultdict(set);toolset=Counter();acc=set();indexed=0;fallen=0;models=Counter();tms=set();units=Counter();chars=0
  for t,a,s,day,h,z,n,m,k,p in rows:
   daily[day]+=1;hours[h]+=1;months[int(day[5:7])-1]+=1;units[s]+=1;toolset[t]+=1;multi[day].add(t)
   if a:acc.add((t,a))
   if n>0:topics[z]+=1;chars+=n
   if k=='仅末条':fallen+=1
   if k=='时间索引':indexed+=1
   if s not in sess:
    for md in m:
     if md!='其他模型':models[md]+=1;tms.add(s)
   sess[s].add(day)
  first,last=rng(daily)
  return dict(name=title,n=len(rows),sessions=len(sess),accounts=len(acc),first=first,last=last,months=months,hours=hours,span=streak(daily),days=len(daily),peak=daily.most_common(1)[0],daily={daynum(day):n for day,n in daily.items()},multi=sum(len(i)>1 for i in multi.values()),topics=topics.most_common(),models=models.most_common(),known=len(tms),tools=toolset.most_common(),late=sum(hours[:5]),ret=sum(len(x)>1 for x in sess.values()),deep=max(units.values()),fallback=fallen,indexed=indexed,chars=chars,med=statistics.median(units.values()))
 tot=overview('全部工具与账号',ev)
 by_tool_day=defaultdict(set)
 for t,a,s,day,*_ in ev:
  if a:by_tool_day[t,day].add(a)
 tot['joint']=len({day for (tool,day),ids in by_tool_day.items() if len(ids)>1})
 tools=[overview(t,groups[t]) for t,_ in tot['tools']]
 acct=[overview(account(t,a),subs[t,a]) for t,_ in tot['tools'] for a in sorted([x for y,x in subs if y==t],key=lambda a:a or 1e6)]
 assert sum(z['n'] for z in acct)==sum(z['n'] for z in tools)==tot['n']
 assert sum(z['sessions'] for z in acct)==sum(z['sessions'] for z in tools)==tot['sessions']
 assert all(sum(x['months'])==sum(x['hours'])==sum(x['daily'].values())==x['n'] for x in [tot]+tools+acct)
 
 names=dict(chatgpt='ChatGPT',claude='Claude',claudecode='Claude Code',grokbot='Grok Bot',codebuddy='CodeBuddy',cursor='Cursor',cline='Cline',copilot='Copilot',hermes='Hermes',kimi='Kimi',ollama='Ollama',gemini='Gemini',openai='OpenAI',trae='Trae',windsurf='Windsurf',openclaw='OpenClaw',cherrystudio='Cherry Studio',doubao='豆包',yuanbao='元宝',qwen='Qwen',chatbox='Chatbox',kiro='Kiro')
 traces=sorted({names[k] for k in d['apps'] if k in names and names[k] not in groups})
 bundle={'all':tot,'tools':tools,'accts':acct,'cut':d['until'],'traces':traces,'undated':d['undated'],'bad':d['diag'].get('坏行',0),'errors':d['errors'],'blocked':d['blocked'],'missing':d['missing']}
 def txt(p):return p.read_text(encoding='utf8')
 page=txt(studio/'frame.html')
 color=txt(pub/'presets.js').split('const palettes = ',1)[1].split(';',1)[0]
 assert color.startswith('[') and 'http' not in color
 page=page.replace('/*COLORS*/',color).replace('/*SKY*/',txt(pub/'render.js'))
 for f in ['Roman','Hand','Brand']:
  page=page.replace('__'+f+'__',base64.b64encode((pub/('assets/Atlas'+f+'.woff2')).read_bytes()).decode('ascii'))
 payload=json.dumps(bundle,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e')
 assert not re.search(r'(?i)(https?://|file:|[a-z]:[\\/]|@|[a-f0-9]{12,}|user_id|session_id|auth_token|\.jsonl)',payload)
 assert not any(x[2] in payload or (x[9] and x[9] in payload) for x in ev)
 page=page.replace('/*SUMMARY*/',payload)
 assert not re.search(r'(?i)(https?://|<iframe|<form\b|<link\b|<script[^>]+src=|XMLHttpRequest|WebSocket|sendBeacon|fetch\s*\(|localStorage|location\.|\.jsonl|creator_account_id|C:\\Users)',page)
 assert "connect-src 'none'" in page
 fp=out/'AI-Atlas-2026.html'
 if fp.exists():
  old=json.JSONDecoder().raw_decode(fp.read_text(encoding='utf8').split('const dataset=',1)[1])[0]
  if old['all']['n']>tot['n'] or len(old['tools'])>len(tools):return 'PRESERVED'
 with tempfile.NamedTemporaryFile(dir=out,mode='w',encoding='utf8',delete=False) as tmp:tmp.write(page)
 Path(tmp.name).replace(fp)
 return 'READY_PARTIAL' if d['errors'] else 'READY'
if __name__=='__main__':
 try:
  with open(os.devnull,'w') as sink,contextlib.redirect_stdout(sink),contextlib.redirect_stderr(sink):status=run()
 except Exception:status='FAILED'
 print(status)
 sys.exit(0 if status.startswith('READY') else 1)
