
const CONFIG=window.GIFT_CONFIG;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let actx;function tick(f=660){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.08,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+.14);o.start();o.stop(actx.currentTime+.15)}catch(e){}}
function go(id){$$('.screen').forEach(s=>s.classList.remove('on'));$('#'+id).classList.add('on')}
$$('[data-go]').forEach(b=>b.onclick=()=>{tick(520);go(b.dataset.go);if(b.dataset.go==='menu'){$('#paper').style.display='none';$('#env-wrap').style.display='block'}});

/* lock */
const heart=$('#heart'),dots=$$('#dots i');let code='',state='idle';
const pad=$('#pad');
[...'123456789','⌫','0',''].forEach(k=>{const b=document.createElement('button');b.textContent=k;if(k==='⌫')b.className='del';if(!k)b.style.visibility='hidden';b.onclick=()=>press(k);pad.appendChild(b)});
heart.onclick=()=>{if(state!=='idle')return;tick();state='ask';heart.classList.add('up');$('#hint').style.display='none';
  setTimeout(()=>{$('#dots').style.display='flex';pad.style.display='grid'},700)};
function paint(){dots.forEach((d,i)=>d.classList.toggle('f',i<code.length))}
function press(k){if(state!=='ask')return;tick(k==='⌫'?420:660);
  if(k==='⌫'){code=code.slice(0,-1);return paint()}
  if(code.length>=4)return;code+=k;paint();
  if(code.length<4)return;
  state='wait';verify(code).then(ok=>{if(ok){state='break';tick(880);setTimeout(()=>tick(1100),150);
    $('#dots').style.display='none';pad.style.display='none';heart.classList.remove('up');heart.classList.add('go');
    setTimeout(()=>heart.classList.add('crack'),1500);
    setTimeout(()=>heart.classList.add('fall'),2200);
    setTimeout(()=>{heart.style.display='none';$('#open').style.display='block'},3600);
  }else{const d=$('#dots');d.classList.add('bad');setTimeout(()=>{d.classList.remove('bad');code='';paint();state='ask'},450)}})}
$('#open').onclick=()=>{tick(740);go('menu')};

/* letter */
$('#txt').textContent=CONFIG.letter;$('#sign').textContent=CONFIG.sign;
$('#env').onclick=()=>{tick(600);$('#env-wrap').style.display='none';$('#paper').style.display='block'};

/* photos */
const photos=[...CONFIG.photos];
function drawPhotos(){const w=$('#wall');w.innerHTML='';
  if(!photos.length){w.innerHTML='<div class="empty">No photos yet — tap “Add photos”.</div>';return}
  photos.forEach((src,i)=>{const d=document.createElement('div');d.className='pol';d.style.transform='rotate('+((i%2?1:-1)*(2+i%3*2))+'deg)';d.style.animationDelay=i*.08+'s';
    const im=new Image();im.src=src;im.alt='Memory '+(i+1);d.appendChild(im);w.appendChild(d)})}
$('#pin').onchange=e=>{const fl=[...e.target.files];e.target.value='';addFiles(fl,'photo').then(drawPhotos)};
drawPhotos();

/* music */
const songs=[...CONFIG.songs],au=new Audio();let cur=-1,rot=0,playing=false;
function drawWheel(){const w=$('#wheel');w.innerHTML='';$('#semp').style.display=songs.length?'none':'block';
  const R=w.clientWidth/2-38||110;
  songs.forEach((s,i)=>{const a=360*i/songs.length+rot,b=document.createElement('button');
    b.className='song'+(i===cur?' on':'');b.textContent=s.title;b.style.transform='rotate('+a+'deg) translateX('+R+'px) rotate('+-a+'deg)';
    b.onclick=()=>{if(!moved)play(i)};w.appendChild(b)})}
function play(i){cur=i;const s=songs[i];au.src=s.file;au.play().catch(()=>{});playing=true;
  $('#card').style.display='block';$('#st').textContent=s.title;$('#sa').textContent=s.artist||'';$('#pp').textContent='❚❚';drawWheel()}
let drag=false,lx=0,moved=false;const wheel=$('#wheel');
wheel.onpointerdown=e=>{drag=true;lx=e.clientX;moved=false};
window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx;if(Math.abs(dx)>2)moved=true;lx=e.clientX;rot+=dx*.5;
  $$('.song').forEach((b,i)=>{const a=360*i/songs.length+rot,R=wheel.clientWidth/2-38;b.style.transform='rotate('+a+'deg) translateX('+R+'px) rotate('+-a+'deg)'})});
window.addEventListener('pointerup',()=>{drag=false;setTimeout(()=>moved=false,50)});
$('#pp').onclick=()=>{if(cur<0)return songs.length&&play(0);if(playing){au.pause()}else{au.play()}playing=!playing;$('#pp').textContent=playing?'❚❚':'▶'};
$('#next').onclick=()=>songs.length&&play((cur+1)%songs.length);
$('#prev').onclick=()=>songs.length&&play((cur-1+songs.length)%songs.length);
au.ontimeupdate=()=>{if(au.duration)$('#seek').value=au.currentTime/au.duration*100};
au.onended=()=>$('#next').click();
$('#seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/100*au.duration};
$('#sin').onchange=e=>{const fl=[...e.target.files];e.target.value='';addFiles(fl,'song').then(drawWheel)};
new MutationObserver(()=>{if($('#music').classList.contains('on'))drawWheel();else{au.pause();playing=false;$('#pp').textContent='▶'}}).observe($('#music'),{attributes:true,attributeFilter:['class']});

/* ---- content + cloud ---- */
async function verify(c){
  if(Cloud.enabled){const r=await Cloud.unlock(c);if(r){applyContent(r);return true}return false}
  return c===CONFIG.passcode}
function applyContent(c){
  CONFIG.letter=c.letter||'';CONFIG.sign=c.sign||'';
  $('#txt').textContent=CONFIG.letter;$('#sign').textContent=CONFIG.sign;
  photos.length=0;photos.push(...(c.photos||[]));songs.length=0;songs.push(...(c.songs||[]));drawPhotos()}
async function addFiles(files,kind){
  for(const f of files){
    try{
      const url=Cloud.enabled?await Cloud.upload(f):URL.createObjectURL(f);
      if(kind==='photo')photos.push(url);else songs.push({title:f.name.replace(/\.[^.]+$/,''),artist:'',file:url});
    }catch(e){alert('Upload failed: '+e.message)}}
  if(Cloud.enabled){try{await Cloud.save({photos,songs})}catch(e){alert('Could not save changes')}}}
if(Cloud.enabled){document.body.classList.add('cloud');Cloud.startEdit().then(ok=>{if(ok)document.body.classList.add('edit')})}
