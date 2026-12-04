import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#galaxy-canvas');
const section = document.querySelector('#galaxy');
if (!canvas || !section) throw new Error('Galaxy canvas not found');

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.setSize(section.clientWidth, section.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x020611, 0.009);
const camera = new THREE.PerspectiveCamera(53, section.clientWidth / section.clientHeight, .1, 240);
camera.position.set(0, 0, 17);
scene.add(new THREE.AmbientLight(0x91b8ff, 1.05));
const key = new THREE.PointLight(0x8dbdff, 115, 90); key.position.set(-7, 8, 9); scene.add(key);
const rim = new THREE.PointLight(0x1d6fff, 90, 70); rim.position.set(8, -4, -20); scene.add(rim);

const starGeo = new THREE.BufferGeometry();
const starCount = window.innerWidth < 700 ? 1300 : 2600;
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPositions[i*3] = (Math.random()-.5)*100;
  starPositions[i*3+1] = (Math.random()-.5)*85;
  starPositions[i*3+2] = -Math.random()*115 + 25;
  const tint = .65 + Math.random()*.35;
  starColors[i*3] = .55*tint; starColors[i*3+1] = .72*tint; starColors[i*3+2] = tint;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions,3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors,3));
const stars = new THREE.Points(starGeo,new THREE.PointsMaterial({size:.105,vertexColors:true,transparent:true,opacity:.9,sizeAttenuation:true}));
scene.add(stars);

const dustGeo = new THREE.BufferGeometry(), dustPos = [];
for(let i=0;i<800;i++) dustPos.push((Math.random()-.5)*40,(Math.random()-.5)*34,-Math.random()*100);
dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(dustPos,3));
const dust = new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0x4b8fff,size:.035,transparent:true,opacity:.55}));
scene.add(dust);

const world = new THREE.Group(); scene.add(world);
const starSpecs = [
  {name:'Fathul Kutub',color:0x9acbff,desc:'Menyelami khazanah keilmuan dan turats.'},
  {name:'Ujian Gelombang 1',color:0xb8caff,desc:'Menguji kesiapan dan ketekunan akademik.'},
  {name:'Khitobah Imamah',color:0x8edfff,desc:'Melatih kepemimpinan dan komunikasi.'},
  {name:'Taftis Kutub',color:0xc1d8ff,desc:'Menjaga ketelitian dalam tradisi keilmuan.'},
  {name:'Amaliyah Tadris',color:0x79baff,desc:'Mengamalkan ilmu melalui praktik mengajar.'},
  {name:'Ujian Lisan',color:0xa8caff,desc:'Mengukur pemahaman dan komunikasi lisan.'},
  {name:'Ujian Gelombang 2',color:0x91a8ff,desc:'Evaluasi menyeluruh materi KMI.'},
  {name:'Rihlah Iqtishadiyah',color:0x8de5ff,desc:'Menjelajahi inovasi, teknologi, dan ekonomi.'},
  {name:'Yudisium Kelulusan',color:0xd2e5ff,desc:'Penetapan hasil akhir pendidikan.'},
  {name:'Pembekalan Pengabdian',color:0x8dbbff,desc:'Bersiap menjalankan amanah.'},
  {name:'Haflatu Takhrij',color:0xc2dcff,desc:'Merayakan perjuangan dan awal pengabdian.'}
];
const starMeshes = [];
const glowCanvas=document.createElement('canvas');glowCanvas.width=128;glowCanvas.height=128;
const glowCtx=glowCanvas.getContext('2d');
const glowGradient=glowCtx.createRadialGradient(64,64,1,64,64,63);
glowGradient.addColorStop(0,'rgba(255,255,255,1)');
glowGradient.addColorStop(.12,'rgba(170,220,255,.9)');
glowGradient.addColorStop(.32,'rgba(75,155,255,.32)');
glowGradient.addColorStop(1,'rgba(35,110,255,0)');
glowCtx.fillStyle=glowGradient;glowCtx.fillRect(0,0,128,128);
const glowTexture=new THREE.CanvasTexture(glowCanvas);
const starCoreGeo=new THREE.SphereGeometry(.075,16,12);
const makeStar=(spec,i)=>{
  const g=new THREE.Group();
  const core=new THREE.Mesh(starCoreGeo,new THREE.MeshBasicMaterial({color:0xffffff}));
  g.add(core);
  const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:spec.color,transparent:true,opacity:.92,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(1.35,1.35,1);g.add(glow);
  const flareMat=new THREE.LineBasicMaterial({color:spec.color,transparent:true,opacity:.68});
  const flareGeo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.48,0,0),new THREE.Vector3(.48,0,0),new THREE.Vector3(0,0,0),new THREE.Vector3(0,-.48,0),new THREE.Vector3(0,.48,0)]);
  const flare=new THREE.LineSegments(flareGeo,flareMat);g.add(flare);
  const z=-7-i*4.65, x=(i%2===0?-1:1)*(1.8+(i%3)*.75), y=Math.sin(i*1.7)*1.25;
  g.position.set(x,y,z);g.userData={index:i,glow,flare,core};world.add(g);starMeshes.push(g);
};
starSpecs.forEach(makeStar);

