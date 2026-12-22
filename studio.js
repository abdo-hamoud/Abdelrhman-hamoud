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
 const set=()=>wa.href='https://wa.me/?text='+encodeURIComponent(g.client+' · '+shareProject(g.client));set();wa.onclick=set;
 gallery.querySelectorAll('figure').forEach(f=>{const h=add(f,'div','phoneTop',g.client.split(' - ')[0]);f.prepend(h);const a=add(f,'div','phoneIcons','♡　◯　↗');a.setAttribute('aria-hidden','true');f.querySelector('img').after(a)});
};
const pdf=button($('shareSet'),'PDF',()=>pickPDF());
const qr=add($('shareSet'),'a','kitButton');qr.href='/hamoud-qr.png';qr.download='Hamoud-QR.png';
function localize(){pdf.textContent=t('اختار مشاريع للـ PDF','Build a PDF');qr.textContent=t('تحميل QR ↓','Download QR ↓')}
new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});localize();
window.pickPDF=()=>{
 const dialog=add(document.body,'dialog','pickDialog');dialog.onclose=()=>dialog.remove();
 const top=add(dialog,'div','kitRow');add(top,'h3','',t('اختار مشاريعك','Select projects'));button(top,'×',()=>dialog.close());
 add(dialog,'p','',t('كل تصميم مع الكابشن. اختار «حفظ كـ PDF» في نافذة الطباعة.','Each design includes its copy. Choose Save as PDF when printing.'));
 const list=add(dialog,'div','pickList');
 const checks=brands.map(c=>{let label=add(list,'label'),box=add(label,'input');box.type='checkbox';box.value=c;box.checked=[...document.querySelectorAll('.creative-project-card')].some(el=>el.dataset.layoutProject===encodeURIComponent(c));label.append(document.createTextNode(c));return box});
 const line=add(dialog,'div','kitRow');button(line,t('الكل / إلغاء','All / none'),()=>{const v=!checks.every(b=>b.checked);checks.forEach(b=>b.checked=v);count()});
 const submit=button(line,'',async()=>{
 const selected=posts.filter(p=>checks.some(b=>b.checked&&b.value===p.client));
 submit.disabled=true;submit.textContent=t('جاري تجهيز الصور…','Preparing images…');
 const frame=add(document.body,'iframe','printFrame');frame.title='Portfolio PDF';const doc=frame.contentDocument;doc.title='Abdelrhman Hamoud Portfolio';
 add(doc.head,'style','',`@page{size:A4;margin:15mm}body{margin:0;color:#201a33;font:14px/1.6 Arial,sans-serif}article{break-before:page}article:first-child{break-before:auto}header{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid #6845bc;padding-bottom:8px}header img{width:17mm}section{display:flex;align-items:center;justify-content:center;background:#f7f6fc}section img{width:100%;height:132mm;object-fit:contain}p{white-space:pre-wrap;overflow-wrap:anywhere}h2{margin:8px 0}a{color:#6042bd}`);
 for(const p of selected){const page=add(doc.body,'article'),h=add(page,'header');const contact=add(h,'div');add(contact,'strong','','Abdelrhman Hamoud    /    Creative Portfolio');add(contact,'div','','hamoudabdelrhman@gmail.com');add(contact,'a','','abdelrhmanhamoud.vercel.app').href=location.origin;add(h,'img').src='/hamoud-qr.png';add(page,'h2','',p.client).dir='auto';add(add(page,'section'),'img').src=p.img;add(page,'p','',p.copy||p.title).dir='auto'}
 try{await Promise.all([...doc.images].map(i=>i.decode()));frame.contentWindow.onafterprint=()=>setTimeout(()=>frame.remove(),1000);frame.contentWindow.print();dialog.close()}
 catch{frame.remove();add(dialog,'p','',t('صورة محمّلتش. جرّب تاني أو غيّر الاختيارات.','An image failed to load. Retry or change your selection.'));count()}
 });submit.classList.add('mainAction');
 function count(){let n=checks.filter(x=>x.checked).length;submit.disabled=!n;submit.textContent=t('حفظ PDF','Save PDF')+' ('+n+')'}list.onchange=count;count();dialog.showModal()
};
})();
