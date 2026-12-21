(function(){
'use strict';

// ======================================================
//  CONFIG: edite os textos aqui
// ======================================================
const CONFIG = {
  nome: 'Carmen Maria',
  tituloFinal: 'VOCÊ DOMINOU O MUNDO',
  mensagem: '(ou parte dele)',
  assinatura: 'Te amo eternamente, mãe!!',
};

const ROUNDS = [
  {nome:'Segunda-feira Brava', fim:'Segunda-feira vencida', hp:115,  interval:3.6, tell:0.95, dmg:1, lions:[{acc:'monday', mane:0x6e4a7e}]},
  {nome:'Fatura',              fim:'Fatura paga',           hp:140, interval:3.4, tell:0.9,  dmg:1, lions:[{acc:'bill', mane:0x3f8a4a}]},
  {nome:'Casa pra Cuidar',     fim:'Casa em ordem',         event:'coturno', hp:155, interval:3.2, tell:0.85, dmg:1, lions:[{acc:'house', mane:0xb5652a}]},
  {nome:'Escritório',          fim:'Expediente encerrado',  hp:175, interval:3.0, tell:0.8,  dmg:1, lions:[{acc:'office', mane:0x6e5a48}]},
  {nome:'Fernanda & Fran',     fim:'Fernanda e Fran vencidas', hp:215, interval:4.0, tell:0.85, dmg:1, lions:[{acc:'fernanda', mane:0xe0a040, label:'Fernanda'},{acc:'fran', mane:0x3a2418, label:'Fran'}]},
  {nome:'Stênio',              fim:'Stênio vencido',        hp:275, interval:3.4, tell:1.0,  dmg:2, lions:[{acc:'stenio', mane:0x8a4020, fat:true, scale:1.3}]},
  {nome:'O Leão',              fim:'O Leão foi domado',     hp:325, interval:3.3, tell:1.0,  dmg:2, lions:[{acc:'rei', mane:0x8a3a10, bigMane:true, scale:1.2}]},
];

// Ordem em que a família entra no time: a rodada 1 é só ela, depois chega um por rodada (rodadas 2 a 6). O chefão final é com todo mundo.
const POWERS = [
  {id:'caio', key:'1', nome:'Caio', acao:'Abraço do filho',  icon:'🤗', desc:'+1 coração', chega:'O Caio chegou pra ajudar!', fala:'Quando os corações estiverem acabando, chama o Caio: o abraço dele devolve 1 coração.'},
  {id:'pipe', key:'2', nome:'Pipe', acao:'De guarda',        icon:'🛡️', desc:'bloqueia 1 ataque', chega:'A Pipe entrou pro time!', fala:'A Pipe fica de guarda e segura o próximo bote do leão. Use quando a barra laranja estiver enchendo.'},
  {id:'duff', key:'3', nome:'Duff', acao:'Energia laranja',  icon:'⚡', desc:'petições em dobro por 8s', chega:'O Duff entrou pro time!', fala:'Com a energia laranja do Duff, cada petição tira o dobro de vida do leão por 8 segundos.'},
  {id:'zoom', key:'4', nome:'Zoom', acao:'Olhar atento',     icon:'👀', desc:'recarga rápida por 8s', chega:'A Zoom entrou pro time!', fala:'A Zoom fica de olho e deixa a recarga das petições bem mais rápida por 8 segundos.'},
  {id:'ozzy', key:'5', nome:'Ozzy', acao:'Olhão arregalado', icon:'😳', desc:'leão paralisado por 4s', chega:'O Ozzy entrou pro time!', fala:'O olhão arregalado do Ozzy assusta o leão: ele fica paralisado por 4 segundos e cancela o bote.'},
];

const DMG = {perfect:28, good:15, weak:5};

// ======================================================
//  Render básico
// ======================================================
const $ = (id)=>document.getElementById(id);
const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 1.25));
renderer.setSize(innerWidth, innerHeight);
$('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth/innerHeight, 0.1, 120);
camera.position.set(0, 4, 12);
const camLook = new THREE.Vector3(0, 1.2, 0);
let camMode = 'title';

scene.add(new THREE.HemisphereLight(0xfff4f0, 0x8a6a60, 0.55));
scene.add(new THREE.AmbientLight(0xffffff, 0.12));
const sunL = new THREE.DirectionalLight(0xffffff, 0.7); sunL.position.set(4, 9, 7); scene.add(sunL);

const v3 = (x,y,z)=>new THREE.Vector3(x,y,z);
const tmp = new THREE.Vector3();
const easeIO = (k)=>k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const easeOut = (k)=>1-Math.pow(1-k,3);
let seed = 11;
function rnd(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

// ======================================================
//  Texturas desenhadas em canvas
// ======================================================
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; const cx=c.getContext('2d',{willReadFrequently:true}); draw(cx,w,h);
  const src=cx.getImageData(0,0,w,h).data, d=new Uint8Array(w*h*4), row=w*4;
  for(let y=0;y<h;y++) d.set(src.subarray(y*row,(y+1)*row),(h-1-y)*row);
  const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat); t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t; }
function drawRose(c,x,y,r,col,dark){ col=col||'#c8102e'; dark=dark||'#6e0716'; c.save(); c.translate(x,y);
  c.fillStyle=col; c.beginPath(); c.arc(0,0,r,0,Math.PI*2); c.fill();
  c.strokeStyle=dark; c.lineWidth=Math.max(1.5,r*0.13); c.lineCap='round'; c.beginPath();
  for(let a=0;a<Math.PI*6;a+=0.15){ const rr=r*0.92*(1-a/(Math.PI*6)); c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr); }
  c.stroke(); c.restore(); }
function drawLeaf(c,x,y,len,ang,col){ c.save(); c.translate(x,y); c.rotate(ang); c.fillStyle=col||'#2f7a45'; c.beginPath(); c.ellipse(len/2,0,len/2,len/4.5,0,0,Math.PI*2); c.fill(); c.strokeStyle='#1d4a2a'; c.lineWidth=1.5; c.beginPath(); c.moveTo(0,0); c.lineTo(len,0); c.stroke(); c.restore(); }
function drawVine(c,p){ c.strokeStyle='#2a2626'; c.lineWidth=2.4; c.lineCap='round'; c.beginPath(); c.moveTo(p[0],p[1]); c.bezierCurveTo(p[2],p[3],p[4],p[5],p[6],p[7]); c.stroke(); }
function rr(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function heartPath(c,x,y,s){ c.beginPath(); c.moveTo(x,y+s*0.25); c.bezierCurveTo(x,y,x-s*0.55,y-s*0.05,x-s*0.55,y+s*0.3); c.bezierCurveTo(x-s*0.55,y+s*0.6,x-s*0.1,y+s*0.75,x,y+s); c.bezierCurveTo(x+s*0.1,y+s*0.75,x+s*0.55,y+s*0.6,x+s*0.55,y+s*0.3); c.bezierCurveTo(x+s*0.55,y-s*0.05,x,y,x,y+s*0.25); c.fill(); }

const SKIN='#f3cdb0';
const chestTex = canvasTex(1024,192,(c,w,h)=>{ c.fillStyle=SKIN; c.fillRect(0,0,w,h);
  c.save(); c.translate(-70,0);
  drawVine(c,[250,10,320,80,280,130,350,190]); drawVine(c,[320,0,400,60,360,120,440,180]);
  drawVine(c,[400,20,450,70,490,40,540,90]); drawVine(c,[270,100,220,140,260,170,220,192]);
  drawLeaf(c,320,70,34,-0.6); drawLeaf(c,380,130,30,0.5); drawLeaf(c,440,60,28,-1.2); drawLeaf(c,270,150,26,2.4); drawLeaf(c,490,110,24,0.2);
  drawRose(c,350,110,40); drawRose(c,430,70,30,'#d8344e'); drawRose(c,290,58,22,'#b30d29'); drawRose(c,485,145,20,'#e04a62');
  c.restore();
  // decote de um ombro so: linha diagonal, alta no ombro esquerdo dela, baixa embaixo do braco direito
  const cut=(u)=>h*(0.62-0.75*Math.cos(2*Math.PI*(u-0.75)));
  c.fillStyle='#c8102e'; c.beginPath(); c.moveTo(0,h+2); for(let x=0;x<=w;x+=8) c.lineTo(x,cut(x/w)); c.lineTo(w,h+2); c.closePath(); c.fill();
  c.strokeStyle='#96091f'; c.lineWidth=12; c.beginPath(); for(let x=0;x<=w;x+=8) c.lineTo(x,cut(x/w)); c.stroke();
});
const stubbleTex = canvasTex(512,256,(c,w,h)=>{
  c.clearRect(0,0,w,h);
  const alpha=(x,y)=>{ const v=y/h, u=x/w; const top=Math.min(1,Math.max(0,(v-0.08)/0.35)); const side=Math.min(1,Math.min(u,1-u)/0.18); return top*side; };
  const img=c.getImageData(0,0,w,h), d=img.data;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=(y*w+x)*4, a=alpha(x,y); d[i]=74; d[i+1]=52; d[i+2]=42; d[i+3]=Math.round(a*48); }
  c.putImageData(img,0,0);
  let sd=9; const r=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  c.lineCap='round'; c.lineWidth=1.6;
  for(let k=0;k<5200;k++){ const x=r()*w, y=r()*h, a=alpha(x,y); if(r()>a) continue;
    c.strokeStyle=`rgba(52,34,26,${0.25+r()*0.25})`; const an=Math.PI/2+(r()-0.5)*0.8, L=2+r()*3;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(an)*L,y+Math.sin(an)*L); c.stroke(); }
});
const armTex = canvasTex(256,256,(c,w,h)=>{ c.fillStyle=SKIN; c.fillRect(0,0,w,h);
  drawVine(c,[40,0,90,60,40,120,80,200]); drawLeaf(c,70,90,40,0.6); drawRose(c,110,140,36);
  drawLeaf(c,150,60,34,-0.8); drawRose(c,170,80,24,'#d8344e'); drawVine(c,[150,120,190,160,170,210,200,256]); drawRose(c,60,210,22,'#b30d29');
});
const stripeTex = canvasTex(256,128,(c,w,h)=>{ c.fillStyle='#eea04a'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(205,118,45,0.75)'; c.lineWidth=6; c.lineCap='round';
  for(const x of [20,44,68,188,212,236]){ c.beginPath(); c.moveTo(x,4); c.quadraticCurveTo(x+6,22,x-2,44); c.stroke(); } });
