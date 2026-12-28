{
// Шари: файл у data/, кілька файлів можна дати масивом (окремий вузол оновлюється окремим файлом)
const LAYERS=[
 {h:'Каркас',id:'kol',f:['kolony'],t:'Колони 219х6',sw:'#cc3d38',on:1},
 {id:'bal',f:['balky'],t:'Балки INP320',sw:'#a19e5c',on:1},
 {id:'pro',f:['prohony'],t:'Прогони',sw:'#4573d1',on:1},
 {id:'vuz',f:['vuzly'],t:'Вузли каркаса, болти',sw:'#a8abb3',on:1},
 {id:'prof',f:['profnastyl'],t:'Профнастил Н60 (тимчасово)',sw:'#c7ccd6',on:1},
 {id:'ukh',f:['ukhyly'],t:'Ухили покрівлі, стрілки',sw:'#d12924',on:1},
 {h:'Фундаменти',id:'baz',f:['bazy','baza_g3-23'],t:'Бази колон, анкери',sw:'#5c854d',on:1},
 {id:'bet',f:['beton','beton_g3-23'],t:'Ростверк, плити, приямок',sw:'#b8b8ba',on:1},
 {id:'pid',f:['pidloha'],t:'Підлога 150 мм',sw:'#edd6a8',on:1},
 {h:'Інженерні мережі',id:'k2',f:['k2'],t:'Водостік К2 і воронки',sw:'#2973b8',on:1},
 {id:'obl',f:['ov_obl'],t:'Вентобладнання на покрівлі',sw:'#9e70cc',on:1},
 {id:'kor',f:['ov_korob'],t:'Короби, дифузори, касети',sw:'#ccabe6',on:1},
 {id:'tru',f:['ov_truby'],t:'Фреонові труби',sw:'#db617a',on:1},
 {id:'izo',f:['ov_izol'],t:'Ізоляція коробів і труб',sw:'#dbccea',on:0},
 {id:'ovb',f:['ov_bud'],t:'ОВ за віссю Є/3 (поза межами)',sw:'#d1ccdb',on:0},
 {id:'plan',f:['ov_plan'],t:'План покрівлі ОВ, +3,055',sw:'#8a5fb0',on:0,lc:0x8a5fb0},
 {h:'Оточення',id:'bud',f:['budivlia'],t:'Існуюча будівля (зйомка)',sw:'#d9cfc2',on:1},
 {id:'osi',f:['osi'],t:'Осі',sw:'#d9534f',on:1,lc:0xd9534f,dash:1}];
const PRE=[
 ['Увесь навіс',null,{},[-1,-1.2,.8]],   // назва, шари, прозорість, напрям погляду, розділ зауважень
 ['Каркас',['kol','bal','pro','vuz','osi'],{},[-1,-1.2,.6]],
 ['Покрівля й ухили',['bal','pro','prof','ukh','k2','osi'],{prof:.6},[-.7,-1.1,1.3]],
 ['Водостік',['kol','bal','k2','baz','bet','osi'],{kol:.3,bal:.4,bet:.25},[-1,-1.2,.5],'Водостік К2'],
 ['Вентиляція',['kol','bal','pro','obl','kor','tru','k2','osi'],{},[-1,-1.2,.8],'Вентиляція'],
 ['Під стелею, знизу',['bal','pro','kor','tru','k2','osi'],{},[-.5,-.9,-.9],'Вентиляція'],
 ['Бази й фундаменти',['kol','baz','bet','pid','k2','osi'],{bet:.35,pid:.2,k2:.8},[-1,-1.2,.6]],
 ['Навіс і вікна будівлі',['kol','bal','pro','prof','bud','osi'],{},[-.45,-1,.45],'Висоти й вікна']];
const ST={clash:'Заважає',wait:'Чекає рішення',work:'В роботі',fix:'Виправити',done:'Перероблено',ok:'Узгоджено',hold:'Відкладено'},SK=Object.keys(ST);
const SC={clash:0xdc362e,wait:0xe89a14,work:0x0c8f9c,fix:0xb13a94,done:0x2f7de1,ok:0x2e9e5b,hold:0x7f8a98};
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const V3=(x,y,z)=>new THREE.Vector3(x,y,z), O=V3(4250,16000,0), w2s=p=>V3(p[0],p[1],p[2]).sub(O);
let NOTES=[],DOCS=[],NB={},ON={},DB={};      // зауваження, документи, за id, об'єкт -> зауваження
const OBJ=new Map();                         // id об'єкта -> {L,mesh,k,o}
// ---------- сцена
const canvas=$('c'),main=canvas.parentElement,loadEl=$('load'),card=$('card');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.localClippingEnabled=true;
const scene=new THREE.Scene(),pcam=new THREE.PerspectiveCamera(40,1,10,500000);pcam.up.set(0,0,1);
const ocam=new THREE.OrthographicCamera(-1,1,1,-1,-1e6,1e6);ocam.up.set(0,0,1);ocam.userData.h=1000;
let cam=pcam;const ctl=new THREE.OrbitControls(cam,canvas);ctl.enableDamping=true;ctl.dampingFactor=.14;ctl.screenSpacePanning=true;ctl.enableZoom=false;
scene.add(new THREE.HemisphereLight(0xffffff,0xb4bfca,.86));for(const [x,y,z,i] of [[.5,-.8,1,.5],[-.6,.7,.4,.25]]){const s=new THREE.DirectionalLight(0xffffff,i);s.position.set(x,y,z);scene.add(s);}
const CL=[0,1,2].flatMap(a=>{const n=V3(0,0,0);n.setComponent(a,1);return [new THREE.Plane(n.clone(),1e9),new THREE.Plane(n.clone().negate(),1e9)];});
const mq=matchMedia('(prefers-color-scheme: dark)');
function setBg(){const th=document.documentElement.dataset.theme,dark=th==='dark'||mq.matches&&th!=='light';scene.background=new THREE.Color(dark?0x0d1a2b:0xeef3f8);need=2;if(loadEl.hidden)mini();}
let need=2;const inval=()=>{need=Math.max(need,2);};
setBg();new MutationObserver(setBg).observe(document.documentElement,{attributes:true});mq.addEventListener('change',setBg);
const TF=Math.tan(THREE.MathUtils.degToRad(20));
function orthoFrame(){const a=pcam.aspect,h=ocam.userData.h;ocam.left=-h*a;ocam.right=h*a;ocam.top=h;ocam.bottom=-h;ocam.updateProjectionMatrix();}
function resize(){const w=main.clientWidth,h=main.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);pcam.aspect=w/h;pcam.updateProjectionMatrix();orthoFrame();shift();}
const ro=new ResizeObserver(resize);ro.observe(main);
function setProj(ortho){if(ortho===(cam===ocam))return;const dir=cam.position.clone().sub(ctl.target);
 if(ortho){ocam.userData.h=dir.length()*TF;ocam.zoom=1;ocam.position.copy(pcam.position);ocam.quaternion.copy(pcam.quaternion);orthoFrame();cam=ocam;}
 else{pcam.position.copy(ctl.target).add(dir.setLength(ocam.userData.h/ocam.zoom/TF));pcam.updateProjectionMatrix();cam=pcam;lastNear=0;}
 ctl.object=cam;ctl.update();$('vProj').textContent=ortho?'Проєкція: паралельна':'Проєкція: перспектива';inval();}
