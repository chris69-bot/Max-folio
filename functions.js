/* Fonctions partagées, sans dépendance et sans accès réseau. */
(function(root){
 const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safeURL=value=>{try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)?url.href:''}catch{return ''}};
 const filterProjects=(items,query,category)=>items.filter(p=>(`${p.t} ${p.d}`.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr')))&&(!category||category==='all'||(p.category||'Web')===category));
 root.MaxFolioUtils={escapeHTML,safeURL,filterProjects};
 if(typeof module!=='undefined'&&module.exports)module.exports=root.MaxFolioUtils;
})(globalThis);
