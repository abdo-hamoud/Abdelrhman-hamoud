(()=>{
const $=id=>document.getElementById(id),en=()=>document.documentElement.lang==='en',t=(a,b)=>en()?b:a,posts=PUBLIC_POSTS.filter(p=>!PUBLIC_BRANDS.find(b=>b.client===p.client)?.hidden),brands=[...new Set(posts.map(p=>p.client))];
function add(root,tag,cls='',text=''){const x=document.createElement(tag);x.className=cls;x.textContent=text;root.append(x);return x}
function button(root,label,fn){let b=add(root,'button','kitButton',label);b.type='button';b.onclick=fn;return b}
window.shareURL=href=>{const u=new URL(href);u.searchParams.set('ref',Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16).padStart(2,'0')).join(''));return u.href};
window.shareProject=c=>shareURL(location.origin+'/'+(en()?'?lang=en':'')+'#project='+encodeURIComponent(c));
window.projectViews=(g,body,gallery)=>{
 body.dataset.brand=g.client;
 const panel=body.closest('.creative-case-panel');panel.scrollTop=0;
 const tools=add(body,'div','kitRow viewTools');gallery.before(tools);
 const views=[t('الكابشن','Captions'),t('شبكة إنستجرام','Instagram grid'),t('عرض الموبايل','Phone view')];
 views.forEach((name,i)=>{let b=button(tools,name,()=>{
 gallery.dataset.view=['cards','grid','phone'][i];[...tools.querySelectorAll('button')].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 });b.setAttribute('aria-pressed',String(!i))});
 const wa=add(tools,'a','kitButton',t('مشاركة واتساب ↗','Share via WhatsApp ↗'));wa.target='_blank';wa.rel='noopener noreferrer';
 const set=()=>wa.href='https://wa.me/?text='+encodeURIComponent(portfolioText.name(g.client)+' · '+shareProject(g.client));set();wa.onclick=set;
 gallery.querySelectorAll('figure').forEach(f=>{const h=add(f,'div','phoneTop',portfolioText.name(g.client).split(' - ')[0]);f.prepend(h);const a=add(f,'div','phoneIcons','♡　◯　↗');a.setAttribute('aria-hidden','true');f.querySelector('img').after(a)});
};
const bar=add(document.body,'div','readBar');function progress(){const max=document.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')'}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);addEventListener('load',progress);
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 const grid=$('creativeProjectsGrid');
 grid.addEventListener('pointermove',e=>{let card=e.target.closest('.creative-project-card');if(!card)return;
 const r=card.getBoundingClientRect();card.style.setProperty('--tilt','perspective(900px) rotateY('+((e.clientX-r.left)/r.width*8-4)+'deg) rotateX('+(4-(e.clientY-r.top)/r.height*8)+'deg) translateY(-3px)')});
 grid.addEventListener('pointerout',e=>{let card=e.target.closest('.creative-project-card');if(card&&!card.contains(e.relatedTarget))card.style.removeProperty('--tilt')});
}
const head=document.querySelector('.creative-projects-head'),rail=add(head.parentNode,'div','brandRail');head.after(rail);
const marks=[['cms_1794920858217',50,91,31],['cms_1794919512645',50,90,34],['cue_1',50,89,44],['aw_1',50,10,28],['hp_1',88,10,23],['cvo_1',50,9,23],['endo_1',50,11,30],['surg_1',50,90,29],['mind_1',10,8,16]];
const logos=add(rail,'div','marks');logos.dir='ltr';
for(const [id,x,y,w] of marks){
 const p=posts.find(p=>p.id===id);if(!p||!p.img.startsWith('assets/'))continue;
 const mark=add(logos,'span','brandMark');mark.title=p.client;
 const im=add(mark,'img');im.alt=p.client;im.loading='lazy';im.onload=()=>{const wide=im.naturalWidth/im.naturalHeight;
 im.style.cssText='width:'+10000/w+'%;left:'+(50-x*100/w)+'%;top:'+(50-y*100/w/wide*1.35)+'%'};im.onerror=()=>mark.remove();im.src=p.img;
}
const clone=logos.cloneNode(false);clone.setAttribute('aria-hidden','true');rail.append(clone);
function repeat(){clone.replaceChildren(...[...logos.children].map(x=>x.cloneNode(true)))}
new MutationObserver(repeat).observe(logos,{subtree:true,childList:true,attributes:true});repeat();
let stop=button(rail,'Ⅱ',()=>{const paused=rail.classList.toggle('paused');stop.textContent=paused?'▶':'Ⅱ';stop.setAttribute('aria-pressed',String(paused))});stop.setAttribute('aria-label','إيقاف أو تشغيل الحركة / Pause or resume');
const examples=[['cms_1794920858217','عروض العناية بالبشرة في عيادة د. ندى','Just got paid? Time for a little pampering at Dr. Nada’s clinic.','Skincare offers at Dr. Nada’s clinic'],['hp_1','الأكل والتوتر ممكن يأثروا على القولون العصبي','It’s not just food that can trigger IBS.','Food and stress may affect IBS'],['surg_1','فرط التعرق وتأثيره على الثقة بالنفس','Excess sweating goes beyond embarrassment. It can affect your confidence.','How excessive sweating affects confidence']].filter(a=>posts.some(p=>p.id===a[0]));
const compare=add(head.parentNode,'div','hookLab');$('creativeProjectsGrid').after(compare);compare.hidden=!examples.length;
let at=0;
function hooks(){if(!examples.length)return;
compare.replaceChildren();const [id,before,afterEn,beforeEn]=examples[at],p=posts.find(p=>p.id===id);
const top=add(compare,'div','kitRow');add(top,'h3','',t('من الجملة للهوك','From brief to hook'));button(top,t('مثال تاني ←','Next example →'),()=>{at=(at+1)%examples.length;hooks()});
const row=add(compare,'div','pair');for(const [label,value] of [[t('قبل · صياغة للتوضيح','Before · illustrative'),t(before,beforeEn)],[t('بعد · من الكابشن','After · adapted from Arabic'),t(p.copy.split(/[\n\v]/)[0],afterEn)]]){
 const box=add(row,'div');add(box,'small','',label);add(box,'p','',value)}
 add(compare,'a','',t('شوف التصميم والكابشن ↗','See the original post ↗')).href='/?design='+encodeURIComponent(id)+(en()?'&lang=en':'')
}
const pdf=button($('shareSet'),'PDF',()=>pickPDF());
const qr=add($('shareSet'),'a','kitButton');qr.href='/hamoud-qr.png';qr.download='Hamoud-QR.png';
function localize(){pdf.textContent=t('اختار مشاريع للـ PDF','Build a PDF');qr.textContent=t('تحميل QR ↓','Download QR ↓');hooks()}
new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});localize();
window.pickPDF=()=>{
 const dialog=add(document.body,'dialog','pickDialog');dialog.onclose=()=>dialog.remove();
 const top=add(dialog,'div','kitRow');add(top,'h3','',t('اختار مشاريعك','Select projects'));button(top,'×',()=>dialog.close());
 add(dialog,'p','',t('كل تصميم مع الكابشن. اختار «حفظ كـ PDF» في نافذة الطباعة.','Each design includes its copy. Choose Save as PDF when printing.'));
 const list=add(dialog,'div','pickList');
 const checks=brands.map(c=>{let label=add(list,'label'),box=add(label,'input');box.type='checkbox';box.value=c;box.checked=[...document.querySelectorAll('.creative-project-card')].some(el=>el.dataset.layoutProject===encodeURIComponent(c));label.append(document.createTextNode(portfolioText.name(c)));return box});
 const line=add(dialog,'div','kitRow');button(line,t('الكل / إلغاء','All / none'),()=>{const v=!checks.every(b=>b.checked);checks.forEach(b=>b.checked=v);count()});
 const submit=button(line,'',async()=>{
 const selected=posts.filter(p=>checks.some(b=>b.checked&&b.value===p.client));
 submit.disabled=true;submit.textContent=t('جاري تجهيز الصور…','Preparing images…');
 const frame=add(document.body,'iframe','printFrame');frame.title='Portfolio PDF';const doc=frame.contentDocument;doc.title='Abdelrhman Hamoud Portfolio';
 add(doc.head,'style','',`@page{size:A4;margin:15mm}body{margin:0;color:#201a33;font:14px/1.6 Arial,sans-serif}article{break-before:page}article:first-child{break-before:auto}header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #6845bc;padding-bottom:8px}header img{width:17mm}section{display:flex;align-items:center;justify-content:center;background:#f7f6fc}section img{width:100%;height:132mm;object-fit:contain}p{white-space:pre-wrap;overflow-wrap:anywhere}h2{margin:8px 0}a{color:#6042bd}`);
 for(const p of selected){const page=add(doc.body,'article'),h=add(page,'header');const contact=add(h,'div');add(contact,'strong','','Abdelrahman Hamoud    /    Creative Portfolio');add(contact,'div','','hamoudabdelrhman@gmail.com');add(contact,'a','','abdelrhmanhamoud.vercel.app').href=location.origin;add(h,'img').src='/hamoud-qr.png';add(page,'h2','',portfolioText.name(p.client)).dir='auto';add(add(page,'section'),'img').src=p.img;add(page,'p','',portfolioText.copy(p)||portfolioText.title(p)).dir='auto'}
 try{await Promise.all([...doc.images].map(i=>i.decode()));frame.contentWindow.onafterprint=()=>setTimeout(()=>frame.remove(),1000);frame.contentWindow.print();dialog.close()}
 catch{frame.remove();add(dialog,'p','',t('صورة محمّلتش. جرّب تاني أو غيّر الاختيارات.','An image failed to load. Retry or change your selection.'));count()}
 });submit.classList.add('mainAction');
 function count(){let n=checks.filter(x=>x.checked).length;submit.disabled=!n;submit.textContent=t('حفظ PDF','Save PDF')+' ('+n+')'}list.onchange=count;count();dialog.showModal()
};
})();
