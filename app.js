
const CONFIG=window.GIFT_CONFIG;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
let actx;function tick(f=660){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume();const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.08,actx.currentTime);g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+.14);o.start();o.stop(actx.currentTime+.15)}catch(e){}}
function go(id){$$('.screen').forEach(s=>s.classList.remove('on'));$('#'+id).classList.add('on')}
$$('[data-go]').forEach(b=>b.onclick=()=>{tick(520);go(b.dataset.go);if(b.dataset.go==='menu'){$('#paper').style.display='none';$('#env-wrap').style.display='block'}});

/* lock */
const heart=$('#heart'),dots=$$('#dots i');let code='',state='idle';
const pad=$('#pad');
/* browsers only allow sound after a tap: the first tap on the heart "unlocks" the player with a silent clip,
   so the first song can start by itself once the code is right */
const SIL='data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';let unlocked=false;
function unlock(){if(unlocked)return;unlocked=true;try{au.src=SIL;au.play().catch(()=>{})}catch(e){}}
[...'123456789','⌫','0',''].forEach(k=>{const b=document.createElement('button');b.textContent=k;if(k==='⌫')b.className='del';if(!k)b.style.visibility='hidden';b.onclick=()=>press(k);pad.appendChild(b)});
heart.onclick=()=>{if(state!=='idle')return;tick();unlock();state='ask';heart.classList.add('up');$('#hint').style.display='none';
  setTimeout(()=>{$('#dots').style.display='flex';pad.style.display='grid'},700)};
function paint(){dots.forEach((d,i)=>d.classList.toggle('f',i<code.length))}
function press(k){if(state!=='ask')return;unlock();tick(k==='⌫'?420:660);
  if(k==='⌫'){code=code.slice(0,-1);return paint()}
  if(code.length>=4)return;code+=k;paint();
  if(code.length<4)return;
  state='wait';verify(code).then(ok=>{if(ok){state='break';tick(880);if(songs.length)play(0);setTimeout(()=>tick(1100),150);
    $('#dots').style.display='none';pad.style.display='none';heart.classList.remove('up');heart.classList.add('go');
    setTimeout(()=>heart.classList.add('crack'),1500);
    setTimeout(()=>heart.classList.add('fall'),2200);
    setTimeout(()=>{heart.style.display='none';$('#open').style.display='block'},3600);
  }else{const d=$('#dots');d.classList.add('bad');setTimeout(()=>{d.classList.remove('bad');code='';paint();state='ask'},450)}})}
$('#open').onclick=()=>{tick(740);if(songs.length&&!playing)play(cur<0?0:cur);go('menu')};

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

/* cover photo: the first photo (or config.couplePhoto) shows next to the lock code and in the middle of the music wheel */
let preCover='';
const css=u=>'url("'+String(u).replace(/["\\\n]/g,'')+'")';
function cover(){return photos[0]||preCover||CONFIG.couplePhoto||''}
function paintCover(){const u=cover(),w=$('#wheel'),l=$('#lockpic');
  w.classList.toggle('haspic',!!u);w.style.setProperty('--pic',u?css(u):'none');
  l.classList.toggle('nopic',!u);l.style.backgroundImage=u?css(u):''}
paintCover();
if(Cloud.enabled&&Cloud.slug&&!cover())Cloud.cover().then(u=>{if(u){preCover=u;paintCover()}}).catch(()=>{});

/* music */
const songs=[...CONFIG.songs],au=new Audio();let cur=-1,rot=0,playing=false;
function drawWheel(){paintCover();const w=$('#wheel');w.innerHTML='';$('#semp').style.display=songs.length?'none':'block';
  const R=w.clientWidth/2-38||110;
  songs.forEach((s,i)=>{const a=360*i/songs.length+rot,b=document.createElement('button');
    b.className='song'+(i===cur?' on':'');b.textContent=s.title;b.style.transform='rotate('+a+'deg) translateX('+R+'px) rotate('+-a+'deg)';
    b.onclick=()=>{if(!moved)play(i)};w.appendChild(b)})}
function play(i){cur=i;const s=songs[i];au.src=s.file;playing=true;au.play().catch(()=>{playing=false;$('#pp').textContent='▶'});
  $('#card').style.display='block';$('#st').textContent=s.title;$('#sa').textContent=s.artist||'';$('#pp').textContent='❚❚';if($('#music').classList.contains('on'))drawWheel()}
let drag=false,lx=0,moved=false;const wheel=$('#wheel');
wheel.onpointerdown=e=>{drag=true;lx=e.clientX;moved=false};
window.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-lx;if(Math.abs(dx)>2)moved=true;lx=e.clientX;rot+=dx*.5;
  $$('.song').forEach((b,i)=>{const a=360*i/songs.length+rot,R=wheel.clientWidth/2-38;b.style.transform='rotate('+a+'deg) translateX('+R+'px) rotate('+-a+'deg)'})});