const texExcl = canvasTex(128,128,(c)=>{ c.fillStyle='#e01b3c'; c.beginPath(); c.arc(64,64,56,0,7); c.fill(); c.strokeStyle='#fff'; c.lineWidth=7; c.stroke(); c.fillStyle='#fff'; c.font='bold 90px Arial'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('!',64,70); });
const texStar = canvasTex(64,64,(c)=>{ c.fillStyle='#ffd84a'; c.beginPath(); for(let i=0;i<10;i++){ const r=i%2?13:30, a=-Math.PI/2+i*Math.PI/5; c.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r); } c.closePath(); c.fill(); c.strokeStyle='#c78a00'; c.lineWidth=2; c.stroke(); });
const texSpark = canvasTex(64,64,(c)=>{ const g=c.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(0.3,'rgba(255,230,120,0.9)'); g.addColorStop(1,'rgba(255,200,60,0)'); c.fillStyle=g; c.fillRect(0,0,64,64); });
const texHeart = canvasTex(64,64,(c)=>{ c.fillStyle='#e8173f'; heartPath(c,32,12,44); });
const texGlow = canvasTex(128,128,(c)=>{ const g=c.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,240,180,0.85)'); g.addColorStop(1,'rgba(255,220,120,0)'); c.fillStyle=g; c.fillRect(0,0,128,128); });
const billTex = canvasTex(256,320,(c,w,h)=>{ c.fillStyle='#fffdf6'; c.fillRect(0,0,w,h); c.fillStyle='#c8102e'; c.fillRect(0,0,w,58);
  c.fillStyle='#fff'; c.font='bold 40px Arial'; c.textAlign='center'; c.fillText('FATURA',w/2,43);
  c.fillStyle='#c9c9c9'; for(let i=0;i<5;i++) c.fillRect(24,80+i*26,w-48-(i%2)*50,10);
  c.fillStyle='#222'; c.font='bold 34px Arial'; c.fillText('R$ 1.987,43',w/2,236);
  c.save(); c.translate(w/2,286); c.rotate(-0.12); c.strokeStyle='#c8102e'; c.lineWidth=4; c.strokeRect(-95,-26,190,46); c.fillStyle='#c8102e'; c.font='bold 26px Arial'; c.fillText('VENCE HOJE',0,7); c.restore(); });
const apronTex = canvasTex(256,256,(c,w,h)=>{ c.fillStyle='#fff8f0'; rr(c,8,8,w-16,h-16,40); c.fill(); c.strokeStyle='#c8102e'; c.lineWidth=10; c.stroke();
  c.fillStyle='#e8173f'; for(let y=40;y<h-30;y+=60) for(let x=40;x<w-30;x+=60) heartPath(c,x+((y/60)%2)*20,y,26);
  c.fillStyle='#fde0e4'; rr(c,70,150,116,70,14); c.fill(); c.strokeStyle='#c8102e'; c.lineWidth=5; c.stroke(); });
const glowRed = canvasTex(128,128,(c)=>{ const g=c.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,120,150,0.55)'); g.addColorStop(1,'rgba(255,120,150,0)'); c.fillStyle=g; c.fillRect(0,0,128,128); });

function labelSprite(text){
  const t = canvasTex(512,128,(c,w,h)=>{ c.font='bold 46px Trebuchet MS, Arial'; const tw=Math.min(w-8, c.measureText(text).width+56); const x=(w-tw)/2;
    c.fillStyle='rgba(43,18,22,0.9)'; rr(c,x,14,tw,h-28,40); c.fill(); c.strokeStyle='#f0c050'; c.lineWidth=5; c.stroke();
    c.fillStyle='#fff'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(text,w/2,h/2+3); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map:t, depthTest:false, transparent:true}));
  s.scale.set(2.2,0.55,1); s.renderOrder=10; return s;
}

// ======================================================
//  Materiais e geometrias
// ======================================================
const grad = (()=>{ const d=new Uint8Array([120,120,120,255, 190,190,190,255, 245,245,245,255]); const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat); t.minFilter=THREE.NearestFilter; t.magFilter=THREE.NearestFilter; t.generateMipmaps=false; t.needsUpdate=true; return t; })();
const gradSoft = (()=>{ const d=new Uint8Array([228,228,228,255, 242,242,242,255, 252,252,252,255]); const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat); t.minFilter=THREE.NearestFilter; t.magFilter=THREE.NearestFilter; t.generateMipmaps=false; t.needsUpdate=true; return t; })();
const matCache = {};
function T(color, extra){
  if(!extra){ if(!matCache[color]) matCache[color]=new THREE.MeshToonMaterial({color, gradientMap:grad}); return matCache[color]; }
  return new THREE.MeshToonMaterial(Object.assign({color, gradientMap:grad}, extra));
}
const SPH = new THREE.SphereGeometry(1,18,14);
const BOX = new THREE.BoxGeometry(1,1,1);
const CONE = new THREE.ConeGeometry(1,1,10);
const WHISK = new THREE.CylinderGeometry(0.003,0.003,0.17,4);
const capCache = {};
function cap(r,l){ const k=r+'_'+l; return capCache[k]||(capCache[k]=new THREE.CapsuleGeometry(r,l,4,10)); }
function add(p,geo,mat,x,y,z){ const m=new THREE.Mesh(geo,mat); m.position.set(x||0,y||0,z||0); p.add(m); return m; }
function sph(p,mat,x,y,z,rx,ry,rz){ const m=add(p,SPH,mat,x,y,z); m.scale.set(rx, ry===undefined?rx:ry, rz===undefined?rx:rz); return m; }
const blobMat = new THREE.MeshBasicMaterial({color:0x5a2030, transparent:true, opacity:0.2, depthWrite:false});
const blobGeo = new THREE.CircleGeometry(1,24);
function blob(p,r){ const m=new THREE.Mesh(blobGeo,blobMat); m.rotation.x=-Math.PI/2; m.position.y=0.035; m.scale.set(r,r,r); p.add(m); return m; }

// ======================================================
//  Personagens
// ======================================================
function buildMom(){
  const g = new THREE.Group();
  const skin=T(0xf3cdb0), dress=T(0xc8102e), dressD=T(0x96091f), hair=T(0x2b1a12), gold=T(0xf2c454,{emissive:0x3a2600}),
        shoe=T(0x7a0718), dark=T(0x2a1810), white=T(0xffffff), lip=T(0xc23345), blush=T(0xf29a9a);
  blob(g,0.55);
  for(const s of [-1,1]){ add(g,cap(0.085,0.12),skin,s*0.12,0.18,0); sph(g,shoe,s*0.12,0.06,0.05,0.1,0.065,0.15); }
  add(g,new THREE.CylinderGeometry(0.25,0.44,0.56,28),dress,0,0.52,0);
  const hem=add(g,new THREE.TorusGeometry(0.44,0.035,6,40),dressD,0,0.25,0); hem.rotation.x=Math.PI/2;
  add(g,new THREE.CylinderGeometry(0.235,0.25,0.12,28),dress,0,0.86,0);
    add(g,new THREE.CylinderGeometry(0.14,0.24,0.2,40,1,false,Math.PI,Math.PI*2),T(0xffffff,{map:chestTex}),0,1.02,0);
  const strap=add(g,cap(0.045,0.1),dress,0.19,1.1,0.0); strap.rotation.z=-0.55;
  sph(g,dressD,0.215,1.16,0.0,0.05,0.035,0.06);
  // cabeça grande (estilo Animal Crossing)
  const head=new THREE.Group(); head.position.set(0,1.48,0); head.scale.setScalar(1.55); g.add(head);
  sph(head,new THREE.MeshToonMaterial({color:0xf3cdb0, gradientMap:gradSoft}),0,0,0,0.26,0.25,0.24);
  for(const s of [-1,1]){
    sph(head,dark,s*0.09,0.01,0.212,0.03,0.04,0.025);
    sph(head,white,s*0.09+0.011,0.026,0.232,0.009,0.011,0.006);
    const br=add(head,BOX,dark,s*0.092,0.078,0.224); br.scale.set(0.08,0.018,0.016); br.rotation.z=s*0.38; // sobrancelha brava
    sph(head,blush,s*0.15,-0.06,0.19,0.05,0.03,0.02);
    sph(head,gold,s*0.255,-0.09,0.0,0.028);
  }
  const smile=add(head,new THREE.TorusGeometry(0.04,0.012,8,16,Math.PI),lip,0,-0.085,0.222); smile.rotation.z=Math.PI; smile.rotation.x=-0.2;
  // cabelo: risca lateral, franja varrida pro lado e ondas suaves (sem cachos fechados)
  const capH=add(head,new THREE.SphereGeometry(0.285,28,16,0,Math.PI*2,0,Math.PI*0.42),hair,0,0.03,-0.02); capH.rotation.set(-0.38,0,0.22);
  sph(head,hair,0,0.0,-0.08,0.275,0.26,0.24);
  for(const [x,y,z,rx,ry,rz,ang] of [[0.07,0.2,0.17,0.1,0.06,0.07,0.35],[-0.04,0.17,0.2,0.12,0.06,0.07,0.5],[-0.15,0.12,0.18,0.1,0.06,0.07,0.95],[-0.22,0.03,0.12,0.06,0.09,0.07,0.2],[0.19,0.13,0.15,0.07,0.06,0.06,-0.5]]){
    const m=sph(head,hair,x,y,z,rx,ry,rz); m.rotation.z=ang; }
  for(let i=0;i<13;i++){
    const a=-Math.PI*0.42+i*(Math.PI*1.08/12); // lado da tatuagem com o cabelo pra tras
    for(let k=0;k<4;k++){
      const R=0.255+k*0.022, y=-0.01-k*0.125, w=Math.sin(k*1.4+i*0.9)*0.014, sx=0.078-k*0.004;
      const m=sph(head,hair,Math.sin(a)*R+Math.cos(a)*w, y, -Math.cos(a)*R+Math.sin(a)*w-0.02, sx,0.1,0.068); m.rotation.y=-a;
    }
  }
  function arm(s, upperMat){
    const p=new THREE.Group(); p.position.set(s*0.25,0.98,0); p.rotation.z=s*0.3; g.add(p);
    sph(p,skin,0,0,0,0.08);
    add(p,cap(0.075,0.16),upperMat,0,-0.13,0);
    p.userData.hand=sph(p,skin,0,-0.3,0,0.08);
    p.userData.base=p.rotation.clone();
    return p;
  }
  const armL=arm(-1, T(0xffffff,{map:armTex})), armR=arm(1, skin);
  g.userData={head, armL, armR, throwT:-1, hurtT:0};
  return g;
}

function buildCaio(){
  const g=new THREE.Group();
  const skin=T(0xf0c6a6), shirt=T(0x1d1d24), jeans=T(0x33415e), hairC=T(0x241812), 
        dark=T(0x2e1c12), white=T(0xffffff), silver=T(0xd9dbe3,{emissive:0x202020}), pierc=T(0xf2f4fa,{emissive:0x6a6a70}), shoe=T(0x2b2b2b);
  blob(g,0.5);
  for(const s of [-1,1]){ add(g,cap(0.1,0.14),jeans,s*0.13,0.24,0); sph(g,shoe,s*0.13,0.06,0.05,0.12,0.075,0.17); add(g,new THREE.CylinderGeometry(0.105,0.11,0.17,12),shoe,s*0.13,0.14,0); const lace=add(g,BOX,T(0x555555),s*0.13,0.16,0.1); lace.scale.set(0.06,0.12,0.02); }
  add(g,new THREE.CylinderGeometry(0.27,0.3,0.6,22),shirt,0,0.6,0);
  sph(g,shirt,0,0.9,0,0.29,0.1,0.22);
  const ch=add(g,new THREE.TorusGeometry(0.16,0.009,6,24),silver,0,0.93,0.03); ch.rotation.x=Math.PI/2+0.5;
  const arms=[];
  for(const s of [-1,1]){
    const p=new THREE.Group(); p.position.set(s*0.3,0.86,0); p.rotation.z=s*0.3; g.add(p);
    sph(p,shirt,0,0,0,0.1);
    add(p,cap(0.085,0.06),shirt,0,-0.08,0);
    add(p,cap(0.07,0.1),skin,0,-0.2,0);
    sph(p,skin,0,-0.31,0,0.08);
    p.userData.base=p.rotation.clone(); arms.push(p);
  }
  const head=new THREE.Group(); head.position.set(0,1.35,0); head.scale.setScalar(1.55); g.add(head);
  sph(head,new THREE.MeshToonMaterial({color:0xf0c6a6, gradientMap:gradSoft}),0,0,0,0.25,0.245,0.235);
  for(const s of [-1,1]){
    sph(head,dark,s*0.088,0.01,0.205,0.028,0.036,0.022);
    sph(head,white,s*0.088+0.01,0.024,0.224,0.008,0.01,0.006);
    const br=add(head,BOX,hairC,s*0.088,0.08,0.213); br.scale.set(0.08,0.018,0.018); br.rotation.z=-s*0.08;
    sph(head,T(0xf0a8a0),s*0.15,-0.05,0.18,0.045,0.026,0.02);
  }
  // barba por fazer: casca fina na parte de baixo do rosto, com sombra suave e risquinhos (sem faixa marcada)
  const stub=add(head,new THREE.SphereGeometry(1,32,12,Math.PI*0.1,Math.PI*0.8,Math.PI*0.56,Math.PI*0.36),
    new THREE.MeshToonMaterial({map:stubbleTex, transparent:true, depthWrite:false, gradientMap:gradSoft}),0,0,0.002);
  stub.scale.set(0.2535,0.2485,0.2385);
  // sorriso no mesmo estilo e altura do da mae, em preto
  const m=add(head,new THREE.TorusGeometry(0.04,0.012,8,16,Math.PI),T(0x1a1210),0,-0.085,0.217); m.rotation.z=Math.PI; m.rotation.x=-0.2;
  // piercing na sobrancelha direita dele (barbell: bolinha em cima e embaixo)
  sph(head,pierc,-0.138,0.078,0.198,0.014); sph(head,pierc,-0.146,0.036,0.198,0.014);
  // cabelo: calota mais pra tras e linha da testa irregular feita de cachos, sem borda reta
  const hc=add(head,new THREE.SphereGeometry(0.262,22,14,0,Math.PI*2,0,Math.PI*0.5),hairC,0,0.03,-0.02); hc.rotation.x=-0.5;
  sph(head,hairC,0,-0.04,-0.08,0.26,0.27,0.22);
  seed=7;
  for(let i=0;i<15;i++){
    const a=-1.25+i*(2.5/14), jit=(rnd()-0.5)*0.035;
    const y=0.15+Math.cos(a*1.1)*0.045-Math.abs(a)*0.03+jit, r=0.27;
    const s=0.052+rnd()*0.026;
    sph(head,hairC,Math.sin(a)*r,y,Math.cos(a)*r*0.86-0.01,s,s*0.95,s);
  }
  seed=42;
  for(let i=0;i<170;i++){
    const th=rnd()*Math.PI*2, zz=rnd()*2-1, r=Math.sqrt(1-zz*zz);
    const v=v3(r*Math.cos(th), zz, r*Math.sin(th));
    if(v.y<-0.95) continue;
    if(v.z>0.25 && v.y<0.55 && Math.abs(v.x)<0.8) continue; // rosto livre
    if(v.y<-0.15 && v.z>-0.05 && Math.abs(v.x)<0.85) continue; // nada na bochecha/queixo
    const R=0.27+rnd()*0.08, s=0.055+rnd()*0.035;
    const drop = v.y<0.1 ? 0.06 : 0; // cachos de baixo descem mais: cabelo mais longo
    sph(head,hairC,v.x*R*1.04,v.y*R+0.02-drop,v.z*R,s,s*1.1,s);
  }
  g.userData={head, armL:arms[0], armR:arms[1], act:null};
  return g;
}

