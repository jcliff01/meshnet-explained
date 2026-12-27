// 3D diagram: a private network drawn as a glass sheet above the real internet.
import * as T from './vendor/three.module.min.js';

const V=(x,y,z)=>new T.Vector3(x,y,z);
const TOP=3.7,GROUND=.42;
const devices={phone:[-4.3,-2.3],photos:[-4.4,2.5],pc:[4.4,2.4],server:[4.3,-2.4]};
// Everything a message touches on the ground: devices, home and office routers, and internet routers r1 to r5.
const spots={...devices,home:[-3.2,1.7],work:[3.3,1.5],r1:[-1.5,.7],r2:[1.5,.8],r3:[.1,-.8],r4:[-1.8,-1.7],r5:[1.9,-1.9]};
const wires=[['photos','home'],['home','r1'],['pc','work'],['work','r2'],['r1','r2'],['r1','r3'],['r2','r3'],['r1','r4'],['r3','r4'],['r3','r5'],['r2','r5'],['phone','r4'],['server','r5']];
const looks={
 mesh:{sheet:'Meshnet',server:'Server',links:[['phone','photos'],['phone','pc'],['phone','server'],['photos','pc'],['photos','server'],['pc','server']],
  top:['phone','photos'],ground:['phone','r4','r1','home','photos']},
 hub:{sheet:'VPN',server:'VPN hub',links:[['phone','server'],['photos','server'],['pc','server']],
  top:['phone','server','photos'],ground:['phone','r4','r3','r5','server','r5','r2','r1','home','photos']}
};

