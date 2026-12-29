"""Read only known tool stores. Never send records to the invoking assistant."""
from pathlib import Path
import os,sys,sqlite3,json,io,re,stat,ctypes
home=Path.home()
roam=home/'Library/Application Support' if sys.platform=='darwin' else Path(os.getenv('APPDATA',home/'AppData/Roaming'))
folders={'Codex':home/'.codex','CursorApp':roam/'Cursor'}
R={'Codex':[folders['Codex']], 'WorkBuddy':[home/'.workbuddy',home/'.workbuddy-ai'],
 'Antigravity':[home/'.gemini/antigravity'], 'DeepSeek Harness':[home/'.dsh'],
 'LM Studio':[home/'.lmstudio'],'CodeBuddy':[home/'.codebuddy']}
def local(p):
 if sys.platform=='darwin':
  return p.is_relative_to(home) and not any(part in ('Mobile Documents','CloudStorage') for part in p.parts)
 return bool(p.drive and len(p.drive)==2 and ctypes.windll.kernel32.GetDriveTypeW(p.anchor)==3)
def ok(p):
 if not local(p):return False
 try:
  if sys.platform=='darwin':
   device=home.stat().st_dev
   for a in (p,*p.parents):
    entry=a.lstat()
    if stat.S_ISLNK(entry.st_mode) or entry.st_dev!=device or getattr(entry,'st_flags',0)&0x40000000:return False
    if a==home:break
   return True
  return not any(a.lstat().st_file_attributes & (stat.FILE_ATTRIBUTE_REPARSE_POINT|stat.FILE_ATTRIBUTE_OFFLINE) for a in (p,*p.parents))
 except OSError:return False
for app,roots in R.items():R[app]=[p for p in roots if ok(p)]
extra=[folders['Codex']/'thread_history_1.sqlite',home/'.local/share/opencode/opencode.db']
for r in R['WorkBuddy']:extra.extend(r.glob('**/workbuddy.db'))
for r in R['Antigravity']:extra.append(r/'conversation_summaries.db')
D={'apps':[],'blocked':0,'extra':extra}
def dbopen(p):return sqlite3.connect(p.as_uri()+'?mode=ro&immutable=1',uri=True)
def reader(p):
 if p.suffix in ('.zstd','.zst'):
  import zstandard
  return io.TextIOWrapper(zstandard.ZstdDecompressor().stream_reader(p.open('rb')),encoding='utf8',errors='replace')
 return p.open(encoding='utf-8-sig',errors='replace')
import datetime as DT,math,hashlib,itertools
from collections import defaultdict,Counter

def iter_frames(t):
 while t:yield t;t=t.tb_next

tz=DT.datetime.now().astimezone().tzinfo
now=DT.datetime.now(tz)
finish=min(now.timestamp(),DT.datetime(2027,1,1,tzinfo=tz).timestamp()-.001)
start=DT.datetime(2026,1,1,tzinfo=tz).timestamp()
def date(x):
 try:
  if isinstance(x,(int,float)) or str(x).replace('.','',1).isdecimal():
   a=float(x)
   while a>1e11:a/=1000
   return a if math.isfinite(a) else 0
  if not x:return 0
  d=DT.datetime.fromisoformat(str(x).replace('Z','+00:00'))
  if not d.tzinfo:d=d.replace(tzinfo=tz)
  return d.timestamp()
 except:return 0
def key(a):return hashlib.sha256(str(a).encode('utf8','replace')).hexdigest()
def content(a):
 if isinstance(a,str):return a
 if isinstance(a,dict):return content(a.get('text',a.get('content','')))
 if isinstance(a,list):return '\n'.join(content(x) for x in a if not isinstance(x,dict) or x.get('type','text') in ('text','input_text','user_text','richText','plainText','userText'))
 return ''
