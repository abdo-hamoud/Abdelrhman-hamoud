(()=>{
const $=id=>document.getElementById(id),url='https://vbtnshafykocfootqvaz.supabase.co',apikey='sb_publishable_6NrjWh41zcaG1FZIZ-5feg_dFBEa49G';
let sections,read,refreshToken,expires;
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
 const template=await (await fetch('/index.html',{cache:'no-store'})).text();
 read=function(key){if(data[key])return data[key];const str=template.split('window.'+key+'=')[1];if(!str)throw Error('تعذر قراءة المشروع');return JSON.parse(str.split(/;\s*(?:window\.|<\/script>)/)[0])}
 posts=read('PUBLIC_POSTS');data.PUBLIC_BRANDS=read('PUBLIC_BRANDS');
 $('editor').hidden=false;$('login').hidden=true;$('status').textContent='';sections=data.PUBLIC_CUSTOM_SECTIONS||[];show(['direct','projects'].includes(location.hash.slice(1))?location.hash.slice(1):'sections')
})};
function select(c,id){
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
async function save(next,c,id,brands=data.PUBLIC_BRANDS){
 const payload={...data,PUBLIC_POSTS:next,PUBLIC_BRANDS:brands};
 await commit(payload);posts=next;select(c,id)
}
async function commit(payload){
 const rows=await request('/rest/v1/portfolio_content?id=eq.1&revision=eq.'+revision+'&select=revision','PATCH',{revision:revision+1,data:payload});
 if(rows?.length!==1)throw Error('لم يتم النشر. راجع الصلاحيات أو حدّث الصفحة لتحميل أحدث نسخة.');
 revision=rows[0].revision;data=payload;$('status').textContent='تم النشر ✓'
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
 const brands=data.PUBLIC_BRANDS.map(b=>b.client===client?{...b,...info}:b);if(!brands.some(b=>b.client===c))brands.push({...info,hidden:false});
 await save(next,c,post.id,brands)
})};
function remove(all){
 if(!confirm('تأكيد إزالة '+(all?client:current.title)+' من الموقع؟'))return;
 const next=posts.filter(p=>all?p.client!==client:p!==current),keep=next.some(p=>p.client===client);
 run(()=>save(next,keep?client:next[0]?.client||'',undefined,data.PUBLIC_BRANDS.filter(b=>keep||b.client!==client)))
}
$('remove').onclick=()=>remove(true);$('del').onclick=()=>remove(false)
$('desktop').href=URL.createObjectURL(new Blob(['[InternetShortcut]\r\nURL='+location.origin+'/manage.html\r\n'],{type:'application/octet-stream'}));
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
 const s=sections[i]||{};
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
 return {title,en:$('sEn').value.trim(),body:$('sBody').value.trim(),bodyEn:$('sBodyEn').value.trim(),links,hidden:$('sState').value==='hidden'}
}
$('previewSection').onclick=()=>run(()=>{
 const s=draft();$('sample').replaceChildren();window.drawSections([{...s,hidden:false}],$('sample'),false);
 $('sample').scrollIntoView({block:'nearest'});$('status').textContent='معاينة فقط'
});
async function publishSections(remove){
 const next=sections.filter((_,i)=>i!==index);
 if(!remove)next.splice(Number($('sOrder').value),0,draft());
 await commit({...data,PUBLIC_CUSTOM_SECTIONS:next});
 sections=next;dirty=false;$('sample').replaceChildren();$('sectionEdit').hidden=true;listSections()
}
$('sectionEdit').onsubmit=e=>{e.preventDefault();run(()=>publishSections(false))};
$('deleteSection').onclick=()=>{if(index>=0&&confirm('حذف القسم من الموقع؟'))run(()=>publishSections(true))};
function loadFrame(){
 chosen=null;$('textEdit').hidden=true;frame.src='/?lang='+$('dLang').value+'&editPreview=1'
}
$('dLang').onchange=()=>{if(!leave()){$('dLang').value=chosen.lang;return}dirty=false;loadFrame()};
frame.onload=()=>{
 if(mode!=='direct')return;
 const doc=frame.contentDocument;if(!doc?.querySelector('main'))return;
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
 await commit({...data,PUBLIC_PF_LIVE_TEXT:{...edits,[key]:{...edits[key],[lang]:texts}}});
 arr[pos].data=texts[pos];dirty=false;$('textEdit').hidden=true
})};
})();
