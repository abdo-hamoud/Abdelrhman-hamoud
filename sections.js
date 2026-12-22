(()=>{
 const add=(host,tag,txt)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;host.append(el);return el};
 function media(raw){
  let u;try{u=new URL(raw)}catch{return null}
  if(u.protocol!=='https:'||u.username||u.password)return null;
  const host=u.hostname.replace(/^(www|m)\./,''),p=u.pathname.split('/').filter(Boolean);
  let id;
  if(host==='youtu.be')id=p[0];
  else if(['youtube.com','youtube-nocookie.com'].includes(host))id=u.searchParams.get('v')||(['shorts','live','embed'].includes(p[0])&&p[1]);
  if(id&&/^[\w-]{11}$/.test(id))return ['iframe','https://www.youtube-nocookie.com/embed/'+id];
  if(['vimeo.com','player.vimeo.com'].includes(host)&&/^\d+$/.test(p.at(-1)))return ['iframe','https://player.vimeo.com/video/'+p.at(-1)];
  if(/\.(mp4|webm)$/i.test(u.pathname))return ['video',u.href];
  return ['a',u.href]
 }
 window.sectionMedia=media;
 window.drawSections=(items,host,english)=>{
  if(!host||!Array.isArray(items))return;
  const t=(a,b)=>english&&b?b:a;
  for(const s of items){
   if(!s||s.hidden||!s.title)continue;
   const box=add(host,'section');box.className='ownerSection';
   add(box,'h2',t(s.title,s.en)).dir='auto';
   if(s.body||s.bodyEn)add(box,'p',t(s.body,s.bodyEn)).dir='auto';
   if(!s.links?.length)continue;
   const grid=add(box,'div');grid.className='ownerVideos';
   for(const raw of s.links){
    const m=media(raw);if(!m)continue;
    const card=add(grid,'div');
    if(m[0]!=='a'){
     const v=add(card,m[0]);v.src=m[1];v.title=t(s.title,s.en);
     if(m[0]==='video'){v.controls=true;v.preload='metadata';v.playsInline=true}
     else{v.loading='lazy';v.allowFullscreen=true;v.referrerPolicy='strict-origin-when-cross-origin'}
    }
    const a=add(card,'a',t('فتح الفيديو ↗','Open video ↗'));a.href=raw;a.target='_blank';a.rel='noopener noreferrer';
    if(m[0]==='a')add(card,'small',new URL(raw).hostname)
   }
  }
 };
 let last;
 window.placeSections=()=>{
  const items=window.PUBLIC_CUSTOM_SECTIONS,anchor=document.getElementById('contactSection');
  if(!anchor||!items?.length)return;
  const lang=document.documentElement.lang;
  if(last!==lang){
   document.querySelectorAll('main > .ownerSection').forEach(x=>x.remove());
   const frag=document.createDocumentFragment();window.drawSections(items,frag,lang==='en');anchor.before(frag);last=lang
  }else document.querySelectorAll('main > .ownerSection').forEach(x=>{if(anchor.compareDocumentPosition(x)&4)anchor.before(x)})
 };
})();
