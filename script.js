const $=s=>document.querySelector(s);
const song=$('#song');

/* ================= MUSIC ================= */
let mode='none',ctx,master,playing=false,timer2,nextT,stepN=0;
const hz=m=>440*Math.pow(2,(m-69)/12);
const chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; // Am F C G
const penta=[72,74,76,79,81,84];
function initSynth(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=.9;master.connect(ctx.destination);
  const d=ctx.createDelay(1);d.delayTime.value=.36;
  const fb=ctx.createGain();fb.gain.value=.4;
  const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
  const wet=ctx.createGain();wet.gain.value=.45;
  d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(master);
  master.send=d;
}
function note(m,t,v,dur,type='triangle',att=.01){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=hz(m);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(v,t+att);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);g.connect(master.send);
  o.start(t);o.stop(t+dur+.1);
}
function sched(){
  while(nextT<ctx.currentTime+.8){
    const bar=Math.floor(stepN/8)%4,i=stepN%8,ch=chords[bar];
    note(ch[[0,1,2,1,2,1,2,1][i]]+12,nextT,.11,1.4);
    if(i===0){ch.forEach(m=>note(m,nextT,.035,3.8,'sine',1.1));note(ch[0]-12,nextT,.16,3.6,'sine',.05);}
    if(i===4)note(ch[0]-12,nextT,.09,1.6,'sine',.05);
    if(i%2===0&&Math.random()<.55)note(penta[Math.floor(Math.random()*penta.length)],nextT,.07,2,'sine',.02);
    nextT+=.43;stepN++;
  }
}
function startSynth(){
  if(!ctx)initSynth();
  mode='synth';ctx.resume();nextT=ctx.currentTime+.1;
  clearInterval(timer2);timer2=setInterval(sched,200);sched();
  playing=true;$('#music').classList.add('on');
}
function playSong(){
  if(mode==='synth'){ctx.resume();timer2=setInterval(sched,200);playing=true;$('#music').classList.add('on');return;}
  song.play().then(()=>{mode='mp3';playing=true;$('#music').classList.add('on');}).catch(startSynth);
}
function pauseSong(){
  if(mode==='synth'){clearInterval(timer2);ctx.suspend();}else song.pause();
  playing=false;$('#music').classList.remove('on');
}
$('#music').onclick=e=>{e.stopPropagation();playing?pauseSong():(mode==='synth'?(ctx.resume(),nextT=ctx.currentTime+.1,playSong()):playSong());};
$('#pick').onchange=e=>{const f=e.target.files[0];if(!f)return;
  if(ctx){clearInterval(timer2);ctx.suspend();}
  song.src=URL.createObjectURL(f);mode='none';playSong();};
$('#gateForm').onsubmit=e=>{e.preventDefault();
  const v=$('#nm').value.trim().toLowerCase();
  if(v==='sakshi'){$('#gate').remove();$('#site').classList.remove('hidden');playSong();burst(innerWidth/2,innerHeight/2,26);}
  else{const d=$('#deny');d.classList.remove('hidden');d.style.animation='none';d.offsetWidth;d.style.animation='shake .4s';$('#nm').select();}};

/* ================= 3D SCENE ================= */
const renderer=new THREE.WebGLRenderer({canvas:$('#bg'),alpha:true,antialias:true});
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);
camera.position.z=14;
function fit(){camera.position.z=Math.max(14,7.8/camera.aspect);}fit();
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));
scene.add(new THREE.AmbientLight(0xffb3d1,.55));
const l1=new THREE.PointLight(0xff3d7f,2.2,60);l1.position.set(6,6,10);scene.add(l1);
const l2=new THREE.PointLight(0xffd180,1.6,60);l2.position.set(-8,-4,8);scene.add(l2);

const sh=new THREE.Shape();
sh.moveTo(0,0);sh.bezierCurveTo(0,-.3,-.5,-.3,-.5,.1);sh.bezierCurveTo(-.5,.5,0,.7,0,1);
sh.bezierCurveTo(0,.7,.5,.5,.5,.1);sh.bezierCurveTo(.5,-.3,0,-.3,0,0);
const geo=new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:true,bevelSize:.09,bevelThickness:.09,bevelSegments:8,curveSegments:24});
geo.rotateZ(Math.PI);geo.center();

// Main hero heart
const hero=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0xff1f5a,metalness:.2,roughness:.12,clearcoat:1,clearcoatRoughness:.03,emissive:0x9a0030,emissiveIntensity:.65}));
hero.scale.set(6.4,6.4,6.4);hero.position.y=2.3;scene.add(hero);
const halo=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xff4081,transparent:true,opacity:.14,side:THREE.BackSide}));
halo.scale.set(7.2,7.2,7.2);halo.position.copy(hero.position);scene.add(halo);

