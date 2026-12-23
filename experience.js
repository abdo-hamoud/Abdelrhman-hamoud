(()=>{
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.miniTool[open]'))e.stopImmediatePropagation()},true);
const $=id=>document.getElementById(id),en=()=>document.documentElement.lang==='en',t=(a,b)=>en()?b:a;
function add(root,tag,txt='',cls=''){const n=document.createElement(tag);n.className=cls;n.textContent=txt;root.append(n);return n}
function btn(root,txt,fn){const b=add(root,'button',txt,'kitButton');b.type='button';b.onclick=fn;return b}
function modal(title){
 const d=add(document.body,'dialog','','pickDialog miniTool'),row=add(d,'div','','kitRow');
 d.setAttribute('aria-label',title);add(row,'h3',title);btn(row,'×',()=>d.close()).ariaLabel=t('إغلاق','Close');
 d.onclose=()=>d.remove();d.showModal();return d
}
const visible=()=>PUBLIC_POSTS.filter(p=>!PUBLIC_BRANDS.find(b=>b.client===p.client)?.hidden);
const display=p=>en()?portfolioText.name(p.client):p.clientAr||p.client;
function compare(client){
 const d=modal(t('قارن تصميمين','Compare designs')),cols=add(d,'div','','duo'),all=visible().sort((a,b)=>Number(b.client===client)-Number(a.client===client));
 for(let i=0;i<2;i++){
 const col=add(cols,'div'),sel=add(col,'select'),pic=add(col,'img'),copy=add(col,'p');
 sel.ariaLabel=t('تصميم ','Design ')+(i+1);
 all.forEach((p,k)=>sel.add(new Option(display(p)+' · '+portfolioText.title(p),k)));
 sel.selectedIndex=Math.min(i,all.length-1);copy.dir='auto';
 sel.onchange=()=>{const p=all[sel.selectedIndex];pic.src=p.img;pic.alt=portfolioText.title(p);copy.textContent=portfolioText.copy(p)};sel.onchange()
 }
}
const prior=window.projectViews;
window.projectViews=(g,body,gallery)=>{
 prior(g,body,gallery);
 const tools=body.querySelector('.viewTools'),views=[...tools.querySelectorAll('button')];
 const frames=[...gallery.querySelectorAll('figure')];
 const strip=add(body,'div','','kitRow mobileStepper');gallery.before(strip);
 let at=0;const step=n=>{at=(n+frames.length)%frames.length;frames.forEach((f,i)=>f.classList.toggle('skipSlide',gallery.dataset.view==='phone'&&i!==at));label.textContent=(at+1)+' / '+frames.length};
 btn(strip,t('السابق','Previous'),()=>step(at-1));const label=add(strip,'span');btn(strip,t('التالي','Next'),()=>step(at+1));
 strip.hidden=true;
 views.forEach((b,i)=>b.addEventListener('click',()=>{strip.hidden=i!==2;step(at)}));
 btn(tools,t('مقارنة','Compare'),()=>compare(g.client));
 const cards=()=>[...document.querySelectorAll('.creative-project-card')];
 if(cards().length>1){
 const next=btn(tools,t('المشروع التالي ←','Next project →'),()=>{
 const list=cards(),idx=list.findIndex(el=>el.dataset.layoutProject===encodeURIComponent(g.client));
 list[(idx+1)%list.length]?.click();body.querySelector('.nextProject')?.focus({preventScroll:true})
 });next.classList.add('nextProject')
 }
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)body.animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:260})
};
const names={heroSection:['الرئيسية','Home'],aboutMeSection:['عني','About'],experienceSection:['خبراتي','Experience'],creativeProjectsSection:['أعمالي','Work'],strategySection:['الاستراتيجية','Strategy'],contactSection:['تواصل','Contact'],testimonialsSection:['الآراء','Reviews']};
function brief(){
 const d=modal(t('جهّز تفاصيل مشروعك','Build your brief'));
 const field=(a,b,list)=>{const l=add(d,'label',t(a,b)),n=add(l,list?'select':'input');if(list)list.forEach(x=>n.add(new Option(t(...x))));else n.maxLength=150;return n};
 const goal=field('هدفك الأساسي','Main goal',[['تعريف الناس بالبراند','Brand awareness'],['زيادة المبيعات','Sales'],['حجوزات واستفسارات','Booking inquiries'],['تأسيس البراند','Brand positioning']]);
 const channel=field('هتنشر فين؟','Channel',[['إنستجرام أو تيك توك','Instagram or TikTok'],['فيسبوك أو لينكدإن','Facebook or LinkedIn'],['موقع إلكتروني','Website'],['أكتر من منصة','Multiple platforms']]);
 const audience=field('مين جمهورك؟','Target audience'),offer=field('المنتج أو الخدمة','Product or service'),hint=add(d,'p'),service=$('clientServiceSelect');
 const recommend=()=>goal.selectedIndex===3?3:channel.selectedIndex===2?1:channel.selectedIndex===0?2:0;
 goal.onchange=channel.onchange=()=>hint.textContent=t('الخدمة المقترحة — ','Suggested service — ')+service.options[recommend()].text;
 goal.onchange();
 btn(d,t('أضف للنموذج وراجع قبل الإرسال','Add to form and review'),()=>{
 service.selectedIndex=recommend();
 const notes=$('clientBriefInput');notes.value=[notes.value,goal.value,channel.value,audience.value&&t('الجمهور — ','Audience — ')+audience.value,offer.value&&t('الخدمة أو المنتج — ','Offer — ')+offer.value].filter(Boolean).join('\n');d.close();notes.focus()
 }).classList.add('mainAction')
}
function init(){
 const quick=new URLSearchParams(location.search).get('quick')==='1';
 const hr=add($('shortcuts'),'a','HR · 60s','kitButton'),card=add($('contactSection').querySelector('.contact-actions'),'a','','kitButton');
 card.href='/Hamoud.vcf';card.download='Abdelrahman-Hamoud.vcf';
 const save=card.cloneNode();$('qContact').append(save);
 const surprise=btn($('shareSet'),'',()=>{const list=[...document.querySelectorAll('.creative-project-card')];list[Math.floor(Math.random()*list.length)]?.click()});
 const wizard=btn($('briefFields').parentNode,'',brief);$('briefFields').before(wizard);
 const focus=btn(document.querySelector('.pf-gallery-bar'),'',()=>{const on=$('pfFullscreenGallery').classList.toggle('zen');focus.setAttribute('aria-pressed',String(on));labels()});
 const tracker=add(document.body,'div','','positionPill');
 let timer;
 function track(){
 if(quick||document.body.matches('.creative-modal-open,.pf-gallery-open'))return;
 const items=[...document.querySelectorAll('main > section')].filter(s=>s.offsetHeight&&(names[s.id]||s.matches('.ownerSection')));
 const current=items.filter(s=>s.getBoundingClientRect().top<innerHeight*.4).at(-1);
 if(!current)return;
 tracker.textContent=(items.indexOf(current)+1)+' / '+items.length+' · '+(names[current.id]?t(...names[current.id]):current.querySelector('h2').textContent);
 tracker.classList.toggle('show',scrollY>170);clearTimeout(timer);timer=setTimeout(()=>tracker.classList.remove('show'),1300)
 }
 addEventListener('scroll',track,{passive:true});
 function labels(){
 hr.href='/?quick=1&hr=1'+(en()?'&lang=en':'');
 card.textContent=save.textContent=t('حفظ بياناتي ↓','Save contact ↓');
 surprise.textContent=t('فاجئني بمشروع','Surprise me');
 wizard.textContent=t('ساعدني أجهّز البريف','Help me build a brief');
 focus.textContent=$('pfFullscreenGallery').classList.contains('zen')?t('رجوع','Exit focus'):t('تركيز','Focus')
 }
 labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(()=>{if($('pfFullscreenGallery').hidden){$('pfFullscreenGallery').classList.remove('zen');focus.setAttribute('aria-pressed','false');labels()}}).observe($('pfFullscreenGallery'),{attributes:true,attributeFilter:['hidden']});
 if(quick&&new URLSearchParams(location.search).has('hr')){
 document.querySelector('.quickHead>span').textContent='HR / 60 SEC';
 const work=$('qWork');document.querySelector('.quickActions').after(work.previousElementSibling,work);
 const summary=add($('quickPage'),'p','','summaryHR');$('quickPage').querySelector('h1+p').after(summary);
 summary.textContent=t('صانع محتوى وكاتب إعلاني من 2024. بكتب حملات وسكريبتات ريلز للبراندات في مصر والسعودية والإمارات.','Content creator and copywriter since 2024. I write campaigns and short-form video scripts for brands in Egypt, Saudi Arabia and the UAE.')
 }
}
document.addEventListener('DOMContentLoaded',init);
})();