window.addEventListener('pointerup',()=>{drag=false;setTimeout(()=>moved=false,50)});
$('#pp').onclick=()=>{if(cur<0)return songs.length&&play(0);if(playing){au.pause()}else{au.play()}playing=!playing;$('#pp').textContent=playing?'❚❚':'▶'};
$('#next').onclick=()=>songs.length&&play((cur+1)%songs.length);
$('#prev').onclick=()=>songs.length&&play((cur-1+songs.length)%songs.length);
au.ontimeupdate=()=>{if(au.duration)$('#seek').value=au.currentTime/au.duration*100};
au.onended=()=>{if(cur>=0)$('#next').click()};
$('#seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/100*au.duration};
$('#sin').onchange=e=>{const fl=[...e.target.files];e.target.value='';addFiles(fl,'song').then(drawWheel)};
new MutationObserver(()=>{if($('#music').classList.contains('on')){drawWheel();$('#pp').textContent=playing?'❚❚':'▶'}}).observe($('#music'),{attributes:true,attributeFilter:['class']});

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
if(Cloud.enabled)document.body.classList.add('cloud');

/* ---- Breakout Hearts: tap the kitty on the menu ---- */
(function(){
const cv=$('#cv'),x=cv.getContext('2d'),msg=$('#gmsg'),EM=['❤️','🧡','💛','💚','💙','💜'];
let W,H,pad,ball,bricks=[],lives=0,score=0,run=false,raf=0;const keys={};
const IMG=CONFIG.catImage?Object.assign(new Image(),{src:CONFIG.catImage}):null;
function catFace(cx,cy,r){
  const g=x.createRadialGradient(cx-r*.2,cy-r*.3,r*.1,cx,cy,r*1.2);g.addColorStop(0,'#f9c690');g.addColorStop(.65,'#ea9d58');g.addColorStop(1,'#c97832');
  /* ears */
  [-1,1].forEach(s=>{
    x.fillStyle='#e5914d';x.beginPath();x.moveTo(cx+s*r*.98,cy-r*.1);x.lineTo(cx+s*r*.72,cy-r*1.4);x.lineTo(cx+s*r*.05,cy-r*.85);x.closePath();x.fill();
    x.fillStyle='#d98a8a';x.beginPath();x.moveTo(cx+s*r*.8,cy-r*.3);x.lineTo(cx+s*r*.68,cy-r*1.1);x.lineTo(cx+s*r*.28,cy-r*.8);x.closePath();x.fill()});
  /* head */
  x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,r,r*.95,0,0,7);x.fill();
  /* stripes */
  x.strokeStyle='rgba(154,79,31,.65)';x.lineWidth=Math.max(1,r*.09);x.lineCap='round';
  x.beginPath();x.moveTo(cx,cy-r*.9);x.lineTo(cx,cy-r*.55);x.moveTo(cx-r*.28,cy-r*.85);x.lineTo(cx-r*.17,cy-r*.55);x.moveTo(cx+r*.28,cy-r*.85);x.lineTo(cx+r*.17,cy-r*.55);
  [-1,1].forEach(s=>{x.moveTo(cx+s*r*.98,cy+r*.05);x.lineTo(cx+s*r*.66,cy+r*.12);x.moveTo(cx+s*r*.96,cy+r*.3);x.lineTo(cx+s*r*.68,cy+r*.34)});x.stroke();
  /* muzzle */
  x.fillStyle='#fff3e0';x.beginPath();x.ellipse(cx,cy+r*.38,r*.42,r*.3,0,0,7);x.fill();
  /* eyes */
  [-1,1].forEach(s=>{const ex=cx+s*r*.38,ey=cy-r*.05;
    x.fillStyle='#2a1c14';x.beginPath();x.ellipse(ex,ey,r*.27,r*.19,s*-.15,0,7);x.fill();
    const ig=x.createRadialGradient(ex,ey,0,ex,ey,r*.25);ig.addColorStop(0,'#e9ef7a');ig.addColorStop(.6,'#9fc03a');ig.addColorStop(1,'#4c7a1c');
    x.fillStyle=ig;x.beginPath();x.ellipse(ex,ey,r*.23,r*.16,s*-.15,0,7);x.fill();
    x.fillStyle='#120b08';x.beginPath();x.ellipse(ex,ey,r*.06,r*.15,0,0,7);x.fill();
    x.fillStyle='#fff';x.beginPath();x.arc(ex+r*.07,ey-r*.06,r*.045,0,7);x.fill()});
  /* nose + mouth */
  x.fillStyle='#d97f80';x.beginPath();x.moveTo(cx-r*.11,cy+r*.2);x.quadraticCurveTo(cx,cy+r*.15,cx+r*.11,cy+r*.2);x.quadraticCurveTo(cx+r*.08,cy+r*.34,cx,cy+r*.36);x.quadraticCurveTo(cx-r*.08,cy+r*.34,cx-r*.11,cy+r*.2);x.fill();
  x.strokeStyle='#5a3a2a';x.lineWidth=Math.max(1,r*.04);x.beginPath();x.moveTo(cx,cy+r*.36);x.lineTo(cx,cy+r*.45);x.moveTo(cx,cy+r*.45);x.quadraticCurveTo(cx-r*.1,cy+r*.58,cx-r*.25,cy+r*.5);x.moveTo(cx,cy+r*.45);x.quadraticCurveTo(cx+r*.1,cy+r*.58,cx+r*.25,cy+r*.5);x.stroke();
  /* whiskers */
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=Math.max(1,r*.03);x.beginPath();
  [-1,1].forEach(s=>{[[.2,.4,.9,.33],[.22,.46,.95,.48],[.2,.52,.88,.62]].forEach(w=>{x.moveTo(cx+s*r*w[0],cy+r*w[1]);x.lineTo(cx+s*r*w[2]*1.05,cy+r*w[3])})});x.stroke()}
function ui(){$('#gs').textContent=score+' pts';$('#gl').textContent='❤️'.repeat(lives)}
function serve(){ball={r:W*.03,x:W/2,y:pad.y-W*.03-4,vx:W*.0075*(Math.random()<.5?-1:1),vy:-W*.011}}
function reset(){
  const w=Math.min(360,innerWidth*.92,innerHeight*.74*360/520);
  W=cv.width=Math.round(w);H=cv.height=Math.round(w*520/360);cv.style.width=W+'px';cv.style.height=H+'px';
  pad={w:W*.28,h:12,x:W*.36,y:H-40};serve();bricks=[];
  const cw=(W-20)/6,ch=H*.07;
  for(let r=0;r<5;r++)for(let c=0;c<6;c++)bricks.push({x:10+c*cw,y:50+r*ch,w:cw,h:ch,e:EM[r%6],a:true});
  lives=5;score=0;ui()}
function say(t,s){msg.innerHTML='<div style="font-size:44px">'+t+'</div><div>'+s+'</div>';msg.style.display='flex'}
function draw(){
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fff5f5');g.addColorStop(1,'#fce7f3');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.textAlign='center';x.textBaseline='middle';
  bricks.forEach(b=>{if(!b.a)return;x.font=Math.round(b.h*.72)+'px serif';x.fillText(b.e,b.x+b.w/2,b.y+b.h/2)});
  x.fillStyle='#fb7185';x.beginPath();if(x.roundRect)x.roundRect(pad.x,pad.y,pad.w,pad.h,6);else x.rect(pad.x,pad.y,pad.w,pad.h);x.fill();
  const R=ball.r*1.25;
  if(IMG&&IMG.complete&&IMG.naturalWidth){x.save();x.beginPath();x.arc(ball.x,ball.y,R,0,7);x.clip();x.drawImage(IMG,ball.x-R,ball.y-R,R*2,R*2);x.restore()}else catFace(ball.x,ball.y,R)}
function step(){
  if(keys.ArrowLeft)pad.x-=W*.022;if(keys.ArrowRight)pad.x+=W*.022;
  pad.x=Math.max(0,Math.min(W-pad.w,pad.x));
  ball.x+=ball.vx;ball.y+=ball.vy;
  if(ball.x<ball.r){ball.x=ball.r;ball.vx=Math.abs(ball.vx)}
  if(ball.x>W-ball.r){ball.x=W-ball.r;ball.vx=-Math.abs(ball.vx)}
  if(ball.y<ball.r){ball.y=ball.r;ball.vy=Math.abs(ball.vy)}
  if(ball.vy>0&&ball.y+ball.r>=pad.y&&ball.y<=pad.y+pad.h&&ball.x>=pad.x-ball.r&&ball.x<=pad.x+pad.w+ball.r){
    ball.y=pad.y-ball.r;ball.vy=-Math.abs(ball.vy);ball.vx=(ball.x-(pad.x+pad.w/2))/(pad.w/2)*W*.011;tick(500)}
  for(const b of bricks){if(!b.a)continue;
    const dx=Math.abs(ball.x-(b.x+b.w/2))-b.w/2,dy=Math.abs(ball.y-(b.y+b.h/2))-b.h/2;
    if(dx<ball.r&&dy<ball.r){b.a=false;if(dx>dy)ball.vx*=-1;else ball.vy*=-1;score+=100;ui();tick(880);break}}
  if(ball.y-ball.r>H){lives--;ui();tick(300);if(lives<=0){run=false;say('💔','Game over — tap to try again')}else serve()}
  else if(bricks.every(b=>!b.a)){run=false;say('🏆','You won! Tap to play again')}}
function loop(){if(!run)return;step();draw();if(run)raf=requestAnimationFrame(loop)}
msg.onpointerdown=()=>{if(run)return;if(lives<=0||bricks.every(b=>!b.a))reset();msg.style.display='none';run=true;raf=requestAnimationFrame(loop)};
cv.onpointermove=e=>{const r=cv.getBoundingClientRect();pad.x=Math.max(0,Math.min(W-pad.w,(e.clientX-r.left)*(W/r.width)-pad.w/2))};
window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){keys[e.key]=true;if($('#game').classList.contains('on'))e.preventDefault()}});
window.addEventListener('keyup',e=>{keys[e.key]=false});
$('#cat').onclick=()=>{tick(520);go('game');reset();draw();say('😺','Tap to start · drag to move')};
new MutationObserver(()=>{if(!$('#game').classList.contains('on')){run=false;cancelAnimationFrame(raf)}}).observe($('#game'),{attributes:true,attributeFilter:['class']});
})();

if(CONFIG.catImage){const b=$('#cat');if(b)b.innerHTML='<img src="'+CONFIG.catImage+'" alt="kitty">'}

/* main link without a site name stays closed */
if(Cloud.enabled&&!Cloud.slug&&location.hash!=='#admin')go('closed');
