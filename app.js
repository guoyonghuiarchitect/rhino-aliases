'use strict';
const $=s=>document.querySelector(s), A=Aliases, key='cyber-arc-aliases-v1';
let entries=A.parse(window.SAMPLE).entries, source='Cyber-Arc Rhino Aliases 20261026.txt', category='全部快捷键', editing=null, connection=null, timer, revision=0, busy=false, selectedVersion=null, historyPage=1;
let sortField=null,sortDirection=1;
let connecting=false,saveState='idle',connectionNeedsSetup=false;
const connectionKey='cyber-arc-github-v1';
function rememberedConnection(){try{const c=JSON.parse(localStorage.getItem(connectionKey));return c&&typeof c.repo==='string'&&typeof c.token==='string'&&c.token&&c.path&&c.branch?c:null;}catch{return null;}}
function contentPath(){return 'contents/'+connection.path.split('/').map(encodeURIComponent).join('/');}
function updateGitHub(){const b=$('#connectBtn');b.disabled=busy||connecting;b.textContent=connecting?'正在连接…':!connection?'连接 GitHub':busy?'正在保存…':saveState==='error'?'重试保存':saveState==='saved'?'已保存 ✓':'保存到 GitHub';}
function syncError(message=''){$('#syncError').textContent=message;$('#syncError').hidden=!message;}
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(s){$('#status').textContent=s;}
try{const saved=JSON.parse(localStorage.getItem(key));if(saved){A.validate(saved.entries);entries=saved.entries.map(e=>saved.categoryScheme==='rhino8-menu-v1'?e:{...e,category:A.officialCategory(e.macro)});source=saved.source;}}catch{status('草稿读取失败，已显示原始样本。');}
try{if(localStorage.getItem('real-versions-import-v1')!=='20261026'){entries=A.parse(window.LOCAL_VERSIONS[0].text).entries;source=window.LOCAL_VERSIONS[0].source;localStorage.setItem(key,JSON.stringify({entries,source,categoryScheme:'rhino8-menu-v1'}));localStorage.setItem('real-versions-import-v1','20261026');}}catch{}
function displayTime(value){const date=new Date(value);return value&&Number.isFinite(date.getTime())?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(date).replace(/-/g,''):'';}
function render(){for(const entry of entries){if(typeof entry.description==='string')entry.description=entry.description.replace(/；具体选项见完整命令。$/,'').replace(/\s*[—–-]\s*see the full macro for command options\.$/i,'');}renderCategories();const query=$('#search').value.toLowerCase();const shown=entries.filter(e=>categoryMatches(e)&&[e.alias,e.name,e.macro,e.description,categoryName(e)].join(' ').toLowerCase().includes(query));if(sortField){const collator=new Intl.Collator(document.documentElement.lang,{numeric:true,sensitivity:'base'});shown.sort((a,b)=>sortField==='modifiedAt'?((Date.parse(a.modifiedAt)||0)-(Date.parse(b.modifiedAt)||0))*sortDirection:collator.compare(String(sortField==='category'?categoryName(a):a[sortField]||''),String(sortField==='category'?categoryName(b):b[sortField]||''))*sortDirection);}$('#total').textContent=entries.length;$('#source').textContent=source.replace(/^#\s*/, '').replace(/\.txt$/i,'');$('#rows').innerHTML=shown.map(e=>`<tr data-id="${escape(e.id)}" tabindex="0" aria-label="编辑 ${escape(e.alias)}"><td><kbd>${escape(e.alias)}</kbd></td><td><strong>${escape(e.name)}</strong><small title="${escape(e.macro)}">${escape(e.macro)}</small></td><td class="desc">${escape(e.description)}</td><td><div class="category-date-display"><span class="tag">${escape(categoryName(e))}</span>${displayTime(e.modifiedAt)?`<span class="tag time-tag">${escape(displayTime(e.modifiedAt))}</span>`:''}</div></td></tr>`).join('');$('#empty').hidden=shown.length>0;if(typeof renderNewAlias==='function')renderNewAlias();}
function snapshot(){return {schema:1,categoryScheme:'rhino8-menu-v1',source,entries:structuredClone(entries),txt:A.exportTxt(entries),updatedAt:new Date().toISOString()};}
function changed(message='已修改'){revision++;saveState="idle";updateGitHub();try{localStorage.setItem(key,JSON.stringify(snapshot()));status(`${message} · 本地草稿已保存${connection?' · 等待同步':' · 未连接 GitHub'}`);}catch{status('本地存储失败，请立即导出 TXT 备份。');}render();clearTimeout(timer);}
function download(list){const url=URL.createObjectURL(new Blob([A.exportTxt(list)],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=A.filename();a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
$('#categories').onclick=e=>{
 const b=e.target.closest('[data-category]');if(!b)return;
 const next=b.dataset.category;let selection=next;
 if(categoryMode!=='official'){
  const group=Yunshang.groups.find(g=>g.id===next||g.children.some(child=>child.id===next));
  if(next==='全部快捷键'){
   const close=Yunshang.groups.every(g=>expandedYunshang.has(g.id));
   Yunshang.groups.forEach(g=>{if(close){expandedYunshang.delete(g.id);collapsedYunshang.add(g.id);}else{expandedYunshang.add(g.id);collapsedYunshang.delete(g.id);}});
  }else if(group){
   if(next===group.id&&category===next){
    if(expandedYunshang.has(group.id)){expandedYunshang.delete(group.id);collapsedYunshang.add(group.id);}
    else{selection='全部快捷键';collapsedYunshang.add(group.id);}
   }else{expandedYunshang.add(group.id);collapsedYunshang.delete(group.id);}
  }
 }
 category=selection;render();
};$('#search').oninput=render;
$('#exportBtn').onclick=()=>download(entries);$('#importBtn').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const bytes=new Uint8Array(await file.arrayBuffer());let text;if(bytes[0]===255&&bytes[1]===254)text=new TextDecoder('utf-16le').decode(bytes);else if(bytes[0]===254&&bytes[1]===255)text=new TextDecoder('utf-16be').decode(bytes);else{try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{text=new TextDecoder('gb18030').decode(bytes);}}const parsed=A.parse(text);if(parsed.issues.length)throw Error(parsed.issues.slice(0,12).join('\n')+'\n未载入，请修正后重试。');if(!parsed.entries.length)throw Error('文件没有可识别的别名。');if(!confirm(`已识别 ${parsed.entries.length} 条别名。载入将替换当前资料库，是否继续？`))return;entries=parsed.entries;source=file.name;category='全部快捷键';changed('文件已载入');}catch(err){alert(err.message);}finally{e.target.value='';}};
$('#editCategory').innerHTML=A.categories.map(c=>`<option>${c}</option>`).join('');
function edit(id){editing=id;const e=entries.find(x=>x.id===id)||{alias:'',name:'',macro:'',category:'自定义与待补充',description:''};const f=$('#editForm');for(const field of ['alias','name','macro','category','description'])f.elements[field].value=e[field]||'';$('#deleteBtn').hidden=!id;$('#editTitle').textContent=id?'编辑快捷键':'新增快捷键';$('#editError').textContent='';$('#editor').showModal();}
$('#rows').onclick=e=>{const b=e.target.closest('[data-id]');if(b)edit(b.dataset.id);};$('#rows').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const row=e.target.closest('tr[data-id]');if(row){e.preventDefault();edit(row.dataset.id);}}};$('#addBtn').onclick=()=>edit(null);
$('#editForm').elements.macro.onchange=e=>{if(!editing&&!$('#editForm').elements.name.value){const d=A.describe(e.target.value);for(const k of ['name','category','description'])$('#editForm').elements[k].value=d[k];}};
$('#editForm').onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.target));const prior=entries.find(x=>x.id===editing);const row={...prior,...values,alias:values.alias.trim(),id:editing||crypto.randomUUID()};try{entries=A.saveEntry(entries,row);changed('快捷键已保存');$('#editor').close();}catch(err){$('#editError').textContent=err.message;}};
$('#deleteBtn').onclick=()=>{if(confirm('删除此快捷键？')){entries=entries.filter(e=>e.id!==editing);changed('快捷键已删除');$('#editor').close();}};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.close).close());
const encode=s=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(''));
const decode=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function api(path,options={}){if(!connection)throw Error('请先连接 GitHub');const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);try{const response=await fetch(`https://api.github.com/repos/${connection.repo}/${path}`,{...options,signal:controller.signal,headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${connection.token}`,'X-GitHub-Api-Version':'2026-03-10',...options.headers}});if(!response.ok){const err=Error(response.status===409||response.status===422?'云端已变化或写入被拒绝。草稿保留，请重新连接并检查云端版本。':`GitHub 请求失败（${response.status}），请检查仓库、分支和 Token 权限。`);err.status=response.status;throw err;}return response.status===204?null:response.json();}finally{clearTimeout(timeout);}}
function validData(file){const data=JSON.parse(decode(file.content));if(data.schema!==1||!Array.isArray(data.entries))throw Error('不支持的资料库格式');A.validate(data.entries);data.entries=data.entries.map((e,i)=>({...e,id:`remote-${i}`,name:String(e.name||e.alias),description:String(e.description||''),category:data.categoryScheme==='rhino8-menu-v1'&&typeof e.category==='string'?e.category:A.officialCategory(e.macro)}));return data;}
async function sync(){if(!connection||busy||connecting)return false;clearTimeout(timer);busy=true;syncError();updateGitHub();const version=revision;try{const body={message:'更新 Rhino Aliases：'+entries.length+' 条快捷键',content:encode(JSON.stringify(snapshot(),null,2)),branch:connection.branch};if(connection.sha)body.sha=connection.sha;const result=await api(contentPath(),{method:'PUT',body:JSON.stringify(body)});connection.sha=result.content.sha;historyPage=1;loadHistory();saveState=revision===version?'saved':'idle';return true;}catch(err){saveState='error';syncError(err.name==='AbortError'?'保存超时，请重试。':err instanceof TypeError?'无法连接 GitHub，请检查网络后重试。':err.message);clearTimeout(timer);return false;}finally{busy=false;updateGitHub();}}
function openGitHub(){if(busy||connecting)return;$('#githubError').textContent='';const c=connection||rememberedConnection();if(c){const parts=c.repo.split('/');const f=$('#githubForm').elements;f.owner.value=parts[0];f.repository.value=parts[1];f.branch.value=c.branch;f.path.value=c.path;}$('#githubForm').elements.token.value='';$('#github').showModal();}
async function connectGitHub(config){if(busy||connecting)return false;clearTimeout(timer);connecting=true;syncError();connection={...config,sha:null};updateGitHub();try{await api('branches/'+encodeURIComponent(connection.branch));let remote;try{remote=await api(contentPath()+'?ref='+encodeURIComponent(connection.branch));}catch(err){if(err.status!==404)throw err;}if(remote){validData(remote);connection.sha=remote.sha;}localStorage.setItem(connectionKey,JSON.stringify(config));saveState='idle';connectionNeedsSetup=false;$('#github').close();historyPage=1;loadHistory();return true;}catch(err){connection=null;connectionNeedsSetup=true;const message=err.status===401?'授权失效，请在设置中更新 Token。':err.status===404?'未找到仓库或分支，请先创建仓库并提交 README，再连接。':err.name==='AbortError'?'连接超时，请重试。':err.message;syncError(message);$('#githubError').textContent=message;return false;}finally{connecting=false;updateGitHub();}}
$('#connectBtn').onclick=()=>{if(connection)return sync();const saved=rememberedConnection();return saved&&!connectionNeedsSetup?connectGitHub(saved):openGitHub();};
$('#githubForm').onsubmit=async e=>{e.preventDefault();if(busy||connecting)return;const f=e.target.elements;const previous=rememberedConnection();const repo=f.owner.value.trim()+'/'+f.repository.value.trim();const token=f.token.value.trim()||(previous?.repo===repo?previous.token:'');if(!token){$('#githubError').textContent='首次连接或更换仓库，请填写访问授权 Token。';return;}const path=f.path.value.trim();if(!path.endsWith('.json')||path.startsWith('/')||path.includes('\\')||path.split('/').some(p=>!p||p==='.'||p==='..')){$('#githubError').textContent='请输入仓库内的 JSON 路径，例如 data/aliases.json。';return;}const submit=e.target.querySelector('button.primary');submit.disabled=true;try{await connectGitHub({repo,branch:f.branch.value.trim(),path,token});}finally{f.token.value='';submit.disabled=false;}};
$('#disconnectBtn').onclick=()=>{if(busy||connecting)return;clearTimeout(timer);connection=null;localStorage.removeItem(connectionKey);$('#versions').textContent='连接 GitHub 后显示历史版本';$('#moreHistory').hidden=true;$('#githubForm').elements.token.value='';saveState='idle';syncError();updateGitHub();$('#github').close();};
// Original imported versions remain alongside cloud history.
let versionSelectionRequest=0;
function switchHistoryVersion(version,title){
 entries=structuredClone(version.entries);source=title||version.source;category='全部快捷键';editing=null;
 if(typeof inlineEditDraft!=='undefined')inlineEditDraft=null;
 if(typeof newAliasDraft!=='undefined')newAliasDraft=null;
 $('#search').value='';
 document.getElementById('versionDropdown').open=false;
 changed('已切换历史版本');
 $('.tablewrap').scrollTop=0;
}
function renderLocalHistory(){
 const box=$('#versions');box.replaceChildren();$('#moreHistory').hidden=true;
 for(const version of window.LOCAL_VERSIONS){const div=document.createElement('div');div.className='version';div.dataset.date=(version.source.match(/(\d{8})(?=\.txt$)/)||[])[1]||'';div.textContent=version.source.replace(/\.txt$/i,'');div.tabIndex=0;div.role='button';div.onclick=()=>{versionSelectionRequest++;switchHistoryVersion({entries:A.parse(version.text).entries,source:version.source});};div.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();div.click();}};box.append(div);}
}
let historyRequest=0;
async function loadHistory(){
 const request=++historyRequest,active=connection,box=$('#versions');
 renderLocalHistory();
 if(!active)return;
 const commits=[];
 try{
  for(let page=1;;page++){
   const batch=await api('commits?path='+encodeURIComponent(active.path)+'&sha='+encodeURIComponent(active.branch)+'&per_page=100&page='+page);
   if(request!==historyRequest||connection!==active)return;
   commits.push(...batch);
   if(batch.length<100)break;
  }
  const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
  const timestamp=c=>c.commit.committer?.date||c.commit.author.date;
  commits.sort((a,b)=>new Date(timestamp(b))-new Date(timestamp(a)));
  const days=new Set();
  for(const c of commits){
   const day=formatter.format(new Date(timestamp(c))).replace(/-/g,'');
   if(days.has(day))continue;
   days.add(day);
   const original=Array.from(box.children).find(el=>el.dataset.date===day);
   if(original)original.remove();
   const div=document.createElement('div');div.className='version';div.dataset.date=day;
   div.textContent='Cyber-Arc Rhino Aliases '+day;div.tabIndex=0;div.setAttribute('role','button');
   div.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();div.click();}};
   div.onclick=async()=>{const selection=++versionSelectionRequest;try{const version=validData(await api(contentPath()+'?ref='+c.sha));if(selection!==versionSelectionRequest)return;switchHistoryVersion(version,'Cyber-Arc Rhino Aliases '+day+'.txt');}catch(err){if(selection===versionSelectionRequest)status(err.message);}};
   box.append(div);
  }
  Array.from(box.children).sort((a,b)=>b.dataset.date.localeCompare(a.dataset.date)).forEach(el=>box.append(el));
  $('#moreHistory').hidden=true;
 }catch(err){if(request===historyRequest&&connection===active)status(err.message);}
}
$('#historyBtn').onclick=()=>{if(!connection){renderLocalHistory();return;}historyPage=1;$('#versions').textContent='正在读取历史…';loadHistory();};$('#moreHistory').onclick=()=>{historyPage++;loadHistory();};$('#downloadVersion').onclick=()=>download(selectedVersion.entries);$('#restoreVersion').onclick=()=>{if(!confirm('用此历史版本替换当前资料库，并保存为新版本？'))return;entries=structuredClone(selectedVersion.entries);source=selectedVersion.source;changed('已恢复历史版本');$('#preview').close();};
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue='';}});render();

// Sorting only changes the view; the original export order is preserved.
const sortFields=["alias","name","description","category","modifiedAt"];
const sortDirections={};
function sortButton(text,field,th,index){const b=document.createElement('button');b.type='button';b.className='sort-heading';b.textContent=text;b.dataset.sortField=field;b.onclick=()=>{sortDirections[field]=field==='alias'?(sortField!==field?1:sortDirections[field]===1?-1:0):(sortDirections[field]===1?-1:1);sortDirection=sortDirections[field];sortField=sortDirection?field:null;document.querySelectorAll('thead th').forEach((h,i)=>h.setAttribute('aria-sort',sortField&&i===index?(sortDirection===1?'ascending':'descending'):'none'));document.querySelectorAll('.sort-heading').forEach(x=>{x.dataset.direction=sortField&&x===b?(sortDirection===1?'ascending':'descending'):'';});render();};return b;}
document.querySelectorAll('thead th').forEach((th,index)=>{th.setAttribute('aria-sort','none');if(index===1||index===3){th.replaceChildren();const wrap=document.createElement('div');wrap.className='split-sort';wrap.append(sortButton(index===1?'名称':'分类',index===1?'name':'category',th,index));const separator=document.createElement('span');separator.textContent='/';separator.className='sort-divider';wrap.append(separator,sortButton(index===1?'命令':'修改时间',index===1?'macro':'modifiedAt',th,index));th.append(wrap);}else{const text=th.textContent;th.replaceChildren(sortButton(text,sortFields[index],th,index));}});

updateGitHub();

// Reuse the explicitly remembered authorization on subsequent visits.
renderLocalHistory();
const savedGitHubConnection=rememberedConnection();if(savedGitHubConnection)connectGitHub(savedGitHubConnection);

installCategoryModes();