// ---------- побудова шарів
const pickables=[];
function tri(o,pos,col){const q=o.q,v=o.v,ox=o.o[0]/q-O.x,oy=o.o[1]/q-O.y,oz=o.o[2]/q-O.z,c=o.c;
 const put=i=>{pos.push(v[i*3]/q+ox,v[i*3+1]/q+oy,v[i*3+2]/q+oz);col.push(c[0],c[1],c[2]);};
 if(o.ix)for(const i of o.ix)put(i);
 if(o.fl)for(const F of o.fl){const loops=Array.isArray(F[0])?F:[F],out=loops[0];let nx=0,ny=0,nz=0;const n=out.length;
  for(let i=0;i<n;i++){const a=out[i]*3,b=out[(i+1)%n]*3;nx+=(v[a+1]-v[b+1])*(v[a+2]+v[b+2]);ny+=(v[a+2]-v[b+2])*(v[a]+v[b]);nz+=(v[a]-v[b])*(v[a+1]+v[b+1]);}
  const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),[p,s]=az>=ax&&az>=ay?[0,1]:ax>=ay?[1,2]:[0,2];
  const all=[],L2=loops.map(l=>l.map(i=>{all.push(i);return new THREE.Vector2(v[i*3+p],v[i*3+s]);}));
  let t;try{t=THREE.ShapeUtils.triangulateShape(L2[0],L2.slice(1));}catch(e){continue;}
  for(const f of t)for(const k of f)put(all[k]);}}
function crease(geo,deg){const p=geo.attributes.position.array,n=p.length/9,fn=new Float32Array(n*3),cs=Math.cos(deg*Math.PI/180),M=new Map(),key=i=>Math.round(p[i]*5)+','+Math.round(p[i+1]*5)+','+Math.round(p[i+2]*5);
 for(let t=0;t<n;t++){const a=t*9,ux=p[a+3]-p[a],uy=p[a+4]-p[a+1],uz=p[a+5]-p[a+2],vx=p[a+6]-p[a],vy=p[a+7]-p[a+1],vz=p[a+8]-p[a+2];const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;fn[t*3]=x/l;fn[t*3+1]=y/l;fn[t*3+2]=z/l;
  for(let k=0;k<3;k++){const kk=key(a+k*3);let L=M.get(kk);if(!L)M.set(kk,L=[]);L.push(t);}}
 const nr=new Float32Array(p.length);
 for(let t=0;t<n;t++)for(let k=0;k<3;k++){const L=M.get(key(t*9+k*3));let x=0,y=0,z=0;for(const s of L){const d=fn[s*3]*fn[t*3]+fn[s*3+1]*fn[t*3+1]+fn[s*3+2]*fn[t*3+2];if(Math.abs(d)>=cs){const g=d<0?-1:1;x+=g*fn[s*3];y+=g*fn[s*3+1];z+=g*fn[s*3+2];}}const l=Math.hypot(x,y,z)||1,o=t*9+k*3;nr[o]=x/l;nr[o+1]=y/l;nr[o+2]=z/l;}
 geo.setAttribute('normal',new THREE.BufferAttribute(nr,3));}
function build(L,data){L.group=L.group||new THREE.Group();L.meshes=L.meshes||[];L.edges=L.edges||[];L.lmats=L.lmats||[];
 for(const glass of [false,true]){const objs=data.objs.filter(o=>(o.c[3]<.99)===glass);if(!objs.length)continue;const pos=[],col=[],starts=[];
  for(const o of objs){starts.push(pos.length/9);tri(o,pos,col);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));crease(geo,data.smooth||30);
  const base=glass?.45:1,mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,transparent:glass,opacity:base,depthWrite:!glass,clippingPlanes:CL,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const mesh=new THREE.Mesh(geo,mat);mesh.userData={L,objs,starts,base,col0:geo.attributes.color.array.slice()};L.group.add(mesh);L.meshes.push(mesh);pickables.push(mesh);
  objs.forEach((o,k)=>OBJ.set(o.id,{L,mesh,k,o}));
  const em=new THREE.LineBasicMaterial({color:0x1b2a3c,transparent:true,opacity:.38,clippingPlanes:CL}),ln=new THREE.LineSegments(new THREE.EdgesGeometry(geo,data.edge||35),em);ln.visible=$('edges').checked;L.group.add(ln);L.edges.push(ln);}
 if(data.lines){const lp=[];for(const l of data.lines)for(let i=0;i+5<l.length;i+=3)lp.push(l[i]-O.x,l[i+1]-O.y,l[i+2]-O.z,l[i+3]-O.x,l[i+4]-O.y,l[i+5]-O.z);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));const lm=L.dash?new THREE.LineDashedMaterial({color:L.lc,dashSize:500,gapSize:200,transparent:true}):new THREE.LineBasicMaterial({color:L.lc,transparent:true,clippingPlanes:CL});const ls=new THREE.LineSegments(lg,lm);if(L.dash)ls.computeLineDistances();L.group.add(ls);L.lmats.push(lm);}
 for(const t of data.labels||[]){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#d9534f';x.beginPath();x.arc(128,64,60,0,7);x.fill();x.fillStyle='#fff';x.font='bold 54px Inter,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t.t,128,68);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true}));sp.position.copy(w2s(t.p));L.group.add(sp);TAGS.push(sp);}
 L.group.visible=!!L.on;scene.add(L.group);L.n=(L.n||0)+data.objs.length;full.expandByObject(L.group);}
