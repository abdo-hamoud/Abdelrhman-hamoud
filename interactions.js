(()=>{
'use strict';
const $=id=>document.getElementById(id),root=document.documentElement,quiet=matchMedia('(prefers-reduced-motion:reduce)'),ar=()=>root.lang!=='en',t=(a,b)=>ar()?a:b;
const eyes=$('lookAround'),sky=$('themeToggleBtn'),glow=document.querySelector('.hero-glow');
let queued=false,px=0,py=0;
function move(e){
 if(quiet.matches||queued||root.classList.contains('quick'))return;
 px=e.clientX;py=e.clientY;queued=true;
 requestAnimationFrame(()=>{
 queued=false;
 glow.style.setProperty('--gx',px+'px');glow.style.setProperty('--gy',py+'px');
 const hero=eyes.parentElement,hr=hero.getBoundingClientRect();if(hr.bottom>0){hero.style.setProperty('--hx',(px-hr.left)+'px');hero.style.setProperty('--hy',(py-hr.top)+'px')}const b=eyes.getBoundingClientRect();if(b.bottom<=0||!b.width)return;
 const dx=px-b.left-b.width/2,dy=py-b.top-b.height/2,d=Math.max(45,Math.hypot(dx,dy));
 eyes.style.setProperty('--dx',dx/d*4+'px');eyes.style.setProperty('--dy',dy/d*5+'px');
 })
}
addEventListener('pointermove',move,{passive:true});addEventListener('pointerdown',move,{passive:true});
eyes.onclick=()=>{
 if(quiet.matches){eyes.classList.toggle('wink');return}
 eyes.lastElementChild.animate([{transform:'scaleY(1)'},{transform:'scaleY(.08)',offset:.25},{transform:'scaleY(.08)',offset:.58},{transform:'scaleY(1)'}],{duration:500});
 eyes.animate([{transform:'rotate(0)'},{transform:'translateY(-5px) rotate(-12deg)'},{transform:'none'}],{duration:500})
};
function icon(){const dark=root.classList.contains('dark');sky.setAttribute('aria-label',dark?'الوضع النهاري / Light mode':'الوضع الليلي / Dark mode');$('themeIcon').textContent=dark?'☀':'☾'}
icon();
window.switchSky=()=>{
 const b=sky.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
 const change=()=>{root.classList.toggle('dark');icon()};
 if(quiet.matches||!document.startViewTransition){change();return}
 const transition=document.startViewTransition(change);
 transition.ready.then(()=>{
 const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 root.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+r+'px at '+x+'px '+y+'px)']},{duration:510,easing:'ease-out',pseudoElement:'::view-transition-new(root)'});
 $('themeIcon').animate([{transform:'translateY(15px) rotate(-90deg)',opacity:0},{transform:'none',opacity:1}],{duration:510})
 }).catch(()=>{})
};
let flipping=false;
window.flipWork=(card,g,open)=>{
 if(quiet.matches||!card.animate){open();return}
 if(flipping){open();return}
 flipping=true;
 const back=document.createElement('span');back.className='flipBack';back.textContent=ar()?g.posts[0].clientAr||g.client:portfolioText.name(g.client);card.append(back);
 const anim=card.animate([{transform:'perspective(900px) rotateY(0deg)'},{transform:'perspective(900px) rotateY(-90deg)',offset:.45},{transform:'perspective(900px) rotateY(-180deg)'}],{duration:430,easing:'ease-in-out',fill:'forwards'});
 anim.finished.then(()=>{if(card.isConnected&&$('creativeCaseModal').hidden&&location.hash==='#project='+card.dataset.layoutProject)open()}).catch(()=>{}).finally(()=>{flipping=false;anim.cancel();back.remove()})
};
const timeline=document.querySelector('.ces-timeline'),roles=[...timeline.querySelectorAll('article.ces-role')],rail=document.createElement('nav');
rail.className='careerYears';rail.setAttribute('aria-label','رحلتي المهنية / Career timeline');timeline.parentNode.before(rail);
function career(){
 rail.replaceChildren();
 const options=[['2024 · Mindware',1],['2025 · Transition',0],[t('كل الخبرات','All roles'),-1]];
 for(const [title,i] of options){
 const b=document.createElement('button');b.type='button';b.textContent=title;b.dir='auto';b.setAttribute('aria-pressed',String(i===-1));
 b.onclick=()=>{
 for(const btn of rail.children)btn.setAttribute('aria-pressed',String(btn===b));
 roles.forEach((role,k)=>{role.hidden=i>=0&&k!==i;if(!role.hidden){role.classList.add('pf-reveal-visible');if(!quiet.matches)role.animate([{transform:'translateY(8px)',opacity:.35},{transform:'none',opacity:1}],{duration:240})}})
 };rail.append(b)}
 roles.forEach(r=>r.hidden=false)
}
career();new MutationObserver(career).observe(root,{attributes:true,attributeFilter:['lang']});
const ending=$('lastWord');
if('IntersectionObserver'in window){
 const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){
 if(!quiet.matches)ending.animate([{transform:'translateY(25px) scale(.96)',opacity:0},{transform:'none',opacity:1}],{duration:560,easing:'ease-out'});
 observer.disconnect()
 }},{threshold:.35});observer.observe(ending)
}
function contact(p,design){
 const a=document.createElement('a');a.className='kitButton discuss';a.target='_blank';a.rel='noopener noreferrer';
 const name=ar()?p.clientAr||p.client:portfolioText.name(p.client);
 const link=new URL('/',location.origin);if(!ar())link.searchParams.set('lang','en');if(design)link.searchParams.set('design',p.id);else link.hash='project='+encodeURIComponent(p.client);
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
