
const keyFor = el => 'atlas:' + location.pathname + ':' + (el.dataset.editable || [...document.querySelectorAll('[data-editable]')].indexOf(el));
function hydrate(){
 document.querySelectorAll('[data-editable]').forEach(el=>{
   const saved=localStorage.getItem(keyFor(el));
   if(saved!==null) el.innerHTML=saved;
 });
}
function toast(msg){
 let t=document.querySelector('.toast'); if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}
 t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1800)
}
function toggleEdit(){
 const on=!document.body.classList.contains('editing');
 document.body.classList.toggle('editing',on);
 document.querySelectorAll('[data-editable]').forEach(el=>el.contentEditable=on);
 document.getElementById('editBtn').textContent=on?'Save changes':'Edit page';
 if(!on){document.querySelectorAll('[data-editable]').forEach(el=>localStorage.setItem(keyFor(el),el.innerHTML));toast('Changes saved in this browser')}
}
function resetPage(){
 if(confirm('Reset all edits on this page?')){
  Object.keys(localStorage).filter(k=>k.startsWith('atlas:'+location.pathname+':')).forEach(k=>localStorage.removeItem(k));
  location.reload();
 }
}
function initEditor(){
 if(document.body.dataset.noeditor) return;
 const bar=document.createElement('div');bar.className='editor-bar';
 bar.innerHTML='<button class="btn alt" id="editBtn" onclick="toggleEdit()">Edit page</button><button class="btn ghost" onclick="resetPage()">Reset</button>';
 document.body.appendChild(bar);
}
function filterCards(cat,btn){
 document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));btn.classList.add('active');
 document.querySelectorAll('[data-category]').forEach(c=>c.style.display=(cat==='all'||c.dataset.category===cat)?'block':'none');
}
function subscribe(e){e.preventDefault();toast('Welcome to the atlas ✦');e.target.reset()}
function savePost(e){
 e.preventDefault();
 const post={
  id:Date.now(), title:document.getElementById('pTitle').value, region:document.getElementById('pRegion').value,
  excerpt:document.getElementById('pExcerpt').value, image:document.getElementById('pImage').value,
  body:document.getElementById('pBody').value, date:new Date().toLocaleDateString()
 };
 const posts=JSON.parse(localStorage.getItem('atlas:userPosts')||'[]');posts.unshift(post);
 localStorage.setItem('atlas:userPosts',JSON.stringify(posts));toast('Post published locally');e.target.reset();renderAdminPosts()
}
function renderAdminPosts(){
 const host=document.getElementById('adminPosts'); if(!host)return;
 const posts=JSON.parse(localStorage.getItem('atlas:userPosts')||'[]');
 host.innerHTML=posts.length?posts.map(p=>`<div class="preview-card"><img src="${p.image}" onerror="this.src='https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80'"><div><small>${p.region} · ${p.date}</small><h3>${p.title}</h3><p>${p.excerpt}</p><button class="btn ghost" onclick="deletePost(${p.id})">Delete</button></div></div>`).join(''):'<p class="muted">No custom posts yet.</p>'
}
function deletePost(id){
 let posts=JSON.parse(localStorage.getItem('atlas:userPosts')||'[]').filter(p=>p.id!==id);
 localStorage.setItem('atlas:userPosts',JSON.stringify(posts));renderAdminPosts()
}
function renderUserPosts(){
 const host=document.getElementById('userPosts');if(!host)return;
 const posts=JSON.parse(localStorage.getItem('atlas:userPosts')||'[]');
 posts.forEach(p=>{
   const a=document.createElement('article');a.className='card span4';a.dataset.category='journal';
   a.innerHTML=`<img src="${p.image}"><div class="card-copy"><span class="tag">${p.region}</span><h3>${p.title}</h3><p>${p.excerpt}</p></div>`;
   host.prepend(a);
 })
}
document.addEventListener('DOMContentLoaded',()=>{hydrate();initEditor();renderAdminPosts();renderUserPosts()});