function buildCat(o){
  const g=new THREE.Group();
  const bm=o.bodyMat||T(o.body), white=T(0xf6f2ea), pink=T(0xf09aa0), black=T(0x0e0e0e);
  blob(g,0.33);
  sph(g,bm,0,0.3,-0.03,0.23,0.3,0.23);
  if(o.chest) sph(g,white,0,0.36,0.13,0.12,0.19,0.1);
  if(o.bib) sph(g,white,0,0.3,0.1,0.17,0.24,0.14);
  if(o.spots){ sph(g,white,-0.07,0.41,0.17,0.05,0.035,0.035); }
  for(const s of [-1,1]){
    sph(g,bm,s*0.14,0.14,-0.02,0.12,0.13,0.17);
    add(g,cap(0.048,0.2),bm,s*0.075,0.15,0.13);
    sph(g,o.paws?white:bm,s*0.075,0.03,0.17,0.055,0.04,0.065);
  }
  const tail=add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0,0.08,-0.22),v3(0.18,0.04,-0.3),v3(0.32,0.1,-0.12),v3(0.3,0.26,0.06)]),20,0.04,8),bm);
  sph(g,bm,0.3,0.26,0.06,0.041); // ponta do rabo fechada (toda da cor do gato)
  const head=new THREE.Group(); head.position.set(0,0.68,0.04); g.add(head);
  sph(head,bm,0,0,0,0.2,0.175,0.17);
  for(const s of [-1,1]){
    sph(head,bm,s*0.08,-0.05,0.07,0.1,0.08,0.08);
    const ear=add(head,CONE,bm,s*0.12,0.15,-0.01); ear.scale.set(0.075,0.14,0.05); ear.rotation.z=-s*0.35;
    const ein=add(head,CONE,pink,s*0.118,0.14,0.014); ein.scale.set(0.045,0.09,0.02); ein.rotation.z=-s*0.35;
    for(const k of [0,1]){ const w=add(head,WHISK,T(0xdedede),s*0.13,-0.06-k*0.025,0.13); w.rotation.z=Math.PI/2+s*(k?-0.12:0.1); }
  }
  if(o.muzzle) for(const s of [-1,1]) sph(head,white,s*0.035,-0.065,0.14,0.045,0.035,0.035);
  sph(head,pink,0,-0.03,0.165,0.018,0.013,0.012);
  if(o.halfStache){ sph(head,black,-0.02,-0.078,0.172,0.05,0.019,0.02); sph(head,black,0.035,-0.095,0.165,0.014,0.012,0.012); }
  if(o.blaze){ sph(head,white,0,0.075,0.148,0.022,0.075,0.03); sph(head,white,0,0.0,0.16,0.04,0.05,0.03); }
  const es=o.eyeScale||1, eyeMat=T(o.eyes,{}), eyes=[];
  for(const s of [-1,1]){
    const eg=new THREE.Group(); eg.position.set(s*0.075,0.025,0.135+(es-1)*0.05); head.add(eg);
    sph(eg,eyeMat,0,0,0,0.042*es,0.046*es,0.03*es);
    sph(eg,black,0,0,0.026*es,0.012*es,0.034*es,0.01*es);
    sph(eg,white,0.012*es,0.016*es,0.03*es,0.008*es);
    eyes.push(eg);
  }
  head.scale.setScalar(1.22); head.position.y=0.7;
  g.scale.setScalar(o.size||1);
  g.userData={head, eyes, eyeMat, tail, act:null};
  return g;
}

function buildDog(){
  const g=new THREE.Group();
  const bk=T(0x1c1612), tan=T(0xd09456), white=T(0xf4ede2), pink=T(0xef8a96), brown=T(0x24140a), mouthM=T(0x5a2a2a);
  blob(g,0.3);
  sph(g,bk,0,0.32,-0.04,0.19,0.29,0.2);
  sph(g,white,0,0.38,0.11,0.1,0.17,0.09); sph(g,tan,0,0.52,0.1,0.08,0.05,0.07);
  for(const s of [-1,1]){
    sph(g,bk,s*0.12,0.13,-0.05,0.1,0.11,0.15);
    add(g,cap(0.042,0.24),bk,s*0.07,0.17,0.09);
    sph(g,tan,s*0.07,0.03,0.13,0.05,0.035,0.06);
  }
  add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(0,0.12,-0.22),v3(0,0.2,-0.38),v3(0.05,0.38,-0.42),v3(0.1,0.5,-0.33)]),16,0.045,8),bk);
  sph(g,tan,0.1,0.51,-0.32,0.05,0.07,0.05);
  const head=new THREE.Group(); head.position.set(0,0.7,0.04); g.add(head);
  sph(head,bk,0,0.01,0,0.17,0.16,0.16);
  sph(head,tan,0,-0.06,0.12,0.085,0.06,0.09);
  for(const s of [-1,1]){
    const eg=new THREE.Group(); eg.position.set(s*0.065,0.03,0.135); head.add(eg);
    sph(eg,brown,0,0,0,0.04,0.045,0.026); sph(eg,white,0.014,0.016,0.022,0.013); sph(eg,white,-0.01,-0.012,0.023,0.006);
    sph(head,tan,s*0.068,0.095,0.138,0.026,0.017,0.012);
  }
  sph(head,T(0x0a0a0a),0,-0.035,0.21,0.03,0.022,0.02);
  const sm=add(head,new THREE.TorusGeometry(0.03,0.008,6,12,Math.PI),mouthM,0,-0.085,0.195); sm.rotation.z=Math.PI;
  sph(head,pink,0,-0.115,0.19,0.022,0.014,0.02);
  const ears=[];
  for(const s of [-1,1]){
    const ep=new THREE.Group(); ep.position.set(s*0.15,0.06,-0.01); head.add(ep);
    sph(ep,bk,0,-0.11,0,0.06,0.15,0.09); sph(ep,bk,s*0.015,-0.23,0,0.055,0.055,0.075);
    ep.rotation.z=s*0.12; ears.push(ep);
  }
  g.userData={head, ears, act:null};
  return g;
}

function buildGuto(){
  const g=buildCat({body:0x121212, chest:true, bib:true, blaze:true, muzzle:true, paws:true, eyes:0xb9c27a, halfStache:true});
  const halo=add(g,new THREE.TorusGeometry(0.17,0.025,8,28),T(0xffd84a,{emissive:0xffb000,emissiveIntensity:0.7}),0,1.1,0.02); halo.rotation.x=Math.PI/2-0.2;
  const wingMat=T(0xffffff,{side:THREE.DoubleSide, emissive:0x3a3a3a}), wingMat2=T(0xe9ecff,{side:THREE.DoubleSide, emissive:0x2a2a3a});
  function wingShape(sc){
    const P=[[0.6,0.32],[0.55,0.15],[0.46,0.02],[0.35,-0.09],[0.22,-0.16],[0.08,-0.15]].map(p=>[p[0]*sc,p[1]*sc]);
    const sh=new THREE.Shape(); sh.moveTo(0,0.06*sc);
    sh.bezierCurveTo(0.12*sc,0.4*sc,0.42*sc,0.48*sc,P[0][0],P[0][1]);
    for(let i=0;i<P.length-1;i++){ const a=P[i], b=P[i+1], dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy);
      sh.quadraticCurveTo((a[0]+b[0])/2-dy/L*0.07*sc,(a[1]+b[1])/2+dx/L*0.07*sc,b[0],b[1]); }
    sh.quadraticCurveTo(0.0,-0.1*sc,0,0.06*sc);
    return new THREE.ShapeGeometry(sh,12);
  }
  const wg=wingShape(1), wg2=wingShape(0.68), wings=[];
  for(const s of [-1,1]){
    const p=new THREE.Group(); p.position.set(s*0.1,0.45,-0.18); g.add(p);
    const w=new THREE.Mesh(wg,wingMat); w.scale.set(s,1,1); p.add(w);
    const w2=new THREE.Mesh(wg2,wingMat2); w2.scale.set(s,1,1); w2.position.set(s*0.02,0.06,0.01); p.add(w2);
    wings.push(p);
  }
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:texGlow, depthWrite:false, transparent:true})); glow.scale.set(1.9,1.9,1); glow.position.set(0,0.5,-0.3); g.add(glow);
  g.children[0].visible=false; // sem sombra no céu
  g.userData.wings=wings; g.userData.halo=halo;
  return g;
}

function buildChinelo(){
  // petição: maço de folhas com fita vermelha e selo dourado
  const g=new THREE.Group(); const paper=T(0xfffdf6), paper2=T(0xf1ece0);
  const a=add(g,BOX,paper,0,0,0); a.scale.set(0.24,0.05,0.32);
  const b=add(g,BOX,paper2,0.015,-0.03,0.01); b.scale.set(0.24,0.02,0.32); b.rotation.y=0.08;
  for(let i=0;i<4;i++){ const l=add(g,BOX,T(0x9a9a9a),-0.01,0.027,-0.09+i*0.05); l.scale.set(0.16,0.004,0.012); }
  const r=add(g,BOX,T(0xc8102e),0,0,0.07); r.scale.set(0.25,0.055,0.035);
  const seal=add(g,new THREE.CylinderGeometry(0.05,0.05,0.015,18),T(0xf2c454,{emissive:0x3a2600}),0.06,0.03,0.07);
  g.scale.setScalar(1.7); g.visible=false; return g;
}

