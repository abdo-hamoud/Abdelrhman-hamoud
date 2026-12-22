(()=>{
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement,ar=()=>root.lang!=='en',t=(a,b)=>ar()?a:b;
const sky=$('themeToggleBtn');
function icon(){const dark=root.classList.contains('dark');sky.setAttribute('aria-label',dark?'الوضع النهاري / Light mode':'الوضع الليلي / Dark mode');$('themeIcon').textContent=dark?'☀':'☾'}
icon();
window.switchSky=()=>{root.classList.toggle('dark');icon()};
function contact(p,design){
 const a=document.createElement('a');a.className='kitButton discuss';a.target='_blank';a.rel='noopener noreferrer';
 const name=ar()?p.clientAr||p.client:p.client;
 const link=new URL('/',location.origin);if(design)link.searchParams.set('design',p.id);else link.hash='project='+encodeURIComponent(p.client);
 const msg=design?t('أهلًا يا عبدالرحمن، عجبني تصميم «'+p.title+'» من مشروع '+name+' وعايز أتكلم معاك عن فكرة لمشروعي.','Hi Abdelrahman, I liked this post for '+name+' and would like to discuss an idea for my project.'):t('أهلًا يا عبدالرحمن، شوفت شغلك مع '+name+' وحابب نتكلم عن مشروع مشابه.','Hi Abdelrahman, I saw your work for '+name+' and would like to discuss a similar project.');
 a.href='https://wa.me/201204910549?text='+encodeURIComponent(msg+'\n'+link.href);a.textContent=t('كلّمني عن الفكرة ↗','Discuss on WhatsApp ↗');return a
}
const original=window.projectViews;
window.projectViews=(g,body,gallery)=>{original(g,body,gallery);body.querySelector('.viewTools').append(contact(g.posts[0],false))};
const host=document.createElement('div');host.className='reactRow';document.querySelector('.pf-gallery-copy').prepend(host);
let actor;
function getActor(){
 if(!actor){
  actor=Array.from(crypto.getRandomValues(new Uint8Array(16)),(x,i)=>(i===6?(x&15)|64:i===8?(x&63)|128:x).toString(16).padStart(2,'0')).join('').replace(/^(.{8})(.{4})(.{4})(.{4})(.*)$/,'$1-$2-$3-$4-$5');
  try{const old=localStorage.getItem('reactionId');if(old)actor=old;else localStorage.setItem('reactionId',actor)}catch{}
 }
 return actor
}
window.addEventListener('slideReady',e=>{
 const p=window.PUBLIC_POSTS.find(x=>x.id===e.detail.id);
 host.replaceChildren();host.parentNode.scrollTop=0;if(!p)return;
 const status=document.createElement('small');status.setAttribute('role','status');
 let mine=null;
 const buttons=['heart','fire'].map((v,i)=>{
 const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',i?t('جامد','Fire'):t('عجبني','Love'));b.textContent=i?'🔥':'❤️';b.dataset.kind=v;
 b.onclick=()=>update(mine===v?'clear':v);host.append(b);return b});
 host.append(contact(p,true),status);
 async function update(choice){
 buttons.forEach(b=>b.disabled=true);status.textContent='';
 try{
 const res=await fetch('/api/react',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actor:getActor(),work_id:p.id,choice}),signal:AbortSignal.timeout(7500)});
 if(!res.ok)throw Error();
 const data=await res.json();mine=data.mine;
 buttons.forEach((b,i)=>{const on=mine===b.dataset.kind;b.setAttribute('aria-pressed',String(on));b.textContent=(i?'🔥 ':'❤️ ')+data[b.dataset.kind];if(on&&choice!=='read'&&!quiet.matches)b.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'none'}],{duration:260})})
 }catch{status.textContent=t('تعذّر تحميل التفاعل. اضغط للمحاولة تاني.','Reaction unavailable. Tap to retry.')}
 finally{buttons.forEach(b=>b.disabled=false)}
 }
 update('read')
})
})();
