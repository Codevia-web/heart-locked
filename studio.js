/* Studio: sign up / log in, create your gift site, edit letter, passcode, photos and songs. */
(function(){
  if(!window.Cloud||!Cloud.enabled)return;
  const sb=Cloud.sb,root=document.getElementById('studio');
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const base=location.origin+location.pathname;
  const msg=(t,bad)=>{const m=$('#sm');if(m){m.textContent=t;m.className=bad?'bad':'ok'}};
  const shell=h=>{root.innerHTML='<div class="st"><div class="sth"><b>♥ Heart-Locked Studio</b><span id="who"></span></div>'+h+'<p id="sm"></p></div>'};
  const COLS='slug,letter,sign,photos,songs';

  async function route(){
    const {data:{session}}=await sb.auth.getSession();
    const t=window.__editSlug;window.__editSlug=null;
    session?(t?edit(t):list()):auth();
  }
  function auth(){
    shell(`<h2>Log in or create an account</h2>
      <input id="em" type="email" placeholder="Email" autocomplete="email">
      <input id="pw" type="password" placeholder="Password (6+ characters)" autocomplete="current-password">
      <div class="row"><button class="btn" id="li">Log in</button><button class="btn ghost" id="su">Sign up</button></div>
      <a class="lnk" href="./">← Back to the site</a>`);
    const cred=()=>({email:$('#em').value.trim(),password:$('#pw').value});
    $('#li').onclick=async()=>{const {error}=await sb.auth.signInWithPassword(cred());error?msg(error.message,1):list()};
    $('#su').onclick=async()=>{
      const {data,error}=await sb.auth.signUp({...cred(),options:{emailRedirectTo:base+'#studio'}});
      if(error)return msg(error.message,1);
      data.session?list():msg('Account created. Check your email to confirm it, then log in.');
    };
  }
  async function list(){
    const {data:{user}}=await sb.auth.getUser();
    const {data,error}=await sb.from('heart_sites').select(COLS).order('created_at',{ascending:false});
    if(error)return auth(),msg(error.message,1);
    shell(`<h2>Your gift sites</h2>
      ${(data||[]).map(s=>`<div class="card"><b>${esc(s.slug)}</b>
        <div class="row"><button class="btn sm" data-e="${esc(s.slug)}">Edit</button>
        <a class="btn sm ghost" target="_blank" href="${base}?s=${esc(s.slug)}">Open</a>
        <button class="btn sm ghost" data-c="${esc(s.slug)}">Copy link</button></div></div>`).join('')||'<p class="mut">No sites yet — create your first one below.</p>'}
      <h3>New site</h3>
      <input id="ns" placeholder="site-name (letters, numbers, dashes)">
      <input id="nc" inputmode="numeric" maxlength="4" placeholder="4-digit passcode">
      <button class="btn" id="mk">Create</button>
      <button class="lnk" id="out">Log out</button>`);
    $('#who').textContent=user?user.email:'';
    $$('[data-e]').forEach(b=>b.onclick=()=>edit(b.dataset.e));
    $$('[data-c]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(base+b.dataset.c).then(()=>msg('Link copied ✓')));
    $('#out').onclick=async()=>{await sb.auth.signOut();auth()};
    $('#mk').onclick=async()=>{
      const s=$('#ns').value.trim().toLowerCase(),c=$('#nc').value.trim();
      if(!/^[a-z0-9][a-z0-9-]{1,38}$/.test(s))return msg('Name: 2–39 letters, numbers or dashes',1);
      if(!/^\d{4}$/.test(c))return msg('Passcode must be 4 digits',1);
      const {error}=await sb.rpc('heart_create_mine',{p_slug:s,p_code:c,p_letter:'Write your letter here…',p_sign:'Always yours'});
      error?msg(/duplicate|unique/i.test(error.message)?'That name is taken':error.message,1):edit(s);
    };
  }
  async function edit(slug){
    const {data:r,error}=await sb.from('heart_sites').select(COLS).eq('slug',slug).single();
    if(error){await list();return msg(error.message,1)}
    let photos=[...(r.photos||[])],songs=[...(r.songs||[])];
    const link=base+slug,prev=base+'?s='+slug;
    shell(`<button class="lnk" id="bk">← All sites</button><h2>${esc(slug)}</h2>
      <div class="card"><small>Share this link:</small><input readonly value="${esc(link)}" onclick="this.select()"></div>
      <label>Letter</label><textarea id="lt" rows="8">${esc(r.letter)}</textarea>
      <label>Signature</label><input id="sn" value="${esc(r.sign)}">
      <label>New passcode (leave empty to keep the current one)</label><input id="pc" inputmode="numeric" maxlength="4" placeholder="4 digits">
      <label>Photos</label><div id="ph" class="grid"></div>
      <label class="btn ghost sm">+ Add photos<input type="file" id="fp" accept="image/*" multiple hidden></label>
      <label>Songs</label><div id="sg"></div>
      <label class="btn ghost sm">+ Add songs<input type="file" id="fs" accept="audio/*" multiple hidden></label>
      <div class="row"><button class="btn" id="sv">Save</button><a class="btn ghost" target="_blank" href="${esc(prev)}">Preview</a></div>`);
    const draw=()=>{
      $('#ph').innerHTML=photos.map((u,i)=>`<div class="th"><img src="${esc(u)}" alt=""><button data-p="${i}" aria-label="Remove">×</button></div>`).join('')||'<em class="mut">No photos yet</em>';
      $('#sg').innerHTML=songs.map((s,i)=>`<div class="sr"><input data-t="${i}" value="${esc(s.title)}"><button data-s="${i}" aria-label="Remove">×</button></div>`).join('')||'<em class="mut">No songs yet</em>';
      $$('[data-p]').forEach(b=>b.onclick=()=>{photos.splice(+b.dataset.p,1);draw()});
      $$('[data-s]').forEach(b=>b.onclick=()=>{songs.splice(+b.dataset.s,1);draw()});
      $$('[data-t]').forEach(i=>i.oninput=()=>{songs[+i.dataset.t].title=i.value});
    };
    draw();
    const save=async()=>{
      const code=$('#pc').value.trim();
      if(code&&!/^\d{4}$/.test(code))return msg('Passcode must be 4 digits',1);
      const {error}=await sb.from('heart_sites').update({letter:$('#lt').value,sign:$('#sn').value,photos,songs,updated_at:new Date().toISOString()}).eq('slug',slug);
      if(error)return msg(error.message,1);
      if(code){const c=await sb.rpc('heart_set_code',{p_slug:slug,p_code:code});if(c.error)return msg(c.error.message,1);$('#pc').value=''}
      msg('Saved ✓');
    };
    const add=(sel,fn)=>$(sel).onchange=async e=>{
      const fl=[...e.target.files];e.target.value='';msg('Uploading…');
      try{for(const f of fl)fn(await Cloud.upload(f),f);draw();await save()}catch(x){msg(x.message||'Upload failed',1)}
    };
    add('#fp',u=>photos.push(u));
    add('#fs',(u,f)=>songs.push({title:f.name.replace(/\.[^.]+$/,''),artist:'',file:u}));
    $('#sv').onclick=save;$('#bk').onclick=list;
  }

  async function ownerButton(){
    if(!Cloud.slug||location.hash==='#studio')return;
    const {data:{session}}=await sb.auth.getSession();if(!session)return;
    const {data}=await sb.from('heart_sites').select('slug').eq('slug',Cloud.slug).maybeSingle();
    if(!data)return;
    const b=document.createElement('button');b.id='editbtn';b.textContent='✎ Edit';
    b.onclick=()=>{window.__editSlug=Cloud.slug;location.hash='#studio'};
    document.body.appendChild(b);
  }
  function show(){const eb=document.getElementById('editbtn');if(eb)eb.remove();document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));root.classList.add('on');route()}
  if(location.hash==='#studio')show();else ownerButton();
  window.addEventListener('hashchange',()=>{location.hash==='#studio'?show():location.reload()});
})();