cats=[('软件与自动化',r'程序|脚本|代码|开发|编译|打包|接口|自动化|报错|python|git(?:hub)?|repo|bug\b|cli\b|sdk\b|\bapi\b|typescript|powershell|插件|前端|架构|部署'),('硬件与工程',r'主板|电路|引脚|单片机|硬件|pcb|嘉立创|easyeda|m5stack|esp32|传感器|舵机|3d打印'),('设计与创作',r'设计|排版|图片|字体|视频|绘画|海报|视觉|配色|界面|logo|剪辑|渲染|摄影|动画|音乐|文案|抖音|小红书'),('文档与数据',r'文件|报告|报表|数据|统计|汇总|文档|表格|表单|excel|ppt|pdf|word|markdown|写作|整理'),('AI 工具与研究',r'大模型|模型|推理|提示词|prompt|claude|gpt|codex|gemini|deepseek|workbuddy|agent|skill|mcp\b|人工智能|\bai\b'),('比较与学习',r'为什么|比较|对比|翻译|学习|解释|教程|分析|调研|查找|查一下|区别|原理|是什么|资料|如何')]
cats=[(c,re.compile(p,re.I)) for c,p in cats]
def topic(txt):
 t=txt[:4500];a,b=max([(len(re.findall(rx,t)), -i) for i,(_,rx) in enumerate(cats)])
 return cats[-b][0] if a else '其他与简短追问'
def model(x):
 if isinstance(x,dict):x=x.get('modelID') or x.get('modelId') or x.get('identifier') or x.get('name')
 if not isinstance(x,str) or not x.strip():return None
 x=x.lower().strip()
 if x in ('unknown','default','auto','<synthetic>','assistant','none','null','custom','undefined') or 'placeholder' in x:return None
 p=r'(?i)(?<![a-z])(?:gpt(?:[-_. ]?(?:oss|codex|[0-9](?:\.[0-9]+)?o?))?(?:[-_. ](?:mini|pro|codex|nano|high|xhigh|medium|spark|max|[0-9]b)){0,3}|(?:codex[-_ ]?)?(?:o[134])(?:-mini)?|(?:claude[-_. ]?)?(?:opus|sonnet|haiku)(?:[-_. ]?[0-9](?:[._-][0-9])?)?|claude(?:[-_. ]?[0-9](?:[._-][0-9])?)?(?:[-_. ](?:opus|sonnet|haiku))?|gemini|gemma|deepseek|qwen|grok|glm|mistral|llama|kimi|gpt-oss|hunyuan|doubao|minimax|hy3|hy2|hy1|混元|元宝|混元大模型|seed|yuanbao|yi-|phi-|mimo|trinity|nemotron|step|penguin)(?:[- ._]?(?:[vrmk]?[0-9]{1,3}(?:\.\d{1,2})?[bo]?|chat|ultra|fast|preview|reasoner|pro|plus|flash|mini|vision|think(?:ing)?|instruct|coder|turbo|opus|sonnet|haiku|lite|air|max|vl|coder-next|next|code|exp|high|low)){0,5}'
 m=re.search(p,x)
 if not m:return '其他模型'
 return m.group().replace(' ','-').replace('_','-').strip('-').upper()
def con(p):
 if not ok(p):raise OSError()
 try:
  db=sqlite3.connect(p.resolve().as_uri()+'?mode=ro',uri=True,timeout=1.2)
  db.execute('pragma query_only=on');db.execute('pragma trusted_schema=off');db.execute('pragma temp_store=memory');db.execute("select count(*) from sqlite_master").fetchone()
 except:db=dbopen(p);db.execute('pragma trusted_schema=off');db.execute('pragma temp_store=memory')
 return db
def lines(p):
 with reader(p) as f:
  for l in f:
   try:
    if l.strip():
     a=json.loads(l)
     if isinstance(a,dict):yield a
   except (ValueError, RecursionError):diag['坏行']+=1
def unique(seq):
 seen=set()
 for p in seq:
  k=os.path.normcase(str(p))
  if k not in seen and ok(p) and p.is_file():seen.add(k);yield p