function buildLion(o){
  const root=new THREE.Group(), g=new THREE.Group(); root.add(g);
  const mats=[]; const M=(c)=>{ const m=T(c,{}); mats.push(m); return m; };
  const body=M(o.body||0xe3ad4f), belly=M(0xf7e0ab), mane=M(o.mane||0xa0521d), dark=M(0x2a1a10), white=M(0xffffff),
        nose=M(0x4a2214), mouth=M(o.acc==='fernanda'?0xd83b7d:o.acc==='fran'?0xc0122e:0x6a1520), pink=M(0xe79aa0);
  const fat=!!o.fat, f=fat?1.5:1, lx=fat?1.25:1;
  blob(g,0.55*f);
  for(const s of [-1,1]){ add(g,cap(0.11,0.25),body,s*0.2*lx,0.3,0); sph(g,body,s*0.2*lx,0.08,0.08,0.13,0.08,0.18); }
  const ty=fat?0.95:0.88, ry=fat?0.56:0.5;
  sph(g,body,0,ty,0,0.38*f,ry,0.34*f);
  sph(g,belly,0,ty-0.05,0.12*f,0.26*f,ry*0.68,0.24*f);
  const shY=ty+ry*0.64;
  const arms=[];
  for(const s of [-1,1]){
    const p=new THREE.Group(); p.position.set(s*0.36*f,shY,0.02); g.add(p);
    add(p,cap(0.095,0.32),body,0,-0.22,0); sph(p,body,0,-0.46,0,0.12); sph(p,belly,0,-0.5,0.06,0.07,0.06,0.06);
    for(let k=-1;k<=1;k++){ const cl=add(p,CONE,white,k*0.045,-0.58,0.04); cl.scale.set(0.02,0.05,0.02); cl.rotation.x=Math.PI; }
    p.rotation.set(-1.1,0,s*0.35); p.userData.base=p.rotation.clone(); arms.push(p);
  }
  const head=new THREE.Group(); head.position.set(0,shY+0.48,0.04); head.scale.setScalar(1.25); g.add(head);
  sph(head,mane,0,0.02,-0.12,0.42,0.42,0.2);
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; sph(head,mane,Math.cos(a)*0.32,Math.sin(a)*0.32+0.02,-0.05,0.14,0.14,0.13); }
  if(o.bigMane){ // juba enorme do chefão
    sph(head,mane,0,0.0,-0.18,0.62,0.6,0.22);
    for(let i=0;i<22;i++){ const a=i/22*Math.PI*2, r=0.5+(i%2)*0.07; sph(head,mane,Math.cos(a)*r,Math.sin(a)*r,-0.1,0.17,0.17,0.15); }
    for(let i=0;i<12;i++){ const a=(i+0.5)/12*Math.PI*2; sph(head,M(0xb5561c),Math.cos(a)*0.4,Math.sin(a)*0.4,-0.01,0.11,0.11,0.1); }
  }
  sph(head,body,0,0,0,0.3,0.28,0.26);
  for(const s of [-1,1]){
    sph(head,body,s*0.2,0.25,-0.02,0.08,0.08,0.05); sph(head,pink,s*0.2,0.25,0.02,0.045,0.045,0.02);
    sph(head,belly,s*0.07,-0.1,0.2,0.09,0.07,0.07);
    sph(head,white,s*0.1,0.06,0.215,0.058,0.064,0.035); sph(head,dark,s*0.1,0.05,0.248,0.026,0.032,0.012);
    const br=add(head,BOX,dark,s*0.1,0.145,0.25); br.scale.set(0.13,0.032,0.03); br.rotation.z=s*0.35;
    const fang=add(head,CONE,white,s*0.035,-0.19,0.25); fang.scale.set(0.018,0.045,0.018); fang.rotation.x=Math.PI;
  }
  sph(head,belly,0,-0.17,0.17,0.08,0.06,0.06);
  sph(head,mouth,0,-0.17,0.222,0.065,0.03,0.025);
  sph(head,nose,0,-0.04,0.27,0.055,0.035,0.035);
  const tc=new THREE.CatmullRomCurve3([v3(0,0.5,-0.28*f),v3(0.15,0.35,-0.55*lx),v3(0.4,0.5,-0.6*lx),v3(0.5,0.85,-0.45*lx)]);
  add(g,new THREE.TubeGeometry(tc,20,0.045,8),body); sph(g,mane,0.5,0.88,-0.45*lx,0.09,0.12,0.09);

  const A=o.acc;
  if(A==='rei'){
    const gold=M(0xf0c040), crown=new THREE.Group(); crown.position.set(0,0.34,0); head.add(crown);
    add(crown,new THREE.CylinderGeometry(0.17,0.16,0.08,16),gold);
    for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; const sp=add(crown,CONE,gold,Math.sin(a)*0.15,0.09,Math.cos(a)*0.15); sp.scale.set(0.045,0.11,0.045); sph(crown,M(0xc8102e),Math.sin(a)*0.15,0.16,Math.cos(a)*0.15,0.022); }
  } else if(A==='monday'){
    const ck=new THREE.Group(); ck.position.set(0.06,0.38,0.02); ck.rotation.z=-0.2; head.add(ck);
    const cb=add(ck,new THREE.CylinderGeometry(0.13,0.13,0.08,20),M(0xd62839)); cb.rotation.x=Math.PI/2;
    const face=add(ck,new THREE.CylinderGeometry(0.105,0.105,0.01,20),white,0,0,0.042); face.rotation.x=Math.PI/2;
    const h1=add(ck,BOX,dark,0,0.03,0.05); h1.scale.set(0.012,0.07,0.006);
    const h2=add(ck,BOX,dark,0.025,0,0.05); h2.scale.set(0.05,0.012,0.006);
    for(const s of [-1,1]){ sph(ck,M(0xf0c050),s*0.09,0.11,0,0.05,0.04,0.04); sph(head,M(0x8a5a8a),s*0.1,-0.02,0.232,0.05,0.018,0.02); }
  } else if(A==='bill'){
    const p=add(g,new THREE.PlaneGeometry(0.4,0.5),new THREE.MeshBasicMaterial({map:billTex, side:THREE.DoubleSide}),0.42,shY-0.12,0.52); p.rotation.set(-0.1,0.25,0.08);
  } else if(A==='house'){
    const base=add(head,BOX,M(0xfff3e0),0,0.33,0); base.scale.set(0.42,0.15,0.42);
    const door=add(head,BOX,M(0x8a4a2a),0,0.31,0.212); door.scale.set(0.08,0.11,0.01);
    const roof=add(head,new THREE.ConeGeometry(0.38,0.3,4),M(0xa8432c),0,0.55,0); roof.rotation.y=Math.PI/4;
    const chim=add(head,BOX,M(0x7a3020),0.13,0.6,0); chim.scale.set(0.06,0.14,0.06);
    const stick=add(g,new THREE.CylinderGeometry(0.022,0.022,1.35,8),M(0x9a6a3a),-0.52,0.88,0.42); stick.rotation.z=0.15;
    add(g,new THREE.ConeGeometry(0.14,0.28,10),M(0xe8c060),-0.42,0.2,0.42);
    add(g,new THREE.PlaneGeometry(0.42,0.46),new THREE.MeshBasicMaterial({map:apronTex, transparent:true}),0,ty-0.12,0.37);
  } else if(A==='office'){
    for(const s of [-1,1]){ add(head,new THREE.TorusGeometry(0.075,0.012,6,18),dark,s*0.1,0.06,0.262); }
    const bridge=add(head,BOX,dark,0,0.07,0.27); bridge.scale.set(0.06,0.012,0.012);
    const blue=M(0x1f3a8a);
    sph(g,blue,0,shY-0.02,0.27,0.045,0.04,0.03);
    const tie=add(g,BOX,blue,0,shY-0.2,0.33); tie.scale.set(0.08,0.3,0.02); tie.rotation.x=-0.15;
    const tip=add(g,BOX,blue,0,shY-0.36,0.35); tip.scale.set(0.057,0.057,0.02); tip.rotation.set(-0.15,0,Math.PI/4);
    for(const s of [-1,1]){ const col=add(g,BOX,white,s*0.07,shY+0.02,0.25); col.scale.set(0.1,0.05,0.04); col.rotation.z=s*0.5; }
    const papers=new THREE.Group(); papers.position.set(-0.45,shY-0.35,0.45); g.add(papers);
    for(let i=0;i<4;i++){ const pp=add(papers,BOX,white,0,i*0.03,0); pp.scale.set(0.3,0.02,0.22); pp.rotation.y=i*0.12; }
  } else if(A==='fernanda'){
    const bowM=M(0xff5fa0), bow=new THREE.Group(); bow.position.set(0.24,0.3,0.06); bow.rotation.z=-0.4; head.add(bow);
    for(const s of [-1,1]){ const c=add(bow,CONE,bowM,s*0.08,0,0); c.scale.set(0.07,0.14,0.05); c.rotation.z=s*Math.PI/2; }
    sph(bow,bowM,0,0,0,0.04);
    for(const s of [-1,1]) for(const k of [0,1]){ const l=add(head,BOX,dark,s*(0.15+k*0.02),0.1+k*0.015,0.23); l.scale.set(0.03,0.008,0.008); l.rotation.z=s*(0.5+k*0.3); }
  } else if(A==='fran'){
    for(const s of [-1,1]){ const e=add(head,new THREE.TorusGeometry(0.065,0.012,6,20),M(0xf2c454),s*0.29,-0.15,0.02); e.rotation.y=Math.PI/2; }
    const fl=new THREE.Group(); fl.position.set(-0.24,0.3,0.06); head.add(fl); const fm=M(0x9b3fd1);
    for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; sph(fl,fm,Math.cos(a)*0.05,Math.sin(a)*0.05,0,0.04); } sph(fl,M(0xf2c454),0,0,0.02,0.03);
  } else if(A==='stenio'){
    const goldM=M(0xf2c454); goldM.emissive.setHex(0x3a2600);
    add(head,new THREE.CylinderGeometry(0.17,0.17,0.12,18,1,true),goldM,0,0.36,0).material.side=THREE.DoubleSide;
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; const c=add(head,CONE,goldM,Math.cos(a)*0.17,0.46,Math.sin(a)*0.17); c.scale.set(0.035,0.09,0.035); }
    sph(head,M(0xd0103a),0,0.36,0.17,0.03);
    const cx=new THREE.Group(); cx.position.set(0.55,shY-0.32,0.5); cx.rotation.z=-0.3; g.add(cx);
    const dough=M(0xd98a3a); const cc=add(cx,CONE,dough,0,0.1,0); cc.scale.set(0.09,0.18,0.09); sph(cx,dough,0,0,0,0.095);
  }

  const labY=shY+1.5+(o.acc==='fran'?0.45:0)+(o.bigMane?0.45:0);
  const lab=labelSprite(o.label); lab.position.set(0,labY,0); root.add(lab);
  const bar=new THREE.Group(); bar.position.set(0,labY-0.36,0); root.add(bar);
  const hbg=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.2),new THREE.MeshBasicMaterial({color:0x2b1216, depthTest:false, transparent:true, opacity:0.85})); hbg.renderOrder=10; bar.add(hbg);
  const hg=new THREE.PlaneGeometry(1.22,0.13); hg.translate(0.61,0,0);
  const hpFill=new THREE.Mesh(hg,new THREE.MeshBasicMaterial({color:0xe8173f, depthTest:false, transparent:true})); hpFill.position.set(-0.61,0,0.001); hpFill.renderOrder=11; bar.add(hpFill);
  const bbg=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.12),new THREE.MeshBasicMaterial({color:0x2b1216, depthTest:false, transparent:true, opacity:0.85})); bbg.position.y=-0.17; bbg.renderOrder=10; bar.add(bbg);
  const fg=new THREE.PlaneGeometry(1.22,0.06); fg.translate(0.61,0,0);
  const fill=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xffa030, depthTest:false, transparent:true})); fill.position.set(-0.61,-0.17,0.001); fill.renderOrder=11; bar.add(fill);
  const ex=new THREE.Sprite(new THREE.SpriteMaterial({map:texExcl, depthTest:false, transparent:true})); ex.scale.set(0.45,0.45,1); ex.position.set(0.65,shY+0.8,0.2); ex.visible=false; ex.renderOrder=11; root.add(ex);
  const stars=new THREE.Group(); stars.position.set(0,shY+1.12,0);
  for(let i=0;i<3;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texStar, depthTest:false, transparent:true})); s.scale.set(0.2,0.2,1); stars.add(s); }
  stars.visible=false; root.add(stars);
  return {root, g, head, arms, mats, lab, ex, stars, bar, fill, hpFill};
}

