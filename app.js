const CREATOR={name:"ANDRIANISA Tolojanahary Christian",photo:"assets/images/portrait.jpg"};
const $=s=>document.querySelector(s),app=$("#app");
const esc=MaxFolioUtils.escapeHTML;
const db={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){notify("Sauvegarde impossible : stockage indisponible ou plein.");return false}}};
const hash=async t=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join("");
const slug=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"user";
let session=db.get("mf_session",null),projects=[],photo="";

const icons={home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',projects:'<rect x="3" y="6" width="18" height="15" rx="2"/><path d="M8 6V3h8v3M3 11h18"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',arrow:'<path d="M7 17 17 7M7 7h10v10"/>',plus:'<path d="M12 5v14M5 12h14"/>',moon:'<path d="M20 15a8 8 0 0 1-11-11 8 8 0 1 0 11 11Z"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 5 9 8 9-8"/>',pin:'<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',check:'<path d="m5 12 4 4L19 6"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',logout:'<path d="M9 4H4v16h5m6-13 5 5-5 5M8 12h12"/>'};
const icon=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[n]||icons.home}</svg>`;
let toastTimer;
function notify(text){const el=$("#toast");el.textContent=text;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200)}
function confirmDelete(action){const d=$("#confirm");d.showModal();$("#cancel-delete").onclick=()=>d.close();$("#accept-delete").onclick=()=>{d.close();action()}}
function downloadFile(name,content,type){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function nav(){
  $("#nav").innerHTML=`<button id="b-home" class="active">${icon('home')} Vue d’ensemble</button><button id="b-projects">${icon('projects')} Mes projets</button><button id="b-dash">${icon('user')} Mon portfolio</button>${session?`<button id="b-out">${icon('logout')} Déconnexion</button>`:`<button id="b-login">${icon('user')} Connexion</button><button id="b-reg">${icon('plus')} Créer mon compte</button>`}`;
  const on=(i,f)=>{const e=$(i);if(e)e.onclick=f};
  on('#b-home',()=>go('home'));on('#b-projects',()=>{if(session)editorV(false);else{go('home');$('#project-section').scrollIntoView({behavior:'smooth'})}});
  on('#b-login',()=>go('login'));on('#b-reg',()=>go('register'));on('#b-dash',()=>go(session?'dash':'register'));
  on('#b-out',()=>{session=null;db.set('mf_session',null);go('home');notify('Vous êtes déconnecté.')});
  $('#sidebar').classList.remove('open');
}

function go(v){
  const p=new URLSearchParams(location.search).get("u");
  if(p&&v==="home"){history.replaceState(null,"",location.pathname)}
  nav();document.querySelectorAll('#nav button').forEach(b=>b.classList.remove('active'));const active=$(({home:'#b-home',login:'#b-login',register:'#b-reg',dash:'#b-dash'})[v]||'#b-home');if(active)active.classList.add('active');document.title="Max folio — Votre espace portfolio";$("#page-label").textContent=({home:"Vue d’ensemble",login:"Connexion",register:"Inscription",dash:"Mon portfolio"})[v]||"Mon portfolio";({home,login:loginV,register:regV,dash:dashV})[v]();window.scrollTo(0,0);
}
$("#logo").onclick=()=>go("home");

function creatorBlock(){return `
<div class="page-heading reveal"><div><p class="section-label">Votre espace, vos ambitions</p><h1>Vue d’ensemble<span style="color:var(--primary)">.</span></h1><p>Un regard sur votre parcours et vos réalisations.</p></div><div class="row"><button class="ghost" id="see-creator">${icon('arrow')} Voir le portfolio</button><button id="cta">${icon('plus')} ${session?'Mon espace':'Créer mon portfolio'}</button></div></div>
<section class="profile-panel reveal"><div class="profile-cover"><div class="cover-lines"></div><span class="cover-tag">Concevoir. Créer. Inspirer.</span></div><div class="profile-body"><div class="profile-top"><img class="profile-avatar" src="${CREATOR.photo}" alt="Portrait de Christian Andrianisa"><span class="profile-badge">${icon('check')} Créateur de Max folio</span></div><h2>${esc(CREATOR.name)}</h2><p class="job">Développeur web & créateur de projets</p><p class="profile-bio">Je transforme les idées en expériences numériques. Passionné par le web, je conçois des interfaces soignées, accessibles et pensées pour celles et ceux qui les utilisent.</p><ul class="tags"><li>Développement web</li><li>UI / UX Design</li><li>Créativité</li></ul><div class="profile-links"><span>${icon('pin')} Madagascar</span><span>${icon('projects')} Créateur indépendant</span></div></div></section>
<div class="overview-grid"><section id="project-section"><div class="section-heading"><h2>Projet à la une <small> / 01</small></h2><button id="project-open" title="Ouvrir le projet" aria-label="Ouvrir le projet Max folio">${icon('arrow')}</button></div><article class="project-item"><div class="project-art" data-tilt><div class="folio-object"><strong>max<b>folio</b></strong><div class="mini-line"></div><div class="mini-line" style="width:45px"></div><img class="mini-portrait" src="${CREATOR.photo}" alt=""></div></div><div class="project-info"><p class="section-label">Application web</p><h3>Max folio</h3><p>Un espace personnel pour mettre en lumière son parcours et ses projets.</p><div class="project-footer"><span>HTML · CSS · JavaScript</span><span>2026 ${icon('arrow')}</span></div></div></article></section><section><div class="section-heading"><h2>Compétences</h2><small>03 expertises</small></div><ul class="skill-list"><li><span class="skill-icon">&lt;/&gt;</span><div><strong>Développement front-end</strong><small>HTML, CSS, JavaScript</small></div>${icon('arrow')}</li><li><span class="skill-icon">✳</span><div><strong>Design d’interfaces</strong><small>UI / UX, design responsive</small></div>${icon('arrow')}</li><li><span class="skill-icon">◇</span><div><strong>Expériences interactives</strong><small>Animations, micro-interactions</small></div>${icon('arrow')}</li></ul><p class="note">« Chaque détail compte. Chaque projet raconte une histoire. »</p></section></div><footer><span>© 2026 Max folio</span><span>Imaginé & développé par Christian Andrianisa</span></footer>`}
function home(){app.innerHTML=creatorBlock();$('#cta').onclick=()=>go(session?'dash':'register');$('#see-creator').onclick=()=>{app.innerHTML=portfolioHTML({name:CREATOR.name,title:'Développeur web & créateur de projets',bio:'Je conçois des expériences web modernes, élégantes et accessibles.',photo:CREATOR.photo,skills:'HTML, CSS, JavaScript, UI / UX Design',about:'Développeur web passionné, je transforme les idées en expériences numériques simples et efficaces.',projects:[{t:'Max folio',d:'Création et export de portfolios professionnels.'}]});$('#page-label').textContent='Portfolio du créateur'};$('#project-open').onclick=()=>go(session?'dash':'register')}

function authForm(reg){
  return `<form class="card narrow" id="auth-form"><p class="role">Votre espace personnel</p><h2>${reg?"Créer mon compte":"Bon retour"}</h2>
  ${reg?'<label for="n">Nom complet</label><input id="n" autocomplete="name">':""}
  <label for="e">E-mail</label><input id="e" type="email" autocomplete="email">
  <label for="p">Mot de passe</label><input id="p" type="password" autocomplete="${reg?"new":"current"}-password">
  <p class="err" id="err" role="alert"></p><button id="go" type="submit">${reg?"Créer mon compte":"Se connecter"}</button><p class="auth-note">Compte local à ce navigateur. N’utilisez pas un mot de passe employé ailleurs.</p></form>`}
function regV(){
  app.innerHTML=authForm(true);
  $("#auth-form").onsubmit=async event=>{event.preventDefault();
    const n=$("#n").value.trim(),e=$("#e").value.trim().toLowerCase(),p=$("#p").value;
    if(!n||!/^\S+@\S+\.\S+$/.test(e))return $("#err").textContent="Entrez un nom et un e-mail valides.";
    if(p.length<6)return $("#err").textContent="Le mot de passe doit contenir au moins 6 caractères.";
    const u=db.get("mf_users",{});
    if(u[e])return $("#err").textContent="Cet e-mail est déjà inscrit. Connectez-vous.";
    u[e]={name:n,pw:await hash(p)};if(!db.set("mf_users",u))return;
    if(!db.set("mf_session",e))return;session=e;go("dash");
  }}
function loginV(){
  app.innerHTML=authForm(false);
  $("#auth-form").onsubmit=async event=>{event.preventDefault();
    const e=$("#e").value.trim().toLowerCase(),u=db.get("mf_users",{})[e];
    if(!u||u.pw!==await hash($("#p").value))return $("#err").textContent="E-mail ou mot de passe incorrect.";
    if(!db.set("mf_session",e))return;session=e;go("dash");
  }}

function dashV(){
  if(!session)return go("login");
  const u=db.get("mf_users",{})[session],pf=db.get("mf_pf",{})[session]||{};if(!u){session=null;db.set("mf_session",null);return go("login")}
  app.innerHTML=`<section class="hero reveal"><div><p class="role">Espace personnel</p><h1>Bienvenue, ${esc(u.name.split(" ")[0])}</h1><p>Gérez votre présence professionnelle depuis un seul endroit.</p></div><div class="card"><p class="role">Votre portfolio</p><h2>${pf.slug?"Votre portfolio est prêt":"Faites votre première présentation"}</h2><p>${pf.slug?"Vous pouvez le consulter ou mettre à jour vos informations.":"Créez votre page professionnelle et partagez-la avec vos contacts."}</p><div class="row">${pf.slug?'<button id="view">Voir le portfolio</button><button id="edit" class="ghost">Modifier mon portfolio</button>':'<button id="new">Nouveau portfolio</button>'}</div></div></section>
  <section class="grid"><article class="proj"><p class="role">01 — Création</p><h3>Nouveau portfolio</h3><p>Créer une nouvelle présentation professionnelle à partir de vos informations.</p><button id="new2">Commencer</button></article>
  <article class="proj"><p class="role">02 — Mise à jour</p><h3>Modification</h3><p>Mettre à jour votre profil, vos compétences, vos projets et vos coordonnées.</p><button id="edit2" class="ghost" ${pf.slug?"":"disabled"}>Modifier</button></article>
  <article class="proj"><p class="role">03 — Consultation</p><h3>Voir le portfolio</h3><p>Afficher la version publique telle qu’un recruteur ou un client la verra.</p><button id="view2" class="ghost" ${pf.slug?"":"disabled"}>Voir le portfolio</button></article></section>`;
  const openNew=()=>editorV(true),openEdit=()=>editorV(false),view=()=>{if(pf.slug)portfolio(pf.slug)};
  ["#new","#new2"].forEach(s=>{if($(s))$(s).onclick=openNew});
  ["#edit","#edit2"].forEach(s=>{if($(s))$(s).onclick=openEdit});
  ["#view","#view2"].forEach(s=>{if($(s))$(s).onclick=view});
}
function editorV(fresh=false){
  if(!session)return go("login");
  const u=db.get("mf_users",{})[session],saved=db.get("mf_pf",{})[session]||{},old=fresh?{}:saved;
  if(!u){session=null;return go('login')}$('#sidebar').classList.remove('open');
  projects=(old.projects||[]).map(p=>({...p}));photo=old.photo||"";$("#page-label").textContent="Édition du portfolio";
  app.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><div><p class="role">${fresh?"NOUVEAU PORTFOLIO":"MODIFICATION DU PORTFOLIO"}</p><h2>${fresh?"Créer votre portfolio":"Modifier votre portfolio"}</h2><p>Complétez les informations ci-dessous pour obtenir une présentation professionnelle.</p></div><button id="backDash" class="ghost">Retour à mon espace</button></div>
  <div class="row"><img class="preview" id="pv" alt="Aperçu de votre photo" ${photo?`src="${photo}"`:""}>
  <div><label for="ph" style="margin:0">Votre photo</label><input id="ph" type="file" accept="image/*"></div></div>
  <label for="ti">Titre professionnel</label><input id="ti" value="${esc(old.title||"")}" placeholder="Ex. Développeur web">
  <label for="bio">Présentation</label><textarea id="bio">${esc(old.bio||"")}</textarea>
  <label for="sk">Compétences (séparées par des virgules)</label><input id="sk" value="${esc(old.skills||"")}" placeholder="HTML, CSS, JavaScript">
  <label for="ct">E-mail professionnel</label><input id="ct" type="email" value="${esc(old.contact||session)}" placeholder="nom@exemple.com">
  <label for="phone">Téléphone / WhatsApp</label><input id="phone" value="${esc(old.phone||"")}" placeholder="+261 ...">
  <label for="loc">Ville / Pays</label><input id="loc" value="${esc(old.location||"")}" placeholder="Antananarivo, Madagascar">
  <label for="about">À propos de moi (parcours et spécialités)</label><textarea id="about" placeholder="Présentez votre parcours, vos points forts et ce qui vous distingue...">${esc(old.about||"")}</textarea>
  <label for="exp">Expériences professionnelles</label><textarea id="exp" placeholder="Poste — Entreprise — période — principales missions">${esc(old.experience||"")}</textarea>
  <label for="edu">Formation / Diplômes</label><textarea id="edu" placeholder="Diplôme — Établissement — année">${esc(old.education||"")}</textarea>
  <label for="li">LinkedIn (lien complet)</label><input id="li" value="${esc(old.linkedin||"")}" placeholder="https://linkedin.com/in/...">
  <label for="web">Site web / autres liens</label><input id="web" value="${esc(old.website||"")}" placeholder="https://..."></div>
  <div class="card"><h2>Vos projets</h2><div class="row"><input id="pt" placeholder="Nom du projet" style="flex:1 1 180px"><input id="pd" placeholder="Courte description" style="flex:2 1 240px"><button id="add" class="ghost">Ajouter</button></div>
  <label for="pc">Catégorie du projet</label><select id="pc"><option>Web</option><option>Design</option><option>Autre</option></select><div class="project-tools"><input id="project-search" type="search" aria-label="Rechercher un projet" placeholder="Rechercher un projet…"><select id="project-filter" aria-label="Filtrer les projets"><option value="all">Toutes les catégories</option><option>Web</option><option>Design</option><option>Autre</option></select></div><div class="grid" id="plist" style="margin-top:14px"></div></div>
  <p class="err" id="err" role="alert"></p><button id="gen">Générer mon portfolio</button><div id="res"></div>`;
  drawProj();$("#project-search").oninput=drawProj;$("#project-filter").onchange=drawProj;if(old.slug)showResult(old);
  $("#ph").onchange=e=>{const f=e.target.files[0];if(!f)return;if(!/^image\/(jpeg|png|webp|gif)$/.test(f.type)||f.size>8000000){notify("Choisissez une image JPG, PNG, WebP ou GIF de moins de 8 Mo.");return}const r=new FileReader();r.onerror=()=>notify("Impossible de lire cette image.");
    r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas"),s=Math.min(360,im.width,im.height);c.width=c.height=s;
      c.getContext("2d").drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,s,s);photo=c.toDataURL("image/jpeg",.75);$("#pv").src=photo};im.onerror=()=>notify("Cette image ne peut pas être ouverte.");im.src=r.result};r.readAsDataURL(f)};
  $("#backDash").onclick=()=>go("dash");
  $("#add").onclick=()=>{const t=$("#pt").value.trim();if(!t){notify("Ajoutez un nom au projet.");return}projects.push({t,d:$("#pd").value.trim(),category:$("#pc").value});notify("Projet ajouté. Enregistrez le portfolio pour conserver vos changements.");$("#pt").value=$("#pd").value="";drawProj()};
  $("#gen").onclick=()=>{
    const all=db.get("mf_pf",{}),
      pf={name:u.name,title:$("#ti").value.trim(),bio:$("#bio").value.trim(),skills:$("#sk").value,contact:$("#ct").value.trim(),phone:$("#phone").value.trim(),location:$("#loc").value.trim(),
      about:$("#about").value.trim(),experience:$("#exp").value.trim(),education:$("#edu").value.trim(),
      linkedin:$("#li").value.trim(),website:$("#web").value.trim(),photo,projects,
        slug:(!fresh&&old.slug)?old.slug:slug(u.name)+"-"+Math.random().toString(36).slice(2,6)};
    if(!pf.bio)return $("#err").textContent="Ajoutez une présentation avant de générer.";if(pf.contact&&!/^\S+@\S+\.\S+$/.test(pf.contact))return $("#err").textContent="Entrez un e-mail professionnel valide.";if([pf.linkedin,pf.website].some(v=>v&&!MaxFolioUtils.safeURL(v)))return $("#err").textContent="Les liens doivent commencer par https:// ou http://.";
    $("#err").textContent="";all[session]=pf;if(!db.set("mf_pf",all))return;
    const idx=db.get("mf_idx",{});idx[pf.slug]=session;if(!db.set("mf_idx",idx))return;
    showResult(pf);notify("Votre portfolio a été enregistré.");
  }}