def gl(t,path):return unique(f for r in R.get(t,[]) for f in r.glob(path))
X=list(map(Path,D['extra']))
rows=[];ids=set();sigs=set();diag=Counter();accounts={};models=defaultdict(set);index={};bad=set();proj={};sources=Counter();timeless=Counter();fallback=Counter();candidates=Counter()
def info(t,s,a=None,pr=None):
 k=(t,str(s))
 if isinstance(a,(str,int)) and str(a).strip().lower() not in ('','unknown','anonymous','none','null','default','local','0','-1','undefined'):
  u=key(t+'|'+str(a))
  if k in accounts and accounts[k]!=u:accounts[k]=None
  else:accounts[k]=u
 if pr and isinstance(pr,str):
  norm=os.path.normcase(os.path.normpath(pr)).rstrip('\\')
  if len(norm)>7 and norm not in [str(home).lower(),str(home/'Documents').lower(),str(home/'Desktop').lower()] and '\\documents\\codex\\' not in norm and '\\.workbuddy\\workspace' not in norm:proj[k]=key(norm)
def mod(t,s,m):
 n=model(m)
 if n:models[t,str(s)].add(n)
def add(t,s,time,txt,mid=None,kind='详细',account=None):
 k=(t,str(s))
 if not s or k in bad:return
 dt=date(time)
 if not dt:timeless[t]+=1;return
 if not start<=dt<=finish:return
 txt=content(txt).strip()
 if txt.startswith(('<environment_context>','<system-reminder>','<permissions instructions>','<collaboration_mode>','# AGENTS.md instructions','<turn_aborted>','<subagent_notification>','<local-command','<command-name>','<task-notification>','<user_instructions>','<app-context>','<skills_instructions>','<command-message>','<claude_background_info>','<ide_opened_file>')):diag['注入']+=1;return
 if not txt and not mid:return
 if account:info(t,s,account)
 sig=(round(dt*1000),key(re.sub(r'\s+',' ',txt))) if len(txt)>=16 else (k,round(dt*1000),key(txt))
 uid=(t,str(mid)) if isinstance(mid,str) and len(mid)>=16 else ((k,str(mid)) if mid is not None else sig)
 if uid in ids or sig in sigs:
  diag['副本']+=1;return
 ids.add(uid);sigs.add(sig)
 if kind!='详细':fallback[t]+=1
 rows.append((k,int(dt),topic(txt),len(txt),kind))
 sources[k]+=1
def guarded(fn,*a):
 try:fn(*a)
 except Exception as e:diag['异常']+=1;errors[(fn.__name__,type(e).__name__,list(iter_frames(e.__traceback__))[-1].tb_lineno)]+=1
errors=Counter()
def task(label):pass
def cxstate(p):
 t='Codex';db=con(p)
 cols={x[1] for x in db.execute('pragma table_info(threads)')}
 if not cols:return
 fields='id creator_account_id creator_user_id cwd model agent_role agent_path source thread_source has_user_event created_at first_user_message attached_thread_parent_id'.split()
 for s,acc,user,cwd,m,role,path,source,ts,has,created,first,parent in db.execute('select '+','.join(f if f in cols else 'NULL' for f in fields)+' from threads'):
  k=(t,str(s))
  if role or (path and path not in ('root','/root')) or parent or ts in ['agent_created_thread','guardian_review','subagent','automation','background'] or 'subagent' in str(source).lower() or 'review' in str(source).lower():bad.add(k);continue
  info(t,s,acc or user,cwd);mod(t,s,m)
  if has!=0 and first:index.setdefault(k,(created,first))
 db.close()
def cx(p):
 t='Codex';s=None;ms=set();q=[];v=[];z=[];mids=set();automated=set()
 for a in lines(p):
  typ=a.get('type');d=a.get('payload',{});stamp=a.get('timestamp')
  if not isinstance(d,dict):continue
  if typ=='session_meta':
   if s:continue
   s=d.get('id') or d.get('session_id')
   if not s:return
   if (t,str(s)) in bad or d.get('thread_source') in ['agent_created_thread','guardian_review','subagent','automation','background'] or 'subagent' in str(d.get('source','')).lower():bad.add((t,str(s)));return
   info(t,s,d.get('creator_account_id') or d.get('creator_user_id'),d.get('cwd'))
  if not s:continue
  if typ in ['turn_context','token_usage_record'] and isinstance(d.get('model'),str):ms.add(d['model'])
  if typ=='event_msg' and d.get('type')=='task_started':
   near=d.get('turn_attribution') or {}
   if near.get('parent_turn_id') or near.get('initiating_agent_path') not in (None,'','/root','root'):automated.add(d.get('turn_id'))
  if typ=='event_msg' and d.get('type')=='item_completed':
   v0=d.get('item') or {}
   if v0.get('type') in ('user_message','userMessage','UserMessage') and d.get('turn_id') not in automated and d.get('thread_id',s)==s:
    q.append((d.get('started_at_ms') or stamp,v0.get('content'),v0.get('id') or v0.get('client_id') or d.get('turn_id')))
  if typ=='event_msg' and d.get('type')=='user_message':v.append((stamp,d.get('message'),d.get('id')))
  if typ=='response_item' and d.get('type')=='message' and d.get('role')=='user':
   x=d.get('internal_chat_message_metadata_passthrough') or {}
   if not isinstance(x,dict):x={}
   if not automated or x.get('turn_id') not in automated:
    z.append((x.get('create_time') or stamp,d.get('content'),d.get('id') or x.get('turn_id')))
 if s:
  for m in ms:mod(t,s,m)
  for ts,txt,id0 in q or v or z:add(t,s,ts,txt,id0)
