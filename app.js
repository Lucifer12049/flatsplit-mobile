// ═══════════════════════════════════════════════════════════
// FlatSplit — app.js
// Portfolio / Demo Version — uses localStorage only
// Real version uses Firebase for sync across devices
// ═══════════════════════════════════════════════════════════

// ── STORAGE LAYER (localStorage in demo, Firebase in production) ──
window._fbReady = false; // Set to true when Firebase is connected

// These are set by firebase.js in the production version
// In demo mode we use localStorage as fallback
window._fbSet = async (path, data) => {
  // Demo mode: save to localStorage
  try { localStorage.setItem('demo_' + path.replace(/\//g,'_'), JSON.stringify(data)); } catch(e){}
};
window._fbRemove = async (path) => {
  try { localStorage.removeItem('demo_' + path.replace(/\//g,'_')); } catch(e){}
};

// Load demo data from localStorage on startup
function loadDemoData() {
  try {
    const m = localStorage.getItem('demo_members');
    const e = localStorage.getItem('demo_expenses');
    const d = localStorage.getItem('demo_dues');
    const r = localStorage.getItem('demo_reminders');
    const p = localStorage.getItem('demo_member_pins') || localStorage.getItem('fs_pins');
    if(m) members = JSON.parse(m);
    if(e) { expenses = Object.entries(JSON.parse(e)).map(([k,v])=>({...v,_key:k})); expenses.sort((a,b)=>b.id-a.id); }
    if(d) dues = Object.entries(JSON.parse(d)).map(([k,v])=>({...v,_key:k}));
    if(r) reminders = Object.entries(JSON.parse(r)).map(([k,v])=>({...v,_key:k}));
    if(p) { const parsed=JSON.parse(p); memberPins={...DEFAULT_PINS,...parsed}; }
  } catch(e) { console.log('Demo data load:', e); }
}

// Override fbSet to also save locally in demo mode
const _origFbSet = window._fbSet;
window._fbSet = async (path, data) => {
  await _origFbSet(path, data);
  // Also update local state immediately
  if(path === 'members') { members = data; renderAll(); }
  if(path === 'expenses') { expenses = Object.entries(data).map(([k,v])=>({...v,_key:k})); expenses.sort((a,b)=>b.id-a.id); renderAll(); }
  if(path.startsWith('expenses/')) { const idx=expenses.findIndex(x=>x._key===path.split('/')[1]); if(idx!==-1) expenses[idx]=data; else expenses.unshift({...data,_key:path.split('/')[1]}); expenses.sort((a,b)=>b.id-a.id); renderAll(); }
  if(path === 'dues') { dues = Object.entries(data).map(([k,v])=>({...v,_key:k})); renderDues(); }
  if(path.startsWith('dues/')) { const idx=dues.findIndex(x=>x._key===path.split('/')[1]); if(idx!==-1) dues[idx]={...data,_key:path.split('/')[1]}; else dues.push({...data,_key:path.split('/')[1]}); renderDues(); }
  if(path === 'reminders') { reminders = Object.entries(data).map(([k,v])=>({...v,_key:k})); renderReminders(); }
  if(path.startsWith('reminders/')) { const idx=reminders.findIndex(x=>x._key===path.split('/')[1]); if(idx!==-1) reminders[idx]={...data,_key:path.split('/')[1]}; else reminders.push({...data,_key:path.split('/')[1]}); renderReminders(); }
  if(path === 'member_pins') { memberPins={...DEFAULT_PINS,...data}; localStorage.setItem('fs_pins',JSON.stringify(data)); }
};

window._fbRemove = async (path) => {
  try { localStorage.removeItem('demo_' + path.replace(/\//g,'_')); } catch(e){}
  if(path.startsWith('expenses/')) { const key=path.split('/')[1]; expenses=expenses.filter(x=>x._key!==key); renderAll(); }
  if(path.startsWith('dues/')) { const key=path.split('/')[1]; dues=dues.filter(x=>x._key!==key); renderDues(); }
  if(path.startsWith('reminders/')) { const key=path.split('/')[1]; reminders=reminders.filter(x=>x._key!==key); renderReminders(); }
};

// ── CONFIG ──
const ADMIN_IDX=0; // Ayush is index 0
const DEFAULT_PINS={'0':'1234','1':'2222','2':'3333','3':'4444','4':'5555'}; // change these!

const MC=[
  {bg:'rgba(184,240,160,0.15)',text:'#b8f0a0',bdr:'rgba(184,240,160,0.3)'},
  {bg:'rgba(126,184,247,0.15)',text:'#7eb8f7',bdr:'rgba(126,184,247,0.3)'},
  {bg:'rgba(247,201,72,0.15)',text:'#f7c948',bdr:'rgba(247,201,72,0.3)'},
  {bg:'rgba(196,168,247,0.15)',text:'#c4a8f7',bdr:'rgba(196,168,247,0.3)'},
  {bg:'rgba(126,240,216,0.15)',text:'#7ef0d8',bdr:'rgba(126,240,216,0.3)'}
];
const CATS=[
  {e:'🏠',l:'Rent',bg:'rgba(184,240,160,0.12)',color:'#b8f0a0'},
  {e:'🛒',l:'Grocery',bg:'rgba(126,184,247,0.12)',color:'#7eb8f7'},
  {e:'💡',l:'Electric',bg:'rgba(247,201,72,0.12)',color:'#f7c948'},
  {e:'💧',l:'Water',bg:'rgba(126,240,216,0.12)',color:'#7ef0d8'},
  {e:'🌐',l:'Internet',bg:'rgba(196,168,247,0.12)',color:'#c4a8f7'},
  {e:'🍕',l:'Food',bg:'rgba(247,168,126,0.12)',color:'#f7a87e'},
  {e:'🧹',l:'Clean',bg:'rgba(184,240,160,0.12)',color:'#b8f0a0'},
  {e:'📦',l:'Other',bg:'rgba(90,86,82,0.18)',color:'#9a9690'}
];

let members=['Ayush','Anand','KD','Mayank','Yuvraj'];
let expenses=[],dues=[],reminders=[],memberPins={...DEFAULT_PINS};
let currentUser=-1; // -1=guest, 0-4=member index
let isAdmin=false;
let selCat=0,payMode='one',splitMode='equal';
let mpChecked=[],selSplit=[],pctValues={},filterMember=-1,openExpId=null;
let editingId=null,editMpChecked=[],editSelSplit=[],editCat=0,editPayMode='one',edSavedAmts={},editSplitMode='equal',editPctValues={};
let sumPeriod='all',analyticsTab='cat';
let pendingPhoto=null; // base64 string
let pendingPhotoSelected=null;

// ── THEME ──
function toggleTheme(){
  const html=document.documentElement;
  const isDark=html.getAttribute('data-theme')==='dark';
  html.setAttribute('data-theme',isDark?'light':'dark');
  document.getElementById('theme-btn').textContent=isDark?'☀️':'🌙';
  document.querySelector('meta[name=theme-color]').content=isDark?'#f5f4f0':'#0a0a0a';
  localStorage.setItem('fs_theme',isDark?'light':'dark');
}
function loadTheme(){
  const t=localStorage.getItem('fs_theme')||'dark';
  document.documentElement.setAttribute('data-theme',t);
  document.getElementById('theme-btn').textContent=t==='dark'?'🌙':'☀️';
}

// ── PIN ──
let pinEntry='',pinTargetUser=-1;
function renderMemberSelectGrid(){
  const g=document.getElementById('member-select-grid');
  g.innerHTML=members.map((m,i)=>`
    <div class="ms-btn" onclick="selectMemberForPin(${i})">
      <div class="ms-av" style="background:${MC[i].bg};color:${MC[i].text}">${m.slice(0,2).toUpperCase()}</div>
      <div class="ms-name">${m}</div>
    </div>`).join('');
}
function selectMemberForPin(i){
  pinTargetUser=i;pinEntry='';
  document.getElementById('pin-sub').textContent=`Enter PIN for ${members[i]}`;
  document.getElementById('pin-dots').style.display='flex';
  document.getElementById('pin-pad').style.display='grid';
  document.querySelectorAll('.ms-btn').forEach((b,j)=>b.classList.toggle('selected',j===i));
  updatePinDots();
}
function pinPress(v){
  if(v==='back')pinEntry=pinEntry.slice(0,-1);
  else if(v==='ok')checkPin();
  else if(pinEntry.length<4)pinEntry+=v;
  updatePinDots();
  if(pinEntry.length===4)setTimeout(checkPin,130);
}
function updatePinDots(){for(let i=0;i<4;i++)document.getElementById('pd'+i).classList.toggle('filled',i<pinEntry.length);}
function checkPin(){
  const correctPin=(memberPins[String(pinTargetUser)]||DEFAULT_PINS[String(pinTargetUser)]||'0000');
  if(pinEntry===correctPin){
    currentUser=pinTargetUser;
    isAdmin=(pinTargetUser===ADMIN_IDX);
    document.getElementById('pin-screen').classList.add('hide');
    document.getElementById('user-chip').textContent=(isAdmin?'👑 ':'')+members[currentUser];
    document.getElementById('splash').style.display='flex';
    document.getElementById('splash-sub').textContent=isAdmin?'Welcome Admin 👑':'Welcome '+members[currentUser]+' 👋';
    setTimeout(()=>document.getElementById('splash').classList.add('hide'),1200);
    renderAll();requestNotifPermission();checkReminders();checkPeriodicSummary();
    setInterval(checkReminders,60000);
  } else {
    document.getElementById('pin-err').textContent='Wrong PIN ❌';
    pinEntry='';updatePinDots();
    setTimeout(()=>document.getElementById('pin-err').textContent='',2000);
  }
}
function selectMember(i){
  currentUser=i;isAdmin=false;
  document.getElementById('pin-screen').classList.add('hide');
  document.getElementById('user-chip').textContent='👤 Guest';
  document.getElementById('splash').style.display='flex';
  document.getElementById('splash-sub').textContent='Loading…';
  setTimeout(()=>document.getElementById('splash').classList.add('hide'),1000);
  renderAll();
}

// ── NOTIF ──
function requestNotifPermission(){if('Notification' in window&&Notification.permission==='default')Notification.requestPermission();}
function sendBrowserNotif(title,msg){if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body:msg});showInAppNotif(title,msg);}
let notifTimer=null;
function showInAppNotif(title,msg,icon='🔔'){
  document.getElementById('notif-icon').textContent=icon;
  document.getElementById('notif-title').textContent=title;
  document.getElementById('notif-msg').textContent=msg;
  document.getElementById('notif-banner').classList.add('show');
  if(notifTimer)clearTimeout(notifTimer);
  notifTimer=setTimeout(hideNotif,5000);
}
function hideNotif(){document.getElementById('notif-banner').classList.remove('show');}
function setSyncDot(s){const d=document.getElementById('sync-dot');if(!d)return;d.className='sync-dot '+s;}
function fmt(n){return'₹'+Math.round(n).toLocaleString('en-IN')}
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400);}
function closeModal(id){document.getElementById(id).classList.remove('open');editingId=null;}
document.querySelectorAll('.modal-overlay').forEach(m=>m.addEventListener('click',function(ev){if(ev.target===this)closeModal(this.id);}));
function switchTab(name){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('tab-'+name).classList.add('active');
  document.getElementById('tbtn-'+name).classList.add('active');
  renderAll();
}
function getPayers(e){return e.payers||[{i:e.paidBy||0,amt:e.amount}];}
function getPaidAmt(i,expList=expenses){return expList.reduce((s,e)=>s+(getPayers(e).find(p=>p.i===i)?.amt||0),0);}

// ── MEMBERS ──
function saveMembers(){
  document.querySelectorAll('#member-edit-list input').forEach((inp,i)=>{if(inp.value.trim())members[i]=inp.value.trim();});
  if(window._fbReady)window._fbSet('members',members);
  renderMemberSelectGrid();renderAll();showToast('✓ Names saved!');
}
function renderMemberEdit(){
  const w=document.getElementById('members-edit-wrap');
  if(!isAdmin){w.innerHTML='';return;}
  w.innerHTML=`<div class="card" style="margin-bottom:11px">
    <div style="font-size:10px;color:var(--text2);margin-bottom:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.4px">Edit names</div>
    <div class="member-edit-list" id="member-edit-list">
      ${members.map((m,i)=>`<div class="member-edit-row"><div class="member-num" style="background:${MC[i].bg};color:${MC[i].text}">${i+1}</div><input type="text" value="${m}" style="border-color:${MC[i].bdr}"/></div>`).join('')}
    </div>
    <button class="btn-primary" onclick="saveMembers()">Save Names</button>
  </div>`;
}
function renderMembersGrid(){
  const bals=calcBalances();
  document.getElementById('members-grid').innerHTML=members.map((m,i)=>{
    const paid=getPaidAmt(i);const b=bals[i];
    const bc=b>0.5?'#b8f0a0':b<-0.5?'#ff6b6b':'var(--text3)';
    const bt=b>0.5?`+${fmt(b)} ahead`:b<-0.5?`${fmt(Math.abs(b))} owes`:'settled ✓';
    const isMe=currentUser===i;
    return `<div class="member-card" style="${isMe?'border-color:'+MC[i].bdr+';border-width:2px':''}">
      <div class="avatar" style="background:${MC[i].bg};color:${MC[i].text};border-color:${MC[i].bdr}">${m.slice(0,2).toUpperCase()}</div>
      <div class="member-name">${m}${isMe?' (you)':''}</div>
      <div class="member-paid">${fmt(paid)} paid</div>
      <div class="member-balance" style="color:${bc}">${bt}</div>
    </div>`;
  }).join('');
}

// ── ADD FORM ──
function renderAddSection(){
  const lw=document.getElementById('add-locked-wrap');const fw=document.getElementById('add-form-wrap');
  if(!isAdmin){lw.innerHTML=`<div class="locked-overlay"><span class="lock-icon">🔒</span><div class="lock-text">Only <b>Ayush (Admin)</b> can add expenses.<br/>Tap your profile to log in as admin.</div></div>`;fw.style.display='none';}
  else{lw.innerHTML='';fw.style.display='block';}
}
function setPayMode(mode){
  payMode=mode;
  document.getElementById('pay-tog-one').classList.toggle('active',mode==='one');
  document.getElementById('pay-tog-multi').classList.toggle('active',mode==='multi');
  document.getElementById('pay-single').style.display=mode==='one'?'block':'none';
  document.getElementById('pay-multi').style.display=mode==='multi'?'block':'none';
  if(mode==='multi'){mpChecked=[];renderMpBox();}
}
function onAmountChange(){if(payMode==='multi')renderMpBox();if(splitMode==='percent')renderPctBox();}
function renderMpBox(){
  const total=parseFloat(document.getElementById('inp-amount')?.value)||0;
  const entered=mpChecked.reduce((s,i)=>s+(parseFloat(document.getElementById('mp-inp-'+i)?.value)||0),0);
  const isOk=Math.abs(total-entered)<0.5;
  document.getElementById('mp-box').innerHTML=members.map((m,i)=>{
    const on=mpChecked.includes(i);const c=MC[i];const stored=document.getElementById('mp-inp-'+i)?.value||'';
    return `<div class="mp-row"><div class="mp-check${on?' on':''}" onclick="toggleMpCheck(${i})" id="mpc-${i}"><svg viewBox="0 0 12 10" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 5 4.5 8.5 11 1"/></svg></div><div class="mp-av" style="background:${c.bg};color:${c.text}">${m.slice(0,2).toUpperCase()}</div><div class="mp-name">${m}</div><div class="mp-inp-wrap"><span class="mp-pfx">₹</span><input class="mp-inp" type="number" id="mp-inp-${i}" placeholder="0" inputmode="decimal" ${on?'':'disabled'} value="${on?stored:''}" oninput="renderMpBox()"/></div></div>`;
  }).join('')+`<div class="mp-footer"><span class="mp-footer-lbl">Total entered</span><span class="mp-footer-val${isOk?' ok':entered>total?' over':''}">${fmt(entered)} / ${fmt(total)}</span></div>`;
}
function toggleMpCheck(i){const idx=mpChecked.indexOf(i);if(idx===-1)mpChecked.push(i);else mpChecked.splice(idx,1);renderMpBox();}
function setSplitMode(mode){
  splitMode=mode;
  ['equal','select','percent'].forEach(m=>{
    const btn=document.getElementById('split-tog-'+m.replace('percent','pct'));
    if(btn)btn.classList.toggle('active',m===mode);
  });
  document.getElementById('split-sel-wrap').style.display=mode==='select'?'block':'none';
  document.getElementById('split-pct-wrap').style.display=mode==='percent'?'block':'none';
  if(mode==='select'){selSplit=members.map((_,i)=>i);renderSplitPills();}
  if(mode==='percent'){members.forEach((_,i)=>pctValues[i]=Math.round(100/members.length));renderPctBox();}
}
function renderSplitPills(){
  const el=document.getElementById('split-people');if(!el)return;
  el.innerHTML=members.map((m,i)=>`<button class="p-pill${selSplit.includes(i)?' on':''}" onclick="toggleSplit(${i})">${m}</button>`).join('');
}
function toggleSplit(i){const idx=selSplit.indexOf(i);if(idx===-1)selSplit.push(i);else selSplit.splice(idx,1);renderSplitPills();}
function renderPctBox(boxId='pct-box',vals=pctValues,cb='updatePct'){
  const el=document.getElementById(boxId);if(!el)return;
  const total=Object.values(vals).reduce((s,v)=>s+parseFloat(v||0),0);
  const isOk=Math.abs(total-100)<0.5;
  el.innerHTML=members.map((m,i)=>{
    const c=MC[i];
    return `<div class="pct-row"><div class="pct-av" style="background:${c.bg};color:${c.text}">${m.slice(0,2).toUpperCase()}</div><div class="pct-name">${m}</div><input class="pct-inp" type="number" id="pct-inp-${i}" value="${vals[i]??0}" min="0" max="100" oninput="${cb}(${i})"/><span class="pct-suffix">%</span></div>`;
  }).join('')+`<div class="pct-total-row"><span style="font-size:11px;color:var(--text2)">Total</span><span style="font-size:12px;font-weight:600;color:${isOk?'var(--accent3)':'var(--red)'}">${total}% ${isOk?'✓':'(must be 100%)'}</span></div>`;
}
function updatePct(i){const v=parseFloat(document.getElementById('pct-inp-'+i)?.value)||0;pctValues[i]=v;renderPctBox();}
function renderCatGrid(gid,sel,cb){const el=document.getElementById(gid);if(!el)return;el.innerHTML=CATS.map((c,i)=>`<div class="cat-btn${i===sel?' selected':''}" onclick="${cb}(${i})" style="${i===sel?'background:'+c.bg:''}""><span class="ce">${c.e}</span><span class="cl">${c.l}</span></div>`).join('');}
function selectCat(i){selCat=i;renderCatGrid('cat-grid',selCat,'selectCat');}
function renderPaidBySelect(){const el=document.getElementById('inp-paidby');if(!el)return;el.innerHTML=members.map((m,i)=>`<option value="${i}">${m}</option>`).join('');}

// ── PHOTO ──
function handlePhotoUpload(event){
  const file=event.target.files[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=e=>{
    pendingPhoto=e.target.result;
    document.getElementById('photo-upload-hint').textContent='📷 Photo attached ✓ (tap to change)';
    document.getElementById('photo-preview-wrap').innerHTML=`<div class="photo-preview"><img src="${pendingPhoto}" alt="Receipt"/><button class="photo-remove" onclick="removePhoto(event)">✕</button></div>`;
  };
  reader.readAsDataURL(file);
}
function removePhoto(ev){ev.stopPropagation();pendingPhoto=null;document.getElementById('photo-upload-hint').textContent='📷 Tap to attach photo of bill/receipt';document.getElementById('photo-preview-wrap').innerHTML='';}
function openLightbox(src){document.getElementById('lightbox-img').src=src;document.getElementById('lightbox').classList.add('open');}

// ── ADD EXPENSE ──
async function addExpense(){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const desc=document.getElementById('inp-desc').value.trim();
  const amount=parseFloat(document.getElementById('inp-amount').value);
  const dateVal=document.getElementById('inp-date').value||new Date().toISOString().split('T')[0];
  const comment=document.getElementById('inp-comment').value.trim();
  if(!desc){showToast('⚠ Enter description');return;}
  if(!amount||amount<=0){showToast('⚠ Enter valid amount');return;}
  let payers=[];
  if(payMode==='one'){payers=[{i:parseInt(document.getElementById('inp-paidby').value),amt:amount}];}
  else{
    if(!mpChecked.length){showToast('⚠ Select payer');return;}
    let tot=0;for(const i of mpChecked){const v=parseFloat(document.getElementById('mp-inp-'+i)?.value)||0;if(v<=0){showToast('⚠ Enter amount for '+members[i]);return;}payers.push({i,amt:v});tot+=v;}
    if(Math.abs(tot-amount)>0.5){showToast('⚠ Payer amounts must total '+fmt(amount));return;}
  }
  let splitWith=members.map((_,i)=>i);
  let customPct=null;
  if(splitMode==='select'){splitWith=selSplit.length?[...selSplit]:members.map((_,i)=>i);}
  else if(splitMode==='percent'){
    const tot=Object.values(pctValues).reduce((s,v)=>s+parseFloat(v||0),0);
    if(Math.abs(tot-100)>0.5){showToast('⚠ Percentages must total 100%');return;}
    customPct={...pctValues};splitWith=members.map((_,i)=>i);
  }
  if(!splitWith.length){showToast('⚠ Select split people');return;}
  const entry={id:Date.now(),desc,amount,payers,splitWith,cat:selCat,date:dateVal};
  if(comment)entry.comment=comment;
  if(pendingPhoto)entry.photo=pendingPhoto;
  if(customPct)entry.customPct=customPct;
  if(window._fbReady){const obj={};expenses.forEach(e=>{obj[e._key||String(e.id)]=e;});obj[String(entry.id)]=entry;await window._fbSet('expenses',obj);}
  else{expenses.unshift(entry);renderAll();}
  const payerNames=payers.map(p=>members[p.i]).join(' & ');
  sendBrowserNotif('💸 New Expense',`${payerNames} paid ${fmt(amount)} for "${desc}"`,'💸');
  document.getElementById('inp-desc').value='';document.getElementById('inp-amount').value='';
  document.getElementById('inp-comment').value='';
  pendingPhoto=null;document.getElementById('photo-upload-hint').textContent='📷 Tap to attach photo of bill/receipt';document.getElementById('photo-preview-wrap').innerHTML='';
  mpChecked=[];selSplit=[];pctValues={};payMode='one';splitMode='equal';
  const di=document.getElementById('inp-date');if(di)di.value=new Date().toISOString().split('T')[0];
  setPayMode('one');setSplitMode('equal');
  showToast('✓ Expense added!');switchTab('history');
}
async function deleteExpense(id){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  if(!confirm('Delete?'))return;
  const e=expenses.find(x=>x.id===id);if(!e)return;
  openExpId=null;
  if(window._fbReady&&e._key)await window._fbRemove('expenses/'+e._key);
  else{expenses=expenses.filter(x=>x.id!==id);renderAll();}
  showToast('Deleted');
}

// ── EDIT ──
function openEditModal(id){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const e=expenses.find(x=>x.id===id);if(!e)return;
  editingId=id;const pp=getPayers(e);
  editPayMode=pp.length>1?'multi':'one';editMpChecked=pp.map(p=>p.i);
  edSavedAmts=Object.fromEntries(pp.map(p=>[p.i,p.amt]));
  editSelSplit=[...e.splitWith];editCat=e.cat||0;
  editSplitMode=e.customPct?'percent':'equal';
  editPctValues=e.customPct?{...e.customPct}:Object.fromEntries(members.map((_,i)=>[i,Math.round(100/members.length)]));
  document.getElementById('edit-modal').classList.add('open');
  const isM=editPayMode==='multi';
  document.getElementById('modal-body').innerHTML=`
    <div class="form-group"><label class="form-label">Description</label><input class="form-input" id="ed-desc" value="${e.desc}"/></div>
    <div class="form-group"><label class="form-label">Category</label><div class="cat-grid" id="ed-cat-grid"></div></div>
    <div class="form-group"><label class="form-label">Total Amount (₹)</label><input class="form-input" type="number" id="ed-amount" value="${e.amount}" inputmode="decimal" oninput="edRenderMp()"/></div>
    <div class="form-group"><label class="form-label">Who Paid?</label>
      <div class="seg-toggle"><button class="seg-btn${!isM?' active':''}" id="ed-pay-tog-one" onclick="edSetPayMode('one')">☝ One</button><button class="seg-btn${isM?' active':''}" id="ed-pay-tog-multi" onclick="edSetPayMode('multi')">👥 Multiple</button></div>
      <div id="ed-pay-single" style="display:${!isM?'block':'none'}"><select class="form-input" id="ed-paidby">${members.map((m,i)=>`<option value="${i}" ${i===pp[0].i?'selected':''}>${m}</option>`).join('')}</select></div>
      <div id="ed-pay-multi" style="display:${isM?'block':'none'}"><div class="mp-box" id="ed-mp-box"></div></div>
    </div>
    <div class="form-group"><label class="form-label">Split</label>
      <div class="seg-toggle">
        <button class="seg-btn${editSplitMode==='equal'?' active':''}" id="ed-split-tog-equal" onclick="edSetSplitMode('equal')">🤝 Equal</button>
        <button class="seg-btn${editSplitMode==='select'?' active':''}" id="ed-split-tog-select" onclick="edSetSplitMode('select')">🎯 Select</button>
        <button class="seg-btn${editSplitMode==='percent'?' active':''}" id="ed-split-tog-percent" onclick="edSetSplitMode('percent')">% Custom</button>
      </div>
      <div id="ed-split-sel" style="display:${editSplitMode==='select'?'block':'none'}"><div class="people-pills" id="ed-split-pills"></div></div>
      <div id="ed-split-pct" style="display:${editSplitMode==='percent'?'block':'none'}"><div class="pct-box" id="ed-pct-box"></div></div>
    </div>
    <div class="form-group"><label class="form-label">Comment</label><input class="form-input" id="ed-comment" value="${e.comment||''}" placeholder="Add note…"/></div>
    <div class="form-group"><label class="form-label">Date</label><input class="form-input" type="date" id="ed-date" value="${e.date}"/></div>
    <button class="btn-primary" onclick="saveEdit()">Save Changes</button>`;
  renderCatGrid('ed-cat-grid',editCat,'edSelectCat');edRenderMp();edRenderSplitPills();renderPctBox('ed-pct-box',editPctValues,'edUpdatePct');
}
function edSelectCat(i){editCat=i;renderCatGrid('ed-cat-grid',editCat,'edSelectCat');}
function edSetPayMode(mode){editPayMode=mode;document.getElementById('ed-pay-tog-one').classList.toggle('active',mode==='one');document.getElementById('ed-pay-tog-multi').classList.toggle('active',mode==='multi');document.getElementById('ed-pay-single').style.display=mode==='one'?'block':'none';document.getElementById('ed-pay-multi').style.display=mode==='multi'?'block':'none';if(mode==='multi'){editMpChecked=[];edRenderMp();}}
function edSetSplitMode(mode){editSplitMode=mode;['equal','select','percent'].forEach(m=>{const btn=document.getElementById('ed-split-tog-'+m);if(btn)btn.classList.toggle('active',m===mode);});document.getElementById('ed-split-sel').style.display=mode==='select'?'block':'none';document.getElementById('ed-split-pct').style.display=mode==='percent'?'block':'none';if(mode==='select')edRenderSplitPills();if(mode==='percent')renderPctBox('ed-pct-box',editPctValues,'edUpdatePct');}
function edRenderMp(){const box=document.getElementById('ed-mp-box');if(!box)return;const total=parseFloat(document.getElementById('ed-amount')?.value)||0;const entered=editMpChecked.reduce((s,i)=>s+(parseFloat(document.getElementById('ed-mp-inp-'+i)?.value)||0),0);const isOk=Math.abs(total-entered)<0.5;box.innerHTML=members.map((m,i)=>{const on=editMpChecked.includes(i);const c=MC[i];const prev=edSavedAmts[i]||document.getElementById('ed-mp-inp-'+i)?.value||'';return `<div class="mp-row"><div class="mp-check${on?' on':''}" onclick="edToggleMp(${i})" id="ed-mpc-${i}"><svg viewBox="0 0 12 10" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 5 4.5 8.5 11 1"/></svg></div><div class="mp-av" style="background:${c.bg};color:${c.text}">${m.slice(0,2).toUpperCase()}</div><div class="mp-name">${m}</div><div class="mp-inp-wrap"><span class="mp-pfx">₹</span><input class="mp-inp" type="number" id="ed-mp-inp-${i}" placeholder="0" inputmode="decimal" ${on?'':'disabled'} value="${on?prev:''}" oninput="edRenderMp()"/></div></div>`;}).join('')+`<div class="mp-footer"><span class="mp-footer-lbl">Total entered</span><span class="mp-footer-val${isOk?' ok':entered>total?' over':''}">${fmt(entered)} / ${fmt(total)}</span></div>`;}
function edToggleMp(i){const idx=editMpChecked.indexOf(i);if(idx===-1)editMpChecked.push(i);else editMpChecked.splice(idx,1);edRenderMp();}
function edRenderSplitPills(){const el=document.getElementById('ed-split-pills');if(!el)return;el.innerHTML=members.map((m,i)=>`<button class="p-pill${editSelSplit.includes(i)?' on':''}" onclick="edToggleSplit(${i})" id="ed-sp-${i}">${m}</button>`).join('');}
function edToggleSplit(i){const idx=editSelSplit.indexOf(i);if(idx===-1)editSelSplit.push(i);else editSelSplit.splice(idx,1);edRenderSplitPills();}
function edUpdatePct(i){const v=parseFloat(document.getElementById('pct-inp-'+i)?.value)||0;editPctValues[i]=v;renderPctBox('ed-pct-box',editPctValues,'edUpdatePct');}
async function saveEdit(){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const desc=document.getElementById('ed-desc').value.trim();const amount=parseFloat(document.getElementById('ed-amount').value);const dateVal=document.getElementById('ed-date').value;const comment=document.getElementById('ed-comment').value.trim();
  if(!desc||!amount||amount<=0){showToast('⚠ Check inputs');return;}
  let payers=[];
  if(editPayMode==='one'){payers=[{i:parseInt(document.getElementById('ed-paidby').value),amt:amount}];}
  else{let tot=0;for(const i of editMpChecked){const v=parseFloat(document.getElementById('ed-mp-inp-'+i)?.value)||0;if(v<=0){showToast('⚠ Enter amount for '+members[i]);return;}payers.push({i,amt:v});tot+=v;}if(!payers.length){showToast('⚠ Select payer');return;}if(Math.abs(tot-amount)>0.5){showToast('⚠ Must total '+fmt(amount));return;}}
  let customPct=null;let splitWith=editSelSplit.length?editSelSplit:members.map((_,i)=>i);
  if(editSplitMode==='percent'){const tot=Object.values(editPctValues).reduce((s,v)=>s+parseFloat(v||0),0);if(Math.abs(tot-100)>0.5){showToast('⚠ Percentages must total 100%');return;}customPct={...editPctValues};splitWith=members.map((_,i)=>i);}
  if(!splitWith.length){showToast('⚠ Select split people');return;}
  const orig=expenses.find(x=>x.id===editingId);
  const updated={...orig,desc,amount,payers,splitWith,cat:editCat,date:dateVal};
  if(comment)updated.comment=comment;else delete updated.comment;
  if(customPct)updated.customPct=customPct;else delete updated.customPct;
  if(window._fbReady&&orig._key)await window._fbSet('expenses/'+orig._key,updated);
  else{const idx=expenses.findIndex(x=>x.id===editingId);if(idx!==-1)expenses[idx]=updated;renderAll();}
  closeModal('edit-modal');showToast('✓ Updated!');
}

// ── HISTORY ──
function setFilter(i){filterMember=i;renderHistory();}
function renderHistory(){
  document.getElementById('filter-row').innerHTML=`<button class="f-pill${filterMember===-1?' on':''}" onclick="setFilter(-1)">All</button>`+members.map((m,i)=>`<button class="f-pill${filterMember===i?' on':''}" onclick="setFilter(${i})">${m}</button>`).join('');
  const filtered=filterMember===-1?expenses:expenses.filter(e=>getPayers(e).map(p=>p.i).includes(filterMember)||e.splitWith.includes(filterMember));
  document.getElementById('exp-count-label').textContent=filtered.length+' expense'+(filtered.length!==1?'s':'');
  const list=document.getElementById('expense-list');
  if(!filtered.length){list.innerHTML=`<div class="empty-state"><span class="empty-icon">🧾</span><div class="empty-text">No expenses yet.</div></div>`;return;}
  let lastMonth='';
  list.innerHTML=filtered.map(e=>{
    const cat=CATS[e.cat]||CATS[7];const payers=getPayers(e);
    const splitN=e.splitWith.length;
    let pp;
    if(e.customPct&&currentUser>=0){pp=e.amount*(parseFloat(e.customPct[currentUser]||0)/100);}
    else pp=e.amount/splitN;
    const d=new Date(e.date);const month=d.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
    let mh='';if(month!==lastMonth){mh=`<div class="month-hdr">${month}</div>`;lastMonth=month;}
    const isOpen=openExpId===e.id;
    const payerChips=payers.map(p=>`<span class="p-chip" style="background:${MC[p.i].bg};color:${MC[p.i].text};border-color:${MC[p.i].bdr}">${members[p.i]}${payers.length>1?' · '+fmt(p.amt):''}</span>`).join('');
    const splitChips=e.splitWith.map(i=>{const pct=e.customPct?` ${e.customPct[i]||0}%`:'';return`<span class="s-chip" style="background:${MC[i].bg};color:${MC[i].text};border-color:${MC[i].bdr}">${members[i]}${pct}</span>`;}).join('');
    const commentHtml=e.comment?`<div class="comment-box">💬 ${e.comment}</div>`:'';
    const receiptHtml=e.photo?`<img src="${e.photo}" class="receipt-thumb" onclick="openLightbox('${e.photo}')" alt="Receipt"/>`:'';
    const adminActions=isAdmin?`<div class="exp-actions"><button class="btn-edit" onclick="openEditModal(${e.id})">✏️ Edit</button><button class="btn-del" onclick="deleteExpense(${e.id})">🗑 Delete</button></div>`:'';
    const myShareLabel=currentUser>=0&&e.splitWith.includes(currentUser)?`<div style="font-size:10px;color:${MC[currentUser].text};margin-top:1px">Your share: ${fmt(pp)}</div>`:'';
    return `${mh}<div class="exp-item${isOpen?' open':''}" id="exp-${e.id}"><div class="exp-main" onclick="toggleExp(${e.id})"><div class="exp-icon" style="background:${cat.bg}">${cat.e}</div><div class="exp-info"><div class="exp-desc">${e.desc}${e.photo?' 📷':''}</div><div class="exp-meta">${payers.map(p=>`<b style="color:${MC[p.i].text}">${members[p.i]}</b>`).join(' & ')} · ${d.toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</div></div><div class="exp-right"><div class="exp-amt">${fmt(e.amount)}</div>${myShareLabel}</div><div class="exp-chev"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="6 9 12 15 18 9"/></svg></div></div><div class="exp-detail"><div class="det-label">Paid by</div><div class="payer-chips">${payerChips}</div><div class="det-label">Split between</div><div class="split-chips">${splitChips}</div>${commentHtml}${receiptHtml}${adminActions}</div></div>`;
  }).join('');
}
function toggleExp(id){openExpId=openExpId===id?null:id;renderHistory();}

// ── ANALYTICS ──
function setAnalyticsTab(tab){
  analyticsTab=tab;
  ['cat','person','trend'].forEach(t=>{const btn=document.getElementById('at-'+t);if(btn)btn.classList.toggle('active',t===tab);});
  renderAnalytics();
}
function renderAnalytics(){
  const content=document.getElementById('analytics-content');if(!content)return;
  if(!expenses.length){content.innerHTML=`<div class="no-data">No expenses yet to analyse.</div>`;return;}
  if(analyticsTab==='cat'){
    const catTotals=CATS.map((_,i)=>({i,total:expenses.filter(e=>e.cat===i).reduce((s,e)=>s+e.amount,0)})).filter(c=>c.total>0).sort((a,b)=>b.total-a.total);
    const maxT=Math.max(...catTotals.map(c=>c.total),1);
    const grandTotal=catTotals.reduce((s,c)=>s+c.total,0);
    content.innerHTML=`<div class="chart-container">
      <div class="chart-title">Spending by Category</div>
      <div class="bar-chart" style="height:110px">${catTotals.map(c=>{const pct=Math.round((c.total/maxT)*100);return`<div class="bc-wrap"><div class="bc-bar" style="height:${pct}%;background:${CATS[c.i].color};opacity:0.85"></div><div class="bc-val">${fmt(c.total)}</div><div class="bc-label">${CATS[c.i].e} ${CATS[c.i].l}</div></div>`;}).join('')}</div>
    </div>
    <div class="chart-container">
      <div class="chart-title">Category Breakdown</div>
      ${catTotals.map(c=>{const pct=Math.round((c.total/grandTotal)*100);return`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><span style="font-size:16px">${CATS[c.i].e}</span><div style="flex:1"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:3px"><span style="color:var(--text)">${CATS[c.i].l}</span><span style="color:var(--text);font-weight:600">${fmt(c.total)} (${pct}%)</span></div><div style="height:5px;background:var(--bg4);border-radius:3px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${CATS[c.i].color};border-radius:3px"></div></div></div></div>`;}).join('')}
    </div>`;
  } else if(analyticsTab==='person'){
    const mTots=members.map((_,i)=>getPaidAmt(i));const maxT=Math.max(...mTots,1);const grand=mTots.reduce((s,v)=>s+v,0);
    content.innerHTML=`<div class="chart-container">
      <div class="chart-title">Who Spent the Most</div>
      <div class="bar-chart" style="height:100px">${members.map((m,i)=>{const pct=Math.round((mTots[i]/maxT)*100);return`<div class="bc-wrap"><div class="bc-bar" style="height:${pct}%;background:${MC[i].text};opacity:0.85"></div><div class="bc-val" style="color:${MC[i].text}">${fmt(mTots[i])}</div><div class="bc-label" style="color:${MC[i].text}">${m.split(' ')[0]}</div></div>`;}).join('')}</div>
    </div>
    <div class="chart-container"><div class="chart-title">Detailed Breakdown</div>
      ${members.map((m,i)=>{const pct=grand>0?Math.round((mTots[i]/grand)*100):0;return`<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><div style="width:28px;height:28px;border-radius:50%;background:${MC[i].bg};color:${MC[i].text};display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:600;flex-shrink:0">${m.slice(0,2).toUpperCase()}</div><div style="flex:1"><div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:3px"><span style="color:var(--text)">${m}</span><span style="color:${MC[i].text};font-weight:600">${fmt(mTots[i])} (${pct}%)</span></div><div style="height:5px;background:var(--bg4);border-radius:3px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${MC[i].text};border-radius:3px;opacity:0.85"></div></div></div></div>`;}).join('')}
    </div>`;
  } else {
    // Monthly trend
    const monthMap={};
    expenses.forEach(e=>{const d=new Date(e.date);const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;monthMap[key]=(monthMap[key]||0)+e.amount;});
    const months=Object.keys(monthMap).sort().slice(-6);
    const vals=months.map(m=>monthMap[m]);const maxV=Math.max(...vals,1);
    const labels=months.map(m=>{const[y,mo]=m.split('-');return new Date(y,mo-1).toLocaleDateString('en-IN',{month:'short',year:'2-digit'});});
    content.innerHTML=`<div class="chart-container">
      <div class="chart-title">Monthly Spending Trend (Last 6 months)</div>
      ${months.length<2?'<div class="no-data">Need at least 2 months of data</div>':`<div class="bar-chart" style="height:100px">${months.map((m,idx)=>{const pct=Math.round((vals[idx]/maxV)*100);return`<div class="bc-wrap"><div class="bc-bar" style="height:${pct}%;background:var(--accent3);opacity:${0.5+0.5*(idx/months.length)}"></div><div class="bc-val">${fmt(vals[idx])}</div><div class="bc-label">${labels[idx]}</div></div>`;}).join('')}</div>`}
    </div>`;
  }
  // My expenses section
  const mySec=document.getElementById('my-expenses-section');
  if(currentUser>=0){
    const myExp=expenses.filter(e=>e.splitWith.includes(currentUser));
    const myTotal=myExp.reduce((s,e)=>{if(e.customPct)return s+e.amount*(parseFloat(e.customPct[currentUser]||0)/100);return s+e.amount/e.splitWith.length;},0);
    const myPaid=getPaidAmt(currentUser);
    mySec.innerHTML=`<div class="chart-container"><div class="chart-title">Your Personal Summary (${members[currentUser]})</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px">
        <div style="background:var(--bg3);border-radius:8px;padding:10px;text-align:center"><div style="font-size:18px;font-weight:600;color:var(--accent3)">${fmt(myPaid)}</div><div style="font-size:10px;color:var(--text2);margin-top:2px">YOU PAID</div></div>
        <div style="background:var(--bg3);border-radius:8px;padding:10px;text-align:center"><div style="font-size:18px;font-weight:600;color:var(--blue)">${fmt(myTotal)}</div><div style="font-size:10px;color:var(--text2);margin-top:2px">YOUR SHARE</div></div>
      </div>
    </div>`;
  } else mySec.innerHTML='';
}

// ── DUES ──
function renderDuesSection(){
  const aw=document.getElementById('dues-admin-wrap');
  if(!isAdmin){aw.innerHTML='';return;}
  aw.innerHTML=`<div class="add-form-card">
    <div style="font-size:10px;color:var(--text2);font-weight:600;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:9px">Add Due</div>
    <div class="form-group"><label class="form-label">Description</label><input class="form-input" id="due-desc" placeholder="e.g. June Rent"/></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div class="form-group"><label class="form-label">Amount (₹)</label><input class="form-input" type="number" id="due-amount" placeholder="0" inputmode="decimal"/></div>
      <div class="form-group"><label class="form-label">Who owes?</label><select class="form-input" id="due-member">${members.map((m,i)=>`<option value="${i}">${m}</option>`).join('')}</select></div>
    </div>
    <div class="form-group"><label class="form-label">Due Date</label><input class="form-input" type="date" id="due-date"/></div>
    <button class="btn-primary" onclick="addDue()">+ Add Due</button>
  </div>`;
}
async function addDue(){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const desc=document.getElementById('due-desc').value.trim();const amount=parseFloat(document.getElementById('due-amount').value);const memberIdx=parseInt(document.getElementById('due-member').value);const dueDate=document.getElementById('due-date').value;
  if(!desc||!amount||!dueDate){showToast('⚠ Fill all fields');return;}
  const entry={id:Date.now(),desc,amount,memberIdx,dueDate,paid:false};
  if(window._fbReady){const obj={};dues.forEach(d=>{obj[d._key||String(d.id)]=d;});obj[String(entry.id)]=entry;await window._fbSet('dues',obj);}
  else{dues.push(entry);renderDues();}
  document.getElementById('due-desc').value='';document.getElementById('due-amount').value='';
  sendBrowserNotif('💰 New Due',`${members[memberIdx]} owes ${fmt(amount)} for "${desc}"`,'💰');
  showToast('✓ Due added!');
}
async function markDuePaid(id){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const d=dues.find(x=>x.id===id);if(!d)return;
  const updated={...d,paid:true};
  if(window._fbReady&&d._key)await window._fbSet('dues/'+d._key,updated);
  else{const idx=dues.findIndex(x=>x.id===id);if(idx!==-1)dues[idx]=updated;renderDues();}
  sendBrowserNotif('✅ Paid!',`${members[d.memberIdx]} paid ${fmt(d.amount)} for "${d.desc}"`,'✅');showToast('✓ Marked paid!');
}
async function deleteDue(id){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const d=dues.find(x=>x.id===id);if(!d)return;
  if(window._fbReady&&d._key)await window._fbRemove('dues/'+d._key);
  else{dues=dues.filter(x=>x.id!==id);renderDues();}showToast('Deleted');
}
function sendDueReminder(id){const d=dues.find(x=>x.id===id);if(!d)return;sendBrowserNotif('⏰ Pay Reminder',`${members[d.memberIdx]}, please pay ${fmt(d.amount)} for "${d.desc}" by ${d.dueDate}`,'⏰');showToast('🔔 Reminder sent!');}
function renderDues(){
  const list=document.getElementById('dues-list');if(!list)return;
  if(!dues.length){list.innerHTML=`<div class="empty-state"><span class="empty-icon">✅</span><div class="empty-text">No dues! Everyone is clear.</div></div>`;return;}
  const today=new Date().toISOString().split('T')[0];
  list.innerHTML=dues.map(d=>{
    const c=MC[d.memberIdx];const isOverdue=!d.paid&&d.dueDate<today;
    const adminBtns=isAdmin&&!d.paid?`<div class="dues-actions"><button class="btn-mark-paid" onclick="markDuePaid(${d.id})">✅ Mark Paid</button><button class="btn-remind-due" onclick="sendDueReminder(${d.id})">🔔 Remind</button><button class="btn-del" style="flex:0.5;padding:7px;background:rgba(255,107,107,0.07);border:1px solid rgba(255,107,107,0.2);border-radius:var(--radius-xs);color:var(--red);font-family:DM Sans,sans-serif;font-size:12px;cursor:pointer" onclick="deleteDue(${d.id})">🗑</button></div>`:'';
    return `<div class="dues-item${isOverdue?' overdue':d.paid?' paid-due':''}"><div class="dues-top"><div><div class="dues-name"><span style="color:${c.text};font-weight:600">${members[d.memberIdx]}</span> — ${d.desc}</div><div class="dues-meta">Due: ${d.dueDate}${isOverdue?' ⚠️ OVERDUE':d.paid?' ✅ PAID':''}</div></div><div class="dues-amount${d.paid?' paid':''}">${fmt(d.amount)}</div></div>${adminBtns}</div>`;
  }).join('');
}

// ── REMINDERS ──
function renderReminderSection(){
  const rw=document.getElementById('reminder-admin-wrap');
  if(!isAdmin){rw.innerHTML='';return;}
  rw.innerHTML=`<div class="add-form-card">
    <div style="font-size:10px;color:var(--text2);font-weight:600;text-transform:uppercase;letter-spacing:0.4px;margin-bottom:9px">Set Reminder</div>
    <div class="form-group"><label class="form-label">Title</label><input class="form-input" id="rem-title" placeholder="e.g. Pay Rent, Electricity Bill…"/></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div class="form-group"><label class="form-label">Date</label><input class="form-input" type="date" id="rem-date"/></div>
      <div class="form-group"><label class="form-label">Time</label><input class="form-input" type="time" id="rem-time" value="09:00"/></div>
    </div>
    <div class="form-group"><label class="form-label">Repeat</label><select class="form-input" id="rem-repeat"><option value="once">One time</option><option value="weekly">Every week</option><option value="monthly">Every month</option></select></div>
    <button class="btn-primary" onclick="addReminder()">⏰ Set Reminder</button>
  </div>`;
  setTimeout(()=>{const rd=document.getElementById('rem-date');if(rd)rd.value=new Date().toISOString().split('T')[0];},50);
}
async function addReminder(){
  if(!isAdmin){showToast('🔒 Admin only');return;}
  const title=document.getElementById('rem-title').value.trim();const date=document.getElementById('rem-date').value;const time=document.getElementById('rem-time').value;const repeat=document.getElementById('rem-repeat').value;
  if(!title||!date||!time){showToast('⚠ Fill all fields');return;}
  const entry={id:Date.now(),title,date,time,repeat,fired:false};
  if(window._fbReady){const obj={};reminders.forEach(r=>{obj[r._key||String(r.id)]=r;});obj[String(entry.id)]=entry;await window._fbSet('reminders',obj);}
  else{reminders.push(entry);renderReminders();}
  document.getElementById('rem-title').value='';showToast('✓ Reminder set!');checkReminders();
}
async function deleteReminder(id){
  const r=reminders.find(x=>x.id===id);if(!r)return;
  if(window._fbReady&&r._key)await window._fbRemove('reminders/'+r._key);
  else{reminders=reminders.filter(x=>x.id!==id);renderReminders();}showToast('Deleted');
}
function renderReminders(){
  const list=document.getElementById('reminders-list');if(!list)return;
  if(!reminders.length){list.innerHTML=`<div class="empty-state"><span class="empty-icon">⏰</span><div class="empty-text">No reminders set.</div></div>`;return;}
  const now=new Date();
  list.innerHTML=reminders.map(r=>{
    const rdt=new Date(r.date+'T'+r.time);const isPast=rdt<now;
    const repLabel={once:'One time',weekly:'Weekly',monthly:'Monthly'}[r.repeat]||r.repeat;
    const delBtn=isAdmin?`<button class="btn-del-sm" onclick="deleteReminder(${r.id})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg></button>`:'';
    return `<div class="reminder-item"><div style="font-size:20px">⏰</div><div class="reminder-info"><div class="reminder-title">${r.title}</div><div class="reminder-time">${r.date} at ${r.time} · <span style="color:${isPast?'var(--text3)':'var(--amber)'}">${isPast?'Past':'Upcoming'}</span></div></div><div class="reminder-tag">${repLabel}</div>${delBtn}</div>`;
  }).join('');
}
function checkReminders(){
  const now=new Date();const nowStr=now.toISOString().slice(0,16);
  reminders.forEach(async r=>{
    if(r.fired)return;const rStr=r.date+'T'+r.time;
    if(rStr<=nowStr){
      sendBrowserNotif('⏰ '+r.title,'Don\'t forget: '+r.title,'⏰');
      if(r.repeat==='once'){const up={...r,fired:true};if(window._fbReady&&r._key)await window._fbSet('reminders/'+r._key,up);}
      else if(r.repeat==='weekly'){const nd=new Date(r.date);nd.setDate(nd.getDate()+7);const up={...r,date:nd.toISOString().split('T')[0],fired:false};if(window._fbReady&&r._key)await window._fbSet('reminders/'+r._key,up);}
      else if(r.repeat==='monthly'){const nd=new Date(r.date);nd.setMonth(nd.getMonth()+1);const up={...r,date:nd.toISOString().split('T')[0],fired:false};if(window._fbReady&&r._key)await window._fbSet('reminders/'+r._key,up);}
    }
  });
}
function checkPeriodicSummary(){
  const now=new Date();
  if(now.getDay()===1){const lw=localStorage.getItem('fs_last_weekly');const thisMonday=new Date(now);thisMonday.setHours(0,0,0,0);if(!lw||new Date(lw)<thisMonday){setTimeout(()=>{const{total,per}=getSummaryForPeriod('week');sendBrowserNotif('📊 Weekly Summary',`This week: ${fmt(total)} total, ${fmt(per)} per person`,'📊');},3000);localStorage.setItem('fs_last_weekly',now.toISOString());}}
  if(now.getDate()===1){const lm=localStorage.getItem('fs_last_monthly');const thisMonth=new Date(now.getFullYear(),now.getMonth(),1);if(!lm||new Date(lm)<thisMonth){setTimeout(()=>{const{total,per}=getSummaryForPeriod('month');sendBrowserNotif('📅 Monthly Summary',`This month: ${fmt(total)} total, ${fmt(per)} per person`,'📅');},5000);localStorage.setItem('fs_last_monthly',now.toISOString());}}
}

// ── EXPORT ──
function renderExportRow(){
  const row=document.getElementById('export-row');if(!row)return;
  if(!isAdmin){row.innerHTML='';return;}
  row.innerHTML=`<button class="btn-export btn-export-excel" onclick="exportExcel()">📊 Export Excel</button><button class="btn-export btn-export-pdf" onclick="exportPDF()">📄 Export PDF</button>`;
}
function getFilteredExpenses(){
  const{filtered}=getSummaryForPeriod(sumPeriod);return filtered;
}
function exportExcel(){
  const data=getFilteredExpenses().map(e=>{
    const payers=getPayers(e).map(p=>`${members[p.i]}(₹${p.amt})`).join(', ');
    const split=e.splitWith.map(i=>members[i]).join(', ');
    return{Date:e.date,'Description':e.desc,'Category':CATS[e.cat]?.l||'Other','Amount':e.amount,'Paid By':payers,'Split Between':split,'Comment':e.comment||''};
  });
  const ws=XLSX.utils.json_to_sheet(data);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'FlatSplit');
  const total=data.reduce((s,r)=>s+r.Amount,0);
  XLSX.utils.sheet_add_aoa(ws,[[`Total: ₹${total}`]],{origin:-1});
  XLSX.writeFile(wb,`FlatSplit_${sumPeriod}_${new Date().toISOString().split('T')[0]}.xlsx`);
  showToast('✓ Excel downloaded!');
}
function exportPDF(){
  const exps=getFilteredExpenses();
  const total=exps.reduce((s,e)=>s+e.amount,0);
  const rows=exps.map(e=>{
    const payers=getPayers(e).map(p=>members[p.i]).join(' & ');
    return`<tr><td>${e.date}</td><td>${e.desc}</td><td>${CATS[e.cat]?.l||'Other'}</td><td style="text-align:right">₹${Math.round(e.amount).toLocaleString('en-IN')}</td><td>${payers}</td></tr>`;
  }).join('');
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>FlatSplit Report</title><style>
    *{box-sizing:border-box}body{font-family:'DM Sans',Arial,sans-serif;margin:0;padding:24px;color:#1a1816;background:#fff}
    h1{font-size:22px;font-weight:300;margin-bottom:4px;color:#1a1816}
    .sub{font-size:13px;color:#6a6560;margin-bottom:20px}
    table{width:100%;border-collapse:collapse;font-size:13px}
    th{background:#0a0a0a;color:#b8f0a0;padding:9px 10px;text-align:left;font-weight:600}
    td{padding:8px 10px;border-bottom:1px solid #e0ddd8}
    tr:nth-child(even)td{background:#f8f7f4}
    .total-row td{font-weight:700;background:#f0ede8;border-top:2px solid #ccc}
    .members{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}
    .mbadge{padding:4px 10px;border-radius:20px;font-size:12px;font-weight:500}
  </style></head><body>
    <h1>🏠 FlatSplit — Expense Report</h1>
    <div class="sub">Period: ${sumPeriod==='all'?'All Time':sumPeriod==='week'?'This Week':'This Month'} · Generated: ${new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}</div>
    <div class="members">${members.map((m,i)=>`<span class="mbadge" style="background:${MC[i].bg};color:${MC[i].text}">${m}</span>`).join('')}</div>
    <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Paid By</th></tr></thead><tbody>${rows}<tr class="total-row"><td colspan="3"><b>TOTAL</b></td><td style="text-align:right"><b>₹${Math.round(total).toLocaleString('en-IN')}</b></td><td></td></tr></tbody></table>
  </body></html>`;
  const win=window.open('','_blank');win.document.write(html);win.document.close();setTimeout(()=>win.print(),400);
  showToast('✓ PDF ready — save/print!');
}

// ── SUMMARY ──
function getSummaryForPeriod(period){
  const now=new Date();let filtered=expenses;
  if(period==='week'){const ws=new Date(now);ws.setDate(now.getDate()-now.getDay());filtered=expenses.filter(e=>new Date(e.date)>=ws);}
  else if(period==='month'){const ms=new Date(now.getFullYear(),now.getMonth(),1);filtered=expenses.filter(e=>new Date(e.date)>=ms);}
  const total=filtered.reduce((s,e)=>s+e.amount,0);const per=members.length?total/members.length:0;
  return{total,per,filtered};
}
function setSumPeriod(p){
  sumPeriod=p;
  ['all','week','month'].forEach(x=>{const btn=document.getElementById('sum-'+x);if(!btn)return;const ia=x===p;btn.style.background=ia?'var(--bg2)':'var(--bg3)';btn.style.color=ia?'var(--text)':'var(--text2)';btn.style.border=ia?'1px solid var(--border2)':'1px solid var(--border)';});
  renderSummary();
}
function calcBalances(expList=expenses){
  const paid=Array(members.length).fill(0),share=Array(members.length).fill(0);
  expList.forEach(e=>{
    getPayers(e).forEach(p=>paid[p.i]+=p.amt);
    if(e.customPct){members.forEach((_,i)=>share[i]+=e.amount*(parseFloat(e.customPct[i]||0)/100));}
    else{const each=e.amount/e.splitWith.length;e.splitWith.forEach(i=>share[i]+=each);}
  });
  return members.map((_,i)=>paid[i]-share[i]);
}
function calcSettlements(expList=expenses){
  const bals=calcBalances(expList).map((b,i)=>({i,b:Math.round(b)}));
  const owes=bals.filter(b=>b.b<0).sort((a,b)=>a.b-b.b);const gets=bals.filter(b=>b.b>0).sort((a,b)=>b.b-a.b);
  const txns=[];const gA=gets.map(g=>({...g})),oA=owes.map(o=>({...o}));let gi=0,oi=0;
  while(gi<gA.length&&oi<oA.length){const g=gA[gi],o=oA[oi];const amt=Math.min(g.b,-o.b);if(amt>0)txns.push({from:o.i,to:g.i,amt});g.b-=amt;o.b+=amt;if(g.b<=0)gi++;if(o.b>=0)oi++;}
  return txns;
}
function renderSummary(){
  renderExportRow();
  const{total,per,filtered}=getSummaryForPeriod(sumPeriod);
  document.getElementById('stat-row').innerHTML=`<div class="stat-card"><div class="stat-val">${fmt(total)}</div><div class="stat-lbl">Total Spent</div></div><div class="stat-card"><div class="stat-val">${fmt(per)}</div><div class="stat-lbl">Per Person</div></div><div class="stat-card"><div class="stat-val">${filtered.length}</div><div class="stat-lbl">Expenses</div></div>`;
  const mTots=members.map((_,i)=>getPaidAmt(i,filtered));const maxT=Math.max(...mTots,1);
  document.getElementById('sum-chart-bars').innerHTML=members.map((m,i)=>{const pct=Math.round((mTots[i]/maxT)*100);return`<div class="bc-wrap"><div class="bc-bar" style="height:${pct}%;background:${MC[i].text};opacity:0.85"></div><div class="bc-val" style="color:${MC[i].text}">${fmt(mTots[i])}</div><div class="bc-label" style="color:${MC[i].text}">${m.split(' ')[0]}</div></div>`;}).join('');
  const bals=calcBalances(filtered);const maxAbs=Math.max(...bals.map(b=>Math.abs(b)),1);
  document.getElementById('balance-list').innerHTML=members.map((m,i)=>{const b=bals[i];const pct=Math.round((Math.abs(b)/maxAbs)*100);const bc=b>0?'#b8f0a0':b<0?'#ff6b6b':'#5a5652';const bt=b>0.5?`+${fmt(b)}`:b<-0.5?`-${fmt(Math.abs(b))}`:'±0';const fc=b>0.5?'#b8f0a0':b<-0.5?'#ff6b6b':'var(--text3)';return`<div class="bal-row"><div class="bal-av" style="background:${MC[i].bg};color:${MC[i].text}">${m.slice(0,2).toUpperCase()}</div><div style="flex:1;min-width:0"><div class="bal-name">${m}</div><div class="bal-sub">${fmt(mTots[i])} paid</div></div><div class="bal-bar-wrap"><div class="bal-bar" style="width:${pct}%;background:${bc}"></div></div><div class="bal-amt" style="color:${fc}">${bt}</div></div>`;}).join('');
  const txns=calcSettlements(filtered);
  document.getElementById('settle-list').innerHTML=txns.length?txns.map(t=>`<div class="settle-row"><span style="font-weight:600;color:${MC[t.from].text}">${members[t.from]}</span><span style="color:var(--text3);font-size:16px">→</span><span style="font-weight:600;color:${MC[t.to].text}">${members[t.to]}</span><span class="settle-amt">${fmt(t.amt)}</span></div>`).join(''):`<div style="font-size:12px;color:var(--text2);padding:8px 0">🎉 Everyone is settled up!</div>`;
}

function renderAll(){
  renderMemberEdit();renderMembersGrid();
  const cg=document.getElementById('cat-grid');if(cg)renderCatGrid('cat-grid',selCat,'selectCat');
  renderPaidBySelect();if(splitMode==='select')renderSplitPills();if(splitMode==='percent')renderPctBox();
  renderAddSection();renderHistory();renderAnalytics();
  renderDuesSection();renderDues();renderReminderSection();renderReminders();renderSummary();
}


// ── USER MENU ──
function openUserMenu(){
  if(currentUser===-1){
    // not logged in — go to pin screen
    document.getElementById('pin-screen').classList.remove('hide');
    return;
  }
  const box=document.getElementById('user-menu-box');
  const overlay=document.getElementById('user-menu-overlay');
  const title=document.getElementById('user-menu-title');
  const body=document.getElementById('user-menu-body');
  const c=MC[currentUser];
  title.textContent=(isAdmin?'👑 ':'')+'My Account';
  body.innerHTML=`
    <div style="display:flex;align-items:center;gap:12px;padding:12px;background:var(--bg3);border-radius:var(--radius-sm);margin-bottom:16px;border:1px solid var(--border2)">
      <div style="width:46px;height:46px;border-radius:50%;background:${c.bg};color:${c.text};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:600;border:2px solid ${c.bdr}">
        ${members[currentUser].slice(0,2).toUpperCase()}
      </div>
      <div>
        <div style="font-size:15px;font-weight:600;color:var(--text)">${members[currentUser]}</div>
        <div style="font-size:11px;color:var(--text2);margin-top:2px">${isAdmin?'Admin 👑':'Member'}</div>
      </div>
    </div>
    <button onclick="closeUserMenu();openPinChange()" style="width:100%;padding:12px;background:var(--bg3);border:1px solid var(--border2);border-radius:var(--radius-sm);color:var(--text);font-family:DM Sans,sans-serif;font-size:14px;font-weight:500;cursor:pointer;text-align:left;margin-bottom:8px;display:flex;align-items:center;gap:10px">
      <span style="font-size:20px">🔑</span> Change My PIN
    </button>
    <button onclick="closeUserMenu();logOut()" style="width:100%;padding:12px;background:rgba(255,107,107,0.07);border:1px solid rgba(255,107,107,0.2);border-radius:var(--radius-sm);color:var(--red);font-family:DM Sans,sans-serif;font-size:14px;font-weight:500;cursor:pointer;text-align:left;display:flex;align-items:center;gap:10px">
      <span style="font-size:20px">🚪</span> Log Out
    </button>
  `;
  box.classList.add('open');overlay.classList.add('open');
}
function closeUserMenu(){
  document.getElementById('user-menu-box').classList.remove('open');
  document.getElementById('user-menu-overlay').classList.remove('open');
}
function logOut(){
  currentUser=-1;isAdmin=false;
  document.getElementById('user-chip').textContent='👤 Guest';
  document.getElementById('admin-badge')&&(document.getElementById('admin-badge').style.display='none');
  renderAll();
  showToast('Logged out');
  setTimeout(()=>document.getElementById('pin-screen').classList.remove('hide'),400);
}

// ── CHANGE PIN ──
let pcbPhase='current'; // current | new | confirm
let pcbEntry='';
let pcbNewPin='';

function openPinChange(){
  if(currentUser===-1){showToast('Please log in first');return;}
  pcbPhase='current';pcbEntry='';pcbNewPin='';
  document.getElementById('pcb-step').textContent='Step 1/3 — Enter your CURRENT PIN';
  document.getElementById('pcb-err').textContent='';
  document.getElementById('pcb-success').textContent='';
  updatePcbDots();
  document.getElementById('pin-change-box').classList.add('open');
  document.getElementById('pcb-overlay').classList.add('open');
}
function closePinChange(){
  document.getElementById('pin-change-box').classList.remove('open');
  document.getElementById('pcb-overlay').classList.remove('open');
  pcbPhase='current';pcbEntry='';pcbNewPin='';
}
function updatePcbDots(){
  for(let i=0;i<4;i++)document.getElementById('pcd'+i).classList.toggle('filled',i<pcbEntry.length);
}
function pcbPress(v){
  document.getElementById('pcb-err').textContent='';
  if(v==='back'){pcbEntry=pcbEntry.slice(0,-1);}
  else if(v==='ok'){handlePcbOk();}
  else if(pcbEntry.length<4){pcbEntry+=v;}
  updatePcbDots();
  if(pcbEntry.length===4)setTimeout(handlePcbOk,130);
}
function handlePcbOk(){
  const correctPin=(memberPins[String(currentUser)]||DEFAULT_PINS[String(currentUser)]||'0000');
  if(pcbPhase==='current'){
    if(pcbEntry===correctPin){
      pcbPhase='new';pcbEntry='';
      document.getElementById('pcb-step').textContent='Step 2/3 — Enter your NEW PIN (4 digits)';
      document.getElementById('pcb-title').textContent='🔑 New PIN';
      updatePcbDots();
    } else {
      document.getElementById('pcb-err').textContent='❌ Wrong current PIN. Try again.';
      pcbEntry='';updatePcbDots();
    }
  } else if(pcbPhase==='new'){
    if(pcbEntry.length<4){document.getElementById('pcb-err').textContent='⚠ PIN must be 4 digits';return;}
    pcbNewPin=pcbEntry;pcbEntry='';pcbPhase='confirm';
    document.getElementById('pcb-step').textContent='Step 3/3 — Confirm your new PIN';
    document.getElementById('pcb-title').textContent='✅ Confirm PIN';
    updatePcbDots();
  } else if(pcbPhase==='confirm'){
    if(pcbEntry===pcbNewPin){
      // Save new PIN
      memberPins[String(currentUser)]=pcbNewPin;
      if(window._fbReady)window._fbSet('member_pins',memberPins);
      localStorage.setItem('fs_pins',JSON.stringify(memberPins));
      document.getElementById('pcb-success').textContent='✅ PIN changed successfully!';
      document.getElementById('pcb-err').textContent='';
      showToast('✅ PIN changed!');
      setTimeout(closePinChange,1400);
    } else {
      document.getElementById('pcb-err').textContent='❌ PINs do not match. Try again.';
      pcbEntry='';pcbPhase='new';pcbNewPin='';
      document.getElementById('pcb-step').textContent='Step 2/3 — Enter your NEW PIN again';
      document.getElementById('pcb-title').textContent='🔑 New PIN';
      updatePcbDots();
    }
  }
}


// INIT
loadTheme();
loadDemoData(); // Load from localStorage in demo mode
renderMemberSelectGrid();
const di=document.getElementById('inp-date');if(di)di.value=new Date().toISOString().split('T')[0];
renderAll();