// ======================================================
//  Mundo
// ======================================================
function rose3d(p,x,y,z,r){ sph(p,T(0xc8102e),x,y,z,r); sph(p,T(0x8e0a20),x,y+r*0.2,z+r*0.55,r*0.45); }
function bush(x,z,s){
  const b=new THREE.Group(); b.position.set(x,0,z); b.scale.setScalar(s); scene.add(b);
  sph(b,T(0x3d8a48),0,0.45,0,0.55,0.45,0.5); sph(b,T(0x4fa35a),0.35,0.35,0.15,0.35,0.3,0.32); sph(b,T(0x47974f),-0.35,0.38,0.1,0.38,0.32,0.33);
  [[0.1,0.85,0.25],[-0.3,0.65,0.4],[0.4,0.6,0.35],[-0.05,0.6,0.5]].forEach(p=>rose3d(b,p[0],p[1],p[2],0.1));
}
function buildWorld(){
  scene.background=canvasTex(4,256,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#f28fa8'); gr.addColorStop(0.55,'#ffcfc0'); gr.addColorStop(1,'#fff0dc'); c.fillStyle=gr; c.fillRect(0,0,w,h); });
  scene.fog=new THREE.Fog(0xffd6cc,22,48);
  const ground=add(scene,new THREE.CylinderGeometry(12,12.5,0.4,56),T(0x5f9e48),0,-0.2,0);
  add(scene,new THREE.CylinderGeometry(4.8,4.8,0.04,56),T(0xe6c3a0),0,0.02,0);
  const ring=add(scene,new THREE.TorusGeometry(4.8,0.08,8,64),T(0xc8102e),0,0.05,0); ring.rotation.x=Math.PI/2;
  const arch=new THREE.Group(); arch.position.set(0,0,-3.4); scene.add(arch);
  const wood=T(0xfdf6ee);
  for(const s of [-1,1]) add(arch,new THREE.CylinderGeometry(0.1,0.12,2.8,10),wood,s*1.9,1.4,0);
  add(arch,new THREE.TorusGeometry(1.9,0.1,8,32,Math.PI),wood,0,2.8,0);
  for(let i=0;i<20;i++){ const a=i/19*Math.PI, x=Math.cos(a)*1.9, y=2.8+Math.sin(a)*1.9; sph(arch,T(0x3f8f4a),x,y,0.05,0.16,0.13,0.12); if(i%2===0) rose3d(arch,x+0.05,y+0.05,0.15,0.09); }
  for(const s of [-1,1]) for(let k=0;k<5;k++){ const y=0.4+k*0.55; sph(arch,T(0x3f8f4a),s*1.9+0.08*Math.sin(k*2),y,0.06,0.15,0.13,0.12); if(k%2) rose3d(arch,s*1.9+0.08,y+0.06,0.15,0.08); }
  for(let i=0;i<18;i++){ const a=Math.PI*(0.02+0.96*i/17), R=6.4+((i*7)%3)*0.7; bush(Math.cos(a)*R, -Math.sin(a)*R*0.85+0.5, 0.85+((i*5)%4)*0.15); }
  [[-14,-24,9,0x9fcf86],[0,-28,12,0xa8d690],[15,-25,10,0x96c87c],[-26,-20,8,0xa3d28a],[27,-20,8,0x9fcf86]].forEach(h=>sph(scene,T(h[3]),h[0],-2,h[1],h[2],h[2]*0.45,h[2]*0.6));
  const sunM=new THREE.Mesh(new THREE.CircleGeometry(2.6,40),new THREE.MeshBasicMaterial({color:0xfff3c4, fog:false})); sunM.position.set(-7,9,-34); scene.add(sunM);
}
buildWorld();

const mom=buildMom();   mom.position.set(-2.3,0,0.5);  mom.rotation.y=0.6;  scene.add(mom);
const caio=buildCaio(); caio.position.set(-4.1,0,-0.8); caio.rotation.y=0.6; scene.add(caio);
const duff=buildCat({bodyMat:T(0xffffff,{map:stripeTex}), chest:true, muzzle:true, paws:true, eyes:0xb4c8d2, size:1.0}); duff.position.set(-2.5,0,2.3); duff.rotation.y=0.5; scene.add(duff);
const zoom=buildCat({body:0x141414, eyes:0xff8a1a, size:0.93}); zoom.position.set(-1.1,0,2.1); zoom.rotation.y=0.3; scene.add(zoom);
const ozzy=buildCat({body:0x121212, eyes:0x8fd14f, eyeScale:1.6, spots:true, size:1.4}); ozzy.position.set(-1.1,0,-0.9); ozzy.rotation.y=0.6; scene.add(ozzy);
const pipe=buildDog(); pipe.scale.setScalar(1.6); pipe.position.set(-3.6,0,1.5); pipe.rotation.y=0.4; scene.add(pipe);
const guto=buildGuto(); guto.position.set(-0.2,2.75,-1.6); scene.add(guto);
const chinelo=buildChinelo(); scene.add(chinelo);
const bubble=new THREE.Mesh(new THREE.SphereGeometry(1.25,28,18),new THREE.MeshBasicMaterial({color:0xff7aa0, transparent:true, opacity:0.22, depthWrite:false}));
bubble.visible=false; scene.add(bubble);
const helpers={caio, duff, zoom, ozzy, pipe};
for(const k in helpers){ const h=helpers[k]; h.userData.home=h.position.clone(); h.userData.homeRY=h.rotation.y; h.visible=false; }
guto.visible=false; // o Gutão só aparece quando ela perder (ou na festa final)
const gutoHome=guto.position.clone();

// ======================================================
//  Partículas
// ======================================================
const petalGeo=new THREE.CircleGeometry(0.08,8); petalGeo.scale(1,0.62,1);
const petalMats=[0xc8102e,0xe02848,0xff5c7a,0xa00c26].map(c=>new THREE.MeshBasicMaterial({color:c, side:THREE.DoubleSide}));
const spriteMats={ spark:new THREE.SpriteMaterial({map:texSpark, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}), heart:new THREE.SpriteMaterial({map:texHeart, transparent:true, depthWrite:false}), star:new THREE.SpriteMaterial({map:texStar, transparent:true, depthWrite:false}) };
const parts=[];
function getPart(kind){
  for(const p of parts) if(!p.active && p.kind===kind) return p;
  if(parts.length>700) return null;
  const obj = kind==='petal' ? new THREE.Mesh(petalGeo, petalMats[parts.length%4]) : new THREE.Sprite(spriteMats[kind]);
  scene.add(obj); const p={kind, obj, vel:new THREE.Vector3(), spin:new THREE.Vector3(), active:false}; parts.push(p); return p;
}
function spawn(kind,pos,vel,life,size,grav){
  const p=getPart(kind); if(!p) return;
  p.active=true; p.obj.visible=true; p.obj.position.copy(pos); p.vel.copy(vel); p.life=p.max=life; p.size=size; p.grav=grav;
  p.spin.set(Math.random()*8-4,Math.random()*8-4,Math.random()*8-4); p.sway=Math.random()*6; p.obj.scale.setScalar(size);
}
function updateParts(dt){
  for(const p of parts){
    if(!p.active) continue;
    p.life-=dt; if(p.life<=0){ p.active=false; p.obj.visible=false; continue; }
    p.vel.y+=p.grav*dt; p.vel.multiplyScalar(1-Math.min(1,(p.kind==='petal'?1.4:0.6)*dt));
    if(p.kind==='petal' && p.vel.y<-1.3) p.vel.y=-1.3;
    p.obj.position.addScaledVector(p.vel,dt);
    if(p.kind==='petal'){ p.obj.rotation.x+=p.spin.x*dt; p.obj.rotation.y+=p.spin.y*dt; p.obj.position.x+=Math.sin(time*2+p.sway)*0.004; }
    p.obj.scale.setScalar(p.size*Math.min(1,p.life/(p.max*0.35)));
  }
}
const rv=(s)=>(Math.random()-0.5)*s;
function burstPetals(pos,n){ for(let i=0;i<n;i++) spawn('petal',pos,v3(rv(5),Math.random()*3+1.2,rv(5)),1.3+Math.random()*0.7,1.2,-6); }
function burstSprites(kind,pos,n,size,speed){ for(let i=0;i<n;i++) spawn(kind,v3(pos.x+rv(0.6),pos.y+rv(0.6),pos.z+rv(0.6)),v3(rv(speed||2),Math.random()*(speed||2),rv(speed||2)),0.8+Math.random()*0.5,size||0.25,-0.5); }
function floatHearts(pos,n){ for(let i=0;i<n;i++) spawn('heart',v3(pos.x+rv(0.8),pos.y+rv(0.4),pos.z+rv(0.6)),v3(rv(0.4),1+Math.random(),rv(0.4)),1.4,0.28,0); }

// ======================================================
//  Som (sintetizado, sem arquivos)
// ======================================================
let ac=null, master=null, muted=false;
function audio(){ try{ if(!ac){ ac=new (window.AudioContext||window.webkitAudioContext)(); master=ac.createGain(); master.gain.value=0.5; master.connect(ac.destination); } if(ac.state==='suspended') ac.resume(); }catch(e){} return ac; }
function tone(freq,dur,type,vol,when,slide){
  if(muted||!ac) return; const t=ac.currentTime+(when||0); const o=ac.createOscillator(), g=ac.createGain();
  o.type=type||'sine'; o.frequency.setValueAtTime(freq,t); if(slide) o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.2,t+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t+dur+0.03);
}
function noise(dur,vol,freq,when){
  if(muted||!ac) return; const t=ac.currentTime+(when||0); const len=Math.floor(ac.sampleRate*dur); const buf=ac.createBuffer(1,len,ac.sampleRate); const d=buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*(1-i/len);
  const s=ac.createBufferSource(); s.buffer=buf; const f=ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq||1200; const g=ac.createGain(); g.gain.value=vol||0.2;
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const sfx={
  throw(){ noise(0.16,0.25,2600); },
  hit(q){ noise(0.09,0.6,700); tone(q==='perfect'?880:q==='good'?660:440,0.16,'triangle',0.25); if(q==='perfect') tone(1320,0.22,'triangle',0.2,0.07); },
  hurt(){ tone(320,0.32,'square',0.1,0,110); },
  roar(){ tone(120,0.55,'sawtooth',0.1,0,70); noise(0.45,0.12,350); },
  power(){ [523,659,784,1046].forEach((f,i)=>tone(f,0.18,'triangle',0.17,i*0.07)); },
  bark(){ tone(520,0.08,'square',0.1,0,300); tone(560,0.08,'square',0.1,0.15,320); },
  win(){ [523,659,784,1046,784,1046].forEach((f,i)=>tone(f,0.24,'triangle',0.2,i*0.1)); },
  angel(){ [784,988,1175,1568].forEach((f,i)=>tone(f,0.6,'sine',0.14,i*0.12)); },
  sad(){ [392,349.2,311.1,261.6].forEach((f,i)=>{ tone(f,0.9,'triangle',0.13,i*0.5); tone(f/2,0.9,'sine',0.06,i*0.5); }); },
  hope(){ [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>tone(f,0.9,'sine',0.1,i*0.16)); noise(1.2,0.05,4000); },
  birthday(){
    const N={G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,F5:698.46,G5:783.99};
    const seq=[['G4',.75],['G4',.25],['A4',1],['G4',1],['C5',1],['B4',2],['G4',.75],['G4',.25],['A4',1],['G4',1],['D5',1],['C5',2],
               ['G4',.75],['G4',.25],['G5',1],['E5',1],['C5',1],['B4',1],['A4',2],['F5',.75],['F5',.25],['E5',1],['C5',1],['D5',1],['C5',3]];
    const beat=0.42; let t=0;
    for(const [n,b] of seq){ tone(N[n],b*beat*0.95,'triangle',0.2,t); tone(N[n]/2,b*beat*0.9,'sine',0.07,t); t+=b*beat; }
  },
};

// ======================================================
//  UI
// ======================================================
const hudEl=$('hud'), heartsEl=$('hearts'), buffsEl=$('buffs'), bossName=$('bossName'), bossHp=$('bossHp'), roundTag=$('roundTag'),
      powersEl=$('powerList'), timingEl=$('timing'), markerEl=$('marker'), bannerEl=$('banner'), fxEl=$('fx'), flashEl=$('flash'), cdEl=$('cd'), cdTxtEl=$('cdTxt'), hintEl=$('hint');
let hintTxt='';
POWERS.forEach(p=>{
  const b=document.createElement('button'); b.className='pw hidden'; b.dataset.id=p.id; b.title=p.desc;
  b.innerHTML=`<span class="k">${p.key}</span><span class="ic">${p.icon}</span><span class="tx"><b>${p.nome}</b><small>${p.acao}</small><em>${p.desc}</em></span>`;
  b.addEventListener('pointerdown',e=>{ e.stopPropagation(); usePower(p.id); });
  powersEl.appendChild(b);
});
$('titleName').textContent=CONFIG.nome;
const coarse=matchMedia('(pointer:coarse)').matches;
if(coarse){
  $('hint').textContent='Toque no vermelho pra protocolar a petição';
  $('howTap').innerHTML='Toque na tela quando o marcador passar no <b style="color:#a00d27">vermelho</b> pra protocolar a petição. No centro é <b>DEFERIDO</b>.';
  $('howFam').textContent='A partir da segunda rodada, alguém da família chega pra ajudar. Toque no botão dele embaixo, uma vez por rodada.';
}
hintTxt=hintEl.textContent; $('fTitle').textContent=CONFIG.tituloFinal; $('fMsg').textContent=CONFIG.mensagem; $('fSig').textContent=CONFIG.assinatura;

function popText(text,pos,cls){
  const el=document.createElement('div'); el.className='pop '+(cls||''); el.textContent=text;
  const p=pos.clone().project(camera); el.style.left=((p.x+1)/2*innerWidth)+'px'; el.style.top=((1-p.y)/2*innerHeight)+'px';
  fxEl.appendChild(el); setTimeout(()=>el.remove(),1400);
}
let bannerT=0;
function banner(t,sub,quip,ms){
  bannerEl.innerHTML=`<div class="b1">${t}</div>`+(sub?`<div class="b2">${sub}</div>`:'')+(quip?`<div class="b3">${quip}</div>`:'');
  bannerEl.className=''; void bannerEl.offsetWidth; bannerEl.className='show'; clearTimeout(bannerT); bannerT=setTimeout(()=>bannerEl.className='',ms||2400);
}
function flash(kind){ flashEl.className=''; void flashEl.offsetWidth; flashEl.className=kind; }
function updateHearts(){ heartsEl.innerHTML=`<span class="who">Mãe</span>`+Array.from({length:S.maxHearts},(_,i)=>`<span class="h ${i<S.hearts?'on':''}">♥</span>`).join('')+(S.phase==='title'?'':`<span class="rd">Rodada ${S.round+1} de ${ROUNDS.length}</span>`); }
function updateBoss(){ bossName.textContent=ROUNDS[S.round].nome; bossHp.style.width=(100*S.hp/S.maxHp)+'%'; }
function updatePowers(){ powersEl.querySelectorAll('.pw').forEach(b=>{ const id=b.dataset.id; b.classList.toggle('used',!!S.used[id]); b.classList.toggle('hidden',!S.unlocked[id]); b.classList.toggle('novo',!!S.unlocked[id] && !S.tried[id] && !S.used[id]); }); }
function showTiming(on){ timingEl.classList.toggle('off',!on); if(!on){ S.wasCool=undefined; timingEl.classList.remove('cool'); hintEl.textContent=hintTxt; } }
function headPos(obj,dy){ return obj.userData.head.getWorldPosition(new THREE.Vector3()).add(v3(0,dy||0.4,0)); }

// ======================================================
//  Estado do jogo
// ======================================================
const S={ phase:'title', round:0, hearts:3, maxHearts:3, gutoUsed:false, hp:1, maxHp:1, marker:0, mdir:1, canThrow:false, throwCD:0, cdMax:1, throws:0,
          buffs:{duff:0,zoom:0,ozzy:0,shield:false}, used:{}, unlocked:{}, met:{}, tried:{}, gutoSeen:false, reviveT:0, reviveDone:false, shake:0 };
const CD={perfect:1.1, good:1.6, weak:2.4};
let lions=[], flight=null, moves=[], finalReady=false, sparkT=0, time=0;

function later(ms,fn){ setTimeout(fn,ms); }
function clearLions(){ lions.forEach(L=>scene.remove(L.root)); lions=[]; }

function makeLion(o,home,R){
  const L=buildLion(o); L.home=home.clone(); L.baseScale=o.scale||1;
  L.root.scale.setScalar(L.baseScale); L.root.rotation.y=-0.75; L.root.position.copy(home); L.root.position.x+=6;
  scene.add(L.root);
  Object.assign(L,{state:'enter', stateT:0, t:Math.random()*5, dead:false, deadT:0, flash:0, hitT:0, interval:R.interval, tell:R.tell, timer:R.interval, cur:R.interval, dmg:R.dmg});
  return L;
}

function start(){
  if(S.phase!=='title') return;
  audio(); S.gutoUsed=false; $('title').classList.add('hidden'); hudEl.classList.remove('hidden');
  camMode='fight'; S.phase='starting'; later(900,()=>startRound(0));
}

function startRound(i){
  S.round=i; const R=ROUNDS[i]; S.eventDone=false; clearPrints(); caio.userData.act=null; caio.position.copy(caio.userData.home); caio.rotation.y=0.6;
  S.phase='intro'; S.canThrow=false; S.hearts=S.maxHearts; S.used={}; S.buffs={duff:0,zoom:0,ozzy:0,shield:false}; bubble.visible=false;
  S.hp=S.maxHp=R.hp; clearLions(); showTiming(false);
  const homes = R.lions.length===2 ? [v3(1.4,0,1.1), v3(2.9,0,-0.5)] : R.lions[0].bigMane ? [v3(1.8,0,-0.2)] : [v3(2.1,0,0.3)];
  R.lions.forEach((o,k)=>{ const L=makeLion(Object.assign({label:o.label||R.nome},o),homes[k],R); L.timer=L.cur=R.interval*(k===0?1:1.6); lions.push(L); });
  updateHearts(); updatePowers(); updateBoss(); roundTag.textContent=`Rodada ${i+1} de ${ROUNDS.length}`;
  banner(`Rodada ${i+1}`, R.nome, i===ROUNDS.length-1?'A família toda reunida':'', 2400);
  later(2600,()=>{ if(S.phase!=='intro') return; const nw=i>0?POWERS[i-1]:null; if(nw && !S.unlocked[nw.id]) recruit(nw); else beginFight(); });
}
function beginFight(){ if(S.phase!=='intro' && S.phase!=='recruit') return; S.phase='fight'; S.canThrow=true; S.marker=0; S.mdir=1; showTiming(true); }

// Um novo membro da família entra correndo e se apresenta
function recruit(p){
  S.phase='recruit'; const H=helpers[p.id];
  H.visible=true; H.userData.act={type:'enter', t:0, dur:1.3, from:H.userData.home.clone().add(v3(-5,0,1.5))};
  H.position.copy(H.userData.act.from);
  later(250,()=>sfx.power());
  if(p.id==='pipe') later(900,()=>sfx.bark());
  later(1300,()=>{
    const hp=headPos(H,0.5); burstSprites('spark',hp,14,0.35,2.5); floatHearts(hp,4);
    S.unlocked[p.id]=true; updatePowers();
    if(S.met[p.id]){ popText(`${p.nome} voltou pro time!`,hp,'power'); later(600,beginFight); return; }
    S.met[p.id]=true;
    $('rIcon').textContent=p.icon; $('rTitle').textContent=p.chega; $('rWhat').textContent=p.fala;
    $('rKey').innerHTML=coarse ? 'Toque no botão dele embaixo quando precisar. Uma vez por rodada.' : `Aperte <kbd>${p.key}</kbd> ou clique no cartão dele quando precisar. Uma vez por rodada.`;
    $('recruit').classList.remove('hidden');
  });
}
function closeRecruit(){
  if((S.phase!=='recruit' && S.phase!=='aviso') || $('recruit').classList.contains('hidden')) return;
  $('recruit').classList.add('hidden'); $('rOk').textContent='Bora!';
  if(S.phase==='aviso'){ S.phase='recruit'; startMud(); }
  later(350,beginFight);
}

function roundCleared(){
  S.phase='cleared'; S.canThrow=false; showTiming(false);
  lions.forEach(L=>{ L.dead=true; L.deadT=0; L.ex.visible=false; });
  const R=ROUNDS[S.round]; sfx.win(); flash('gold');
  banner(R.fim, S.round+1<ROUNDS.length?'Próximo leão a caminho':'Todos os leões vencidos', '', 2600);
  later(3000,()=>{ clearLions(); if(S.round+1<ROUNDS.length) startRound(S.round+1); else startFinal(); });
}

function throwChinelo(){
  if(S.phase!=='fight'||!S.canThrow||flight) return;
  const alive=lions.filter(L=>!L.dead); if(!alive.length) return;
  const d=Math.abs(S.marker-0.5), q=d<0.05?'perfect':d<0.15?'good':'weak';
  S.canThrow=false;
  flight={t:0, delay:0.17, dur:0.42, q, target:alive[S.throws++%alive.length], from:new THREE.Vector3(), started:false};
  mom.userData.throwT=0; sfx.throw();
}

function updateFlight(dt){
  if(!flight) return;
  flight.t+=dt; if(flight.t<flight.delay) return;
  if(!flight.started){ flight.started=true; mom.userData.armR.userData.hand.getWorldPosition(flight.from); chinelo.visible=true; }
  const k=Math.min(1,(flight.t-flight.delay)/flight.dur);
  const to=flight.target.head.getWorldPosition(tmp);
  chinelo.position.lerpVectors(flight.from,to,k); chinelo.position.y+=Math.sin(k*Math.PI)*1.1;
  chinelo.rotation.y+=dt*14; chinelo.rotation.x=Math.sin(k*Math.PI)*0.6;
  if(k>=1){ chinelo.visible=false; const f=flight; flight=null; S.throwCD=S.cdMax=CD[f.q]; applyHit(f.q,f.target); }
}

function applyHit(q,L){
  if(S.phase!=='fight') return;
  const dmg=DMG[q]*(S.buffs.duff>0?2:1);
  S.hp=Math.max(0,S.hp-dmg); updateBoss();
  if(ROUNDS[S.round].event==='coturno' && !S.eventDone && S.hp>0 && S.hp/S.maxHp<0.4) triggerCoturno();
  L.flash=0.14; L.hitT=0.3; L.mats.forEach(m=>m.emissive.setHex(0x664444));
  const hp=L.head.getWorldPosition(new THREE.Vector3());
  burstPetals(hp, q==='perfect'?22:q==='good'?12:5);
  if(q==='perfect') burstSprites('star',hp,8,0.3,3);
  const msg = q==='perfect' ? ['DEFERIDO!','PROCEDENTE!','CAUSA GANHA!'][Math.floor(Math.random()*3)] : q==='good' ? ['Protocolado!','Petição aceita!','Juntada aos autos!'][Math.floor(Math.random()*3)] : 'Parcialmente procedente';
  popText(msg+(S.buffs.duff>0?' ×2':''), hp.clone().add(v3(0,0.7,0)), q);
  sfx.hit(q);
  if(q==='perfect' && L.state==='tell'){ L.state='idle'; L.timer=L.cur=L.interval; L.ex.visible=false; L.g.scale.set(1,1,1); popText('Liminar concedida!', hp.clone().add(v3(0,1.2,0)),'good'); }
  if(S.hp<=0) roundCleared();
}

function hitMom(L){
  if(S.phase!=='fight') return;
  const mp=headPos(mom,0.5);
  if(S.buffs.shield){ S.buffs.shield=false; bubble.visible=false; popText('Pipe defendeu!',mp,'good'); burstSprites('spark',mom.position.clone().add(v3(0,1.2,0)),16,0.4,3); sfx.bark(); return; }
  S.hearts=Math.max(0,S.hearts-(L.dmg||1)); updateHearts(); S.shake=1; flash('hurt'); sfx.hurt(); mom.userData.hurtT=0.45; popText('-'+(L.dmg||1)+' ♥',mp,'bad');
  if(S.hearts<=0){ if(!S.gutoUsed) startRevive(); else retryRound(); }
}

function retryRound(){
  S.phase='lost'; S.canThrow=false; showTiming(false); flash('hurt');
  lions.forEach(L=>{ if(L.state==='tell'){ L.state='idle'; L.ex.visible=false; L.g.scale.set(1,1,1); } });
  $('failInfo').innerHTML=`Caiu na rodada ${S.round+1} de ${ROUNDS.length}: <b>${ROUNDS[S.round].nome}</b>`;
  later(900,()=>{ if(S.phase==='lost'){ S.phase='failmenu'; $('fail').classList.remove('hidden'); } });
}
function restartFromStart(){
  if(S.phase!=='failmenu') return;
  $('fail').classList.add('hidden');
  S.phase='starting'; S.gutoUsed=false; S.throws=0; flight=null; chinelo.visible=false;
  S.unlocked={}; for(const k in helpers){ helpers[k].visible=false; helpers[k].userData.act=null; helpers[k].position.copy(helpers[k].userData.home); } updatePowers();
  guto.position.copy(gutoHome);
  clearLions(); banner('Recurso aceito','Tudo de novo, desde o primeiro leão','',2200);
  later(2400,()=>startRound(0));
}
// Ela perdeu... ou será? Cena do Gutão (uma vez por tentativa)
const dramaEl=$('drama'), canvasEl=renderer.domElement;
const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.45,1.25,10,28,1,true),new THREE.MeshBasicMaterial({color:0xfff0b0, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide, fog:false}));
beam.visible=false; scene.add(beam);
function startRevive(){
  S.gutoUsed=true; S.phase='revive'; S.reviveT=0; S.reviveStep=0; S.canThrow=false; showTiming(false);
  lions.forEach(L=>{ if(L.state==='tell'){ L.state='idle'; L.ex.visible=false; L.g.scale.set(1,1,1); } });
  hudEl.classList.add('fade'); bubble.visible=false; S.buffs.shield=false;
  canvasEl.style.filter='grayscale(1) brightness(.55) contrast(.9)';
  sfx.sad();
}
function updateRevive(dt){
  S.reviveT+=dt; const t=S.reviveT, u=mom.userData;
  const near=v3(mom.position.x+0.45,2.3,mom.position.z+0.55), sky=v3(near.x,9,near.z);
  const step=(n,at,fn)=>{ if(S.reviveStep===n && t>=at){ S.reviveStep++; fn(); } };
  // mãe cai de joelhos
  u.down = t<4.6 ? Math.min(1,t/0.8) : Math.max(0,1-(t-6.3)/0.6);
  step(0,1.5,()=>{ dramaEl.classList.add('show'); dramaEl.children[0].classList.add('on'); });
  step(1,3.3,()=>{ dramaEl.children[1].classList.add('on'); tone(196,1.4,'sine',0.12); });
  step(2,4.6,()=>{ dramaEl.classList.remove('show'); canvasEl.style.filter=''; sfx.hope();
    guto.visible=true; S.gutoSeen=true; guto.position.copy(sky); beam.visible=true; beam.position.set(mom.position.x,5,mom.position.z); });
  step(3,5.0,()=>{ dramaEl.children[0].classList.remove('on'); dramaEl.children[1].classList.remove('on'); });
  if(beam.visible){ beam.material.opacity = t<6.3 ? Math.min(0.32,(t-4.6)*0.4) : Math.max(0,0.32-(t-6.3)*0.25); beam.rotation.y+=dt*0.5; if(t>7.8) beam.visible=false; }
  if(t>=4.6 && t<6.3) guto.position.lerpVectors(sky,near,easeOut((t-4.6)/1.7));
  step(4,6.3,()=>{ S.hearts=1; updateHearts(); popText("+1 ♥",headPos(mom,0.6),"good"); sfx.angel(); flash('gold');
    const c=mom.position.clone().add(v3(0,1.3,0)); burstSprites('spark',c,36,0.45,3); floatHearts(c,12); burstPetals(c,20);
    banner('Gutão te curou!','Uma vez por tentativa','',3400); });
  if(t>=6.3 && t<8.4){ guto.position.copy(near); guto.position.y+=Math.sin(t*4)*0.08; }
  else if(t>=8.4 && t<9.6) guto.position.lerpVectors(near,gutoHome,easeIO((t-8.4)/1.2));
  step(5,9.6,()=>{ guto.position.copy(gutoHome); u.down=0; hudEl.classList.remove('fade'); S.phase='fight'; S.canThrow=!flight; showTiming(true);
    lions.forEach(L=>{ if(!L.dead && L.state==='idle') L.timer=Math.max(L.timer,2); }); });
}

