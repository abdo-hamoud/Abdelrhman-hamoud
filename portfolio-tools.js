(()=>{
'use strict';
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),quick=params.get('quick')==='1',en=()=>document.documentElement.lang==='en',t=(a,b)=>en()?b:a;
const on=(id,type,fn)=>$(id)?.addEventListener(type,fn);
const addr=(data={})=>{let u=new URL('/',location.origin);for(const [k,v] of Object.entries(data))if(v&&v!=='all')u.searchParams.set(k,v);if(en())u.searchParams.set('lang','en');return u.href};
const posts=(window.PUBLIC_POSTS||[]).filter(p=>!window.PUBLIC_BRANDS?.some(b=>b.client===p.client&&b.hidden));
async function copy(btn,url){
 url=window.shareURL(url);const before=btn.textContent;
 try{await navigator.clipboard.writeText(url);btn.textContent=t('تم النسخ ✓','Copied ✓');setTimeout(()=>btn.textContent=before,1300)}
 catch{prompt(t('انسخ الرابط','Copy this link'),url)}
}
let sound=false,audio;
try{sound=localStorage.getItem('hamoudSound')==='yes'}catch{}
function chime(high=false){
 if(!sound||!window.AudioContext)return;
 try{audio??=new AudioContext();audio.resume().catch(()=>{});let osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
 osc.frequency.value=high?660:490;osc.frequency.exponentialRampToValueAtTime(high?880:550,now+.085);
 gain.gain.value=.0001;gain.gain.exponentialRampToValueAtTime(.035,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.13);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now+.14)}catch{}
}
function soundLabel(){const b=$('soundSwitch');b.setAttribute('aria-pressed',String(sound));b.textContent=sound?t('الصوت مفعّل','Sound on'):t('الصوت مغلق','Sound off')}
function labels(){
 soundLabel();$('quickLink').href=addr({quick:1});
 $('copySet').textContent=t('نسخ رابط الاختيارات ↗','Copy selection link ↗');
 $('copyDesign').textContent=t('نسخ رابط التصميم','Copy design link');
 $('budget').placeholder=t('مثال ٥٠٠٠ جنيه','e.g. EGP 5,000');$('duration').placeholder=t('مثال أسبوعين','e.g. two weeks');
}
function selection(){
 const sector=document.querySelector('.creative-filter.is-active')?.dataset.projectSector;
 return {sector,market:$('pfSearchMarket').value,q:$('pfSearchInput').value.trim().slice(0,200),scope:$('pfSearchScope').value};
}
function applySelection(){
 const select=(id,value)=>{if(value&&Array.from($(id).options).some(o=>o.value===value)){$(id).value=value;$(id).dispatchEvent(new Event('change'))}};
 const sector=params.get('sector');
 const button=Array.from(document.querySelectorAll('[data-project-sector]')).find(b=>b.dataset.projectSector===sector);
 if(button)button.click();
 select('pfSearchScope',params.get('scope'));select('pfSearchMarket',params.get('market'));
 if(params.has('q')){$('pfSearchInput').value=params.get('q').slice(0,200);$('pfSearchInput').dispatchEvent(new Event('input'))}
 if((button||params.has('market')||params.has('q')||params.has('work'))&&!location.hash)setTimeout(()=>$('creativeProjectsSection').scrollIntoView({behavior:'instant'}),60);
}
function quickPage(){
 const q=$('quickPage');q.hidden=false;document.documentElement.classList.add('quick');
 const requested=[...new Set(params.getAll('client'))];
 const groups=requested.map(c=>posts.filter(p=>p.client===c)).filter(group=>group.length);
 const scoped=requested.length>0;
 function quickUrl(english){
  const url=new URL('/',location.origin);url.searchParams.set('quick','1');if(params.has('hr'))url.searchParams.set('hr','1');
  if(english)url.searchParams.set('lang','en');
  requested.forEach(c=>url.searchParams.append('client',c));return url.href
 }
 if(scoped){
  const grid=$('qWork'),heading=grid.previousElementSibling;
  heading.textContent=t('مشاريع اخترتها لك','Projects selected for you');
  grid.style.gridTemplateColumns='repeat(auto-fit,minmax(min(100%,132px),1fr))';
  grid.style.maxWidth=Math.min(1000,groups.length*236||236)+'px';
  const actions=q.querySelector('.quickActions');actions.after(heading);heading.after(grid);
  if(groups.length<requested.length){
   const note=document.createElement('p');note.textContent=t('في مشاريع مبقتش متاحة. تقدر تشوف باقي الشغل في الموقع الكامل.','Some projects are no longer available. Visit the full site for more work.');heading.after(note)
  }

 }
 const works=scoped?groups.map(g=>g[0]):['cvo_1','aura_3','cms_1794920858217','mind_4','cue_4','hp_5'].map(id=>posts.find(p=>p.id===id)).filter(Boolean);
 const slidesFor=list=>list.map(p=>({img:p.img,title:(en()?p.titleEn:p.title)||p.title,copy:portfolioText.copy(p),dir:'auto',id:p.id}));
 works.forEach((p,i)=>{
 const b=document.createElement('button'),im=new Image();im.src=p.img;im.alt=portfolioText.title(p)||'';const title=scoped?(en()?portfolioText.name(p.client):p.clientAr||p.client):portfolioText.name(p.client).split(' - ')[0];
 b.append(im,document.createTextNode(title));
 if(scoped){const count=document.createElement('small');count.textContent=t('عرض التصميمات','View designs')+' ('+groups[i].length+')';b.append(count)}
 b.onclick=()=>{window.quickSlides(slidesFor(scoped?groups[i]:works),scoped?0:i,b);chime();eventLog('project',p.client)};$('qWork').append(b)
 });
 $('fullSite').href=addr();$('qLang').href=quickUrl(!en());
 on('shareQuick','click',e=>copy(e.currentTarget,quickUrl(en())))
}
function zoomInit(){
 const stage=$('zoomStage'),image=$('pfGalleryImage'),points=new Map();
 let zoom=1,x=0,y=0,dist=0,start=null;
 function paint(){
  let mx=stage.clientWidth*(zoom-1)/2,my=stage.clientHeight*(zoom-1)/2;
  x=Math.min(mx,Math.max(-mx,x));y=Math.min(my,Math.max(-my,y));image.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';stage.classList.toggle('zoomed',zoom>1);
  $('zoomReset').textContent=Math.round(zoom*100)+'%';
 }
 function scale(n){zoom=Math.min(4,Math.max(1,n));paint()}
 function distance(){const [a,b]=[...points.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
 on('zoomIn','click',()=>scale(zoom+.5));on('zoomOut','click',()=>scale(zoom-.5));on('zoomReset','click',()=>scale(1));
 stage.ondblclick=()=>scale(zoom>1?1:2);
 stage.addEventListener('wheel',e=>{e.preventDefault();scale(zoom*(e.deltaY<0?1.15:1/1.15))},{passive:false});
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);points.set(e.pointerId,e);start=points.size===1&&zoom===1?e:null;if(points.size===2)dist=distance()};
 stage.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;points.set(e.pointerId,e);
 if(points.size===2){let d=distance();if(dist>0)scale(zoom*d/dist);dist=d}
 else if(zoom>1){x+=e.clientX-p.clientX;y+=e.clientY-p.clientY;paint()}};
 stage.onpointerup=e=>{points.delete(e.pointerId);if(start&&zoom===1){let dx=e.clientX-start.clientX,dy=e.clientY-start.clientY;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4)$(dx<0?'pfGalleryNext':'pfGalleryPrev').click()}start=null};
 stage.onpointercancel=e=>{points.delete(e.pointerId);start=null};
 window.addEventListener('slideReady',e=>{scale(1);let id=e.detail.id;$('copyDesign').onclick=()=>copy($('copyDesign'),addr({design:id}));$('copyDesign').hidden=!id;
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)image.animate([{opacity:.25},{opacity:1}],{duration:220});
 chime(true)});
}
function openDesign(){
 const p=posts.find(p=>p.id===params.get('design'));if(!p)return;
 const card=[...document.querySelectorAll('.creative-project-card')].find(x=>x.dataset.layoutProject===encodeURIComponent(p.client));
 if(!card)return;
 card.click();const im=[...document.querySelectorAll('#creativeCaseBody figure img')].find(x=>x.dataset.postId===p.id);im?.click();
 history.replaceState(null,'',addr()+'#project='+encodeURIComponent(p.client));
}
function eventLog(kind,project=''){window.dispatchEvent(new CustomEvent('portfolioMetric',{detail:{kind,project}}))}
function start(){
 if(params.get('lang')==='en'&&!en())$('langToggleBtn').click();
 labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 on('soundSwitch','click',()=>{sound=!sound;try{localStorage.setItem('hamoudSound',sound?'yes':'no')}catch{}soundLabel();chime()});
 on('copySet','click',()=>copy($('copySet'),addr({work:'1',...selection()})));
 const update=()=>{$('copySet').disabled=!document.querySelector('.creative-project-card');let n=$('creativeProjectsGrid').childElementCount;$('pfSearchStatus').textContent=t('عدد المشاريع المطابقة | '+n,n+' matching projects')};
 new MutationObserver(update).observe($('creativeProjectsGrid'),{childList:true});update();
 zoomInit();
 document.addEventListener('click',e=>{const item=e.target.closest('a,button');if(!item)return;
 if(item.matches('.creative-project-card')){chime();eventLog('project',decodeURIComponent(item.dataset.layoutProject))}
 if(item.matches('a[href^="https://wa.me/"],#contactWhatsAppSendBtn'))eventLog('whatsapp');
 if(item.matches('a[download][href*=".pdf"]'))eventLog('cv');
 },true);
 if(quick)quickPage();else if(params.has('design'))openDesign();else applySelection();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

(()=>{
 if(window.top!==window||!window.crypto?.randomUUID||navigator.doNotTrack==='1'||navigator.globalPrivacyControl||location.protocol!=='https:')return;
 const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Cairo'}).format(new Date());
 function identifier(storage,name){
  let val=crypto.randomUUID();
  try{const s=window[storage],old=JSON.parse(s.getItem(name)||'null');if(old?.day===day&&old.id)return old.id;s.setItem(name,JSON.stringify({day,id:val}))}catch{}
  return val
 }
 const sid=identifier('sessionStorage','hamoudVisit'),vid=identifier('localStorage','hamoudDay'),is_quick=new URLSearchParams(location.search).get('quick')==='1';
 function send(kind,item='',elapsed=0){
  fetch('/api/metrics',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid,vid,kind,item,elapsed,is_quick}),keepalive:true,credentials:'omit',referrerPolicy:'strict-origin'}).catch(()=>{})
 }
 let from=document.hidden?null:performance.now();
 function flush(){if(from===null)return;const ms=performance.now()-from;let sec=Math.min(120,Math.floor(ms/1000));if(sec)send('time','',sec);from=document.hidden?null:performance.now()-(ms%1000)}
 window.addEventListener('portfolioMetric',e=>send(e.detail.kind,e.detail.project));
 if(!window.pfLogged){window.pfLogged=true;send('visit');const code=new URL(location.href).searchParams.get('ref');if(/^[a-f0-9]{12}$/.test(code))send('link',code)}
 const id=setInterval(flush,45e3);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();from=null}else from=performance.now()});
 addEventListener('pagehide',()=>{flush();from=null});
 addEventListener('pageshow',e=>{if(e.persisted)from=performance.now()});
})();