const full=new THREE.Box3(),TAGS=[];
let dim=1,used=new Set();const FAR=['prof','ukh','bud','pid','izo','plan'];   // при виборі зауваження тло ховається, якщо воно не про нього
function looks(){for(const L of LAYERS){const v=(L.op??1);if(L.group)L.group.visible=!!L.on&&!(dim<1&&FAR.includes(L.id)&&!used.has(L.id));for(const m of L.meshes||[]){const a=Math.min(m.userData.base,v)*dim,t=a<.99;if(m.material.transparent!==t){m.material.transparent=t;m.material.needsUpdate=true;}m.material.opacity=a;m.material.depthWrite=!t;}
  for(const e of L.edges||[])e.material.opacity=.38*Math.min(1,v)*(dim<1?.3:1);}inval();}
// ---------- шари
$('layers').innerHTML=LAYERS.map(L=>(L.h?`<h3>${L.h}</h3>`:'')+`<div class="lay"><input type="checkbox" id="cb-${L.id}" ${L.on?'checked':''}><span class="sw" style="background:${L.sw}"></span><label for="cb-${L.id}">${esc(L.t)}</label><span class="meta" id="m-${L.id}"></span><input type="range" id="op-${L.id}" min="10" max="100" value="100" aria-label="Прозорість: ${esc(L.t)}"></div>`).join('');
function setL(L,on,op){L.on=on;if(op!=null)L.op=op;$('cb-'+L.id).checked=!!on;$('op-'+L.id).value=(L.op??1)*100;if(L.group)L.group.visible=!!on;if(on)lazy(L);}
for(const L of LAYERS){$('cb-'+L.id).addEventListener('change',e=>{setL(L,e.target.checked);inval();});$('op-'+L.id).addEventListener('input',e=>{L.op=e.target.value/100;looks();});}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function getJ(f){for(let k=0;;k++){try{const r=await fetch('data/'+f);if(!r.ok)throw new Error(r.status);return await r.json();}catch(e){if(k>2)throw new Error('не завантажився файл '+f);await wait(400*(k+1));}}}
async function lazy(L){if(L.st)return L.st;$('m-'+L.id).textContent='завантаження…';
 L.st=(async()=>{for(const f of L.f){const J=await getJ(f+'.json');build(L,J);await wait(0);}$('m-'+L.id).textContent=L.n?L.n+' елементів':'лінії';looks();if($('stc').checked)paint();inval();})().catch(e=>{console.error(e);L.st=null;$('m-'+L.id).textContent='не завантажився';});return L.st;}
$('edges').addEventListener('change',e=>{LAYERS.forEach(L=>(L.edges||[]).forEach(x=>x.visible=e.target.checked));inval();});
// ---------- зрізи
const AX=['X (упоперек)','Y (уздовж)','Z (висота)'];
$('cuts').innerHTML=AX.map((N,a)=>`<div class="row" style="margin-top:8px"><span style="width:6.6em">${N}</span><input id="c${a}0" type="range" min="0" max="1000" value="0" aria-label="${N}, від"><input id="c${a}1" type="range" min="0" max="1000" value="1000" aria-label="${N}, до"></div><div class="note" id="cv${a}" style="text-align:right">весь</div>`).join('');
function applyCut(){for(let a=0;a<3;a++){const lo=full.min.getComponent(a),hi=full.max.getComponent(a),t0=$('c'+a+'0').value/1000,t1=$('c'+a+'1').value/1000,v0=lo+(hi-lo)*t0,v1=lo+(hi-lo)*t1,of=O.getComponent(a);
  CL[a*2].constant=t0<=0?1e9:-v0;CL[a*2+1].constant=t1>=1?1e9:v1;$('cv'+a).textContent=t0<=0&&t1>=1?'весь':`${((v0+of)/1000).toFixed(2)} … ${((v1+of)/1000).toFixed(2)} м`.replace(/\./g,',');}inval();}
for(let a=0;a<3;a++)for(const j of '01')$('c'+a+j).addEventListener('input',applyCut);
$('cutReset').onclick=()=>{for(let a=0;a<3;a++){$('c'+a+'0').value=0;$('c'+a+'1').value=1000;}applyCut();};
const inCut=p=>CL.every(pl=>pl.distanceToPoint(p)>=-1);
// ---------- камера
let fly=null;
function go(target,dist,dir,quick){const d=(dir?V3(...dir):cam.position.clone().sub(ctl.target)).normalize().multiplyScalar(dist);fly={t0:performance.now(),ms:quick||matchMedia('(prefers-reduced-motion: reduce)').matches?1:650,p0:cam.position.clone(),q0:ctl.target.clone(),p1:target.clone().add(d),q1:target.clone(),h0:ocam.userData.h/ocam.zoom,h1:dist*TF};inval();}
function fit(dir,quick){const box=new THREE.Box3();for(const L of LAYERS)if(L.on&&L.group&&!['osi','ovb','plan'].includes(L.id))box.expandByObject(L.group);if(box.isEmpty())return;const c=box.getCenter(V3(0,0,0)),s=box.getSize(V3(0,0,0)).length();go(c,s*(pcam.aspect<1?1.5:1.12),dir,quick);}
$('vIso').onclick=()=>fit([-1,-1.2,.8]);$('vTop').onclick=()=>fit([0,-.0001,1]);$('vFront').onclick=()=>fit([0,-1,.0001]);$('vSide').onclick=()=>fit([-1,0,.0001]);$('vProj').onclick=()=>setProj(cam!==ocam);
$('pre').innerHTML=PRE.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('');
$('pre').onchange=e=>{const [,ids,op,dir,sec]=PRE[e.target.value];F.r=NOTES.some(n=>n.r===sec)?sec:'';closeCard();for(const L of LAYERS)setL(L,ids?ids.includes(L.id):!['izo','ovb','plan'].includes(L.id),op[L.id]??1);looks();filters();fit(dir);};
function showAll(){if(cam===ocam)setProj(false);$('cutReset').click();$('pre').value=0;$('pre').onchange({target:$('pre')});}
$('all').onclick=showAll;
// мінівікно: знімок цілої моделі
function mini(){if(full.isEmpty())return;const c=new THREE.PerspectiveCamera(34,146/88,50,400000),b=full.getCenter(V3(0,0,0)),s=full.getSize(V3(0,0,0)).length();c.up.set(0,0,1);c.position.copy(b).add(V3(-1,-1.2,.8).normalize().multiplyScalar(s*1.12));c.lookAt(b);const h=LAYERS.map(L=>L.group&&L.group.visible),W=main.clientWidth,H=main.clientHeight,w=Math.min(W,292),k=w*88/146;if(H<k)return;
 LAYERS.forEach(L=>{if(L.group)L.group.visible=!['osi','izo','ovb','plan'].includes(L.id)&&!!L.group.children.length;});hls.forEach(x=>x.visible=false);renderer.setViewport(0,0,w,k);renderer.setScissor(0,0,w,k);renderer.setScissorTest(true);renderer.render(scene,c);const r=renderer.getPixelRatio(),x=$('mini').getContext('2d');x.drawImage(canvas,0,canvas.height-k*r,w*r,k*r,0,0,292,176);
 renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);LAYERS.forEach((L,i)=>{if(L.group)L.group.visible=h[i];});hls.forEach(x=>x.visible=true);inval();}
