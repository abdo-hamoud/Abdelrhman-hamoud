(()=>{
 const $=id=>document.getElementById(id),one=s=>document.querySelector(s);
 const dual=(ar,en)=>'<span class="only-ar">'+ar+'</span><span class="only-en">'+en+'</span>';
 function box(id,html,tag='div'){const x=document.createElement(tag);x.id=id;x.innerHTML=html;return x}
 const posts=PUBLIC_POSTS.filter(p=>!PUBLIC_BRANDS.some(b=>b.client===p.client&&b.hidden));
 const count=k=>new Set(posts.map(p=>p[k]).filter(Boolean)).size;
 const hero=box('coverSimple',`
 <div class="profileShot"><img src="assets/42fd435b94d66870b46041cb.webp" alt="عبدالرحمن حمود"></div>
 <div class="coverText"><h1>${dual('عبدالرحمن حمود','Abdelrahman Hamoud')}</h1>
 <p>${dual('صانع محتوى وكاتب إعلاني','Content Creator & Copywriter')}</p>
 <div id="coverButtons"><a href="#creativeProjectsSection">${dual('اكتشف أعمالي','Explore my work')} ↗</a><a href="#contactSection">${dual('خلينا نتكلم','Let’s talk')}</a></div></div>`,'article');
 $('heroSection').prepend(hero);
 $('coverButtons').before($('ideaMachine'));
 const about=box('introSimple',`
 <div><h2>${dual('نبذة عني','About me')}</h2>
 <p>${dual('خريج إعلام الأزهر، قسم العلاقات العامة والإعلان. بكتب إعلانات وسكريبتات فيديو وبخطّط حملات لبراندات في مصر والسعودية والإمارات. بحب آخد الفكرة المعقّدة وأحكيها بلغة الناس.','I studied public relations and advertising at Al-Azhar University. I write ads and video scripts and plan campaigns for brands in Egypt, Saudi Arabia and the UAE. I like turning complex ideas into stories people understand.')}</p>
 <nav><a href="/Hamoud-CV-AR.pdf" download>السيرة الذاتية ↓</a><a href="/Abdelrahman-Hamoud-CV.pdf" dir="ltr" download>English CV ↓</a></nav></div>
 <dl><div><dt>3</dt><dd>${dual('سنين خبرة','Years of experience')}</dd></div><div><dt>${count('client')}</dt><dd>${dual('مشاريع','Projects')}</dd></div><div><dt>${count('market')}</dt><dd>${dual('دول','Countries')}</dd></div></dl>`,'article');
 hero.after(about);
 const tools=box('moreSimple','<summary>'+dual('المزيد','More')+' ⌄</summary><div id="morePanel"></div>','details');
 $('themeToggleBtn').after(tools);
 $('navExp').before($('navShowcase'));
 const navAbout=box('jumpAbout',dual('عني','About'),'a');navAbout.href='#introSimple';$('navOverview').after(navAbout);
 const panel=$('morePanel');panel.append($('quickLink'),...document.querySelectorAll('#shareSet .kitButton:not(#copySet)'));
 const strategy=box('simpleStrategy','<button type="button">'+dual('إغلاق ×','Close ×')+'</button>','dialog');
 document.body.append(strategy);strategy.append($('strategySection'));strategy.firstChild.onclick=()=>strategy.close();
 const plan=box('planMore',dual('خطط المحتوى وصفحات الهبوط','Content plans & landing pages'),'button');plan.onclick=()=>strategy.showModal();panel.append(plan);
 for(const [target,title] of [['creativeProjectsSection',dual('معرض الأعمال','Work')],['experienceSection',dual('الخبرات والمهارات','Experience')],['contactSection',dual('تواصل','Contact')]]){
 const a=document.createElement('a');a.className='compactLink';a.href='#'+target;a.innerHTML=title;panel.append(a)
 }
 document.addEventListener('click',e=>{if(!tools.contains(e.target)||panel.contains(e.target))tools.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tools.open){tools.open=false;tools.querySelector('summary').focus()}});
 const works=box('workTitle','<h2>'+dual('معرض الأعمال','Portfolio')+'</h2><div id="filterSet"><select id="sectorSimple" aria-label="مجال العمل / Sector"></select></div>');
 $('creativeProjectsSection').prepend(works);
 const sector=$('sectorSimple'),market=$('pfSearchMarket');market.setAttribute('aria-label','الدولة / Country');$('filterSet').append(market);
 const options=[['all','كل المجالات','All sectors'],['healthcare','طبي وتجميل','Health & beauty'],['automotive','سيارات','Automotive'],['education','تعليم','Education'],['realestate','عقارات','Real estate']];
 if(posts.some(p=>p.sector==='other')){
  const b=document.createElement('button');b.dataset.projectSector='other';b.className='creative-filter';$('creativeProjectFilters').append(b);options.push(['other','أخرى','Other'])
 }
 function localize(){
 const en=document.documentElement.lang==='en';
 sector.replaceChildren(...options.map(([v,a,b])=>new Option(en?b:a,v)));
 sector.value=one('.creative-filter.is-active')?.dataset.projectSector||'all';
 market.options[0].textContent=en?'All countries':'كل الدول';
 market.options[3].textContent=en?'UAE':'الإمارات';
 }
 sector.onchange=()=>one('[data-project-sector="'+sector.value+'"]').click();
 new MutationObserver(()=>sector.value=one('.creative-filter.is-active')?.dataset.projectSector||'all').observe($('creativeProjectFilters'),{subtree:true,attributes:true,attributeFilter:['class']});
 const moreSearch=box('searchExtra','<summary>'+dual('بحث متقدم','Advanced search')+'</summary>','details');
 works.after(moreSearch);moreSearch.append($('pfSearchTools'));moreSearch.open=!!new URLSearchParams(location.search).get('q');
 $('workTitle').append($('copySet'));
 const grid=$('creativeProjectsGrid');
 const empty=box('noSimple',dual('مفيش مشاريع بالاختيارات دي. جرّب مجال أو دولة تانية.','No projects match. Try a different sector or country.'));
 grid.after(empty);
 const check=()=>{empty.hidden=!!grid.childElementCount};new MutationObserver(check).observe(grid,{childList:true});check();
 const exp=box('careerSimple',`<h2>${dual('الخبرات والمهارات','Experience & skills')}</h2>
 <div class="simpleRoles"></div><div class="skillList"></div>`);
 $('experienceSection').prepend(exp);
 const jobs=[['2025','Transition Marketing','بكتب إعلانات ومحتوى توعوي وسكريبتات فيديو، وبخطط لحملات السوشيال ميديا مع فريق التصميم.','I plan social campaigns and write ad copy, educational posts and short video scripts with the creative team.'],['2024 — 2025','Mindware Al Tamayoz','خططت وكتبت الحملة التشويقية لافتتاح فرع تعليمي جديد في قويسنا.','I planned and wrote the launch campaign for a new learning centre in Quesna.']];
 jobs.forEach(([date,company,a,b],i)=>{const job=box('roleSimple'+i,'<summary><time dir="ltr">'+(i?date:dual('2025 — الآن','2025 — Now'))+'</time><strong>'+company+'</strong></summary><p>'+dual(a,b)+'</p>','details');one('.simpleRoles').append(job)});
 for(const [symbol,a,b] of [['✎','كتابة إعلانية','Copywriting'],['▷','سكريبتات فيديو','Video scripts'],['▤','خطط محتوى','Content planning'],['◎','حملات إعلانية','Campaigns'],['◫','كاروسيل','Carousels'],['⌘','تحليل الجمهور','Audience research'],['↗','صفحات هبوط','Landing pages'],['◌','سرد قصصي','Storytelling']]){
 const skill=document.createElement('span');skill.innerHTML='<i aria-hidden="true">'+symbol+'</i>'+dual(a,b);one('.skillList').append(skill)}
 const contact=box('talkSimple','<h2>'+dual('خلينا نتكلم','Let’s talk')+'</h2><nav><a href="https://wa.me/201204910549" target="_blank" rel="noopener">'+dual('واتساب','WhatsApp')+' ↗</a><a href="mailto:hamoudabdelrhman@gmail.com">'+dual('الإيميل','Email')+' ↗</a><a href="https://www.linkedin.com/in/abdelrhman-hamoud-544a0b201/" target="_blank" rel="noopener">LinkedIn ↗</a></nav>');
 $('contactSection').prepend(contact);
 new MutationObserver(()=>requestAnimationFrame(localize)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(localize));localize();
})();
