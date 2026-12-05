const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cfg=window.SIYAR_CONFIG||{}; const configured=cfg.SUPABASE_URL&&!cfg.SUPABASE_URL.startsWith('PASTE');
const sb=configured?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_KEY):null;
const LANGS={ar:'العربية',en:'English',fr:'Français',zh:'中文',ur:'اردو',hi:'हिन्दी',tr:'Türkçe',ru:'Русский'};
const VOICE={ar:'ar-SA',en:'en-US',fr:'fr-FR',zh:'zh-CN',ur:'ur-PK',hi:'hi-IN',tr:'tr-TR',ru:'ru-RU'};
const SERVICES=[['رحلة متكاملة بجدول قابل للتعديل','Integrated trip with an editable schedule'],['رحلات فردية وعائلية وجماعية وزيارة المدن','Individual, family and group trips'],['مترجم للسياح عند الحاجة','Interpreter for tourists'],['طعام وشراب طوال الرحلة','Food and drinks throughout the trip'],['مسؤول ترفيه ومرافقة','Entertainment host and companion'],['طاقم طبي أو دعم صحي عند الحاجة','Medical or health support when needed'],['وسائل نقل وخدمات مساندة','Transport and supporting services']];
const PHRASES=['مرحباً','شكراً لك','أين الفندق؟','كم السعر؟','أحتاج مساعدة','أين أقرب مستشفى؟','أريد سيارة أجرة','الحساب من فضلك','أين دورة المياه؟','أحتاج مترجماً'];
let lang=localStorage.getItem('lang')||'ar';

// ---------- اللغة ----------
function applyLang(){
  document.documentElement.lang=lang; document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  $$('[data-en]').forEach(e=>{ if(!e.dataset.ar)e.dataset.ar=e.textContent; e.textContent=lang==='en'?e.dataset.en:e.dataset.ar; });
  $('#lang').textContent=lang==='ar'?'English':'العربية'; renderServices(); loadTrips();
}
$('#lang').onclick=()=>{lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);applyLang();};
function renderServices(){ $('#svc').innerHTML=SERVICES.map(s=>`<div class="card"><div class="body"><h3>${esc(lang==='en'?s[1]:s[0])}</h3></div></div>`).join(''); }

// ---------- المسارات ----------
function route(){
  const h=(location.hash||'#home').slice(1); const id='p-'+($('#p-'+h)?h:'home');
  $$('.page').forEach(p=>p.classList.toggle('on',p.id===id));
  $$('#nav a').forEach(a=>a.classList.toggle('on',a.hash==='#'+h)); scrollTo(0,0);
  ({home:()=>{loadTrips();loadReviews();},partners:loadPartners,news:loadNews,booking:loadTrips,admin:adminInit,contact:openNow})[h]?.();
}
addEventListener('hashchange',route);

// ---------- البيانات العامة ----------
const notReady='<p class="err">لم يتم ربط قاعدة البيانات بعد. عدّل ملف config.js.</p>';
async function list(t,q){ if(!sb)return null; const r=await q(sb.from(t).select('*')); return r.error?null:r.data; }
async function loadTrips(){
  const d=await list('trips',q=>q.order('created_at')); if(!d){$('#trips').innerHTML=notReady;return;}
  $('#trips').innerHTML=d.map(t=>`<div class="card"><div class="img" style="background:url('${esc(t.image_url)}') center/cover,linear-gradient(135deg,#1B5E4B,#c9a063)"></div><div class="body"><h3>${esc(lang==='en'?t.title_en:t.title_ar)}</h3><p>${esc(t.description_ar)}</p><b>${esc(t.price)}</b></div></div>`).join('');
  $('#dest').innerHTML=d.map(t=>`<option value="${esc(t.title_en)}">${esc(lang==='en'?t.title_en:t.title_ar)}</option>`).join('');
}
async function loadReviews(){ const d=await list('reviews',q=>q.order('created_at',{ascending:false}).limit(6)); if(d)$('#reviews').innerHTML=d.map(r=>`<div class="card"><div class="body"><b>${'★'.repeat(r.rating)}</b><p>${esc(r.comment)}</p><span class="muted">${esc(r.name)}</span></div></div>`).join(''); }
async function loadPartners(){ const d=await list('partners',q=>q); $('#partners').innerHTML=d?d.map(p=>`<div class="card"><div class="body"><h3>${esc(p.name)}</h3><span class="muted">${esc(p.type)}</span><p>${esc(p.description)}</p></div></div>`).join(''):notReady; }
async function loadNews(){ const d=await list('news',q=>q.order('created_at',{ascending:false})); $('#news').innerHTML=d?d.map(n=>`<div class="card"><div class="body"><h3>${esc(n.title)}</h3><p>${esc(n.body)}</p><span class="muted">${new Date(n.created_at).toLocaleDateString()}</span></div></div>`).join(''):notReady; }
function openNow(){ const n=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Riyadh'})),d=n.getDay(),h=n.getHours();
  const open=d<=4?h>=9&&h<21:d===5?h>=16&&h<21:h>=10&&h<18; $('#open').textContent=open?'نحن متاحون الآن':'خارج ساعات العمل الآن (الدعم الطارئ للرحلات الجارية 24/7)'; }