// модель не губиться: центр обертання тримається біля неї, відстань обмежена
const KB=new THREE.Box3(),KP=V3(0,0,0);
function keep(){if(full.isEmpty()||fly)return;KB.copy(full).expandByScalar(6000).clampPoint(ctl.target,KP);KP.sub(ctl.target);if(KP.lengthSq()>1){ctl.target.add(KP);cam.position.add(KP);}const v=cam.position.clone().sub(ctl.target),mx=full.getSize(V3(0,0,0)).length()*2.6;if(v.length()>mx)cam.position.copy(ctl.target).add(v.setLength(mx));if(cam===ocam){const z=Math.max(.12,Math.min(400,ocam.zoom));if(z!==ocam.zoom){ocam.zoom=z;ocam.updateProjectionMatrix();}}}
let lastNear=0;function nearFollow(){if(cam!==pcam)return;const d=cam.position.distanceTo(ctl.target),n=Math.max(2,Math.min(200,d/300));if(Math.abs(n-lastNear)>lastNear*.2){cam.near=n;cam.far=Math.max(150000,d*6);cam.updateProjectionMatrix();lastNear=n;}}
ctl.addEventListener('change',inval);
// ---------- вибір
const ray=new THREE.Raycaster(),ndc=e=>{const r=canvas.getBoundingClientRect();return new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);};
function hitAt(e){ray.setFromCamera(ndc(e),cam);const h=ray.intersectObjects(pickables.filter(m=>m.userData.L.on),false).filter(h=>inCut(h.point));return h.find(x=>(x.object.userData.L.op??1)>=.5)||h[0]||null;}
let zp=null,zt=0;
canvas.addEventListener('wheel',e=>{e.preventDefault();fly=null;const now=performance.now();if(!zp||now-zt>350){const h=hitAt(e);if(h){zp=h.point;if(cam===pcam){const d=cam.getWorldDirection(V3(0,0,0)),L=zp.clone().sub(cam.position).dot(d);if(L>50)ctl.target.copy(cam.position).add(d.multiplyScalar(L));}}else{ray.setFromCamera(ndc(e),cam);zp=ray.ray.at(cam.position.distanceTo(ctl.target),V3(0,0,0));}}zt=now;
 const f=Math.pow(1.0015,Math.max(-300,Math.min(300,e.deltaY*(e.deltaMode===1?33:1))));if(f<1&&cam===pcam&&cam.position.distanceTo(ctl.target)*f<120)return;
 if(cam===ocam){const v=cam.getWorldDirection(V3(0,0,0)),dl=zp.clone().sub(ctl.target).multiplyScalar(1-f);dl.sub(v.multiplyScalar(dl.dot(v)));cam.position.add(dl);ctl.target.add(dl);ocam.zoom/=f;ocam.updateProjectionMatrix();}
 else{cam.position.sub(zp).multiplyScalar(f).add(zp);ctl.target.sub(zp).multiplyScalar(f).add(zp);}ctl.update();inval();},{passive:false});
canvas.addEventListener('dblclick',e=>{const h=hitAt(e);if(h)go(h.point,Math.min(cam.position.distanceTo(ctl.target),2500));});
let down=null,touches=0;
canvas.addEventListener('pointerdown',e=>{fly=null;ctl.enableZoom=e.pointerType==='touch';touches=e.isPrimary?1:touches+1;down=e.isPrimary?[e.clientX,e.clientY]:null;},true);
const isTap=e=>down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<(e.pointerType==='touch'?10:4);
canvas.addEventListener('pointerup',e=>{if(M.on||!isTap(e))return;const h=hitAt(e);if(!h){closeCard();return;}const u=h.object.userData,ti=h.faceIndex;let lo=0,hi=u.starts.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(u.starts[m]<=ti)lo=m;else hi=m-1;}showObj(u.objs[lo].id);});
let hls=[];
function clearHl(){for(const h of hls){scene.remove(h);h.geometry.dispose();h.material.dispose();}hls=[];inval();}
function hilite(ids,color,through){clearHl();const by=new Map();for(const id of ids){const r=OBJ.get(id);if(r){if(!by.has(r.mesh))by.set(r.mesh,[]);by.get(r.mesh).push(r.k);}}
 for(const [m,ks] of by){const u=m.userData,p=m.geometry.attributes.position.array,nn=m.geometry.attributes.normal.array,cnt=p.length/9;let len=0;const rg=ks.map(k=>{const a=u.starts[k]*9,b=(k+1<u.starts.length?u.starts[k+1]:cnt)*9;len+=b-a;return [a,b];});
  const P=new Float32Array(len),Q=new Float32Array(len);let o=0;for(const [a,b] of rg){P.set(p.subarray(a,b),o);Q.set(nn.subarray(a,b),o);o+=b-a;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(Q,3));
  const h=new THREE.Mesh(g,through?new THREE.MeshBasicMaterial({color,transparent:true,opacity:.55,side:THREE.DoubleSide,depthTest:false,clippingPlanes:CL}):new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide,clippingPlanes:CL}));h.renderOrder=3;scene.add(h);hls.push(h);}inval();}