function heal(n){
  const before=S.hearts; S.hearts=Math.min(S.maxHearts,S.hearts+n); updateHearts();
  floatHearts(mom.position.clone().add(v3(0,1.6,0)),8);
  popText(S.hearts>before?`+${S.hearts-before} ♥`:'Coração cheio!',headPos(mom,0.6),'good');
}

const prints=[]; const printMat=new THREE.MeshBasicMaterial({color:0x5a3a22, transparent:true, opacity:0.85, depthWrite:false});
function clearPrints(){ prints.forEach(p=>scene.remove(p)); prints.length=0; }
function triggerCoturno(){
  S.eventDone=true; S.phase='aviso'; S.canThrow=false; showTiming(false);
  lions.forEach(L=>{ if(L.state==='tell'){ L.state='idle'; L.ex.visible=false; L.g.scale.set(1,1,1); L.timer=Math.max(L.timer,1.5); } });
  $('rIcon').textContent='🥾'; $('rTitle').textContent='Ops! O Caio entrou de coturno';
  $('rWhat').textContent='Ele vai sujar a casa toda de barro, e o leão da faxina ganha um pouco de vida de volta. Calma, dá pra vencer!';
  $('rKey').textContent=''; $('rOk').textContent='Ai, Caio…';
  $('recruit').classList.remove('hidden');
}
function startMud(){
  caio.userData.armL.rotation.x=0; caio.userData.armR.rotation.x=0;
  caio.userData.act={type:'mud', t:0, next:0, side:1};
  banner('Ops, o Caio entrou de coturno','Barro na casa inteira','',2600);
  popText('Foi sem querer!',headPos(caio,0.5),'bad');
}
function mudHeal(){
  const add=Math.round(S.maxHp*0.35); S.hp=Math.min(S.maxHp,S.hp+add); updateBoss();
  lions.forEach(L=>{ if(!L.dead){ const p=L.head.getWorldPosition(new THREE.Vector3()); burstSprites('spark',p,16,0.35,2.5); popText('Faxina recomeçou: +vida',p.clone().add(v3(0,0.8,0)),'bad'); } });
}
function hop(h,dur){ h.userData.act={type:'hop',t:0,dur:dur||0.6}; }
function usePower(id){
  if(S.phase!=='fight'||S.used[id]||!S.unlocked[id]) return;
  S.tried[id]=true;
  if(id==='caio' && caio.userData.act && caio.userData.act.type==='mud') return;
  S.used[id]=true; updatePowers(); sfx.power();
  const H=helpers[id], hp=headPos(H,0.5);
  if(id==='caio'){ H.userData.act={type:'hug',t:0}; popText('Abraço do Caio',hp,'power'); }
  if(id==='duff'){ S.buffs.duff=8; hop(H); burstSprites('spark',hp,14,0.35,2.5); popText('Energia do Duff',hp,'power'); }
  if(id==='zoom'){ S.buffs.zoom=8; hop(H); burstSprites('spark',hp,10,0.3,2); popText('Zoom de olho',hp,'power'); }
  if(id==='ozzy'){ S.buffs.ozzy=4; hop(H); popText('Susto do Ozzy',hp,'power');
    lions.forEach(L=>{ if(L.state==='tell'){ L.state='idle'; L.ex.visible=false; L.g.scale.set(1,1,1); L.timer=Math.max(L.timer,1); } if(!L.dead) popText('?!',L.head.getWorldPosition(new THREE.Vector3()).add(v3(0,0.6,0)),'bad'); }); }
  if(id==='pipe'){ S.buffs.shield=true; bubble.visible=true; hop(H); sfx.bark(); popText('Pipe de guarda',hp,'power'); }
}