def cxitems(p):
 db=con(p)
 for s,tid,i,tm,c0 in db.execute("""select thread_id,turn_id,item_id,coalesce(started_at_ms,created_at_ms),item_json from thread_items where item_type='userMessage'"""):
  if ('Codex',s) in bad:continue
  try:d=json.loads(c0)
  except:continue
  add('Codex',s,tm,d.get('content'),i or d.get('id') or tid)
 db.close()
def wstate(p):
 t='WorkBuddy';db=con(p)
 for s,a,m,pr,dele,auto,ori in db.execute('select id,user_id,model,cwd,deleted_at,is_background_automation,conversation_origin from sessions'):
  if dele or auto or ori=='teams_scheduler':bad.add((t,str(s)));continue
  info(t,s,a,pr);mod(t,s,m)
 db.close()
def work(p,t='WorkBuddy'):
 for a in lines(p):
  s=a.get('sessionId') or a.get('session_id') or p.stem
  d=a.get('providerData') or {};r=a.get('role')
  if (t,str(s)) in bad:continue
  if r=='user':
   if d.get('startsNewUserRequest') is False or a.get('isMeta') or a.get('isSidechain'):continue
   if a.get('type') not in ('message','user'):continue
   info(t,s,a.get('userId'),a.get('cwd'))
   add(t,s,a.get('timestamp'),a.get('content'),a.get('id') or d.get('conversationRequestId'))
  elif r=='assistant' or a.get('type')=='reasoning':
   mod(t,s,d.get('model') or d.get('requestModelName') or d.get('requestModelId') or a.get('model'))
def oc(p):
 db=con(p);t='OpenCode'
 ids0=set()
 for s,par,folder in db.execute('select id,parent_id,directory from session'):
  if par:continue
  ids0.add(s);info(t,s,None,folder)
 for sid,i,tm,d in db.execute('select session_id,id,time_created,data from message order by time_created'):
  if sid not in ids0:continue
  o=json.loads(d)
  if o.get('role')=='user' and not o.get('synthetic'):
   parts=[json.loads(x) for x, in db.execute('select data from part where message_id=?',(i,))]
   txt='\n'.join(content(x) for x in parts if x.get('type')=='text' and not x.get('synthetic') and not x.get('ignored'))
   if txt.strip():add(t,sid,tm,txt,i)
  mod(t,sid,o.get('modelID') or o.get('model'))
 db.close()
def deep(p):
 t='DeepSeek Harness';s=None
 for a in lines(p):
  ty=a.get('type');v=a.get('data') or {}
  if ty=='session':
   if a.get('parentSession') or a.get('delegationDepth',0) or a.get('isSeeded'):return
   s=a.get('id');info(t,s,None,a.get('cwd'))
  if not s:continue
  if ty=='user/message' and (v.get('source') or {}).get('kind')=='user':
   add(t,s,a.get('time'),v.get('content'),v.get('id'))
  if ty in ('request/context','model/selection'):mod(t,s,v.get('model'))
