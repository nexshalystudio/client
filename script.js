const KEY='nexshaly-client-preview-demo-v2';
const STATUS={waiting:{label:'WAITING FOR REPLY',color:'#ffcf69'},interested:{label:'INTERESTED',color:'#00e7ff'},paid:{label:'PAID / APPROVED',color:'#4ef0b1'},declined:{label:'DECLINED',color:'#ff718b'},removed:{label:'REMOVED',color:'#8e9ab2'}};
const $=id=>document.getElementById(id);
const SEED=[
 {id:'sample-mobile',name:'Sample Mobile Shop',type:'Mobile shop',contact:'',websiteStatus:'unverified',outreachStatus:'Not contacted',demoStatus:'created',url:'',status:'waiting',notes:'Example entry for the public dashboard preview.',createdAt:'2026-12-31T00:00:00.000Z'},
 {id:'sample-salon',name:'Example Salon',type:'Salon',contact:'',websiteStatus:'unverified',outreachStatus:'Not contacted',demoStatus:'pending',url:'',status:'interested',notes:'Example entry for the public dashboard preview.',createdAt:'2026-12-30T00:00:00.000Z'},
 {id:'sample-bakery',name:'Demo Bakery',type:'Restaurant / café',contact:'',websiteStatus:'none',outreachStatus:'Not contacted',demoStatus:'created',url:'',status:'paid',notes:'Example entry for the public dashboard preview.',createdAt:'2026-12-29T00:00:00.000Z'},
 {id:'sample-service',name:'Sample Local Service',type:'Home service',contact:'',websiteStatus:'unverified',outreachStatus:'Not contacted',demoStatus:'pending',url:'',status:'declined',notes:'Example entry for the public dashboard preview.',createdAt:'2026-12-28T00:00:00.000Z'}
];
let records=load();
let toastTimer;
function load(){try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');const saved=Array.isArray(a)?a:[];const byId=new Map(saved.map(r=>[r.id,r]));SEED.forEach(s=>{if(!byId.has(s.id))byId.set(s.id,s)});return [...byId.values()].filter(r=>r&&r.id&&r.name)}catch{return SEED.slice()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(records));return true}catch{notify('Browser storage unavailable. Export your records.');return false}}
function notify(s){const t=$('toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2700)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function safeUrl(s){try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:''}catch{return ''}}
function date(s){return s?new Date(s).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'Date not set'}
function render(){
 const q=$('search').value.trim().toLowerCase(),f=$('filter').value,df=$('demoFilter').value;
 const active=records.filter(r=>r.status!=='removed');
 $('statAll').textContent=active.length;
 $('statWaiting').textContent=active.filter(r=>r.status==='waiting').length;
 $('statInterested').textContent=active.filter(r=>r.status==='interested').length;
 $('statDeclined').textContent=active.filter(r=>r.status==='declined').length;
 $('statDemos').textContent=active.filter(r=>r.demoStatus==='created').length;
 const list=records.filter(r=>(f==='all'||r.status===f)&&(df==='all'||(r.demoStatus||'pending')===df)&&[r.name,r.owner,r.type,r.notes,r.contact,r.websiteStatus,r.outreachStatus].join(' ').toLowerCase().includes(q));
 $('previewList').innerHTML=list.map(r=>{
  const s=STATUS[r.status]||STATUS.waiting,link=safeUrl(r.url),demo=r.demoStatus==='created';
  const website=r.websiteStatus==='none'?'No website listed':r.websiteStatus==='has'?'Website found':'Unverified';
  return `<article class="preview-card" style="--card-accent:${s.color}">
   <div class="preview-main">
    <div class="card-head"><h3>${esc(r.name)}</h3><span class="badge ${esc(r.status)}">● ${s.label}</span></div>
    <div class="preview-meta"><span>▦ ${esc(r.type||'Other')}</span>${r.owner?`<span>◉ ${esc(r.owner)}</span>`:''}${r.contact?`<span>☎ ${esc(r.contact)}</span>`:''}${r.price?`<span>₹${esc(r.price)}</span>`:''}<span>Added ${date(r.createdAt)}</span></div>
    <div class="pipeline-details"><span class="pipeline-chip ${demo?'demo-done':'demo-pending'}">${demo?'✓ DEMO CREATED':'○ DEMO PENDING'}</span><span class="pipeline-chip">WEBSITE: ${esc(website.toUpperCase())}</span><span class="pipeline-chip">OUTREACH: ${esc(r.outreachStatus||'Not contacted').toUpperCase()}</span></div>
    ${r.notes?`<p class="preview-notes">${esc(r.notes)}</p>`:''}
    ${link?`<a class="preview-url" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open preview ↗</a>`:(r.url?'<span class="preview-url">Saved URL is not a valid web link.</span>':'')}
   </div>
   <div class="card-actions">
    <button class="btn secondary" data-a="edit" data-id="${esc(r.id)}">Edit details</button>
    <button class="btn ${demo?'secondary':'primary'}" data-a="demo" data-id="${esc(r.id)}">${demo?'Mark demo pending':'Mark demo created'}</button>
    ${r.status!=='interested'?`<button class="btn secondary" data-a="status" data-v="interested" data-id="${esc(r.id)}">Interested</button>`:''}
    ${r.status!=='paid'?`<button class="btn secondary" data-a="status" data-v="paid" data-id="${esc(r.id)}">Paid / approved</button>`:''}
    ${r.status!=='declined'?`<button class="btn secondary" data-a="decline" data-id="${esc(r.id)}">Declined</button>`:''}
    ${r.status==='declined'?`<button class="btn primary" data-a="remove" data-id="${esc(r.id)}">Mark removed</button>`:''}
    ${r.status==='removed'?`<button class="btn secondary" data-a="restore" data-id="${esc(r.id)}">Restore</button>`:''}
    <button class="btn subtle" data-a="delete" data-id="${esc(r.id)}">Delete record</button>
   </div>
  </article>`;
 }).join('');
 $('empty').classList.toggle('show',list.length===0);
 $('empty').querySelector('h3').textContent=records.length?(list.length?'':'No matching clients'):'No clients yet';
 $('empty').querySelector('p').textContent=records.length?'Try another search or filter.':'Add your first business to start tracking your client pipeline.';
}
function newRecord(){ $('previewForm').reset();$('recordId').value='';$('dialogTitle').textContent='Add a preview';$('status').value='waiting';$('websiteStatus').value='unverified';$('outreachStatus').value='Not contacted';$('demoStatus').value='pending';$('previewDialog').showModal()}
function editRecord(id){const r=records.find(x=>x.id===id);if(!r)return;$('recordId').value=r.id;$('dialogTitle').textContent='Edit preview';$('shopName').value=r.name||'';$('ownerName').value=r.owner||'';$('businessType').value=r.type||'Other';$('previewUrl').value=r.url||'';$('contact').value=r.contact||'';$('status').value=r.status||'waiting';$('price').value=r.price||'';$('notes').value=r.notes||'';$('websiteStatus').value=r.websiteStatus||'unverified';$('outreachStatus').value=r.outreachStatus||'Not contacted';$('demoStatus').value=r.demoStatus||'pending';$('previewDialog').showModal()}
$('previewForm').addEventListener('submit',e=>{e.preventDefault();const name=$('shopName').value.trim();if(!name){notify('Add the business name first.');return}const id=$('recordId').value||((crypto.randomUUID&&crypto.randomUUID())||String(Date.now())+Math.random());const old=records.find(r=>r.id===id);const r={id,name,owner:$('ownerName').value.trim(),type:$('businessType').value,url:$('previewUrl').value.trim(),contact:$('contact').value.trim(),status:$('status').value,price:$('price').value.trim(),notes:$('notes').value.trim(),websiteStatus:$('websiteStatus').value,outreachStatus:$('outreachStatus').value,demoStatus:$('demoStatus').value,createdAt:old?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};const i=records.findIndex(x=>x.id===id);if(i>=0)records[i]=r;else records.unshift(r);if(save()){ $('previewDialog').close();render();notify(i>=0?'Preview updated.':'Preview added.')}});
function setStatus(id,status){const r=records.find(x=>x.id===id);if(!r)return;r.status=status;r.updatedAt=new Date().toISOString();save();render();notify(status==='removed'?'Tracker updated only; live site was NOT deleted.':status==='declined'?'Marked declined. Unpublish the live preview separately.':'Status updated.')}
$('previewList').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const {a,id,v}=b.dataset,r=records.find(x=>x.id===id);if(!r)return;if(a==='edit')editRecord(id);if(a==='demo'){r.demoStatus=r.demoStatus==='created'?'pending':'created';r.updatedAt=new Date().toISOString();save();render();notify(r.demoStatus==='created'?'Demo marked created.':'Demo marked pending.')}if(a==='status')setStatus(id,v);if(a==='decline'&&confirm(`Mark "${r.name}" as declined? This does not delete the live website.`))setStatus(id,'declined');if(a==='remove'&&confirm(`Mark "${r.name}" removed from this tracker? This does not unpublish its live URL.`))setStatus(id,'removed');if(a==='restore')setStatus(id,'waiting');if(a==='delete'&&confirm(`Permanently delete the tracker record for "${r.name}"? The deployed site is unaffected.`)){records=records.filter(x=>x.id!==id);save();render();notify('Tracker record deleted.')}});
$('addOpen').addEventListener('click',newRecord);$('emptyAdd').addEventListener('click',newRecord);$('dialogClose').addEventListener('click',()=>$('previewDialog').close());$('cancelDialog').addEventListener('click',()=>$('previewDialog').close());$('search').addEventListener('input',render);$('filter').addEventListener('change',render);$('demoFilter').addEventListener('change',render);
$('exportBtn').addEventListener('click',()=>{const blob=new Blob([JSON.stringify(records,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='nexshaly-client-previews.json';a.click();URL.revokeObjectURL(url);notify('Export prepared.')});
$('clearRemoved').addEventListener('click',()=>{const n=records.filter(r=>r.status==='removed').length;if(!n){notify('No removed records to clear.');return}if(confirm(`Permanently clear ${n} removed tracker record(s)? Live websites are unaffected.`)){records=records.filter(r=>r.status!=='removed');save();render();notify('Removed records cleared.')}});
render();