function startFinal(){
  S.phase='final'; camMode='final'; hudEl.classList.add('hidden'); showTiming(false); bubble.visible=false;
  for(const k in helpers){ if(!helpers[k].visible){ helpers[k].visible=true; helpers[k].position.copy(helpers[k].userData.home); } }
  if(!guto.visible){ guto.visible=true; guto.position.set(0.3,9,0.5); }
  const plan=[[mom,v3(0.3,0,0.6),0.12],[caio,v3(-0.75,0,0.35),0.4],[duff,v3(-0.6,0,1.95),0.2],[pipe,v3(-1.9,0,1.5),0.35],
              [zoom,v3(1.15,0,1.9),-0.2],[ozzy,v3(2.15,0,1.15),-0.45],[guto,v3(0.3,2.85,0.5),0]];
  moves=plan.map(([o,to,ry])=>({o, from:o.position.clone(), to, fr:o.rotation.y, tr:ry, t:0, dur:2.2}));
  later(2500,()=>{ $('final').classList.remove('hidden'); sfx.birthday(); finalReady=true; });
}

// ======================================================
//  Atualização por quadro
// ======================================================
function updateLion(L,dt){
  L.t+=dt;
  if(L.flash>0){ L.flash-=dt; if(L.flash<=0) L.mats.forEach(m=>m.emissive.setHex(0)); }
  const ls=camera.aspect<1?0.72:1; L.lab.scale.set(2.2*ls,0.55*ls,1); L.bar.scale.setScalar(ls);
  const jumping=L.state==='pounce'||L.state==='back';
  L.bar.visible=!L.dead && S.phase!=='final' && !jumping; L.lab.visible=!L.dead && !jumping;
  if(L.bar.visible){
    L.bar.quaternion.copy(L.root.quaternion).invert().multiply(camera.quaternion);
    let v=0, col=0xffa030;
    if(L.state==='idle') v=1-Math.max(0,L.timer)/L.cur;
    else if(L.state==='tell'){ v=1; col=(Math.floor(L.t*10)%2)?0xff2040:0xffe040; }
    L.fill.scale.x=Math.max(0.001,Math.min(1,v));
    L.hpFill.scale.x=Math.max(0.001,Math.min(1,S.hp/S.maxHp));
    if(L.state==='idle') col=v>0.75?0xff5a30:0xffa030;
    L.fill.material.color.setHex(col);
  }
  L.stars.visible = S.buffs.ozzy>0 && !L.dead;
  if(L.stars.visible) L.stars.children.forEach((s,i)=>{ const a=L.t*4+i*2.094; s.position.set(Math.cos(a)*0.35,Math.sin(L.t*6+i)*0.05,Math.sin(a)*0.35); });
  if(L.dead){
    L.deadT+=dt; L.lab.visible=false; L.ex.visible=false;
    L.g.rotation.x=-Math.min(1,L.deadT/0.5)*1.45; L.root.position.y=0;
    if(L.deadT>1.4){ if(!L.poofed){ L.poofed=true; burstPetals(L.root.position.clone().add(v3(0,0.6,0)),25); } L.root.scale.setScalar(L.baseScale*Math.max(0.001,1-(L.deadT-1.4)/0.5)); }
    return;
  }
  L.g.rotation.x = L.hitT>0 ? -Math.sin(Math.max(0,(L.hitT-=dt))/0.3*Math.PI)*0.3 : 0;
  const frozen = S.phase!=='fight' || S.buffs.ozzy>0;
  const slow = 1;
  if(S.buffs.ozzy>0) L.g.position.x=Math.sin(L.t*40)*0.02;
  switch(L.state){
    case 'enter': { L.stateT+=dt; const k=Math.min(1,L.stateT/1.6); L.root.position.x=L.home.x+(1-easeOut(k))*6; L.g.position.y=Math.abs(Math.sin(L.stateT*9))*0.12; if(k>=1){ L.state='idle'; L.g.position.y=0; } break; }
    case 'idle': {
      L.g.position.y=Math.abs(Math.sin(L.t*3.2))*0.05;
      L.arms.forEach((a,i)=>{ a.rotation.x=a.userData.base.x+Math.sin(L.t*5+i*Math.PI)*0.25; });
      if(!frozen){ L.timer-=dt*slow; if(L.timer<=0){ L.state='tell'; L.stateT=0; L.ex.visible=true; sfx.roar(); } }
      break; }
    case 'tell': {
      if(!frozen) L.stateT+=dt*slow;
      const k=Math.min(1,L.stateT*4); L.g.scale.set(1+0.08*k,1-0.12*k,1+0.08*k); L.g.position.x=rv(0.05)*k;
      L.ex.scale.setScalar(0.42+Math.sin(L.t*20)*0.06);
      if(L.stateT>=L.tell){ L.state='pounce'; L.stateT=0; L.ex.visible=false; L.g.scale.set(1,1,1); L.g.position.x=0; L.from=L.root.position.clone(); }
      break; }
    case 'pounce': {
      L.stateT+=dt; const k=Math.min(1,L.stateT/0.3);
      L.root.position.lerpVectors(L.from,v3(mom.position.x+1.05,0,mom.position.z+0.1),k); L.root.position.y=Math.sin(k*Math.PI)*0.7;
      L.arms.forEach(a=>{ a.rotation.x=a.userData.base.x-0.6*k; });
      if(k>=1){ L.root.position.y=0; hitMom(L); L.state='back'; L.stateT=0; L.from2=L.root.position.clone(); }
      break; }
    case 'back': {
      L.stateT+=dt; const k=Math.min(1,L.stateT/0.5);
      L.root.position.lerpVectors(L.from2,L.home,easeOut(k)); L.root.position.y=Math.sin(k*Math.PI)*0.3;
      if(k>=1){ L.root.position.copy(L.home); L.state='idle'; L.timer=L.cur=L.interval*(0.8+Math.random()*0.4); }
      break; }
  }
}

function updateMom(dt){
  const u=mom.userData;
  u.head.rotation.z=Math.sin(time*1.3)*0.04; u.head.rotation.y=Math.sin(time*0.7)*0.08;
  const dn=u.down||0; u.head.rotation.x=0.5*dn;
  if(u.throwT>=0){
    u.throwT+=dt; const t=u.throwT; let x;
    if(t<0.15) x=2.6*(t/0.15); else if(t<0.3) x=2.6-3.6*((t-0.15)/0.15); else if(t<0.55) x=-1+((t-0.3)/0.25); else { x=0; u.throwT=-1; }
    u.armR.rotation.x=x;
  } else if(S.phase==='final' && finalReady){
    u.armR.rotation.x=0; u.armR.rotation.z=2.6+Math.sin(time*7)*0.35;
  } else { u.armR.rotation.x=Math.sin(time*2)*0.06; }
  u.armL.rotation.x=Math.sin(time*2+1)*0.06;
  if(u.hurtT>0){ u.hurtT-=dt; mom.rotation.z=Math.sin(u.hurtT*40)*0.06; } else mom.rotation.z=0;
  mom.scale.y=(1+Math.sin(time*2.2)*0.008)*(1-0.16*dn); mom.position.y=0;
  if(dn>0){ u.armL.rotation.z=-0.3+0.25*dn; u.armR.rotation.z=0.3-0.25*dn; } else if(!(S.phase==='final'&&finalReady)){ u.armL.rotation.z=-0.3; u.armR.rotation.z=0.3; }
}