function setDim(on){dim=on?.14:1;looks();}
function shift(){main.classList.toggle('open',!card.hidden);const w=main.clientWidth,h=main.clientHeight,o=!card.hidden&&w>760?Math.min(222,w*.24):0;for(const c of [pcam,ocam]){if(o)c.setViewOffset(w,h,o,0,w,h);else c.clearViewOffset();}inval();}
// ---------- картки
const css=s=>`--c:var(--${s})`,rank=n=>SK.indexOf(n.s);
const sheets=n=>n.dc.length?`<div class="sh">${n.dc.map(([d,p])=>{const D=DB[d],g=D.p[p-1];return `<button data-doc="${d}:${p}"><img src="${esc(g.m)}" alt="" loading="lazy"><span>${esc(D.id==='sh'?g.t:D.t+', арк. '+p)}</span></button>`;}).join('')}</div>`:'';
const tel=t=>esc(t).replace(/\+380[\d -]+\d/,m=>`<a href="tel:${m.replace(/[^+\d]/g,'')}">${m}</a>`);
const links=n=>(n.ln||[]).map(([h,L,tx])=>`<div class="need ln"><b>${esc(h)}</b>${L.map(([a,t,u])=>`<p><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(a)}</a> ${esc(t)}</p>`).join('')}${(tx||[]).map(t=>`<p>${tel(t)}</p>`).join('')}</div>`).join('');
const body=(n,full)=>`<div style="${css(n.s)}"><span class="st">${ST[n.s]}</span><span class="who">${esc((n.s==='ok'||n.s==='done'||n.s==='hold'||n.s==='work'?'Стосується: ':'Від кого: ')+n.a.join(', '))}</span></div><div style="margin-top:9px">${n.x.map(t=>`<p>${esc(t)}</p>`).join('')}</div>${n.d?`<div class="need"><b>${n.s==='wait'||n.s==='clash'?'Потрібне рішення':n.s==='work'?'Що робиться':'Що зробити'}</b>${esc(n.d)}</div>`:''}${n.nc?`<div class="need"><b>Зверніть увагу</b>${esc(n.nc)}</div>`:''}${links(n)}${sheets(n)}${full?'':`<div class="btns"><button data-note="${n.id}">Показати місце й елементи</button></div>`}${full&&n.rel.length?`<h3>Пов'язано</h3>`+n.rel.map(r=>row(NB[r])).join(''):''}`;
const row=n=>`<button class="nt" data-note="${n.id}" style="${css(n.s)}"><i class="num" style="font-style:normal">${n.k}</i><b>${esc(n.t)}</b><span>${ST[n.s]} · ${esc(n.a.join(', '))}</span></button>`;
let cur=null;
function openCard(h){card.innerHTML='<button id="cx" aria-label="Закрити картку">×</button>'+h;card.hidden=false;card.scrollTop=0;shift();$('cx').onclick=closeCard;}
function closeCard(){card.hidden=true;shift();cur=null;clearHl();if(dim<1)setDim(false);mark();}
function mark(){document.querySelectorAll('.nt').forEach(b=>b.classList.toggle('on',b.dataset.note===cur));if(shown!==cur){mkPins();}inval();}
function showObj(id){const r=OBJ.get(id);if(!r)return;cur=null;const o=r.o,ns=(ON[id]||[]).slice().sort((a,b)=>rank(a)-rank(b));if(dim<1)setDim(false);hilite([id],ns.length?SC[ns[0].s]:0xffc400,true);
 openCard(`<h2>${esc(o.n)}</h2><table>${Object.entries(o.i).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}${id[0]==='t'?`<tr><td>ID у Tekla</td><td>${id.slice(1)}</td></tr>`:''}</table>`+(ns.length?ns.length===1?`<h2 style="margin-top:12px">${ns[0].k}. ${esc(ns[0].t)}</h2>`+body(ns[0]):`<h3>Зауваження й рішення: ${ns.length}</h3>`+ns.map((n,i)=>`<details class="dn" ${i?'':'open'} style="${css(n.s)}"><summary><i class="dot"></i>${n.k}. ${esc(n.t)}</summary>${body(n)}</details>`).join(''):'<p class="note">До цього елемента зауважень немає.</p>'));mark();}
const ZM={k5:15000,k6:15000,a1:16000,a4:11000,b10:14000,b11:7000,o3:9000,o14:15000,b16:15000,a2:9000,a3:9000,a6:16000,o8:7000,b9:8000,k10:5000,b14:5000,b13:14000,b15:9000,v6:9000,k3:9000,k8:8000,k9:6000,v7:7000},DR={a2:[-.25,-1,.35],a3:[-.35,-1,.4],a6:[-.3,-1,.4],a4:[-.5,-1,.25],o1:[-1,-.9,.35],v3:[-1,-.8,-.25],o8:[-.6,-.9,-.7],o10:[-.6,-.9,-.7],o9:[-.6,-.9,-.7],o2:[-.9,-.9,-.4],o6:[-.5,-1,-.35],o7:[-.8,-1,-.35]};
async function showNote(id,i=0,still){const n=NB[id];if(!n)return;const want=new Set(n.o.filter(x=>!OBJ.has(x)).map(x=>x[0]));if(want.size)await Promise.all(LAYERS.filter(L=>!['izo','ovb','plan'].includes(L.id)||want.has('o')).map(lazy));
 cur=id;used=new Set(n.o.map(x=>OBJ.get(x)?.L.id));if(n.p.length){setDim(n.o.length>0);hilite(n.o,SC[n.s],false);if(!still)go(w2s(n.p[i]),(ZM[id]||4200)*(pcam.aspect<1?1.5:1),DR[id]||(n.p[i][2]<0?[-.9,-1,.45]:[-.8,-1,.5]));}else{clearHl();setDim(false);}
 openCard(`<h2>${n.k}. ${esc(n.t)}</h2>`+(n.p.length>1?`<div class="btns" style="margin-bottom:9px">${n.p.map((p,k)=>`<button data-place="${k}" ${k===i?'style="border-color:var(--acc)"':''}>Місце ${k+1}</button>`).join('')}</div>`:'')+body(n,true)+(n.p.length?`<label class="ck"><input type="checkbox" id="dimb" ${dim<1?'checked':''}> Приглушити решту моделі</label>`:'<p class="note">У моделі це місце не показано.</p>'));
 card.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>showNote(id,+b.dataset.place));const db=$('dimb');if(db)db.onchange=()=>{setDim(db.checked);hilite(n.o,SC[n.s],!db.checked);};mark();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-note],[data-doc]');if(!b)return;if(b.dataset.doc){const [d,p]=b.dataset.doc.split(':');openDoc(d,+p);}else{$('doc').hidden=true;showNote(b.dataset.note);}});
