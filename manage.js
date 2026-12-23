(()=>{
const $=id=>document.getElementById(id),url='https://vbtnshafykocfootqvaz.supabase.co',apikey='sb_publishable_6NrjWh41zcaG1FZIZ-5feg_dFBEa49G';
let workingDraft=false,draftView,template,sections,read,refreshToken,expires;
let token='',revision,data,posts,current,client,preview,dirty=false;
async function request(path,method='GET',body){
 if(token&&refreshToken&&Date.now()>expires&&!path.startsWith('/auth/')){
  const result=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:refreshToken});
  setSession(result)
 }
 const file=body instanceof File;
 const headers={apikey,'Content-Type':file?body.type:'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(method==='PATCH')headers.Prefer='return=representation';
 const r=await fetch(url+path,{method,headers,body:file?body:JSON.stringify(body),cache:'no-store'});
 if(!r.ok)throw Error(r.status===401||r.status===403?'راجع صلاحية حساب الإدارة أو سجّل الدخول من جديد.':r.status===400?'راجع بيانات الدخول أو البيانات اللي كتبتها.':'تعذر تنفيذ العملية. راجع الاتصال وحاول تاني.');
 return r.status===204?null:r.json()
}
function setSession(auth){token=auth.access_token;refreshToken=auth.refresh_token;expires=Date.now()+((auth.expires_in||3600)-90)*1000}
async function run(fn){
 $('status').textContent='جاري التنفيذ…';const controls=[...document.querySelectorAll('input,button,textarea,select')];controls.forEach(e=>e.disabled=true);
 try{await fn()}catch(e){$('status').textContent=e.message}finally{controls.forEach(e=>e.disabled=false)}
}
$('login').onsubmit=e=>{e.preventDefault();run(async()=>{
 token='';const auth=await request('/auth/v1/token?grant_type=password','POST',{email:$('email').value.trim(),password:$('pass').value});$('pass').value='';setSession(auth);
 if(await request('/rest/v1/rpc/is_portfolio_admin','POST',{})!==true){token='';throw Error('الحساب ده مش مسؤول عن الموقع.')}
 const [row]=await request('/rest/v1/portfolio_content?id=eq.1&select=data,revision');
 revision=row.revision;data=row.data||{};
 template=await (await fetch('/index.html',{cache:'no-store'})).text();
 read=function(key){if(data[key])return data[key];const str=template.split('window.'+key+'=')[1];if(!str)throw Error('تعذر قراءة المشروع');return JSON.parse(str.split(/;\s*(?:window\.|<\/script>)/)[0])}
 posts=read('PUBLIC_POSTS');data.PUBLIC_BRANDS=read('PUBLIC_BRANDS');
 $('editor').hidden=false;$('login').hidden=true;$('status').textContent='';sections=data.PUBLIC_CUSTOM_SECTIONS||[];show(['direct','projects','versions','appearance','stats'].includes(location.hash.slice(1))?location.hash.slice(1):'sections')
})};
function select(c,id){
 const dates=data.PUBLIC_BRANDS.find(x=>x.client===c);
 $('starts').value=localDate(dates?.starts);$('ends').value=localDate(dates?.ends);
 client=c;const group=posts.filter(p=>p.client===c);current=id===null?null:group.find(p=>p.id===id)||group[0];const p=group[0];
 $('brand').replaceChildren(...[...new Set(posts.map(x=>x.client))].map(x=>new Option(x,x)));$('brand').value=c;
 $('client').value=c;$('ar').value=p?.clientAr||'';$('sector').value=p?.sector||'other';$('market').value=p?.market||'Egypt';
 $('title').value=current?.title||'';$('eng').value=current?.titleEn||'';$('captionEn').value=current?.copyEn||'';$('caption').value=current?.copy||'';$('image').value='';
 $('image').required=!current;$('remove').hidden=!p;$('del').hidden=!current;$('add').hidden=!current;
 $('preview').hidden=!current;$('preview').src=current?.img||'/hamoud-qr.png';
 $('list').replaceChildren();group.forEach(post=>{let b=document.createElement('button');b.type='button';b.className=current===post?'selected':'';let im=new Image();im.src=post.img;im.alt=post.title;b.append(im);b.onclick=()=>{if(leave())select(c,post.id)};$('list').append(b)});dirty=false
}
function leave(){return !dirty||confirm('تخرج من غير حفظ التعديلات؟')}
$('edit').oninput=()=>dirty=true;
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
$('new').onclick=()=>{if(leave())select('')};$('add').onclick=()=>{if(leave())select(client,null)};
$('brand').onchange=()=>{if(leave())select($('brand').value);else $('brand').value=client};
$('out').onclick=async()=>{if(!leave())return;dirty=false;try{await request('/auth/v1/logout?scope=local','POST')}finally{token='';location.reload()}};
$('image').onchange=()=>{const file=$('image').files[0];if(preview)URL.revokeObjectURL(preview);$('preview').hidden=!file&&!current;$('preview').src=file?(preview=URL.createObjectURL(file)):current?.img||'/hamoud-qr.png'};
async function save(next,c,id,brands=data.PUBLIC_BRANDS,intent){
 const payload={...data,PUBLIC_POSTS:next,PUBLIC_BRANDS:brands};
 if(!await tryPublish(payload,intent))return;posts=next;select(c,id)
}
async function commit(payload){
 if(workingDraft&&!confirm('هتنشر المسودة بالكامل مع التعديلات. متأكد؟'))throw Error('تم إلغاء النشر.');
 const rows=await request('/rest/v1/portfolio_content?id=eq.1&revision=eq.'+revision+'&select=revision','PATCH',{revision:revision+1,data:payload});
 if(rows?.length!==1)throw Error('لم يتم النشر. راجع الصلاحيات أو حدّث الصفحة لتحميل أحدث نسخة.');
 revision=rows[0].revision;data=payload;workingDraft=false;$('draftFlag').hidden=true;$('status').textContent='تم النشر ✓'
}
$('edit').onsubmit=e=>{e.preventDefault();run(async()=>{
 const c=$('client').value.trim(),title=$('title').value.trim();
 if(!c||!title||c!==client&&posts.some(p=>p.client===c))throw Error('اكتب عنوان واسم مشروع غير مكرر.');
 const file=$('image').files[0];let img=current?.img;
 if(file){
 if(file.size>5242880||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('راجع حجم الصورة وصيغتها.');
 await $('preview').decode();const path='portfolio-media/projects/'+crypto.randomUUID()+'.'+file.type.split('/')[1];
 await request('/storage/v1/object/'+path,'POST',file);img=url+'/storage/v1/object/public/'+path
 }
 if(!img)throw Error('اختار صورة.');
 const info={client:c,clientAr:$('ar').value.trim()||c,market:$('market').value,sector:$('sector').value,sectorAr:$('sector').selectedOptions[0].text,marketAr:$('market').selectedOptions[0].text};
 const post={...current,...info,img,title,titleEn:$('eng').value.trim()||title,copy:$('caption').value,copyEn:$('captionEn').value.trim(),id:current?.id||'cms_'+Date.now()};
 const next=posts.map(p=>p===current?post:p.client===client?{...p,...info}:p);if(!current)next.push(post);
 const dates=schedule();const brands=data.PUBLIC_BRANDS.map(b=>b.client===client?{...b,...info,...dates}:b);if(!brands.some(b=>b.client===c))brands.push({...info,...dates,hidden:false});
 await save(next,c,post.id,brands,e.submitter?.dataset.intent)
})};
function remove(all){
 if(!confirm('تأكيد إزالة '+(all?client:current.title)+' من الموقع؟'))return;
 const next=posts.filter(p=>all?p.client!==client:p!==current),keep=next.some(p=>p.client===client);
 run(()=>save(next,keep?client:next[0]?.client||'',undefined,data.PUBLIC_BRANDS.filter(b=>keep||b.client!==client)))
}
$('remove').onclick=()=>remove(true);$('del').onclick=()=>remove(false)
let mode='',index=-1,chosen;
const frame=$('sitePreview');
const tabs=[...document.querySelectorAll('[data-mode]')];
function show(next){
 if(mode===next||!leave())return;
 dirty=false;mode=next;
 for(const b of tabs){const active=b.dataset.mode===next;b.classList.toggle('primary',active);$(b.dataset.mode).hidden=!active}
 $('sectionEdit').hidden=$('textEdit').hidden=true;
 if(next==='direct')loadFrame();else frame.removeAttribute('src');
 if(next==='projects')select(posts[0]?.client||'');
 if(next==='sections')listSections();
 if(next==='appearance')populateAppearance();
 if(next==='stats')setupStats();
 if(next==='versions')run(historyPanel);
}
tabs.forEach(b=>b.onclick=()=>{show(b.dataset.mode);location.hash=mode});
function listSections(){
 const host=$('customList');host.replaceChildren();
 if(!sections.length)host.textContent='لسه مفيش أقسام مضافة. ابدأ بقسم نصي أو فيديوهات.';
 sections.forEach((s,i)=>{
 const row=document.createElement('nav'),name=document.createElement('strong'),edit=document.createElement('button');
 name.textContent=(i+1)+' · '+s.title+(s.hidden?' (مخفي)':'');
 edit.textContent='تعديل';edit.onclick=()=>openSection(i);row.append(name,edit);host.append(row)
 })
}
function openSection(i){
 if(!leave())return;dirty=false;index=i;
 $('uploadVideo').value='';const s=sections[i]||{};
 $('sTitle').value=s.title||'';$('sEn').value=s.en||'';$('sBody').value=s.body||'';$('sBodyEn').value=s.bodyEn||'';
 $('sLinks').value=(s.links||[]).join('\n');$('sState').value=s.hidden?'hidden':'visible';
 $('sOrder').replaceChildren(...Array.from({length:sections.length+(i<0?1:0)},(_,j)=>new Option(j+1,j)));
 $('sOrder').value=i<0?sections.length:i;
 $('sample').replaceChildren();$('sectionEdit').hidden=false;$('deleteSection').hidden=i<0;$('sTitle').focus()
}
$('createSection').onclick=()=>openSection(-1);
$('discardSection').onclick=()=>{if(leave()){dirty=false;$('sectionEdit').hidden=true}};
$('sectionEdit').oninput=()=>{dirty=true;$('sample').replaceChildren()};
function draft(){
 const links=$('sLinks').value.split(/\n/).map(x=>x.trim()).filter(Boolean);
 if(links.some(x=>!window.sectionMedia(x)))throw Error('راجع روابط الفيديوهات، كل رابط يبدأ بـ https:// وفي سطر لوحده.');
 const title=$('sTitle').value.trim();if(!title)throw Error('اكتب اسم القسم الأول.');
 return {id:sections[index]?.id||(index<0?'custom-'+crypto.randomUUID():'extra-'+index),title,en:$('sEn').value.trim(),body:$('sBody').value.trim(),bodyEn:$('sBodyEn').value.trim(),links,hidden:$('sState').value==='hidden'}
}
$('previewSection').onclick=()=>run(()=>{
 const s=draft();$('sample').replaceChildren();window.drawSections([{...s,hidden:false}],$('sample'),false);
 $('sample').scrollIntoView({block:'nearest'});$('status').textContent='معاينة فقط'
});
async function publishSections(remove,intent){
 const next=sections.map((s,i)=>({...s,id:s.id||'extra-'+i})).filter((_,i)=>i!==index);
 if(!remove)next.splice(Number($('sOrder').value),0,draft());
 const payload={...data,PUBLIC_CUSTOM_SECTIONS:next};
 if(data.PUBLIC_OWNER_OPTIONS?.order){
 const order=data.PUBLIC_OWNER_OPTIONS.order.filter(k=>!k.startsWith('extra-')&&!k.startsWith('custom-')||next.some(s=>s.id===k));
 for(const s of next)if(!order.includes(s.id))order.splice(order.includes('contactSection')?order.indexOf('contactSection'):order.length,0,s.id);
 payload.PUBLIC_OWNER_OPTIONS={...data.PUBLIC_OWNER_OPTIONS,order}
 }
 if(!await tryPublish(payload,intent))return;
 sections=next;dirty=false;$('sample').replaceChildren();$('sectionEdit').hidden=true;listSections()
}
$('sectionEdit').onsubmit=e=>{e.preventDefault();run(()=>publishSections(false,e.submitter?.dataset.intent))};
$('deleteSection').onclick=()=>{if(index>=0&&confirm('حذف القسم من الموقع؟'))run(()=>publishSections(true))};
function loadFrame(){
 chosen=null;$('textEdit').hidden=true;
 if(draftView)URL.revokeObjectURL(draftView);
 if(workingDraft){draftView=URL.createObjectURL(new Blob([previewHTML(data)],{type:'text/html;charset=utf-8'}));frame.src=draftView;return}
 frame.src='/?lang='+$('dLang').value+'&editPreview=1'
}
$('dLang').onchange=()=>{if(!leave()){$('dLang').value=chosen.lang;return}dirty=false;loadFrame()};
frame.onload=()=>{
 if(mode!=='direct')return;
 const doc=frame.contentDocument;if(!doc?.querySelector('main'))return;
 if(workingDraft&&doc.documentElement.lang!==$('dLang').value)doc.getElementById('langToggleBtn')?.click();
 const style=doc.createElement('style');
 style.textContent='[data-editable]{outline:1px dashed #8952df!important;outline-offset:2px;cursor:text!important}[data-editable]:hover{background:#af88ff38!important}';
 doc.head.append(style);
 const nodes=el=>[...el.childNodes].filter(n=>n.nodeType===3&&n.data.trim());
 for(const el of doc.querySelectorAll('main [data-pf-live-key]')){
 if(!el.closest('a,button,form,dialog,.ownerSection,[aria-hidden=true],.creative-project-card')&&nodes(el).length&&el.innerText.trim())el.setAttribute('data-editable','')
 }
 doc.addEventListener('click',e=>{
 e.preventDefault();e.stopImmediatePropagation();
 const el=e.target.closest('[data-editable]');if(!el||!leave())return;
 const arr=nodes(el),pos=Math.max(0,arr.indexOf(doc.getSelection()?.anchorNode));
 chosen={lang:doc.documentElement.lang,key:el.dataset.pfLiveKey,arr,pos};
 $('part').replaceChildren(...arr.map((n,i)=>new Option(n.data.trim().slice(0,70),i)));
 $('part').hidden=arr.length<2;$('part').value=pos;
 $('textEdit').hidden=false;$('selectedText').value=arr[pos].data.trim();dirty=false;$('selectedText').focus()
 },true)
};
$('part').onchange=()=>{if(!leave()){$('part').value=chosen.pos;return}chosen.pos=Number($('part').value);$('selectedText').value=chosen.arr[chosen.pos].data.trim();dirty=false};
$('selectedText').oninput=()=>dirty=true;
$('cancelText').onclick=()=>{dirty=false;$('textEdit').hidden=true};
$('textEdit').onsubmit=e=>{e.preventDefault();run(async()=>{
 const {lang,key,arr,pos}=chosen,value=$('selectedText').value.trim();
 if(!value)throw Error('اكتب النص الأول.');
 const edits=data.PUBLIC_PF_LIVE_TEXT||read('PUBLIC_PF_LIVE_TEXT');
 const texts=arr.map(n=>n.data);texts[pos]=texts[pos].replace(/\S[\s\S]*\S|\S/,()=>value);
 if(!await tryPublish({...data,PUBLIC_PF_LIVE_TEXT:{...edits,[key]:{...edits[key],[lang]:texts}}},e.submitter?.dataset.intent))return;
 arr[pos].data=texts[pos];dirty=false;$('textEdit').hidden=true
})};
$('exitDraft').onclick=()=>{if(leave()){dirty=false;location.reload()}};
const rpc=(op,args={})=>request('/rest/v1/rpc/owner_portfolio','POST',{op,args});
function put(root,type,text=''){const n=document.createElement(type);n.textContent=text;root.append(n);return n}
function action(root,label,fn){const b=put(root,'button',label);b.type='button';b.onclick=fn;return b}
function item(root,label){const r=put(root,'div');put(r,'strong',label);return r}
function localDate(s){if(!s)return '';const d=new Date(s);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function schedule(){
 const s=$('starts').value,e=$('ends').value;
 if(s&&e&&s>=e)throw Error('وقت الإخفاء لازم يكون بعد بداية العرض.');
 return {starts:s?new Date(s).toISOString():null,ends:e?new Date(e).toISOString():null}
}
$('pushVideo').onclick=()=>run(async()=>{
 const f=$('uploadVideo').files[0];
 if(!f||!['video/mp4','video/webm'].includes(f.type)||!f.size||f.size>52428800)throw Error('اختار فيديو MP4 أو WebM لحد 50 ميجا.');
 const path='hamoud-videos/'+crypto.randomUUID()+'.'+f.type.split('/')[1];
 await request('/storage/v1/object/'+path,'POST',f);
 $('sLinks').value=[$('sLinks').value.trim(),url+'/storage/v1/object/public/'+path].filter(Boolean).join('\n');
 $('uploadVideo').value='';dirty=true;$('status').textContent='تم رفع الفيديو. احفظ القسم لإظهاره.'
});
let previewURL;const device=$('device'),view=$('deviceFrame');
$('smallView').onclick=()=>view.style.width='390px';
$('wideView').onclick=()=>view.style.width='1366px';
$('endView').onclick=()=>device.close();device.onclose=()=>{view.removeAttribute('src');URL.revokeObjectURL(previewURL)};
function previewHTML(payload){
 return window.ownerMerge(template,payload).replace('<head>','<head><base href="'+location.origin+'/">').replace(/<script defer src="\/_vercel\/insights\/script.js"><\/script>/,'')
}
function inspect(payload){
 if(!payload)throw Error('النسخة غير متاحة');
 view.style.width=innerWidth<800?'390px':'1366px';
 const page=previewHTML(payload);
 previewURL=URL.createObjectURL(new Blob([page],{type:'text/html;charset=utf-8'}));view.src=previewURL;device.showModal();$('status').textContent=''
}
for(const id of ['sectionEdit','textEdit','edit','appearance']){
 const form=$(id),bar=form.querySelector('.primary').parentNode;
 for(const [intent,label] of [['preview','معاينة الأجهزة'],['draft','حفظ مسودة']]){
 const b=put(bar,'button',label);b.type='submit';b.dataset.intent=intent
 }
}
async function tryPublish(payload,intent){
 if(intent==='preview'){inspect(payload);return false}
 if(intent==='draft'){await rpc('save',{data:payload,base:revision});dirty=false;$('status').textContent='المسودة اتحفظت من غير نشر. افتح المسودات لمعاينتها أو نشرها.';return false}
 await commit(payload);return true
}
const labels={heroSection:'الرئيسية',experienceSection:'الخبرات',creativeProjectsSection:'المشاريع',strategySection:'الاستراتيجية',testimonialsSection:'الآراء',contactSection:'تواصل',videoPortfolioSection:'الفيديوهات'};
function populateAppearance(){
 const opts=data.PUBLIC_OWNER_OPTIONS||{};
 $('typeface').value=opts.font||'';$('accent').value=opts.accent||'#633bbb';$('useAccent').checked=!!opts.accent;
 const ids={...labels};sections.forEach((s,i)=>ids[s.id||'extra-'+i]=s.title);
 const initial=Object.keys(ids).filter(k=>k!=='contactSection').concat('contactSection');
 const list=$('orderList');list.replaceChildren();let dragged;
 for(const key of new Set([...(opts.order||[]),...initial])){
 if(!Object.hasOwn(ids,key))continue;
 const r=item(list,'⠿  '+ids[key]);r.draggable=true;r.dataset.section=key;
 r.ondragstart=e=>{dragged=r;e.dataTransfer.setData('text/plain',key)};
 r.ondragover=e=>e.preventDefault();r.ondragend=()=>dragged=null;
 r.ondrop=e=>{e.preventDefault();if(!dragged||dragged===r)return;
 if(e.clientY>r.getBoundingClientRect().top+r.offsetHeight/2)r.after(dragged);else r.before(dragged);dirty=true};
 action(r,'↑',()=>{r.previousElementSibling?.before(r);dirty=true});action(r,'↓',()=>{r.nextElementSibling?.after(r);dirty=true})
 }
}
$('accent').oninput=()=>$('useAccent').checked=true;
$('appearance').oninput=()=>dirty=true;
$('appearance').onsubmit=e=>{e.preventDefault();run(async()=>{
 const opts={font:$('typeface').value,accent:$('useAccent').checked?$('accent').value:'',order:[...$('orderList').children].map(x=>x.dataset.section)};
 if(await tryPublish({...data,PUBLIC_OWNER_OPTIONS:opts},e.submitter?.dataset.intent))dirty=false
})};
async function historyPanel(){
 const host=$('historyList');host.replaceChildren();
 const {history,draft}=await rpc('list');
 const entry=(title,record,args)=>{
 const r=item(host,title+' · '+new Date(record.saved).toLocaleString('ar-EG'));
 action(r,'معاينة',()=>run(async()=>inspect(await rpc('load',args))));
 if(!('rev' in args))action(r,'كمّل تعديل',()=>run(async()=>{
 const draftData=await rpc('load',{});
 if(!draftData)throw Error('مفيش مسودة محفوظة.');
 if(record.base!==revision&&!confirm('الموقع اتغيّر بعد حفظ المسودة. لو نشرتها هتستبدل التغييرات الأحدث. تكمّل؟'))return;
 data=draftData;posts=read('PUBLIC_POSTS');data.PUBLIC_BRANDS=read('PUBLIC_BRANDS');sections=data.PUBLIC_CUSTOM_SECTIONS||[];
 workingDraft=true;$('draftFlag').hidden=false;$('status').textContent='';show('sections');location.hash='sections'
 }));
 action(r,'استعادة ونشر',()=>run(async()=>{
 const snapshot=await rpc('load',args);if(!snapshot)throw Error('النسخة مش متاحة');
 if(!confirm('استبدال محتوى الموقع المنشور بالنسخة دي؟ النسخة الحالية هتتحفظ في السجل.')){$('status').textContent='';return}
 await commit(snapshot);location.reload()
 }))
 };
 if(draft)entry('مسودة من الإصدار '+draft.base+(draft.base===revision?'':' (أقدم من الموقع الحالي)'),draft,{});
 for(const s of history||[])entry('الإصدار '+s.rev,s,{rev:s.rev});
 if(!host.children.length)host.textContent='لسه مفيش نسخ محفوظة';
 $('status').textContent=''
}
async function statistics(){
 const host=$('numbers'),links=$('namedLinks');host.replaceChildren();links.replaceChildren();
 const x=await rpc('stats');
 item(host,'الزيارات · '+x.visits+'   |   متوسط وقت ظهور الصفحة للزيارة · '+Math.round(x.seconds/Math.max(1,x.visits))+' ثانية');
 put(host,'h3','المشاريع الأكثر فتحًا');
 for(const p of x.projects||[])item(host,p.project+' · '+p.total);
 if(!x.projects?.length)put(host,'p','لسه مفيش فتحات مشاريع مسجلة');
 for(const l of x.links||[]){
 const r=item(links,l.label+' · '+l.total+' فتحات');
 const address=new URL(l.path,location.origin);if(address.origin!==location.origin)continue;
 action(r,'نسخ الرابط',async()=>{try{await navigator.clipboard.writeText(address.href);$('status').textContent='تم النسخ ✓'}catch{prompt('انسخ الرابط',address.href)}})
 }
 $('status').textContent=''
}
function setupStats(){
 const host=$('tagClients');host.replaceChildren();
 for(const name of new Set(posts.map(p=>p.client))){
 const b=data.PUBLIC_BRANDS.find(x=>x.client===name);
 if(b?.hidden||Date.parse(b?.starts)>Date.now()||Date.parse(b?.ends)<=Date.now())continue;
 const label=put(host,'label');const box=put(label,'input');box.type='checkbox';box.value=name;label.append(' '+name)
 }
 run(statistics)
}
$('tagCreate').onclick=()=>run(async()=>{
 const label=$('tagName').value.trim(),boxes=[...$('tagClients').querySelectorAll(':checked')];
 if(!label||!boxes.length)throw Error('اكتب اسم واختار مشروع واحد على الأقل.');
 const p=new URLSearchParams({quick:'1'});if($('tagLang').value==='en')p.set('lang','en');
 boxes.forEach(x=>p.append('client',x.value));
 const tag=crypto.randomUUID().replaceAll('-','').slice(0,12);p.set('ref',tag);
 await rpc('name',{label,tag,path:'/?'+p});await statistics();$('tagName').value='';$('status').textContent='الرابط جاهز للنسخ تحت.'
});
})();