// Glow sprite
const gc=document.createElement('canvas');gc.width=gc.height=256;
const gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,0,128,128,128);
gg.addColorStop(0,'rgba(255,60,120,.9)');gg.addColorStop(.4,'rgba(255,40,100,.35)');gg.addColorStop(1,'rgba(255,40,100,0)');
gx.fillStyle=gg;gx.fillRect(0,0,256,256);
const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(gc),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));
glow.scale.set(15,15,1);glow.position.set(0,2.3,-2);scene.add(glow);
const rings=[0,1,2].map(i=>{const r=new THREE.Mesh(new THREE.RingGeometry(.97,1,64),new THREE.MeshBasicMaterial({color:0xff80ab,transparent:true,opacity:0,side:THREE.DoubleSide}));r.userData.o=i/3;r.position.z=-1;scene.add(r);return r;});
// Orbiting mini hearts
const orbit=[];
for(let i=0;i<10;i++){
  const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:i%2?0xffd54f:0xff80ab,metalness:.4,roughness:.2,clearcoat:1}));
  m.scale.set(.9,.9,.9);m.userData={a:i/10*Math.PI*2,r:5.2+(i%3)*.5,s:.4+(i%4)*.1};
  scene.add(m);orbit.push(m);
}
// Sparkles
const N=700,pos=new Float32Array(N*3);
for(let i=0;i<N;i++){pos.set([(Math.random()-.5)*50,(Math.random()-.5)*34,(Math.random()-.5)*30],i*3);}
const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const sparkles=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffe0ec,size:.09,transparent:true,opacity:.85}));
scene.add(sparkles);
// Falling hearts
const falling=[];
const fcols=[0xff1744,0xff4081,0xf06292,0xffab91,0xce93d8];
for(let i=0;i<34;i++){
  const m=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:fcols[i%5],shininess:100}));
  m.position.set((Math.random()-.5)*34,(Math.random()-.5)*26,-4-Math.random()*10);
  const s=.5+Math.random()*.9;m.scale.set(s,s,s);
  m.userData={v:.006+Math.random()*.014,r:(Math.random()-.5)*.03};
  scene.add(m);falling.push(m);
}

let mx=0,my=0,dragY=0,dragX=0,drag=false,lx=0,ly=0;
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
  if(drag){dragY+=(e.clientX-lx)*.012;dragX+=(e.clientY-ly)*.012;lx=e.clientX;ly=e.clientY;}});
addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;});
addEventListener('pointerup',()=>drag=false);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;fit();camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

const clock=new THREE.Clock();
(function loop(){
  const t=clock.getElapsedTime();
  const beat=1+.09*Math.pow(Math.max(0,Math.sin(t*3.2)),6)+.05*Math.pow(Math.max(0,Math.sin(t*3.2-.9)),6);
  const sc=Math.max(.01,1-scrollY/(innerHeight*1.1));
  hero.scale.setScalar(6.4*beat*sc);halo.scale.setScalar(7.3*beat*sc*(1+.03*Math.sin(t*2)));
  if(!drag){dragY*=.93;dragX*=.93;}
  hero.position.y=2.3+scrollY*.012+Math.sin(t*1.2)*.12;halo.position.y=hero.position.y;glow.position.y=hero.position.y;
  glow.scale.setScalar(15*sc*(1+.06*Math.sin(t*3.2)));
  hero.rotation.y+=(Math.sin(t*.8)*.35+dragY-hero.rotation.y)*.08;
  hero.rotation.x+=(Math.sin(t*.6)*.06+dragX-hero.rotation.x)*.08;
  hero.rotation.z=Math.sin(t*1.1)*.03;
  halo.rotation.copy(hero.rotation);
  rings.forEach(r=>{const p=(t*.35+r.userData.o)%1;r.scale.setScalar((4+p*9)*sc);r.material.opacity=.45*(1-p);r.position.y=hero.position.y;});
  orbit.forEach(m=>{const u=m.userData,a=u.a+t*u.s;
    m.position.set(Math.cos(a)*u.r,hero.position.y+Math.sin(a*1.3)*1.4,Math.sin(a)*u.r*.6);
    m.rotation.y=a*2;m.scale.setScalar(.9*sc);});
  falling.forEach(m=>{m.rotation.y+=m.userData.r;m.position.y+=m.userData.v;if(m.position.y>14)m.position.y=-14;});
  sparkles.rotation.y=t*.02;sparkles.material.opacity=.6+.25*Math.sin(t*2);
  l1.position.x=Math.sin(t)*8;
  camera.position.x+=(mx*3-camera.position.x)*.04;camera.position.y+=(-my*2-camera.position.y)*.04;
  camera.lookAt(0,0,0);
  renderer.render(scene,camera);requestAnimationFrame(loop);
})();

/* ================= EFFECTS ================= */
function burst(x,y,n=8){
  for(let i=0;i<n;i++){
    const d=document.createElement('div');d.className='pop';
    d.textContent=['❤️','💖','💕','✨','🥰','💗'][Math.floor(Math.random()*6)];
    d.style.left=x+'px';d.style.top=y+'px';d.style.setProperty('--x',(Math.random()*260-130)+'px');
    document.body.appendChild(d);setTimeout(()=>d.remove(),1700);
  }
}
addEventListener('click',e=>burst(e.clientX,e.clientY));
document.querySelectorAll('.tilt').forEach(c=>{
  c.onpointermove=e=>{const r=c.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    c.style.transform=`rotateY(${x*28}deg) rotateX(${-y*28}deg) scale(1.05)`;};
  c.onpointerleave=()=>c.style.transform='';
});

