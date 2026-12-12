const store={read(k,fallback=[]){try{return JSON.parse(localStorage.getItem('dode_'+k))||fallback}catch{return fallback}},write(k,v){localStorage.setItem('dode_'+k,JSON.stringify(v))}};
let clients=store.read('clients'), services=store.read('services',[{id:1,name:'Coiffure',price:5000},{id:2,name:'Tresses',price:10000},{id:3,name:'Manucure',price:3000}]), appointments=store.read('appointments');
const $=s=>document.querySelector(s), money=n=>Number(n||0).toLocaleString('fr-FR')+' F CFA';
function save(){store.write('clients',clients);store.write('services',services);store.write('appointments',appointments);render()}
function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){ $('#stat-appointments').textContent=appointments.length;$('#stat-clients').textContent=clients.length;$('#stat-services').textContent=services.length;$('#stat-revenue').textContent=money(appointments.filter(a=>a.status==='Terminé').reduce((s,a)=>s+Number(a.price),0));
 $('#appointment-service').innerHTML=services.map(s=>`<option value="${s.id}">${safe(s.name)} — ${money(s.price)}</option>`).join('')||'<option value="">Ajoutez d’abord un service</option>';
 const upcoming=[...appointments].filter(a=>a.status==='Prévu').sort((a,b)=>a.datetime.localeCompare(b.datetime)).slice(0,5);
 $('#upcoming-list').innerHTML=upcoming.length?tableAppointments(upcoming):'<div class="empty">Aucun rendez-vous prévu pour le moment.</div>';
 $('#appointments-list').innerHTML=appointments.length?tableAppointments(appointments):'<div class="empty">Aucun rendez-vous enregistré.</div>';
 $('#clients-list').innerHTML=clients.length?`<table><thead><tr><th>Nom</th><th>Téléphone</th><th>Notes</th><th></th></tr></thead><tbody>${clients.map(c=>`<tr><td>${safe(c.name)}</td><td>${safe(c.phone||'—')}</td><td>${safe(c.notes||'—')}</td><td><button class="delete" data-delete-client="${c.id}">Supprimer</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Aucun client enregistré.</div>';
 $('#services-list').innerHTML=services.length?`<table><thead><tr><th>Prestation</th><th>Prix</th><th></th></tr></thead><tbody>${services.map(s=>`<tr><td>${safe(s.name)}</td><td>${money(s.price)}</td><td><button class="delete" data-delete-service="${s.id}">Supprimer</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Aucun service enregistré.</div>';
}
function tableAppointments(items){return `<table><thead><tr><th>Client</th><th>Prestation</th><th>Date</th><th>Prix</th><th>Statut</th><th></th></tr></thead><tbody>${items.map(a=>`<tr><td>${safe(a.client)}</td><td>${safe(a.serviceName)}</td><td>${new Date(a.datetime).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}</td><td>${money(a.price)}</td><td><span class="tag">${safe(a.status)}</span></td><td><button class="delete" data-delete-appointment="${a.id}">Supprimer</button></td></tr>`).join('')}</tbody></table>`}
function show(view){document.querySelectorAll('.view').forEach(x=>x.classList.toggle('hidden',x.id!==view));document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.view===view));$('#page-title').textContent=({dashboard:'Tableau de bord',appointments:'Rendez-vous',clients:'Clients',services:'Services'})[view]}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.go)));
$('#appointment-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target),service=services.find(s=>s.id===Number(f.get('service')));if(!service){alert('Ajoutez d’abord une prestation.');return}appointments.push({id:Date.now(),client:f.get('client'),phone:f.get('phone'),serviceName:service.name,datetime:f.get('datetime'),price:Number(f.get('price')),status:f.get('status')});if(!clients.some(c=>c.name.toLowerCase()===String(f.get('client')).toLowerCase()))clients.push({id:Date.now()+1,name:f.get('client'),phone:f.get('phone'),notes:''});e.target.reset();save()});
$('#client-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);clients.push({id:Date.now(),name:f.get('name'),phone:f.get('phone'),notes:f.get('notes')});e.target.reset();save()});
$('#service-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);services.push({id:Date.now(),name:f.get('name'),price:Number(f.get('price'))});e.target.reset();save()});
document.addEventListener('click',e=>{const id=Number(e.target.dataset.deleteAppointment);if(id){appointments=appointments.filter(x=>x.id!==id);save()}const cid=Number(e.target.dataset.deleteClient);if(cid){clients=clients.filter(x=>x.id!==cid);save()}const sid=Number(e.target.dataset.deleteService);if(sid){services=services.filter(x=>x.id!==sid);save()}});
render();
// CONNEXION DODE BEAUTY

const supabaseClient = window.supabase.createClient(
  window.DODE_SUPABASE_URL,
  window.DODE_SUPABASE_PUBLISHABLE_KEY
);

// Inscription
async function inscrireUtilisateur(email, motDePasse) {
  const { data, error } = await supabaseClient.auth.signUp({
    email: email,
    password: motDePasse
  });

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  alert("Inscription réussie ! Vérifie ton adresse e-mail.");
  return data;
}

// Connexion
async function connecterUtilisateur(email, motDePasse) {
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: email,
    password: motDePasse
  });

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  alert("Bienvenue dans DODE BEAUTY !");
  return data;
}

// Déconnexion
async function deconnecterUtilisateur() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert("Erreur : " + error.message);
    return;
  }

  alert("Déconnexion réussie.");
}