function portfolioHTML(pf){const lines=(v)=>v?`<p class="detail-text">${esc(v).replace(/\n/g,"<br>")}</p>`:"";
  const safeUrl=MaxFolioUtils.safeURL;
  return `<section class="hero reveal"><div><p class="role">PORTFOLIO PROFESSIONNEL</p><h1>${esc(pf.name)}</h1><p class="job">${esc(pf.title||"Profil professionnel")}</p><p>${esc(pf.bio)}</p>${pf.location?`<p class="role">⌖ ${esc(pf.location)}</p>`:""}
  <div class="row">${pf.contact?`<a class="btn" href="mailto:${esc(pf.contact)}">Me contacter par e-mail</a>`:""}${pf.phone?`<a class="btn secondary" href="https://wa.me/${pf.phone.replace(/[^0-9]/g,"")}" target="_blank" rel="noopener">WhatsApp</a>`:""}</div></div>
  ${pf.photo?`<img class="photo" src="${esc(pf.photo)}" alt="Portrait de ${esc(pf.name)}">`:''}</section>
  ${pf.about?`<section class="card reveal"><h2>À propos de moi</h2>${lines(pf.about)}</section>`:""}
  ${pf.skills?`<section class="card reveal"><h2>Compétences & expertises</h2><ul class="tags">${pf.skills.split(",").map(x=>x.trim()).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section>`:""}
  ${pf.experience?`<section class="card reveal"><h2>Expériences professionnelles</h2>${lines(pf.experience)}</section>`:""}
  ${pf.education?`<section class="card reveal"><h2>Formation & diplômes</h2>${lines(pf.education)}</section>`:""}
  ${pf.projects.length?`<section class="card reveal"><h2>Projets sélectionnés</h2><p style="color:var(--muted)">Quelques réalisations et expériences.</p><div class="grid">${pf.projects.map((p,i)=>`<article class="proj"><p class="role">PROJET 0${i+1}</p><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p></article>`).join("")}</div></section>`:""}
  <section class="card reveal"><h2>Contact</h2><p>Vous souhaitez échanger ou collaborer ? N’hésitez pas à me contacter.</p><div class="row">${pf.contact?`<a class="btn" href="mailto:${esc(pf.contact)}">${esc(pf.contact)}</a>`:""}${pf.phone?`<a class="btn secondary" href="https://wa.me/${pf.phone.replace(/[^0-9]/g,"")}" target="_blank" rel="noopener">${esc(pf.phone)}</a>`:""}${safeUrl(pf.linkedin)?`<a class="btn secondary" href="${esc(safeUrl(pf.linkedin))}" target="_blank" rel="noopener">LinkedIn</a>`:""}${safeUrl(pf.website)?`<a class="btn secondary" href="${esc(safeUrl(pf.website))}" target="_blank" rel="noopener">Site web</a>`:""}</div></section>`}
async function exportPortfolio(pf){
 try{const styles=await Promise.all(['style','responsive','animations'].map(async n=>{const r=await fetch(`css/${n}.css`);if(!r.ok)throw Error();return r.text()}));
 const markup=portfolioHTML(pf);downloadFile(`${pf.slug||'portfolio'}.html`,`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(pf.name)} — Portfolio</title><style>${styles.join('\n')}header,.topbar{display:none}main{margin:0 auto;max-width:1100px;padding:40px 24px}.reveal{animation:none}</style></head><body><main>${markup}</main></body></html>`,'text/html');notify('Portfolio HTML téléchargé. Publiez ce fichier pour le partager.');
 }catch{notify('Ouvrez le projet avec Live Server pour exporter le fichier HTML.')}
}
function showResult(pf){
 const url=location.href.split(/[?#]/)[0]+"?u="+pf.slug;
 $('#res').innerHTML=`<section class="card"><p class="role">Enregistré dans ce navigateur</p><h2>Votre portfolio est prêt.</h2><div class="row"><button id="export-html">${icon('download')} Télécharger le portfolio HTML</button><button id="export-json" class="ghost">Sauvegarder les données</button><button id="cp" class="ghost">Copier le lien local</button><button id="open-local" class="ghost">Voir mon portfolio</button></div><p class="auth-note">Le lien local fonctionne uniquement dans ce navigateur. Pour partager votre portfolio, publiez le fichier HTML téléchargé.</p></section><h2>Aperçu de votre portfolio</h2><div class="preview-box">${portfolioHTML(pf)}</div>`;
 $('#export-html').onclick=()=>exportPortfolio(pf);$('#export-json').onclick=()=>downloadFile(`${pf.slug}.json`,JSON.stringify(pf,null,2),'application/json');$('#open-local').onclick=()=>portfolio(pf.slug);
 $('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(url);notify('Lien local copié.')}catch{notify('Copie indisponible dans ce navigateur.')}};
}
let editingProject=null;
function drawProj(){
 const q=$('#project-search')?.value||'',category=$('#project-filter')?.value||'all';
 const filtered=MaxFolioUtils.filterProjects(projects,q,category);
 $('#plist').innerHTML=filtered.length?filtered.map(p=>{const i=projects.indexOf(p);return `<article class="proj"><p class="role">${esc(p.category||'Web')}</p><h3>${esc(p.t)}</h3><p>${esc(p.d)}</p><div class="row"><button class="ghost" data-edit="${i}">Modifier</button><button class="ghost" data-delete="${i}">Supprimer</button></div></article>`}).join(''):`<p class="empty-state">${projects.length?'Aucun projet ne correspond à votre recherche.':'Aucun projet pour le moment.'}</p>`;
 document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>confirmDelete(()=>{projects.splice(Number(b.dataset.delete),1);drawProj();notify('Projet retiré. Enregistrez pour conserver ce changement.')}));
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{editingProject=Number(b.dataset.edit);const p=projects[editingProject];if(!p)return;$('#pt').value=p.t;$('#pd').value=p.d;$('#pc').value=p.category||'Web';$('#add').textContent='Enregistrer le projet';$('#pt').focus();$('#add').onclick=()=>{const t=$('#pt').value.trim();if(!t){notify('Ajoutez un nom au projet.');return}projects[editingProject]={t,d:$('#pd').value.trim(),category:$('#pc').value};editingProject=null;$('#pt').value=$('#pd').value='';$('#add').textContent='Ajouter';drawProj();$('#add').onclick=()=>{const title=$('#pt').value.trim();if(!title)return notify('Ajoutez un nom au projet.');projects.push({t:title,d:$('#pd').value.trim(),category:$('#pc').value});$('#pt').value=$('#pd').value='';drawProj()};notify('Projet modifié. Enregistrez pour conserver ce changement.')}});
}

function portfolio(s){
  const email=db.get("mf_idx",{})[s],pf=email&&db.get("mf_pf",{})[email];
  nav();
  if(!pf){app.innerHTML=`<div class="card narrow"><h2>Portfolio introuvable</h2><p>Ce lien n’existe pas dans ce navigateur. Vérifiez l’adresse ou créez votre portfolio.</p><button id="h">Aller à Max folio</button></div>`;$("#h").onclick=()=>go("home");return}
  document.title=pf.name+" – Portfolio";
  app.innerHTML=portfolioHTML(pf)+`
  <p style="text-align:center">Créé avec <a href="${location.pathname}">Max folio</a></p>`;
}
$("#creator-small").src=CREATOR.photo;$("#theme").innerHTML=icon("moon");$("#menu-toggle").innerHTML=icon("menu");
const savedTheme=db.get("mf_theme","light");document.documentElement.dataset.theme=savedTheme;$("#theme").onclick=()=>{const t=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=t;db.set("mf_theme",t);$("#theme").setAttribute("aria-label",t==="dark"?"Activer le thème clair":"Activer le thème sombre")};$("#menu-toggle").onclick=()=>$("#sidebar").classList.toggle("open");
const u=new URLSearchParams(location.search).get("u");
u?portfolio(u):go("home");