// A Milky Way-like diagonal band, inspired by the supplied night-sky reference.
const milkyGeo=new THREE.BufferGeometry(),milkyPos=[],milkyColor=[];
for(let i=0;i<5200;i++){
  const t=(Math.random()-.5)*92;
  const spread=(Math.random()+Math.random()+Math.random()-1.5)*3.7;
  const depth=(Math.random()-.5)*44-42;
  const angle=-.22;
  milkyPos.push(t, t*angle+spread, depth);
  const warm=Math.random();
  milkyColor.push(.58+warm*.35,.62+warm*.19,.82+Math.random()*.18);
}
milkyGeo.setAttribute('position',new THREE.Float32BufferAttribute(milkyPos,3));
milkyGeo.setAttribute('color',new THREE.Float32BufferAttribute(milkyColor,3));
const milkyWay=new THREE.Points(milkyGeo,new THREE.PointsMaterial({size:.075,vertexColors:true,transparent:true,opacity:.7,depthWrite:false}));
world.add(milkyWay);


const mascot=new THREE.Group();scene.add(mascot);
const silver=new THREE.MeshStandardMaterial({color:0xbac9dc,metalness:.82,roughness:.26});
const lightSilver=new THREE.MeshStandardMaterial({color:0xe6f0ff,metalness:.74,roughness:.22});
const dark=new THREE.MeshStandardMaterial({color:0x07152c,metalness:.4,roughness:.35});
const blue=new THREE.MeshStandardMaterial({color:0x168cff,emissive:0x087bff,emissiveIntensity:1.2,metalness:.45,roughness:.22});
const white=new THREE.MeshStandardMaterial({color:0xdceaff,metalness:.2,roughness:.8});
const addMesh=(parent,geo,mat,pos,scale)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m;};
addMesh(mascot,new THREE.SphereGeometry(1,32,24),silver,[0,0,0],[.72,.78,.62]);
addMesh(mascot,new THREE.SphereGeometry(1,32,24),dark,[0,-.03,.49],[.57,.48,.22]);
addMesh(mascot,new THREE.SphereGeometry(1,24,18),blue,[-.29,.04,.68],[.18,.09,.07]);
addMesh(mascot,new THREE.SphereGeometry(1,24,18),blue,[.29,.04,.68],[.18,.09,.07]);
addMesh(mascot,new THREE.OctahedronGeometry(.22),blue,[0,.55,.54],[.78,1.1,.42]);
addMesh(mascot,new THREE.ConeGeometry(.19,.64,5),lightSilver,[-.47,.68,-.02],[.72,1,.7]).rotation.z=.28;
addMesh(mascot,new THREE.ConeGeometry(.19,.64,5),lightSilver,[.47,.68,-.02],[.72,1,.7]).rotation.z=-.28;
addMesh(mascot,new THREE.CylinderGeometry(.55,.68,.92,8),silver,[0,-1.02,0],[1,1, .72]);
addMesh(mascot,new THREE.OctahedronGeometry(.23),blue,[0,-.95,.53],[.8,1.3,.35]);
addMesh(mascot,new THREE.SphereGeometry(.28,20,16),lightSilver,[-.72,-.65,.02],[1.25,.85,.85]);
addMesh(mascot,new THREE.SphereGeometry(.28,20,16),lightSilver,[.72,-.65,.02],[1.25,.85,.85]);
const cape=addMesh(mascot,new THREE.ConeGeometry(.9,1.9,4,1,true),white,[0,-1.15,-.52],[1.05,.75,.28]);cape.rotation.x=.2;
for(let side of [-1,1]){addMesh(mascot,new THREE.CylinderGeometry(.16,.19,.72,8),silver,[side*.43,-1.85,.02],[1,1,1]);addMesh(mascot,new THREE.BoxGeometry(.48,.2,.65),lightSilver,[side*.43,-2.23,.14],[1,1,1]);}
mascot.scale.setScalar(.78);
const halo=new THREE.PointLight(0x3f9bff,7,12);mascot.add(halo);halo.position.set(0,0,1);
const guideOrbit=new THREE.Mesh(new THREE.TorusGeometry(1.4,.012,8,80),new THREE.MeshBasicMaterial({color:0x64aaff,transparent:true,opacity:.55}));guideOrbit.rotation.x=1.2;guideOrbit.position.y=-.5;mascot.add(guideOrbit);