function updateHelpers(dt){
  for(const k in helpers){
    const h=helpers[k], u=h.userData;
    u.head.rotation.z=Math.sin(time*1.1+k.length)*0.08;
    const a=u.act; if(!a) continue; a.t+=dt;
    if(a.type==='mud'){
      const pts=[u.home, v3(-1.2,0,1.9), v3(1.8,0,1.5), v3(0.6,0,-0.6), u.home]; const seg=1.1, n=pts.length-1;
      const i=Math.min(n-1,Math.floor(a.t/seg)), k=Math.min(1,(a.t-i*seg)/seg);
      const p0=pts[i], p1=pts[i+1];
      h.position.lerpVectors(p0,p1,k); h.position.y=Math.abs(Math.sin(a.t*12))*0.06;
      h.rotation.y=Math.atan2(p1.x-p0.x,p1.z-p0.z);
      if(a.t>=a.next && a.t<n*seg){ a.next=a.t+0.16; a.side*=-1;
        const fp=new THREE.Mesh(blobGeo,printMat); fp.rotation.x=-Math.PI/2; fp.rotation.z=-h.rotation.y;
        const off=v3(Math.cos(h.rotation.y)*0.12*a.side,0,-Math.sin(h.rotation.y)*0.12*a.side);
        fp.position.set(h.position.x+off.x,0.045,h.position.z+off.z); fp.scale.set(0.07,0.12,1); scene.add(fp); prints.push(fp); }
      if(!a.healed && a.t>seg*2){ a.healed=true; mudHeal(); }
      if(a.t>=n*seg){ h.position.copy(u.home); h.rotation.y=0.6; u.act=null; popText('Desculpa, mãe!',headPos(caio,0.55),'power'); floatHearts(headPos(caio,0.2),4); }
      continue;
    }
    if(a.type==='enter'){ const k2=Math.min(1,a.t/a.dur); h.position.lerpVectors(a.from,u.home,easeOut(k2)); h.position.y=Math.abs(Math.sin(a.t*11))*0.14*(1-k2);
      h.rotation.y=k2<1?Math.atan2(u.home.x-a.from.x,u.home.z-a.from.z):(k==='caio'?0.6:h.rotation.y); if(k2>=1){ h.position.copy(u.home); h.rotation.y=u.homeRY; u.act=null; } continue; }
    if(a.type==='hop'){ const k2=Math.min(1,a.t/a.dur); h.position.y=Math.sin(k2*Math.PI)*0.45; if(k2>=1){ h.position.y=0; u.act=null; } }
    if(a.type==='hug' && !(S.phase==='fight'||S.phase==='revive'||S.phase==='intro'||S.phase==='cleared'||S.phase==='lost')) { u.act=null; continue; }
    if(a.type==='hug'){
      const out=0.5, hold=0.85, back=0.5, target=v3(mom.position.x-0.55,0,mom.position.z+0.2);
      if(a.t<out){ const k2=a.t/out; h.position.lerpVectors(u.home,target,easeIO(k2)); h.position.y=Math.abs(Math.sin(k2*Math.PI*3))*0.12; }
      else if(a.t<out+hold){ h.position.copy(target); u.armL.rotation.x=-1.3; u.armR.rotation.x=-1.3; if(!a.healed){ a.healed=true; heal(1); } }
      else if(a.t<out+hold+back){ const k2=(a.t-out-hold)/back; u.armL.rotation.x=0; u.armR.rotation.x=0; h.position.lerpVectors(target,u.home,easeIO(k2)); h.position.y=Math.abs(Math.sin(k2*Math.PI*3))*0.12; }
      else { h.position.copy(u.home); u.act=null; }
    }
  }
  // olhos: Ozzy arregala, Zoom brilha
  const oz=S.buffs.ozzy>0?1.55:1; ozzy.userData.eyes.forEach(e=>{ const s=THREE.MathUtils.lerp(e.scale.x,oz,0.15); e.scale.setScalar(s); });
  zoom.userData.eyeMat.emissive.setHex(S.buffs.zoom>0?0xff5a00:0x000000);
  zoom.userData.eyeMat.emissiveIntensity=0.5+Math.sin(time*8)*0.4;
  pipe.userData.ears.forEach((e,i)=>{ e.rotation.z=(i?1:-1)*(0.15+Math.sin(time*3+i)*0.06); });
}

function updateGuto(dt){
  const u=guto.userData;
  u.wings.forEach((w,i)=>{ const s=i?1:-1; w.rotation.y=s*(-0.35+Math.sin(time*5)*0.3); });
  u.halo.rotation.z+=dt;
  if(guto.visible && S.phase!=='revive' && !moves.length) guto.position.y=gutoHome.y+Math.sin(time*1.5)*0.15;
}

function updateFinal(dt){
  let allDone=true;
  for(const m of moves){
    m.t+=dt; const k=Math.min(1,m.t/m.dur); if(k<1) allDone=false;
    m.o.position.lerpVectors(m.from,m.to,easeIO(k));
    if(m.o!==guto) m.o.position.y=k<1?Math.abs(Math.sin(k*Math.PI*5))*0.15:0;
    else if(k>=1) m.o.position.y=m.to.y+Math.sin(time*1.5)*0.12;
    m.o.rotation.y=THREE.MathUtils.lerp(m.fr,m.tr,easeIO(k));
  }
  if(allDone && finalReady){
    caio.userData.armL.rotation.z=-2.6-Math.sin(time*6+1)*0.35;
    [duff,zoom,ozzy,pipe].forEach((c,i)=>{ const ph=(time*1.3+i*0.7)%3; c.position.y=ph<0.5?Math.sin(ph/0.5*Math.PI)*0.3:0; });
  }
  if(Math.random()<0.85) spawn('petal',v3(rv(14)+1.5,7,rv(6)-0.5),v3(0,-0.6,0),9,1.3,-1);
}

const camTmpP=new THREE.Vector3(), camTmpL=new THREE.Vector3();
function updateCamera(dt){
  if(camMode==='title'){ const a=time*0.12; camTmpP.set(Math.sin(a)*9.5,3.4,Math.cos(a)*9.5); camTmpL.set(-0.5,1.3,0); }
  else if(camMode==='fight'){ if(camera.aspect<1){ camTmpP.set(-0.85,2.6,8.6); camTmpL.set(-0.85,1.1,0); } else { camTmpP.set(-0.5,2.8,8.6); camTmpL.set(-0.5,1.05,0); } }
  else { camTmpP.set(1.55,2.5,8.2); camTmpL.set(1.55,1.45,0.6); }
  const k=1-Math.exp(-2.5*dt);
  camera.position.lerp(camTmpP,k); camLook.lerp(camTmpL,k);
  if(S.shake>0){ S.shake=Math.max(0,S.shake-dt*2.5); camera.position.x+=rv(S.shake*0.25); camera.position.y+=rv(S.shake*0.25); }
  camera.lookAt(camLook);
}

let buffUiT=0;
function update(dt){
  updateMom(dt); updateHelpers(dt); updateGuto(dt);
  if(S.phase==='fight'){
    if(S.canThrow){ const sp=1.0+S.round*0.1; S.marker+=S.mdir*sp*dt; if(S.marker>1){S.marker=1;S.mdir=-1;} if(S.marker<0){S.marker=0;S.mdir=1;} }
    else if(!flight && S.throwCD>0){ S.throwCD-=dt*(S.buffs.zoom>0?3:1); if(S.throwCD<=0){ S.canThrow=true; S.marker=0; S.mdir=1; } }
    markerEl.style.left=(S.marker*100)+'%'; markerEl.classList.toggle('wait',!S.canThrow);
    const cool=!S.canThrow; cdEl.style.width=(cool? (flight?100:100*Math.max(0,S.throwCD)/S.cdMax) : 0)+'%';
    if(cool!==S.wasCool){ const wasC=S.wasCool; S.wasCool=cool; timingEl.classList.toggle('cool',cool); hintEl.textContent=cool?'Recarregando a próxima petição…':hintTxt; if(!cool && wasC===true && S.phase==='fight'){ tone(990,0.07,'triangle',0.1); } }
    cdTxtEl.textContent=!cool?'':flight?'Petição a caminho…':('Recarregando '+Math.max(0,S.throwCD).toFixed(1)+'s');
    for(const b of ['duff','zoom','ozzy']) if(S.buffs[b]>0) S.buffs[b]=Math.max(0,S.buffs[b]-dt);
  }
  if(S.buffs.duff>0){ sparkT-=dt; if(sparkT<=0){ sparkT=0.1; spawn('spark',mom.position.clone().add(v3(rv(1),Math.random()*2.2,rv(1))),v3(0,0.8,0),0.6,0.22,0); } }
  if(bubble.visible){ bubble.position.copy(mom.position).add(v3(0,1.0,0)); bubble.scale.setScalar(1+Math.sin(time*4)*0.03); }
  lions.forEach(L=>updateLion(L,dt));
  updateFlight(dt);
  if(S.phase==='revive') updateRevive(dt);
  if(S.phase==='final') updateFinal(dt);
  updateParts(dt); updateCamera(dt);
  buffUiT-=dt; if(buffUiT<=0){ buffUiT=0.2;
    const a=[]; if(S.buffs.duff>0) a.push(`⚡ ${Math.ceil(S.buffs.duff)}s`); if(S.buffs.zoom>0) a.push(`👀 ${Math.ceil(S.buffs.zoom)}s`); if(S.buffs.ozzy>0) a.push(`😳 ${Math.ceil(S.buffs.ozzy)}s`); if(S.buffs.shield) a.push('🛡️ Pipe');
    buffsEl.textContent=a.join('   '); }
}

// ======================================================
//  Entrada
// ======================================================
addEventListener('keydown',e=>{
  if(e.code==='Space'||e.code==='Enter'){ e.preventDefault(); if(S.phase==='title') start(); else if(S.phase==='recruit'||S.phase==='aviso') closeRecruit(); else if(S.phase==='failmenu') restartFromStart(); else throwChinelo(); }
  const n='12345'.indexOf(e.key); if(n>=0) usePower(POWERS[n].id);
});
renderer.domElement.addEventListener('pointerdown',()=>{ audio(); throwChinelo(); });
timingEl.addEventListener('pointerdown',e=>{ e.stopPropagation(); throwChinelo(); });
$('startBtn').addEventListener('click',start);
$('rOk').addEventListener('click',closeRecruit);
$('again').addEventListener('click',()=>location.reload());
$('retryBtn').addEventListener('click',restartFromStart);
$('mute').addEventListener('click',e=>{ e.stopPropagation(); muted=!muted; $('mute').textContent=muted?'🔇':'🔊'; if(master) master.gain.value=muted?0:0.5; });
const fsBtn=$('fs'), de=document.documentElement;
const reqFS=de.requestFullscreen||de.webkitRequestFullscreen, exitFS=document.exitFullscreen||document.webkitExitFullscreen;
if(!reqFS) fsBtn.style.display='none';
fsBtn.addEventListener('pointerdown',e=>e.stopPropagation());
fsBtn.addEventListener('click',async e=>{
  e.stopPropagation();
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement){ try{ screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock(); }catch(_){} await exitFS.call(document); }
    else { await reqFS.call(de); try{ await screen.orientation.lock('landscape'); }catch(_){} }
  }catch(_){}
});
function onResize(){ camera.aspect=innerWidth/innerHeight; camera.fov=camera.aspect<1.3?Math.min(100,2*Math.atan(Math.tan(24.5*Math.PI/180)/camera.aspect)*180/Math.PI):45; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); }
addEventListener('resize',onResize); onResize();

const clock=new THREE.Clock();
window.__game={S, retryRound, restartFromStart, startRevive, step:(dt)=>{ time+=dt; update(dt); renderer.render(scene,camera); }, start, usePower, throwChinelo, roundCleared, startFinal, set paused(v){ paused=v; }};
let paused=false;
(function loop(){ requestAnimationFrame(loop); const dt=Math.min(clock.getDelta(),0.05); if(paused) return; time+=dt; update(dt); renderer.render(scene,camera); })();
})();