// ---------- перелік і фільтр
const F={r:'',s:new Set(['clash','wait','work','fix','done']),a:new Set(),q:''};
const pass=n=>(!F.r||n.r===F.r||n.r2===F.r)&&(!F.s.size||F.s.has(n.s))&&(!F.a.size||n.a.some(a=>F.a.has(a)))&&(!F.q||(n.t+' '+n.x.join(' ')+' '+n.d+' '+n.a.join(' ')).toLowerCase().includes(F.q));
function filters(){const RR=[...new Set(NOTES.map(n=>n.r))];$('fr').innerHTML=['',...RR].map(q=>`<button class="chip" data-r="${esc(q)}" aria-pressed="${F.r===q}">${esc(q||'Усі розділи')}</button>`).join('');const A=[...new Set(NOTES.flatMap(n=>n.a))];
 $('fs').innerHTML=`<button class="chip" data-s="" aria-pressed="${!F.s.size}">Усі ${NOTES.length}</button>`+SK.filter(s=>NOTES.some(n=>n.s===s)).map(s=>`<button class="chip" data-s="${s}" aria-pressed="${F.s.has(s)}" style="${css(s)}"><i></i>${ST[s]} ${NOTES.filter(n=>n.s===s).length}</button>`).join('');
 $('fa').innerHTML=`<button class="chip" data-a="" aria-pressed="${!F.a.size}">Усі</button>`+A.map(a=>`<button class="chip" data-a="${esc(a)}" aria-pressed="${F.a.has(a)}">${esc(a)} ${NOTES.filter(n=>n.a.includes(a)&&(!F.s.size||F.s.has(n.s))&&(!F.r||n.r===F.r||n.r2===F.r)).length}</button>`).join('');
 const L=NOTES.filter(pass),R=RR.filter(q=>L.some(n=>n.r===q));$('list').innerHTML=R.map(r=>`<h3>${esc(r)}</h3>`+L.filter(n=>n.r===r).map(row).join('')).join('')||'<p class="note">За цим фільтром зауважень немає.</p>';mkPins();mark();if($('stc').checked)paint();}
$('fr').onclick=e=>{const b=e.target.closest('[data-r]');if(b){F.r=b.dataset.r;filters();}};
$('fs').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=b.dataset.s;if(!s)F.s.clear();else F.s.has(s)?F.s.delete(s):F.s.add(s);filters();};
$('fa').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const s=b.dataset.a;if(!s)F.a.clear();else F.a.has(s)?F.a.delete(s):F.a.add(s);filters();};
$('q').oninput=e=>{F.q=e.target.value.trim().toLowerCase();filters();};
function paint(){const on=$('stc').checked;for(const m of pickables){const u=m.userData,a=m.geometry.attributes.color,c=a.array;if(!on)c.set(u.col0);else u.objs.forEach((o,k)=>{const ns=(ON[o.id]||[]).filter(pass).sort((x,y)=>rank(x)-rank(y)),h=ns.length?new THREE.Color(SC[ns[0].s]):null,s=u.starts[k]*9,e=(k+1<u.starts.length?u.starts[k+1]:c.length/9)*9;for(let i=s;i<e;i+=3){c[i]=h?h.r:.82;c[i+1]=h?h.g:.84;c[i+2]=h?h.b:.87;}});a.needsUpdate=true;}inval();}
$('stc').onchange=paint;
// ---------- мітки
let PN=[],shown=null;
function mkPins(){shown=cur;$('pins').innerHTML='';PN=[];for(const n of NOTES)if(pinsOn&&pass(n)||n.id===cur)n.p.forEach((p,i)=>{const b=document.createElement('button');b.className='pin';b.style.cssText=css(n.s);b.textContent=n.k;b.title=n.t;b.setAttribute('aria-label',n.k+'. '+n.t);b.onclick=()=>showNote(n.id,i);$('pins').appendChild(b);PN.push({b,n,i,v:w2s(p)});});inval();}
let pinsOn=true;$('pinB').onclick=()=>{pinsOn=!pinsOn;$('pinB').classList.toggle('on',pinsOn);$('pinB').setAttribute('aria-pressed',pinsOn);mkPins();};
function pins(){const w=canvas.clientWidth,h=canvas.clientHeight,taken=[];for(const q of PN.slice().sort((a,b)=>(b.n.id===cur)-(a.n.id===cur)||rank(a.n)-rank(b.n)||a.i-b.i)){const s=q.v.clone().project(cam),x=(s.x+1)/2*w,y=(1-s.y)/2*h,me=q.n.id===cur;let vis=s.z<1&&s.z>-1&&x>0&&y>0&&x<w&&y<h&&inCut(q.v);if(vis&&!me&&taken.some(t=>Math.hypot(t[0]-x,t[1]-y)<21))vis=false;q.b.style.display=vis?'':'none';if(vis){taken.push([x,y]);q.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;q.b.classList.toggle('on',me);}}}
// ---------- документи
const dv=$('dv'),di=$('di');let dcur=null,Z={x:0,y:0,s:1,m:1},P=new Map();
function dset(){di.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;}
function dfit(){const g=dcur.g,W=dv.clientWidth,H=dv.clientHeight;Z.m=Math.min(W/g.w,H/g.h);Z.s=Z.m;Z.x=(W-g.w*Z.s)/2;Z.y=(H-g.h*Z.s)/2;dset();}
function openDoc(d,p){const D=DB[d],g=D.p[p-1];dcur={d,p,g};$('doc').hidden=false;$('dt').innerHTML=`<b>${esc(g.t)}</b>${esc(D.t)} · ${esc(D.s)} · аркуш ${p} з ${D.p.length}`;di.src=g.m;di.style.width=g.w+'px';di.style.height=g.h+'px';const im=new Image();im.onload=()=>{if(dcur&&dcur.g===g)di.src=g.src;};im.src=g.src;di.alt=g.t;dfit();
 const ns=NOTES.filter(n=>n.dc.some(q=>q[0]===d&&q[1]===p));$('dn').innerHTML=ns.length?'<span style="flex:none;font-size:13px">На моделі:</span>'+ns.map(n=>`<button data-note="${n.id}" style="${css(n.s)}"><i class="dot"></i>${n.k}. ${esc(n.t)}</button>`).join(''):'<span style="font-size:13px">Окремих зауважень до цього аркуша немає.</span>';$('dp').disabled=p<=1;$('dx2').disabled=p>=D.p.length;}