const raycaster=new THREE.Raycaster(), pointer=new THREE.Vector2();
let activeStar=0, scrollP=0, pointerX=0, pointerY=0;
const lines=[
 'Salam penjelajah. Ikuti cahaya biru untuk menemukan kisah Credence.',
 'Setiap perjalanan dimulai dengan ilmu dan rasa ingin tahu.',
 'Kepercayaan dibangun dari ketekunan, bukan sekadar kata-kata.',
 'Terus bergerak. Setiap tantangan membentuk karakter.',
 'Ilmu menjadi bermakna ketika diamalkan.',
 'Keberanian menyampaikan ilmu tumbuh melalui latihan.',
 'Ketelitian adalah bagian dari amanah keilmuan.',
 'Perjalanan ini menyiapkan kita untuk memberi manfaat.',
 'Pandanglah masa depan dengan wawasan yang luas.',
 'Amanah baru menanti setelah perjalanan pendidikan.',
 'Satu angkatan, satu perjuangan, banyak jalan kebaikan.'
];
const lineEl=document.querySelector('#tsiqah-line'), sectorEl=document.querySelector('#galaxy-sector'), progressEl=document.querySelector('#galaxy-progress');
const list=document.querySelector('#star-list');
const events=window.CREDENCE_ACARA||[];
const listSpecs=events.length?events:starSpecs;
listSpecs.forEach((a,i)=>{
 const b=document.createElement('button');b.className='star-stop';b.type='button';
 b.innerHTML='<span class="star-dot" aria-hidden="true">✦</span><span><strong></strong><small></small></span>';
 b.querySelector('strong').textContent=(i+1).toString().padStart(2,'0')+' · '+(a.n||starSpecs[i%starSpecs.length].name);
 b.querySelector('small').textContent=a.d||starSpecs[i%starSpecs.length].desc;
 b.addEventListener('click',()=>{if(window.CREDENCE_OPEN_ACTIVITY)window.CREDENCE_OPEN_ACTIVITY(i);});
 list.appendChild(b);
});
const updateJourney=()=>{
 const r=section.getBoundingClientRect(), max=Math.max(1,section.offsetHeight-innerHeight);
 scrollP=THREE.MathUtils.clamp(-r.top/max,0,1);
 const travel=scrollP*55;
 camera.position.z=17-travel;
 camera.position.y=Math.sin(scrollP*Math.PI*2)*1.1;
 camera.position.x=Math.sin(scrollP*Math.PI*3)*.8;
 camera.lookAt(Math.sin(scrollP*Math.PI*2)*.35,0,camera.position.z-18);
 const n=Math.min(starSpecs.length-1,Math.floor(scrollP*starSpecs.length));
 if(n!==activeStar){activeStar=n;const eventName=(events[n]&&events[n].n)||starSpecs[n].name;lineEl.textContent='Di hadapanmu: '+eventName+'. '+(lines[n]||lines[0]);sectorEl.textContent=String(n+1).padStart(2,'0');}
 progressEl.textContent=String(Math.round(scrollP*100)).padStart(2,'0');
};
const clock=new THREE.Clock();
const resize=()=>{const w=section.clientWidth,h=section.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
window.addEventListener('resize',resize);
window.addEventListener('scroll',updateJourney,{passive:true});
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;pointer.set(pointerX*2,-pointerY*2);raycaster.setFromCamera(pointer,camera);canvas.style.cursor=raycaster.intersectObjects(starMeshes,true).length?'pointer':'grab';});
canvas.addEventListener('pointerleave',()=>{canvas.style.cursor='default';});
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;
 raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects(starMeshes,true);
 if(hits.length){let o=hits[0].object;while(o.parent&&o.userData.index===undefined)o=o.parent;const i=o.userData.index;if(Number.isInteger(i)&&window.CREDENCE_OPEN_ACTIVITY)window.CREDENCE_OPEN_ACTIVITY(i);}
});
const tick=()=>{
 requestAnimationFrame(tick);
 const dt=Math.min(clock.getDelta(),.04), elapsed=clock.elapsedTime;
 stars.rotation.y+=dt*.0012;dust.rotation.z+=dt*.0008;
 starMeshes.forEach((s,i)=>{const pulse=1+Math.sin(elapsed*1.8+i*1.3)*.12;s.userData.glow.scale.setScalar(1.35*pulse);s.userData.flare.material.opacity=.42+Math.sin(elapsed*2+i)*.28;s.rotation.z=Math.sin(elapsed*.3+i)*.12;});
 milkyWay.rotation.z=Math.sin(elapsed*.035)*.025;
 mascot.position.set(camera.position.x-3.25+pointerX*.22,camera.position.y-1.55-pointerY*.16,camera.position.z-7.5);
 mascot.rotation.y=Math.sin(elapsed*.55)*.09+pointerX*.12;
 mascot.position.y+=prefersReduced?0:Math.sin(elapsed*1.25)*.12;
 guideOrbit.rotation.z=elapsed*.18;
 renderer.render(scene,camera);
};
if(!prefersReduced) tick(); else { renderer.render(scene,camera); window.addEventListener('scroll',()=>renderer.render(scene,camera),{passive:true}); }
updateJourney();


/* Keep Tsiqah present as a guide across the complete site */
const guide=document.querySelector('#tsiqah-guide');
if(guide){
 const guideLine=document.querySelector('#tsiqah-global-line');
 const guideCopy={top:'Selamat datang, penjelajah. Mari temukan perjalanan Credence.',galaxy:'Ikuti orbit dan pilih planet untuk membuka kisah setiap kegiatan.',falsafah:'Fondasi Credence adalah ilmu, akhlak, dan amanah.',kegiatan:'Setiap kegiatan adalah satu tahap pembentukan karakter.',jadwal:'Perhatikan lintasan waktu. Setiap tahap memiliki perannya.',personalia:'Di balik perjalanan ini ada orang-orang yang memegang amanah.'};
 const sections=['top','galaxy','falsafah','kegiatan','jadwal','personalia'].map(id=>document.getElementById(id)).filter(Boolean);
 const observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(visible&&guideLine)guideLine.textContent=guideCopy[visible.target.id]||guideCopy.top;},{threshold:[.15,.35,.6]});
 sections.forEach(s=>observer.observe(s));
 guide.querySelector('button').addEventListener('click',()=>guide.classList.toggle('collapsed'));
}