/* ================= DAR-O-METER ================= */
let dark=false,fear=0,tm;
function setFear(){$('#fear').style.width=fear+'%';
  $('#fearTxt').textContent=`Dar-o-meter: ${fear}%`+(fear>=100?' 😱 "Mujhe darr lag raha hai!!"':'');}
$('#light').onclick=e=>{e.stopPropagation();dark=!dark;
  $('#night').classList.toggle('dark',dark);
  $('#light').textContent=dark?'💡 Light on karo':'🌙 Light band karo';
  $('#hold').classList.toggle('hidden',!dark);$('#ghost').classList.toggle('hidden',!dark);
  clearInterval(tm);
  if(dark){$('#holdMsg').classList.add('hidden');tm=setInterval(()=>{fear=Math.min(100,fear+7);setFear();},400);}
  else{fear=0;setFear();}};
$('#hold').onclick=e=>{e.stopPropagation();clearInterval(tm);fear=0;setFear();
  $('#holdMsg').classList.remove('hidden');$('#ghost').classList.add('hidden');burst(e.clientX,e.clientY,28);};

/* ================= COUNTER ================= */
function tick(){
  const d=new Date($('#date').value);const s=isNaN(d)?0:Math.max(0,Math.floor((Date.now()-d)/1000));
  $('#counter').innerHTML=`<div><b>${Math.floor(s/86400)}</b>din</div><div><b>${Math.floor(s%86400/3600)}</b>ghante</div><div><b>${Math.floor(s%3600/60)}</b>minute</div><div><b>${s%60}</b>second</div>`;
}
setInterval(tick,1000);tick();

/* ================= QUIZ ================= */
const qs=[
 {q:'Us raat Sakshi ne kya pakda tha?',o:['Mera haath 🤝','Bhoot ka haath','Chai ka cup'],a:0},
 {q:'Sakshi sabse zyada kisse darti hai?',o:['Andhere se 🌑','Maths se','Mujhse (kabhi kabhi 😜)'],a:0},
 {q:'Mujhe Sakshi me sabse zyada kya pasand hai?',o:['Uski smile 😊','Uska gussa','Sab kuch ❤️'],a:2}
];
let qi=0,score=0;
function showQ(){const box=$('#quiz');
  if(qi>=qs.length){box.innerHTML=`<h4>Score: ${score}/${qs.length} 🎉</h4><p>${score==3?'Perfect! Tum meri jaan ho 💖':'Koi baat nahi, main phir bhi pyaar karta rahunga 😘'}</p><button id="again">Dobara khelo</button>`;
    $('#again').onclick=()=>{qi=0;score=0;showQ();};return;}
  const q=qs[qi];box.innerHTML=`<h4>${q.q}</h4>`+q.o.map((t,i)=>`<button data-i="${i}">${t}</button>`).join('');
  box.querySelectorAll('button').forEach(b=>b.onclick=e=>{if(+b.dataset.i===q.a){score++;burst(e.clientX,e.clientY,10);}qi++;showQ();});}
showQ();

/* ================= PROPOSAL ================= */
const no=$('#no');
function run(e){e.stopPropagation();e.preventDefault();no.style.position='fixed';
  no.style.left=Math.random()*(innerWidth-110)+'px';no.style.top=Math.random()*(innerHeight-60)+'px';
  no.textContent=['Pakka? 🥺','Soch lo 😭','Haath nahi pakdogi?','Bhoot aa jayega 👻'][Math.floor(Math.random()*4)];}
no.onmouseenter=run;no.onclick=run;no.ontouchstart=run;
$('#yes').onclick=e=>{e.stopPropagation();burst(e.clientX,e.clientY,45);
  document.querySelector('.big').textContent='Yayyy! 🎉 Pata tha! Ab kabhi haath mat chhodna 🥰';
  orbit.forEach(m=>m.userData.s*=3);};

/* ================= LOVE LETTER ================= */
const letter=`Meri pyaari Sakshi,

Us raat jab andhera tha aur tumne darr ke mera haath pakda tha, tab mujhe laga ki duniya ka sabse bada bahadur main hi hoon 😄

Sach kahun toh bhoot se zyada khatarnak tum ho, kyunki tumne mera dil chura liya 💘

Chahe raat kitni bhi kaali ho, bas mera haath pakde rehna. Main hamesha tumhare saath hoon.

Hamesha tumhara ❤️`;
let opened=false;
$('#env').onclick=e=>{e.stopPropagation();if(opened)return;opened=true;
  $('#env').classList.add('open');burst(e.clientX,e.clientY,30);
  setTimeout(()=>{$('#paper').classList.remove('hidden');let i=0;
    const t=setInterval(()=>{$('#letter').textContent=letter.slice(0,++i);if(i>=letter.length)clearInterval(t);},50);},900);};
