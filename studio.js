/* Edit mode (needs the site's edit password) and the hidden admin panel (#admin). */
(function(){
  if(!window.Cloud||!Cloud.enabled)return;
  const sb=Cloud.sb,root=document.getElementById('studio');
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const base=location.origin+location.pathname;
  const msg=(t,bad)=>{const m=$('#sm');if(m){m.textContent=t;m.className=bad?'bad':'ok'}};
  const shell=(h,who)=>{root.innerHTML='<div class="st"><div class="sth"><b>♥ Heart-Locked</b><span>'+esc(who||'')+'</span></div>'+h+'<p id="sm"></p></div>'};
  const show=()=>{document.querySelectorAll('.screen').forEach(s=>s.classList.remove('on'));root.classList.add('on');const b=document.getElementById('editbtn');if(b)b.remove()};

  /* small password dialog */
  function ask(title){
    return new Promise(res=>{
      const o=document.createElement('div');o.className='ov';
      o.innerHTML='<div class="md"><p>'+esc(title)+'</p><input type="password" id="pwx" autocomplete="off"><div class="row"><button class="btn sm" id="ok">OK</button><button class="btn sm ghost" id="no">Cancel</button></div></div>';
      document.body.appendChild(o);
      const i=o.querySelector('#pwx');i.focus();
      const done=v=>{o.remove();res(v)};
      o.querySelector('#ok').onclick=()=>done(i.value);
      o.querySelector('#no').onclick=()=>done(null);
      i.onkeydown=e=>{if(e.key==='Enter')done(i.value)};
    });
  }

  /* ---------- edit mode ---------- */
  function editButton(){
    if(!Cloud.slug)return;
    const b=document.createElement('button');b.id='editbtn';b.textContent='✎ Edit';
    b.onclick=async()=>{
      let t='Edit password';
      for(let k=0;k<3;k++){
        const p=await ask(t);if(p===null)return;
        const {data}=await sb.rpc('heart_get_edit',{p_slug:Cloud.slug,p_edit:p});
        if(data){Cloud.edit=p;return edit(data)}
        t='Wrong password — try again';
      }
    };
    document.body.appendChild(b);
  }
  function edit(r){
    const slug=Cloud.slug;let photos=[...(r.photos||[])],songs=[...(r.songs||[])];
    show();
    shell(`<button class="lnk" id="bk">← Back to the site</button><h2>${esc(slug)}</h2>
      <label>Letter</label><textarea id="lt" rows="8">${esc(r.letter)}</textarea>
      <label>Signature</label><input id="sn" value="${esc(r.sign)}">
      <label>New gift code (4 digits — leave empty to keep it)</label><input id="pc" inputmode="numeric" maxlength="4">
      <label>New edit password (6+ characters — leave empty to keep it)</label><input id="ne" type="password" autocomplete="new-password">
      <label>Photos — tap ★ to pick the cover (shown on the lock screen and in the music wheel)</label><div id="ph" class="grid"></div>
      <label class="btn ghost sm">+ Add photos<input type="file" id="fp" accept="image/*" multiple hidden></label>
      <label>Songs</label><div id="sg"></div>
      <label class="btn ghost sm">+ Add songs<input type="file" id="fs" accept="audio/*,.mp3,.mpeg,.mpg,.mpga,.mp2,.m4a,.m4b,.mp4,.aac,.wav,.ogg,.oga,.opus,.weba,.webm,.flac,.amr,.3ga,.aif,.aiff,.caf,.wma,.mid,.midi" multiple hidden></label>
      <div class="row"><button class="btn" id="sv">Save</button></div>`,'edit mode');
    const draw=()=>{
      $('#ph').innerHTML=photos.map((u,i)=>`<div class="th${i?'':' cv'}"><img src="${esc(u)}" alt=""><button data-p="${i}" aria-label="Remove">×</button>${i?`<button class="mk" data-m="${i}" aria-label="Use as cover photo">★</button>`:''}</div>`).join('')||'<em class="mut">No photos yet</em>';
      $('#sg').innerHTML=songs.map((s,i)=>`<div class="sr"><input data-t="${i}" value="${esc(s.title)}"><button data-s="${i}" aria-label="Remove">×</button></div>`).join('')||'<em class="mut">No songs yet</em>';
      $$('[data-p]').forEach(b=>b.onclick=()=>{photos.splice(+b.dataset.p,1);draw()});
      $$('[data-m]').forEach(b=>b.onclick=()=>{const p=photos.splice(+b.dataset.m,1)[0];photos.unshift(p);draw()});
      $$('[data-s]').forEach(b=>b.onclick=()=>{songs.splice(+b.dataset.s,1);draw()});
      $$('[data-t]').forEach(i=>i.oninput=()=>{songs[+i.dataset.t].title=i.value});
    };
    draw();
    const save=async()=>{
      const code=$('#pc').value.trim(),ne=$('#ne').value;
      if(code&&!/^\d{4}$/.test(code))return msg('Gift code must be 4 digits',1);
      if(ne&&ne.length<6)return msg('Edit password must be 6+ characters',1);
      const a=await sb.rpc('heart_save',{p_slug:slug,p_edit:Cloud.edit,p_patch:{letter:$('#lt').value,sign:$('#sn').value,photos,songs}});
      if(a.error||a.data!==true)return msg((a.error&&a.error.message)||'Could not save',1);
      if(code||ne){
        const b=await sb.rpc('heart_set_secrets',{p_slug:slug,p_edit:Cloud.edit,p_code:code||null,p_new_edit:ne||null});
        if(b.error||b.data!==true)return msg((b.error&&b.error.message)||'Could not update passwords',1);
        if(ne)Cloud.edit=ne;$('#pc').value='';$('#ne').value='';
      }
      msg('Saved ✓');
    };
    const add=(sel,fn)=>$(sel).onchange=async e=>{
      const fl=[...e.target.files];e.target.value='';msg('Uploading…');
      let bad='';for(const f of fl){try{fn(await Cloud.upload(f),f)}catch(x){bad=f.name+': '+(x.message||'Upload failed')}}
      draw();await save();if(bad)msg(bad,1)
    };
    add('#fp',u=>photos.push(u));
    add('#fs',(u,f)=>songs.push({title:f.name.replace(/\.[^.]+$/,''),artist:'',file:u}));
    $('#sv').onclick=save;
    $('#bk').onclick=()=>{location.href=location.pathname+location.search};
  }

  /* ---------- admin (hidden: add #admin to the main link) ---------- */
  async function admin(){
    show();shell('<p class="mut">Loading…</p>','admin');
    let t='Admin password';
    for(let k=0;k<3;k++){
      const p=await ask(t);if(p===null){location.hash='';return}
      const r=await sb.rpc('heart_admin_list',{p_admin:p});
      if(!r.error){Cloud.admin=p;return adminView(r.data||[])}
      t='Wrong password — try again';
    }
    location.hash='';
  }
  function adminView(list){
    shell(`<h2>Sites</h2>
      ${list.map(s=>`<div class="card"><b>${esc(s.slug)}</b>
        <div class="row"><a class="btn sm ghost" target="_blank" href="${base}?s=${esc(s.slug)}">Open</a>
        <button class="btn sm ghost" data-c="${esc(s.slug)}">Copy link</button>
        <button class="btn sm ghost" data-r="${esc(s.slug)}">Reset password</button>
        <button class="btn sm ghost" data-d="${esc(s.slug)}">Delete</button></div></div>`).join('')||'<p class="mut">No sites yet.</p>'}
      <h3>New site</h3>
      <input id="ns" placeholder="link name (letters, numbers, dashes)">
      <input id="nc" inputmode="numeric" maxlength="4" placeholder="gift code (4 digits)">
      <input id="ne" placeholder="edit password for the customer (6+ chars)">
      <button class="btn" id="mk">Create</button>`,'admin');
    const reload=async(m)=>{const r=await sb.rpc('heart_admin_list',{p_admin:Cloud.admin});adminView(r.data||[]);if(m)msg(m)};
    $$('[data-c]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(base+b.dataset.c).then(()=>msg('Link copied ✓')));
    $$('[data-d]').forEach(b=>b.onclick=async()=>{
      if(!confirm('Delete '+b.dataset.d+' for good?'))return;
      const r=await sb.rpc('heart_admin_delete',{p_admin:Cloud.admin,p_slug:b.dataset.d});
      r.error?msg(r.error.message,1):reload('Deleted');
    });
    $$('[data-r]').forEach(b=>b.onclick=async()=>{
      const p=await ask('New edit password for '+b.dataset.r+' (6+ chars)');if(!p)return;
      const r=await sb.rpc('heart_admin_reset',{p_admin:Cloud.admin,p_slug:b.dataset.r,p_code:null,p_edit:p});
      r.error?msg(r.error.message,1):msg('Edit password changed ✓');
    });
    $('#mk').onclick=async()=>{
      const s=$('#ns').value.trim().toLowerCase(),c=$('#nc').value.trim(),e=$('#ne').value;
      if(!/^[a-z0-9][a-z0-9-]{1,38}$/.test(s))return msg('Name: 2–39 letters, numbers or dashes',1);
      const r=await sb.rpc('heart_admin_create',{p_admin:Cloud.admin,p_slug:s,p_code:c,p_edit:e,p_letter:'Write your letter here…',p_sign:'Always yours'});
      r.error?msg(/duplicate|unique/i.test(r.error.message)?'That name is taken':r.error.message,1)
             :reload('Created ✓  Link: '+base+s+'  |  gift code: '+c+'  |  edit password: '+e);
    };
  }

  if(location.hash==='#admin')admin();else editButton();
  window.addEventListener('hashchange',()=>{location.hash==='#admin'?admin():location.reload()});
})();