$('dc').onclick=()=>$('doc').hidden=true;$('dp').onclick=()=>dcur.p>1&&openDoc(dcur.d,dcur.p-1);$('dx2').onclick=()=>dcur.p<DB[dcur.d].p.length&&openDoc(dcur.d,dcur.p+1);
function dz(x,y,f){const s=Math.max(Z.m*.8,Math.min(4,Z.s*f));f=s/Z.s;Z.x=x-(x-Z.x)*f;Z.y=y-(y-Z.y)*f;Z.s=s;dset();}
dv.addEventListener('wheel',e=>{e.preventDefault();const r=dv.getBoundingClientRect();dz(e.clientX-r.left,e.clientY-r.top,Math.pow(1.0016,-e.deltaY*(e.deltaMode===1?33:1)));},{passive:false});
dv.addEventListener('pointerdown',e=>{dv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);});
dv.addEventListener('pointermove',e=>{const a=P.get(e.pointerId);if(!a)return;const b=[e.clientX,e.clientY];if(P.size===1){Z.x+=b[0]-a[0];Z.y+=b[1]-a[1];dset();}else{const o=[...P].find(q=>q[0]!==e.pointerId)[1],r=dv.getBoundingClientRect(),d0=Math.hypot(a[0]-o[0],a[1]-o[1]),d1=Math.hypot(b[0]-o[0],b[1]-o[1]);if(d0>0)dz((b[0]+o[0])/2-r.left,(b[1]+o[1])/2-r.top,d1/d0);}P.set(e.pointerId,b);});
for(const t of ['pointerup','pointercancel'])dv.addEventListener(t,e=>P.delete(e.pointerId));
dv.addEventListener('dblclick',e=>{const r=dv.getBoundingClientRect();Z.s>Z.m*1.5?dfit():dz(e.clientX-r.left,e.clientY-r.top,2.6);});
new ResizeObserver(()=>{if(dcur&&!$('doc').hidden)dfit();}).observe(dv);
// ---------- вкладки
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>{x.setAttribute('aria-selected',x===b);$(x.dataset.p).hidden=x!==b;});});
addEventListener('keydown',e=>{if(!$('doc').hidden){if(e.key==='Escape')$('doc').hidden=true;if(e.key==='ArrowLeft')$('dp').click();if(e.key==='ArrowRight')$('dx2').click();return;}if(e.key==='Home'&&!/INPUT|SELECT/.test(e.target.tagName)){e.preventDefault();showAll();return;}if(e.key==='Escape'){if(M.on){if(M.a)M.a=null;else $('mOn').click();inval();}else closeCard();}});
// ---------- лінійка: дві точки з прив'язками
const M={on:false,a:null,meas:[],snap:null,mx:0,my:0,dirty:false,tm:0};
const mTip=document.createElement('div');mTip.id='mtip';main.appendChild(mTip);
const pg=n=>new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Array(n*3).fill(0),3));
const mMk=new THREE.Points(pg(1),new THREE.PointsMaterial({size:11,sizeAttenuation:false,depthTest:false,transparent:true,color:0x00e676}));mMk.renderOrder=10;mMk.visible=false;mMk.frustumCulled=false;scene.add(mMk);
const SNAPC={v:[0x00e676,'вершина'],m:[0x00b0ff,'середина ребра'],e:[0xff9100,'ребро'],f:[0xffffff,'грань']};
const mRub=new THREE.Line(pg(2),new THREE.LineBasicMaterial({color:0xffb300,depthTest:false,transparent:true}));mRub.renderOrder=9;mRub.visible=false;mRub.frustumCulled=false;scene.add(mRub);
const mRubLab=document.createElement('div');mRubLab.className='mlab';mRubLab.style.display='none';main.appendChild(mRubLab);
const CH=new Map();
function chunks(ln){let a=CH.get(ln);if(a)return a;const p=ln.geometry.attributes.position.array,C=1500,m=new Map();for(let i=0;i<p.length;i+=6){const key=[0,1,2].map(j=>Math.floor((p[i+j]+p[i+3+j])/2/C)).join();let c=m.get(key);if(!c)m.set(key,c=[]);for(let k=0;k<6;k++)c.push(p[i+k]);}
 a=[...m.values()].map(arr=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));g.computeBoundingSphere();return new THREE.LineSegments(g);});CH.set(ln,a);return a;}
function wpp(p){const h=canvas.clientHeight||1;return cam===ocam?(cam.top-cam.bottom)/cam.zoom/h:2*cam.position.distanceTo(p)*TF/h;}
function scr(p){const v=p.clone().project(cam);return [(v.x+1)/2*canvas.clientWidth,(1-v.y)/2*canvas.clientHeight,v.z];}
function mSnap(){const r=canvas.getBoundingClientRect(),m=[M.mx,M.my];const h=hitAt({clientX:M.mx+r.left,clientY:M.my+r.top});if(!h)return null;const w=wpp(h.point);let best=null;
 const T=(q,t,lim)=>{const s=scr(q),d=Math.hypot(s[0]-m[0],s[1]-m[1]);if(d<lim&&(!best||d<best.d-.01||t==='v'&&best.t!=='v'))best={p:q.clone(),t,d};};
 const old=ray.params.Line.threshold;ray.params.Line.threshold=w*9;ray.far=h.distance+w*30;const eh=ray.intersectObjects(LAYERS.filter(q=>q.on).flatMap(q=>(q.edges||[]).flatMap(chunks)),false).filter(x=>inCut(x.point)).sort((p,q)=>p.distance-q.distance);ray.params.Line.threshold=old;ray.far=Infinity;
 for(const e of eh.slice(0,12)){const pa=e.object.geometry.attributes.position,A=V3(0,0,0).fromBufferAttribute(pa,e.index),B=V3(0,0,0).fromBufferAttribute(pa,e.index+1);T(A,'v',13);T(B,'v',13);if(!best||best.t!=='v')T(A.clone().add(B).multiplyScalar(.5),'m',10);if(!best){const ab=B.clone().sub(A),t=Math.max(0,Math.min(1,e.point.clone().sub(A).dot(ab)/ab.lengthSq()));T(A.clone().add(ab.multiplyScalar(t)),'e',9);}}
 return {p:best?best.p:h.point.clone(),t:best?best.t:'f',n:h.face.normal.clone()};}