def lm(p):
 t='LM Studio';o=json.loads(p.read_text(encoding='utf8'));s=p.stem
 if not isinstance(o,dict) or not o.get('messages'):return
 mod(t,s,o.get('lastUsedModel'));msgs=[]
 for a in o['messages']:
  v=a.get('versions') or [];i=a.get('currentlySelected') or 0
  if not v:continue
  b=v[i] if isinstance(i,int) and 0<=i<len(v) else v[-1]
  if b.get('role')=='user':msgs.append((len(msgs),b.get('content'),b.get('createdAt')))
  for step in b.get('steps',[]):mod(t,s,step.get('genInfo'))
 for i,txt,ts in msgs:
  if ts:add(t,s,ts,txt,s+str(i))
  elif i==len(msgs)-1 and o.get('userLastMessagedAt'):add(t,s,o.get('userLastMessagedAt'),txt,s+'last','仅末条')
  else:timeless[t]+=1
agcounts=Counter();agids=set()
def agindex(p):
 db=con(p);t='Antigravity'
 for sid,dep,par,ts,ix in db.execute('select conversation_id,nesting_depth,parent_conversation_id,last_user_input_time,last_user_input_step_index from conversation_summaries'):
  if dep or par:bad.add((t,sid))
  elif ix is not None and ix>=0 and date(ts):index[(t,sid)]=(ts,None)
 db.close()
def aglog(p):
 t='Antigravity';s=p.parents[2].name
 if (t,s) in bad:return
 for a in lines(p):
  if a.get('type')=='USER_INPUT':
   if a.get('source') not in ('USER_EXPLICIT','USER',None,'user','user_explicit'): continue
   i=a.get('step_index')
   add(t,s,a.get('created_at'),a.get('content'),(s,i) if i is not None else None)
  if a.get('type')=='PLANNER_RESPONSE':mod(t,s,a.get('model'))
def agdb(p):
 from google.protobuf.empty_pb2 import Empty
 from google.protobuf.unknown_fields import UnknownFieldSet
 from google.protobuf.timestamp_pb2 import Timestamp
 def timestamp_fields(data):
  out={}
  try:
   for f in UnknownFieldSet(Empty.FromString(data)):
    if f.wire_type==2 and 5<=len(f.data)<=16:
     try:x=Timestamp.FromString(f.data)
     except Exception: continue
     if 1600000000<x.seconds<2000000000 and 0<=x.nanos<10**9:out[f.field_number]=x.seconds+x.nanos*1e-9
  except Exception:pass
  return out
 t='Antigravity';s=p.stem
 if (t,s) in bad:return
 db=con(p)
 n=0
 for i,meta in db.execute('select idx,metadata from steps where step_type=14'):
  try:source=next((f.data for f in UnknownFieldSet(Empty.FromString(meta)) if f.field_number==3),None)
  except Exception:continue
  if source!=4:continue
  stamp=timestamp_fields(meta).get(1)
  if stamp and not start<=stamp<=finish:continue
  n+=1
  if stamp:add(t,s,stamp,'',(s,i),'时间索引')
 if n:agcounts[s]=max(n,agcounts[s])
 db.close()
def cur(p):
 t='Cursor';db=con(p)
 if not db.execute("select 1 from sqlite_master where type='table' and name='cursorDiskKV'").fetchone():return
 for v, in db.execute("select value from cursorDiskKV where key like 'composerData:%'"):
  try:o=json.loads(v)
  except:continue
  if not o or o.get('subComposerIds') is None and o.get('parentComposerId'):continue
  s=o.get('composerId')
  if not s:continue
  mod(t,s,(o.get('modelConfig') or {}).get('modelName'))
  msgs=o.get('conversation') or (list(o['conversationMap'].values()) if isinstance(o.get('conversationMap'),dict) else [])
  if not msgs:
   msgs=[]
   for z, in db.execute("select value from cursorDiskKV where key like ?",('bubbleId:'+str(s)+':%',)):
    try:msgs.append(json.loads(z))
    except:pass
  for m in msgs:
   if not isinstance(m,dict):continue
   if m.get('type')==1 and m.get('text'):add(t,s,m.get('createdAt'),m.get('text'),m.get('bubbleId'))
 db.close()