export function start(box,{onChange,still}){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');box.prepend(canvas);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,1,120);
 scene.add(new T.HemisphereLight(0xffffff,0x9fb8c0,1.7));
 const sun=new T.DirectionalLight(0xffffff,1.55);sun.position.set(-6,14,7);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9});sun.shadow.radius=5;scene.add(sun);

 // Colours come from the page, so the diagram follows light and dark mode.
 const mats={},probe=document.createElement('i');box.append(probe);probe.hidden=true;
 const mat=(name,extra)=>mats[name+(extra?JSON.stringify(extra):'')]??=Object.assign(new T.MeshStandardMaterial({roughness:.75,...extra}),{userData:{name}});
 const paint=()=>{for(const m of Object.values(mats)){probe.style.color=`var(--${m.userData.name})`;m.color.setStyle(getComputedStyle(probe).color)}};

 const add=(geo,m,x,y,z,parent=scene)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;parent.add(o);return o};
 const block=(w,h,d,m,x,y,z,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const rod=(a,b,r,m,p)=>{const o=add(new T.CylinderGeometry(r,r,a.distanceTo(b),10),m,0,0,0,p);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o};
 const ground=k=>V(spots[k][0],GROUND+.12,spots[k][1]),sky=k=>V(devices[k][0],TOP+.2,devices[k][1]);

 // The real world: sea, islands, internet routers.
 block(13.4,.3,8.8,mat('sea2'),0,-.17,0);
 const island=(cx,cz,rx,rz,wob)=>{
  const pts=wob.map((w,i)=>{const a=i/wob.length*Math.PI*2;return V(cx+Math.cos(a)*rx*w,-(cz+Math.sin(a)*rz*w),0)});
  const smooth=new T.CatmullRomCurve3(pts,true).getPoints(64).slice(0,-1).map(p=>new T.Vector2(p.x,p.y));
  const g=new T.ExtrudeGeometry(new T.Shape(smooth),{depth:.22,bevelEnabled:true,bevelSize:.12,bevelThickness:.1,bevelSegments:3});g.rotateX(-Math.PI/2);
  add(g,mat('land'),0,.08,0);
 };
 island(-4,2.2,1.75,1.45,[1,.94,1.05,.97,1,1.04,.95,1.03]);island(4.1,2.1,1.7,1.4,[1.03,.96,1,1.05,.97,1,.95,1.02]);
 island(-4.3,-2.4,1.5,1.25,[.98,1.05,.95,1,1.03,.96,1.02,.95]);island(4.3,-2.5,1.5,1.2,[1.02,.95,1.03,.98,1.04,.97,1,1]);
 for(const r of ['r1','r2','r3','r4','r5'])add(new T.CylinderGeometry(.27,.32,.42,24),mat('ink'),spots[r][0],.2,spots[r][1]);
 for(const r of ['home','work']){block(.6,.18,.36,mat('ink'),spots[r][0],GROUND+.1,spots[r][1]);for(const s of [-.2,.2])block(.05,.42,.05,mat('ink'),spots[r][0]+s,GROUND+.3,spots[r][1]-.12)}

 const models={
  phone:p=>{block(.5,.95,.1,mat('ink'),0,.5,0,p);block(.4,.78,.02,mat('sea'),0,.52,.06,p)},
  photos:p=>{block(.75,.9,.7,mat('ink'),0,.45,0,p);for(const x of [-.18,.18])block(.24,.6,.02,mat('sea'),x,.5,.36,p)},
  pc:p=>{block(1.15,.72,.08,mat('ink'),0,.72,0,p);block(1.02,.58,.02,mat('sea'),0,.73,.05,p);block(.1,.4,.1,mat('ink'),0,.2,-.04,p);block(.55,.06,.35,mat('ink'),0,.03,0,p)},
  server:p=>{for(const y of [.2,.58,.96]){block(.85,.32,.7,mat('ink'),0,y,0,p);block(.4,.06,.02,mat('sea'),.14,y,.36,p);block(.08,.08,.02,mat('route'),-.28,y,.36,p)}}
 };
 const glass=mat('land',{transparent:true,opacity:.42,depthWrite:false,roughness:.2});
 add(new T.BoxGeometry(11.6,.08,7.4),glass,0,TOP,0).receiveShadow=false;
 const rim=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(11.6,.08,7.4)),new T.LineBasicMaterial());rim.position.y=TOP;scene.add(rim);
 for(const k in devices){
  const g=new T.Group();g.position.set(devices[k][0],GROUND,devices[k][1]);models[k](g);scene.add(g);
  add(new T.CylinderGeometry(.42,.42,.16,32),mat('route'),devices[k][0],TOP+.12,devices[k][1]);
  for(let y=1.75;y<TOP-.1;y+=.28)add(new T.SphereGeometry(.045,8,6),mat('route'),devices[k][0],y,devices[k][1]);
 }

 const envelope=()=>{const g=new T.Group();block(.72,.5,.08,mat('land'),0,0,0,g);block(.8,.58,.05,mat('route'),0,0,-.03,g);
  rod(V(-.32,.2,.06),V(0,-.04,.06),.025,mat('route'),g);rod(V(.32,.2,.06),V(0,-.04,.06),.025,mat('route'),g);scene.add(g);return g};
 const mailTop=envelope(),mailGround=envelope();

 // Labels are HTML, so they stay sharp and readable.
 const tags=[];
 const tag=(text,pos,cls='')=>{const e=document.createElement('span');e.className='tag '+cls;e.setAttribute('aria-hidden','true');e.textContent=text;box.append(e);tags.push({e,pos});return e};
 const names={phone:'Phone',photos:'Photos',pc:'Office PC'},serverTag=tag('',sky('server').add(V(0,.55,0)));
 for(const k in names)tag(names[k],sky(k).add(V(0,.55,0)));
 tag('On the road',V(-4.3,.1,-1),'place');tag('Home',V(-4.2,.1,4),'place');tag('Office',V(4.3,.1,3.9),'place');tag('Data center',V(4.3,.1,-1),'place');
 const sheetTag=tag('',V(0,TOP+.1,3.7),'sheet');tag('The real internet',V(0,0,4.4),'sheet');

 let look,links=new T.Group(),topPath,groundPath;scene.add(links);
 const route=(ks,f)=>{const p=new T.CurvePath();ks.slice(1).forEach((k,i)=>p.add(f(ks[i],k)));return p};
 const arc=(a,b)=>{const s=sky(a),e=sky(b),m=s.clone().lerp(e,.5);m.y+=.35;return new T.QuadraticBezierCurve3(s,m,e)};
 function show(name){
  look=looks[name];links.traverse(o=>o.geometry?.dispose());links.clear();
  const on=(path,[a,b])=>path.some((k,i)=>i&&(k===a&&path[i-1]===b||k===b&&path[i-1]===a));
  for(const w of wires){const hot=on(look.ground,w);rod(ground(w[0]),ground(w[1]),hot?.075:.035,mat(hot?'route':'soft'),links)}
  for(const l of look.links){const hot=on(look.top,l);add(new T.TubeGeometry(arc(...l),24,hot?.085:.035,8),mat(hot?'route':'soft'),0,0,0,links)}
  topPath=route(look.top,arc);groundPath=route(look.ground,(a,b)=>new T.LineCurve3(ground(a),ground(b)));
  serverTag.textContent=look.server;sheetTag.textContent=look.sheet;
  onChange({top:look.top.length-1,ground:look.ground.length-1});
  recolour();
 }

 let turn=-.42,tilt=box.clientWidth<600?.66:.5,held=false,touched=false,w=1,h=1;
 function render(time=0){
  if(!touched&&!still.matches)turn=-.42+Math.sin(time/4200)*.32;
  const aspect=w/h,far=Math.max(7.9/(Math.tan(Math.PI/12)*aspect),21);
  camera.aspect=aspect;camera.updateProjectionMatrix();
  camera.position.set(Math.sin(turn)*Math.cos(tilt)*far,1.4+Math.sin(tilt)*far,Math.cos(turn)*Math.cos(tilt)*far);camera.lookAt(0,1.2,0);
  const t=still.matches?.5:Math.min(1,time/4600%1.12);
  mailTop.position.copy(topPath.getPointAt(t)).y+=.35;mailGround.position.copy(groundPath.getPointAt(t)).y+=.45;
  mailTop.quaternion.copy(camera.quaternion);mailGround.quaternion.copy(camera.quaternion);
  renderer.render(scene,camera);
  for(const {e,pos} of tags){const p=pos.clone().project(camera);e.style.transform=`translate(-50%,-50%) translate(${(p.x+1)/2*w}px,${(1-p.y)/2*h}px)`}
 }
 function recolour(){paint();probe.style.color='var(--ink)';rim.material.color.setStyle(getComputedStyle(probe).color);render(performance.now())}

 let frame=0,visible=false;
 const loop=time=>{render(time);frame=requestAnimationFrame(loop)};
 const run=()=>{cancelAnimationFrame(frame);if(visible&&!still.matches)frame=requestAnimationFrame(loop);else if(look)render()};
 const sizes=new ResizeObserver(()=>{const width=box.clientWidth,height=box.clientHeight;if(!width||!height)return;w=width;h=height;renderer.setSize(w,h,false);if(look)render(performance.now())});
 const seen=new IntersectionObserver(([e])=>{visible=e.isIntersecting;run()});
 const spin=(dx,dy=0)=>{touched=true;turn-=dx;tilt=Math.min(1.25,Math.max(.12,tilt+dy));if(still.matches)render()};
 canvas.addEventListener('pointerdown',e=>{held=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!held)return;spin((e.clientX-held[0])*.008,e.pointerType==='mouse'?(e.clientY-held[1])*.006:0);held=[e.clientX,e.clientY]});
 for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>held=false);
 still.addEventListener('change',run);
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',recolour);
 const theme=new MutationObserver(recolour);theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 show('mesh');sizes.observe(box);seen.observe(box);
 return{show,spin};
}
