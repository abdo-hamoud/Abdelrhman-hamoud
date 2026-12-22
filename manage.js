(()=>{
const $=id=>document.getElementById(id),url='https://vbtnshafykocfootqvaz.supabase.co',apikey='sb_publishable_6NrjWh41zcaG1FZIZ-5feg_dFBEa49G';
let token='',revision,data,posts,current,client,preview,dirty=false;
async function request(path,method='GET',body){
 const file=body instanceof File;
 const headers={apikey,'Content-Type':file?body.type:'application/json'};
 if(token)headers.Authorization='Bearer '+token;
 if(method==='PATCH')headers.Prefer='return=representation';
 const r=await fetch(url+path,{method,headers,body:file?body:JSON.stringify(body),cache:'no-store'});
 if(!r.ok)throw Error(r.status===401||r.status===403?'راجع صلاحية حساب الإدارة أو سجّل الدخول من جديد.':r.status===400?'راجع بيانات الدخول أو البيانات اللي كتبتها.':'تعذر تنفيذ العملية. راجع الاتصال وحاول تاني.');
 return r.status===204?null:r.json()
}
async function run(fn){
 $('status').textContent='جاري التنفيذ…';const controls=[...document.querySelectorAll('input,button,textarea,select')];controls.forEach(e=>e.disabled=true);
 try{await fn()}catch(e){$('status').textContent=e.message}finally{controls.forEach(e=>e.disabled=false)}
}
$('login').onsubmit=e=>{e.preventDefault();run(async()=>{
 token='';const auth=await request('/auth/v1/token?grant_type=password','POST',{email:$('email').value.trim(),password:$('pass').value});$('pass').value='';token=auth.access_token;
 if(await request('/rest/v1/rpc/is_portfolio_admin','POST',{})!==true){token='';throw Error('الحساب ده مش مسؤول عن الموقع.')}
 const [row]=await request('/rest/v1/portfolio_content?id=eq.1&select=data,revision');
 revision=row.revision;data=row.data||{};
 const template=await (await fetch('/index.html',{cache:'no-store'})).text();
 function read(key){if(data[key])return data[key];const str=template.split('window.'+key+'=')[1];if(!str)throw Error('تعذر قراءة المشروع');return JSON.parse(str.split(/;\s*(?:window\.|<\/script>)/)[0])}
 posts=read('PUBLIC_POSTS');data.PUBLIC_BRANDS=read('PUBLIC_BRANDS');
 $('editor').hidden=false;$('login').hidden=true;$('status').textContent='';select(posts[0]?.client||'')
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
 const rows=await request('/rest/v1/portfolio_content?id=eq.1&revision=eq.'+revision+'&select=revision','PATCH',{revision:revision+1,data:payload});
 if(rows?.length!==1)throw Error('لم يتم النشر. راجع الصلاحيات أو حدّث الصفحة لتحميل أحدث نسخة.');
 revision=rows[0].revision;posts=next;data=payload;select(c,id);$('status').textContent='تم النشر ✓'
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
})();