def ext(p):
 d=json.loads(p.read_text(encoding='utf-8-sig'))
 if not isinstance(d,list):return
 for a in d:
  if not isinstance(a,dict):continue
  if 'mapping' in a and 'current_node' in a:
   t='ChatGPT';s=a.get('conversation_id') or a.get('id');cur=a['current_node'];done=set()
   while cur and cur not in done:
    done.add(cur);node=a.get('mapping',{}).get(cur,{})
    m=node.get('message') or {};md=m.get('metadata') or {}
    if (m.get('author') or {}).get('role')=='user' and not md.get('is_visually_hidden_from_conversation'):
     add(t,s,m.get('create_time'),m.get('content',{}).get('parts'),m.get('id'))
    mod(t,s,md.get('model_slug'));cur=node.get('parent')
  elif 'chat_messages' in a and a.get('uuid'):
   for m in a['chat_messages']:
    if m.get('sender')=='human':add('Claude',a['uuid'],m.get('created_at'),m.get('text'),m.get('uuid'))
def catalog(exports):
 task('Checking indexes')
 for p in unique([folders['Codex']/'state_5.sqlite']+[x for x in X if x.name=='state_5.sqlite']):guarded(cxstate,p)
 for p in unique([x for x in X if x.name=='workbuddy.db']):guarded(wstate,p)
 for p in unique(x for x in X if x.name=='conversation_summaries.db'):guarded(agindex,p)
 task('Parsing Codex')
 for p in unique(itertools.chain(gl('Codex','sessions/**/*.jsonl*'),gl('Codex','archived_sessions/**/*.jsonl*'),[x for x in X if x.name.startswith('rollout-') and 'rollout-' in x.name and x.suffix in ('.jsonl','.zst','.zstd')])):
  if p.name.startswith('rollout-'):guarded(cx,p)
 for p in unique(x for x in X if x.name=='thread_history_1.sqlite'):guarded(cxitems,p)
 task('Parsing WorkBuddy and local agents')
 for p in gl('WorkBuddy','projects/**/*.jsonl'):
  if 'subagents' not in p.parts:guarded(work,p)
 for p in gl('CodeBuddy','projects/**/*.jsonl'):guarded(work,p,'CodeBuddy')
 for p in gl('DeepSeek Harness','sessions/*/*/session*.jsonl*'):guarded(deep,p)
 for p in gl('LM Studio','conversations/**/*.json'):guarded(lm,p)
 for p in unique([x for x in X if x.name=='opencode.db']):guarded(oc,p)
 for p in unique([folders['CursorApp']/'User/globalStorage/state.vscdb']):guarded(cur,p)
 for p in unique(exports):guarded(ext,p)
 task('Parsing Antigravity')
 for p in gl('Antigravity','brain/*/.system_generated/logs/transcript*.jsonl'):guarded(aglog,p)
 for p in gl('Antigravity','conversations/*.db'):guarded(agdb,p)
 for k,(dt,txt) in index.items():
  if k not in sources and k not in bad and k[0]=='Antigravity':add(*k,dt,'',k[1]+'last','仅末条')
  if k not in sources and k not in bad and k[0]=='Codex' and start<=date(dt)<=finish:candidates['Codex']+=1
 for s,n in agcounts.items():timeless['Antigravity']+=max(0,n-sources[('Antigravity',s)])
def finalize():
 seen=defaultdict(dict);ev=[]
 for k,ts,topic0,n,kind in sorted(rows,key=lambda v:v[1]):
  if k in bad:continue
  t=k[0];ak=accounts.get(k);a0=seen[t]
  num=a0.setdefault(ak,len(a0)+1) if ak else 0
  date0=DT.datetime.fromtimestamp(ts,tz)
  ev.append([t,num,key(k)[:16],date0.strftime('%Y-%m-%d'),date0.hour,topic0,n,sorted(models[k]),kind,key(proj[k])[:12] if k in proj else ''])
 assert ev and all(0<=x[4]<24 and x[3].startswith('2026-') for x in ev)
 # Pass anonymous events straight to the renderer without a disk cache.
 clean={'data':ev,'apps':D['apps'],'diag':diag,'until':now.strftime('%Y-%m-%d %H:%M UTC%z'),'undated':timeless,'missing':candidates,'blocked':D['blocked'],'errors':sum(errors.values())}
 return clean