const fmt=v=>Math.round(v).toLocaleString('uk-UA');
function mText(a,b){const d=b.p.clone().sub(a.p);let s=`${fmt(d.length())} мм <small>ΔX ${fmt(Math.abs(d.x))} · ΔY ${fmt(Math.abs(d.y))} · ΔZ ${fmt(Math.abs(d.z))}`;if(a.t==='f'&&a.n)s+=` · до площини ${fmt(Math.abs(d.dot(a.n)))}`;return s+'</small>';}
function mPlace(l,a,b){const s=scr(a.clone().add(b).multiplyScalar(.5));if(s[2]>1||s[2]<-1){l.style.display='none';return;}l.style.display='';l.style.left=s[0]+'px';l.style.top=s[1]+'px';}
function mAdd(a,b){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([a.p,b.p]),new THREE.LineBasicMaterial({color:0xffb300,depthTest:false,transparent:true})),pt=new THREE.Points(ln.geometry,new THREE.PointsMaterial({size:8,sizeAttenuation:false,depthTest:false,transparent:true,color:0xffb300}));for(const q of [ln,pt]){q.renderOrder=9;scene.add(q);}const lab=document.createElement('div');lab.className='mlab';lab.innerHTML=mText(a,b);main.appendChild(lab);M.meas.push({a:a.p,b:b.p,ln,pt,lab});$('mClr').hidden=false;}
$('mClr').onclick=()=>{for(const q of M.meas){scene.remove(q.ln);scene.remove(q.pt);q.lab.remove();}M.meas=[];M.a=null;$('mClr').hidden=true;inval();};
function mFrame(){for(const q of M.meas)mPlace(q.lab,q.a,q.b);if(!M.on){mMk.visible=mRub.visible=false;mTip.style.display=mRubLab.style.display='none';return;}if(M.dirty){M.dirty=false;M.snap=mSnap();}const s=M.snap;
 mMk.visible=!!s;mTip.style.display=s?'':'none';if(s){const p=mMk.geometry.attributes.position;p.setXYZ(0,s.p.x,s.p.y,s.p.z);p.needsUpdate=true;mMk.material.color.setHex(SNAPC[s.t][0]);mTip.textContent=SNAPC[s.t][1];mTip.style.left=M.mx+14+'px';mTip.style.top=M.my+12+'px';}
 mRub.visible=!!(M.a&&s);if(M.a&&s){const p=mRub.geometry.attributes.position;p.setXYZ(0,M.a.p.x,M.a.p.y,M.a.p.z);p.setXYZ(1,s.p.x,s.p.y,s.p.z);p.needsUpdate=true;mRubLab.innerHTML=mText(M.a,s);mPlace(mRubLab,M.a.p,s.p);}else mRubLab.style.display='none';}
canvas.addEventListener('pointermove',e=>{if(!M.on)return;const r=canvas.getBoundingClientRect();M.mx=e.clientX-r.left;M.my=e.clientY-r.top;clearTimeout(M.tm);M.tm=setTimeout(()=>{M.dirty=true;inval();},60);});
canvas.addEventListener('pointerup',e=>{if(!M.on||!isTap(e))return;const r=canvas.getBoundingClientRect();M.mx=e.clientX-r.left;M.my=e.clientY-r.top;const s=mSnap();if(!s)return;if(!M.a)M.a=s;else{mAdd(M.a,s);M.a=null;}M.snap=s;inval();});
$('mOn').onclick=()=>{M.on=!M.on;$('mOn').classList.toggle('on',M.on);M.a=null;M.snap=null;canvas.style.cursor=M.on?'crosshair':'';if(M.on)closeCard();inval();};
// ---------- цикл
function loop(){requestAnimationFrame(loop);if(fly){const k=Math.min(1,(performance.now()-fly.t0)/fly.ms),e=k<.5?2*k*k:1-2*(1-k)*(1-k);cam.position.lerpVectors(fly.p0,fly.p1,e);ctl.target.lerpVectors(fly.q0,fly.q1,e);if(cam===ocam){ocam.userData.h=fly.h0+(fly.h1-fly.h0)*e;ocam.zoom=1;orthoFrame();}if(k>=1)fly=null;inval();}
 ctl.update();if(need<=0)return;need--;keep();nearFollow();for(const q of TAGS){const k=wpp(q.position)*(canvas.clientWidth<600?.66:1);q.scale.set(60*k,30*k,1);}mFrame();renderer.render(scene,cam);pins();}
window.__v={get cam(){return cam},ctl,O,OBJ,LAYERS,scene,renderer,showNote,showObj,openDoc,go,get NOTES(){return NOTES}};
resize();loop();
(async()=>{[NOTES,DOCS]=await Promise.all([getJ('notes.json'),getJ('docs.json')]);NOTES.forEach(n=>{NB[n.id]=n;for(const o of n.o)(ON[o]=ON[o]||[]).push(n);});DOCS.forEach(d=>DB[d.id]=d);getJ('stan.json').then(q=>$('stan').textContent='Стан моделі: '+q.t).catch(()=>{});
 $('pd').innerHTML=DOCS.map(d=>`<h2 style="margin-top:14px">${esc(d.t)}</h2><p class="note" style="margin:-4px 0 0">${esc(d.s)}</p><div class="sh">${d.p.map((g,i)=>`<button data-doc="${d.id}:${i+1}"><img src="${esc(g.m)}" alt="" loading="lazy"><span>${esc(g.t)}</span></button>`).join('')}</div>`).join('');
 filters();const Q=LAYERS.filter(L=>L.on);let k=0,first=true;
 for(const id of ['kol','bal','pro']){await lazy(LAYERS.find(L=>L.id===id));loadEl.textContent=`Завантаження моделі: ${++k} з ${Q.length} шарів`;if(first&&id==='bal'){fit([-1,-1.2,.8],true);first=false;}}
 const rest=Q.filter(L=>!['kol','bal','pro'].includes(L.id));await Promise.all([0,1,2].map(async()=>{for(let L;L=rest.shift();){await lazy(L);loadEl.textContent=`Завантаження моделі: ${++k} з ${Q.length} шарів`;}}));
 fit([-1,-1.2,.8],true);loadEl.hidden=true;mini();const h=()=>{const i=location.hash.slice(1);if(NB[i])showNote(i);};h();addEventListener('hashchange',h);
})().catch(e=>{loadEl.hidden=false;loadEl.textContent='Помилка: '+e.message;});
}