// ---------- النماذج ----------
function msg(f,ok,t){ const m=$('.msg',f); m.className='msg '+(ok?'ok':'err'); m.textContent=t; }
function formHandler(id,table,map,done){ $(id).onsubmit=async e=>{ e.preventDefault(); const f=e.target; if(!sb)return msg(f,0,'لم يتم ربط قاعدة البيانات.');
  const row=map(Object.fromEntries(new FormData(f))); const {error}=await sb.from(table).insert(row);
  if(error)return msg(f,0,'تعذر الإرسال، حاول مرة أخرى.'); f.reset(); msg(f,1,done(row)); }; }
formHandler('#f-booking','bookings',o=>({...o,request_no:'SY-'+Math.floor(100000+Math.random()*900000),travelers:+o.travelers,interpreter:!!o.interpreter,travel_date:o.travel_date||null,status:'new'}),r=>`تم استلام طلبك. رقم الطلب: ${r.request_no}`);
formHandler('#f-contact','messages',o=>({...o,is_read:false}),()=>'وصلتنا رسالتك، سنرد عليك قريباً.');
formHandler('#f-review','reviews',o=>({...o,rating:+o.rating,approved:false}),()=>'شكراً، سيظهر تقييمك بعد مراجعة الإدارة.');

// ---------- المترجم ----------
const opts=Object.entries(LANGS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('#from').innerHTML=opts; $('#to').innerHTML=opts; $('#ilang').innerHTML=opts; $('#to').value='en';
$('#phrases').innerHTML=`<div class="chips">${PHRASES.map(p=>`<button class="chip">${esc(p)}</button>`).join('')}</div>`;
async function translate(){ const text=$('#tin').value.trim(); if(!text)return; $('#tout').textContent='...';
  try{ const r=await fetch('/.netlify/functions/translate',{method:'POST',body:JSON.stringify({text,from:$('#from').value,to:$('#to').value})}); const j=await r.json();
    $('#tout').textContent=j.translation||'تعذرت الترجمة'; saveRecent(text,j.translation); }catch(e){ $('#tout').textContent='تعذرت الترجمة'; } }
function saveRecent(a,b){ try{ const l=JSON.parse(localStorage.getItem('recent')||'[]'); l.unshift([a,b]); localStorage.setItem('recent',JSON.stringify(l.slice(0,10))); }catch(e){} }
$('#tgo').onclick=translate;
$('#phrases').onclick=e=>{ if(e.target.classList.contains('chip')){ $('#from').value='ar'; $('#tin').value=e.target.textContent; translate(); } };
$('#tspeak').onclick=()=>{ const t=$('#tout').textContent; if(!t||!window.speechSynthesis)return; const u=new SpeechSynthesisUtterance(t); u.lang=VOICE[$('#to').value]; speechSynthesis.speak(u); };
$('#tcopy').onclick=()=>navigator.clipboard?.writeText($('#tout').textContent);
$('#tmic').onclick=()=>{ const R=window.SpeechRecognition||window.webkitSpeechRecognition; if(!R)return alert('المتصفح لا يدعم التعرف على الصوت، اكتب النص يدوياً.');
  const r=new R(); r.lang=VOICE[$('#from').value]; r.onresult=e=>{$('#tin').value=e.results[0][0].transcript;translate();}; r.start(); };

// ---------- لوحة التحكم ----------
const TABLES={
 bookings:{label:'الحجوزات',cols:['request_no','name','phone','destination','travel_date','travelers','interpreter','interpreter_lang','notes'],status:['new','review','confirmed','done','cancelled']},
 messages:{label:'الرسائل',cols:['name','email','message'],toggle:'is_read'},
 trips:{label:'الرحلات',cols:['title_ar','title_en','city','price','image_url'],form:['title_ar','title_en','city','description_ar','price','image_url']},
 news:{label:'الأخبار',cols:['title','body'],form:['title','body']},
 partners:{label:'الشركاء',cols:['name','type','description'],form:['name','type','description']},
 reviews:{label:'التقييمات',cols:['name','rating','comment'],toggle:'approved'}
};
let tab='bookings';
async function adminInit(){ const box=$('#admin'); if(!sb){box.innerHTML=notReady;return;}
  const {data:{session}}=await sb.auth.getSession();
  if(!session){ box.innerHTML=`<form id="f-login"><input name="email" type="email" placeholder="البريد" required><input name="password" type="password" placeholder="كلمة المرور" required><button class="btn dark">دخول</button><div class="msg"></div></form>`;
    $('#f-login').onsubmit=async e=>{e.preventDefault();const o=Object.fromEntries(new FormData(e.target));const {error}=await sb.auth.signInWithPassword(o);error?msg(e.target,0,'بيانات الدخول غير صحيحة'):adminInit();}; return; }
  const {data:ok}=await sb.rpc('is_staff'); if(!ok){box.innerHTML='<p class="err">هذا الحساب لا يملك صلاحية الإدارة.</p><button class="btn dark" id="out">خروج</button>';$('#out').onclick=out;return;}
  box.innerHTML=`<div class="tabs">${Object.entries(TABLES).map(([k,v])=>`<button data-t="${k}" class="${k===tab?'on':''}">${v.label}</button>`).join('')}<button id="out">خروج</button></div><div id="tbl"></div>`;
  $('#out').onclick=out; $('.tabs').onclick=e=>{ if(e.target.dataset.t){tab=e.target.dataset.t;adminInit();} }; renderTable(); }
async function out(){ await sb.auth.signOut(); adminInit(); }
async function renderTable(){ const c=TABLES[tab]; const {data,error}=await sb.from(tab).select('*').order('created_at',{ascending:false}); const box=$('#tbl'); if(error){box.innerHTML='<p class="err">تعذر تحميل البيانات.</p>';return;}
  const add=c.form?`<form id="f-add">${c.form.map(f=>`<input name="${f}" placeholder="${f}" required>`).join('')}<button class="btn dark">إضافة</button></form>`:'';
  box.innerHTML=add+`<div class="tw"><table><tr>${c.cols.map(x=>`<th>${x}</th>`).join('')}${c.status?'<th>الحالة</th>':''}${c.toggle?`<th>${c.toggle}</th>`:''}<th></th></tr>`+
   data.map(r=>`<tr>${c.cols.map(x=>`<td>${esc(typeof r[x]==='boolean'?(r[x]?'نعم':'لا'):r[x])}</td>`).join('')}`+
   (c.status?`<td><select data-id="${r.id}" data-s="1">${c.status.map(s=>`<option ${s===r.status?'selected':''}>${s}</option>`).join('')}</select></td>`:'')+
   (c.toggle?`<td><button class="btn sm dark" data-id="${r.id}" data-tg="${r[c.toggle]}">${r[c.toggle]?'إلغاء':'تفعيل'}</button></td>`:'')+
   `<td><button class="btn sm" data-id="${r.id}" data-del="1">حذف</button></td></tr>`).join('')+'</table></div>';
  if(c.form)$('#f-add').onsubmit=async e=>{e.preventDefault();const {error}=await sb.from(tab).insert(Object.fromEntries(new FormData(e.target)));error?alert('تعذرت الإضافة'):renderTable();};
  box.onchange=async e=>{ if(e.target.dataset.s){await sb.from(tab).update({status:e.target.value}).eq('id',e.target.dataset.id);} };
  box.onclick=async e=>{ const b=e.target,id=b.dataset.id; if(!id)return;
    if(b.dataset.del&&confirm('حذف هذا العنصر؟')){await sb.from(tab).delete().eq('id',id);renderTable();}
    if(b.dataset.tg!==undefined){await sb.from(tab).update({[c.toggle]:b.dataset.tg!=='true'}).eq('id',id);renderTable();} };
}

applyLang(); route();
