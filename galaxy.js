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
const planetSpecs = [
  {name:'Fathul Kutub',color:0x3c8be8,desc:'Menyelami khazanah keilmuan dan turats.'},
  {name:'Ujian Gelombang 1',color:0x8b9eff,desc:'Menguji kesiapan dan ketekunan akademik.'},
  {name:'Khitobah Imamah',color:0x5bc7ff,desc:'Melatih kepemimpinan dan komunikasi.'},
  {name:'Taftis Kutub',color:0x91a9d9,desc:'Menjaga ketelitian dalam tradisi keilmuan.'},
  {name:'Amaliyah Tadris',color:0x428dff,desc:'Mengamalkan ilmu melalui praktik mengajar.'},
  {name:'Ujian Lisan',color:0x75a7ed,desc:'Mengukur pemahaman dan komunikasi lisan.'},
  {name:'Ujian Gelombang 2',color:0x6b7be9,desc:'Evaluasi menyeluruh materi KMI.'},
  {name:'Rihlah Iqtishadiyah',color:0x39b8d9,desc:'Menjelajahi inovasi, teknologi, dan ekonomi.'},
  {name:'Yudisium Kelulusan',color:0xa6baff,desc:'Penetapan hasil akhir pendidikan.'},
  {name:'Pembekalan Pengabdian',color:0x3987e9,desc:'Bersiap menjalankan amanah.'},
  {name:'Haflatu Takhrij',color:0x79caff,desc:'Merayakan perjuangan dan awal pengabdian.'}
];
const planetMeshes = [];
const sphere = new THREE.SphereGeometry(1,40,32);
const makePlanet=(spec,i)=>{
  const g=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color:spec.color,roughness:.72,metalness:.24,emissive:spec.color,emissiveIntensity:.11});
  const core=new THREE.Mesh(sphere,mat); core.scale.setScalar(.78+(i%3)*.12); g.add(core);
  const cloud=new THREE.Mesh(new THREE.SphereGeometry(1.012,32,24),new THREE.MeshBasicMaterial({color:0x8fcaff,transparent:true,opacity:.075,side:THREE.BackSide})); cloud.scale.copy(core.scale).multiplyScalar(1.14);g.add(cloud);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.14,.018,8,100),new THREE.MeshBasicMaterial({color:0x9ccaff,transparent:true,opacity:.62}));ring.rotation.x=1.18+(i%3)*.18;ring.rotation.y=.22;ring.scale.set(1.45,.7,1);g.add(ring);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshStandardMaterial({color:0xd9eaff,emissive:0x285d9e,emissiveIntensity:.4}));moon.position.set(1.28,.52,.12);g.add(moon);
  const halo=new THREE.PointLight(spec.color,3.4,5);halo.position.set(0,0,0);g.add(halo);
  const z=-7-i*4.65, x=(i%2===0?-1:1)*(1.8+(i%3)*.75), y=Math.sin(i*1.7)*1.25;
  g.position.set(x,y,z);g.userData={index:i,ring,core};world.add(g);planetMeshes.push(g);
};
planetSpecs.forEach(makePlanet);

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
let activePlanet=0, scrollP=0, targetScroll=0, pointerX=0, pointerY=0, lastTouch=0;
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
const list=document.querySelector('#planet-list');
const events=window.CREDENCE_ACARA||[];
const listSpecs=events.length?events:planetSpecs;
listSpecs.forEach((a,i)=>{
 const b=document.createElement('button');b.className='planet-stop';b.type='button';
 b.innerHTML='<span class="planet-dot"></span><span><strong></strong><small></small></span>';
 b.querySelector('strong').textContent=(i+1).toString().padStart(2,'0')+' · '+(a.n||planetSpecs[i%planetSpecs.length].name);
 b.querySelector('small').textContent=a.d||planetSpecs[i%planetSpecs.length].desc;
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
 const n=Math.min(planetSpecs.length-1,Math.floor(scrollP*planetSpecs.length));
 if(n!==activePlanet){activePlanet=n;const eventName=(events[n]&&events[n].n)||planetSpecs[n].name;lineEl.textContent='Di hadapanmu: '+eventName+'. '+(lines[n]||lines[0]);sectorEl.textContent=String(n+1).padStart(2,'0');}
 progressEl.textContent=String(Math.round(scrollP*100)).padStart(2,'0');
};
const clock=new THREE.Clock();
const resize=()=>{const w=section.clientWidth,h=section.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
window.addEventListener('resize',resize);
window.addEventListener('scroll',updateJourney,{passive:true});
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointerX=(e.clientX-r.left)/r.width-.5;pointerY=(e.clientY-r.top)/r.height-.5;pointer.set(pointerX*2,-pointerY*2);raycaster.setFromCamera(pointer,camera);canvas.style.cursor=raycaster.intersectObjects(planetMeshes,true).length?'pointer':'grab';});
canvas.addEventListener('pointerleave',()=>{canvas.style.cursor='default';});
canvas.addEventListener('click',e=>{
 const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;
 raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects(planetMeshes,true);
 if(hits.length){let o=hits[0].object;while(o.parent&&o.userData.index===undefined)o=o.parent;const i=o.userData.index;if(Number.isInteger(i)&&window.CREDENCE_OPEN_ACTIVITY)window.CREDENCE_OPEN_ACTIVITY(i);}
});
const tick=()=>{
 requestAnimationFrame(tick);
 const dt=Math.min(clock.getDelta(),.04), elapsed=clock.elapsedTime;
 stars.rotation.y+=dt*.0012;dust.rotation.z+=dt*.0008;
 planetMeshes.forEach((p,i)=>{p.userData.core.rotation.y+=dt*(.08+i*.006);p.userData.ring.rotation.z+=dt*.018;});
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
