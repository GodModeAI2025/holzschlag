
import * as T from 'three';
import {net,online} from './duo.js';
const $=q=>document.querySelector(q);
const retry=$('#retry');
retry.onclick=()=>location.reload();
function fail(e){
  console.warn(e);
  $('#problem').hidden=false;
  $('#loading').textContent='Der Waldplatz konnte nicht geladen werden. Prüfe, ob WebGL 2 im Browser eingeschaltet ist.';
  retry.hidden=false;
}
try{start(T)}catch(e){fail(e)}
function start(T){

const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let seed=19764;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const range=(a,b)=>a+(b-a)*rnd();
const canvas=$('#world'),overlay=$('#aim'),ink=overlay.getContext('2d');
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.01;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.05,60);
scene.background=new T.Color(0x42422a);
scene.fog=new T.FogExp2(0x627b77,.048);
const sunlight=new T.DirectionalLight(0xffdfad,3.44);
sunlight.position.set(-6.8,7.3,-4.7);
sunlight.castShadow=true;
sunlight.shadow.mapSize.set(1536,1536);
Object.assign(sunlight.shadow.camera,{near:.1,far:24,left:-5,right:5,bottom:-5,top:5});
sunlight.shadow.normalBias=.012;sunlight.shadow.bias=-.00015;sunlight.shadow.radius=3;
scene.add(sunlight,new T.HemisphereLight(0xd3ecff,0xa86233,1.23));
const fillLight=new T.DirectionalLight(0xd3e7ff,.49);fillLight.position.set(1,2,4);scene.add(fillLight);
const wood=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.92,...options});
function add(geo,mat,parent=scene,shadow=true){
  const mesh=new T.Mesh(geo,mat);mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d');draw(g,w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
function speckle(g,n,w,h,alpha=.17){
  for(let i=0;i<n;i++){
    g.fillStyle=rnd()>.46?'rgba(246,234,184,'+rnd()*alpha+')':'rgba(51,22,10,'+rnd()*alpha+')';
    g.fillRect(rnd()*w,rnd()*h,range(.5,2.5),range(.5,2.5));
  }
}
function barkTexture(base,pale=false){
  const t=texture(1024,512,(g,w,h)=>{
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){
      const x=range(-16,w),y=range(-150,h),length=range(16,310),width=range(1,17),offset=range(-7,7);
      g.beginPath();g.moveTo(x,y);
      for(let j=0;j<=8;j++)g.lineTo(x+range(-3,3)+offset*j/8,y+length*j/8);
      for(let j=8;j>=0;j--)g.lineTo(x+width*sin(PI*j/8)+range(-3,3)+offset*j/8,y+length*j/8);
      g.fillStyle=['#220f0a52','#2f170d47','#140e0b50','#ffdfa123','#ecd59d21'][i%5];g.fill();
      g.lineWidth=rnd()*2;g.strokeStyle='#27100724';g.stroke();
    }
    for(let j=0;j<320;j++){
      const x=rnd()*w,y=rnd()*h;
      g.strokeStyle=pale?'#321b15a9':'#160f08ad';g.lineWidth=range(1,4);g.beginPath();g.moveTo(x,y);
      g.lineTo(x+range(-4,7),y+range(3,68));g.lineTo(x+range(-6,8),y+range(70,114));g.stroke();
    }
    if(pale)for(let i=0;i<260;i++){g.fillStyle='#372822bc';g.fillRect(rnd()*w,rnd()*h,range(1,44),range(1,6))}
    speckle(g,36000,w,h,.26);
    const shade=g.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#ffb55e1f');shade.addColorStop(1,'#130b0294');g.fillStyle=shade;g.fillRect(0,0,w,h);
  });
  // Kleinere Querrisse unterbrechen die langen Furchen der Rinde.
  const g=t.image.getContext('2d');
  for(let i=1;i<=360;i++){
    const x=(i*453.1)%1024,y=(i*83.3)%512;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+sin(i)*8,y+12);g.lineTo(x-3,y+22+i%37);
    g.strokeStyle=pale?'#23181194':i%4?'#12080853':'#ffc67643';g.lineWidth=1+i%3;g.stroke();
  }
  t.wrapS=T.RepeatWrapping;t.repeat.x=1.5;return t;
}
function grain(color){
  const t=texture(512,512,(g,w,h)=>{
    g.fillStyle=color;g.fillRect(0,0,w,h);
    for(let i=0;i<4500;i++){
      const x=rnd()*w,y=rnd()*h;
      g.strokeStyle=rnd()<.6?'#80341036':'#fff3b338';g.lineWidth=range(.4,2);
      g.beginPath();g.moveTo(x,y);g.lineTo(x+range(-4,3),y+range(15,440));g.stroke();
    }
    speckle(g,10000,w,h);
  });return t;
}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function outline(radius,rough=1){
  const raw=Array.from({length:96},(_,i)=>{
    const a=TAU*i/96,r=radius*(.984+rough*(.035*sin(a*3+seed%5)+.018*cos(a*7)+range(-.022,.028)));
    return [cos(a)*r,sin(a)*r*.975];
  }).sort((a,b)=>a[0]-b[0]);
  const chain=pts=>{
    const list=[];
    for(const p of pts){while(list.length>1&&cross(list.at(-2),list.at(-1),p)<=0)list.pop();list.push(p)}
    list.pop();return list;
  };
  return chain(raw).concat(chain(raw.reverse()));
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const minus=(p,q)=>[p[0]-q[0],p[1]-q[1]];
const plus=(p,q)=>[p[0]+q[0],p[1]+q[1]];
const mul=(p,f)=>[p[0]*f,p[1]*f];
function measure(poly){
  let twice=0,x=0,z=0;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],k=a[0]*b[1]-b[0]*a[1];
    twice+=k;x+=(a[0]+b[0])*k;z+=(a[1]+b[1])*k;
  }
  return {area:Math.abs(twice)*.5,center:twice?[x/(3*twice),z/(3*twice)]:[0,0]};
}
function slice(poly,origin,dir){
  const n=[-dir[1],dir[0]],l=[],r=[],hits=[];
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const d=dot(minus(a,origin),n),e=dot(minus(b,origin),n);
    if(d>=-1e-8)l.push(a);
    if(d<=1e-8)r.push(a);
    if(Math.abs(d)<1e-8)hits.push(a);
    if((d>1e-8&&e< -1e-8)||(d< -1e-8&&e>1e-8)){
      const h=plus(a,mul(minus(b,a),d/(d-e)));l.push(h);r.push(h);hits.push(h);
    }
  }
  return {polys:[l,r],hits,areas:[measure(l).area,measure(r).area]};
}
function rings(poly,radius,color,weathered=false){
  return texture(1024,1024,(g,w,h)=>{
    g.fillStyle=weathered?'#b37e4b':color;g.fillRect(0,0,w,h);
    const px=w*.5,scale=w*.455/radius;
    const heart=[range(-.16,.13)*radius,range(-.12,.13)*radius];
    const start=range(1,5);
    function line(k){
      g.beginPath();
      for(let j=0;j<=256;j++){
        const angle=TAU*j/256;
        const r=k*radius*(1+.035*sin(3*angle+start)+.019*sin(8*angle+4*k)+.009*cos(16*angle-3*k)+.004*sin(43*angle+1.4*k));
        const x=px+scale*(heart[0]*(1-k)+r*cos(angle)),y=px+scale*(heart[1]*(1-k)-r*sin(angle)*.98);
        if(!j)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.closePath();
    }
    for(let k=1.13;k>.03;k-=range(.012,.036)){
      line(k);g.lineWidth=range(2,7);g.strokeStyle=weathered?'#48210832':'#75380827';g.stroke();
      line(k-.004);g.lineWidth=range(.6,2.8);g.strokeStyle=weathered?'#5729149c':'#8037116e';g.stroke();
      line(k+.008);g.strokeStyle='#fff3c144';g.stroke();
    }
    for(let i=0;i<2100;i++){
      const a=rnd()*TAU,r=range(13,510),x=px+cos(a)*r,y=px+sin(a)*r;
      g.strokeStyle=i%3?'#79391924':'#fff6b343';
      g.lineWidth=rnd()*1.7;g.beginPath();g.moveTo(x,y);g.lineTo(x+cos(a)*38,y+sin(a)*38);g.stroke();
    }
    const shade=g.createRadialGradient(px,px,70,px,px,540);
    shade.addColorStop(0,weathered?'#3e1b08a8':'#9b3d0150');shade.addColorStop(.56,weathered?'#421c0692':'#fff1c119');shade.addColorStop(.7,weathered?'#b8641214':'#e48b140d');shade.addColorStop(1,'#74250773');g.fillStyle=shade;g.fillRect(0,0,w,h);
    for(let i=0;i<(weathered?18:7);i++){
      const a=rnd()*TAU,r=range(weathered?150:315,450),x=px+r*cos(a),z=px+r*sin(a);
      g.beginPath();g.moveTo(x,z);
      for(let j=1;j<=7;j++){const f=r+(527-r)*j/7;g.lineTo(px+cos(a)*f+range(-4,4),px+sin(a)*f+range(-4,4))}
      g.lineTo(px+cos(a+.019)*500,px+sin(a+.019)*500);
      g.fillStyle=weathered?'#271708b3':'#80350e98';g.fill();
    }
    g.lineJoin='round';
    g.beginPath();
    for(const [x,z] of poly)g.lineTo(px+scale*x,px-scale*z);
    g.closePath();g.strokeStyle='#f8cc7880';g.lineWidth=weathered?88:63;g.stroke();
    g.strokeStyle=weathered?'#42260c':'#552f15';g.lineWidth=weathered?51:31;g.stroke();
    g.strokeStyle='#271708';g.lineWidth=11;g.stroke();
    const grain=g.createLinearGradient(0,0,w,h);grain.addColorStop(0,'#fff8cd30');grain.addColorStop(1,'#6b23081a');g.fillStyle=grain;g.fillRect(0,0,w,h);
    speckle(g,72000,w,h,.32);
    // Faserverlauf um zwei kleine, außermittige Astansätze.
    for(const [x,y,a,s] of [[.263,.29,.78,.87],[.73,.637,-.34,.59]]){
      g.save();g.translate(w*x,h*y);g.rotate(a);g.scale(s,s*.71);
      for(let j=12;j;j--){
        g.beginPath();g.ellipse(sin(j*.3)*4,cos(j*.34)*4,j*4,j*3,.11,0,TAU);
        g.strokeStyle=j%2?'#68290f48':'#fff2c747';g.lineWidth=2+(j%3);g.stroke();
        if(j===3){g.fillStyle='#62290799';g.fill()}
      }
      g.restore();
    }
  });
}
function textured(map,bump=.018){
  return wood(0xffffff,{map,bumpMap:map,bumpScale:bump*1.43,roughness:.81,side:T.DoubleSide});
}
function logMesh(poly,whole,radius,height,materials,stump=false){
  const pos=[],uv=[],geo=new T.BufferGeometry(),y=height/2;
  const tri=(a,b,c,ta,tb,tc)=>{pos.push(...a,...b,...c);uv.push(...ta,...tb,...tc)};
  const top=p=>[p[0],y,p[1]],bottom=p=>[p[0]*(stump?1.12:1),-y,p[1]*(stump?1.12:1)];
  const tex=p=>[.5+.455*p[0]/radius,.5+.455*p[1]/radius];
  for(let i=2;i<poly.length;i++){
    const a=poly[0],b=poly[i-1],c=poly[i];
    tri(top(a),top(c),top(b),tex(a),tex(c),tex(b));
    tri(bottom(a),bottom(b),bottom(c),tex(a),tex(b),tex(c));
  }
  geo.addGroup(0,pos.length/3,0);
  for(const bark of [true,false]){
    const at=pos.length/3;
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const edge=whole.some((p,j)=>Math.abs(cross(p,whole[(j+1)%whole.length],a))+Math.abs(cross(p,whole[(j+1)%whole.length],b))<.000001);
      if(edge!==bark)continue;
      const map=p=>Math.atan2(p[1],p[0])/TAU+.5;
      const u1=bark?map(a):0;let u2=bark?map(b):1;
      if(u2<u1)u2++;
      tri(top(a),top(b),bottom(b),[u1,1],[u2,1],[u2,0]);
      tri(top(a),bottom(b),bottom(a),[u1,1],[u2,0],[u1,0]);
    }
    if(pos.length/3>at)geo.addGroup(at,pos.length/3-at,bark?1:2);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  return add(geo,materials);
}

const moss=wood(0x5d662c),pine=wood(0x343d24),soil=wood(0x5a3d23),cap=wood(0xce4722),cream=wood(0xffdf9f);
const earthMap=texture(1024,1024,(g,w,h)=>{
  g.fillStyle='#50422b';g.fillRect(0,0,w,h);
  for(let i=0;i<3200;i++){
    const x=rnd()*w,y=rnd()*h,r=range(5,90);
    const color=['#314124','#566333','#35281c','#89703b','#6d5028'][i%5];
    const spot=g.createRadialGradient(x,y,0,x,y,r);spot.addColorStop(0,color+'c0');spot.addColorStop(1,color+'00');
    g.fillStyle=spot;g.fillRect(x-r,y-r,r*2,r*2);
  }
  speckle(g,97000,w,h,.32);
  for(let i=0;i<33000;i++){
    const x=rnd()*w,y=rnd()*h;
    g.strokeStyle=i%2?'#ce9e4f61':'#36240d88';g.beginPath();g.moveTo(x,y);g.lineTo(x+range(-11,11),y+range(-9,9));g.stroke();
  }
  const shade=g.createRadialGradient(w/2,h/2,125,w/2,h/2,420);shade.addColorStop(0,'#1c1309ee');shade.addColorStop(.24,'#1c130900');shade.addColorStop(.62,'#1c130929');shade.addColorStop(1,'#11190abc');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
});
const ground=add(new T.PlaneGeometry(13,13),textured(earthMap,.045),scene,false);
ground.rotation.x=-PI/2;ground.position.y=-.14;
const stumpOutline=outline(1.59,1.3);
const bark=textured(barkTexture('#5b3928'),.14),endGrain=textured(grain('#c69d63'));
const base=logMesh(stumpOutline,stumpOutline,1.59,.925,[textured(rings(stumpOutline,1.59,'',true),.034),bark,endGrain],true);
base.position.y=.3125;
const Y=.775,H=.9,topY=Y+H;
function between(a,b,r,tip,mat,parent=scene,count=10){
  const axis=b.clone().sub(a);
  const object=add(new T.CylinderGeometry(tip,r,axis.length(),count),mat,parent);
  object.position.copy(a).lerp(b,.5);object.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());return object;
}
function ellipse(at,x,y,z,mat,parent=scene){
  const object=add(new T.SphereGeometry(1,12,8),mat,parent);
  object.position.copy(at);object.scale.set(x,y,z);return object;
}
for(let i=0;i<11;i++){
  const t=i*.571;
  const root=ellipse(V(cos(t)*1.69,-.02,sin(t)*1.69),range(.4,.8),range(.22,.38),range(.17,.37),bark);
  root.rotation.y=-t;root.rotation.z=-.32;
}
function instances(geo,count,locate,shadows=true){
  const instance=new T.InstancedMesh(geo,wood(0xffffff,{side:T.DoubleSide}),count);
  const a=new T.Object3D();
  for(let i=0;i<count;i++){
    a.scale.setScalar(1);a.rotation.set(0,0,0);
    const color=locate(a,i);
    a.updateMatrix();instance.setMatrixAt(i,a.matrix);
    instance.setColorAt(i,new T.Color(color).multiplyScalar(range(.69,1.16)));
  }
  instance.castShadow=shadows;instance.receiveShadow=true;scene.add(instance);return instance;
}
const leafShape=new T.Shape();
leafShape.moveTo(-.6,0);leafShape.quadraticCurveTo(-.27,.39,.2,.26);leafShape.lineTo(.64,0);leafShape.quadraticCurveTo(.26,-.32,-.24,-.18);leafShape.closePath();
const leafGeo=new T.ShapeGeometry(leafShape),leafColors=[0xcd711d,0xc18932,0xc6ab3f,0x973e1d,0x7d5230,0xa27333,0xe29b1f,0x963c1e,0x938138];
const surface=()=>{const t=range(0,TAU),r=range(1.76,6.6);return [r*cos(t),r*sin(t)]};
instances(leafGeo,1180,(o,i)=>{
  const [x,z]=surface();o.position.set(x,range(-.118,-.085),z);o.rotation.set(-PI/2+range(-.12,.15),range(-.15,.15),rnd()*TAU);
  o.scale.setScalar(range(.08,.27));o.scale.y*=.63+.8*(i%9)/8;
  o.rotation.x+=.43*sin(i*1.52);o.position.y+=.013*(i%4);
  return leafColors[i%leafColors.length];
},false);
instances(new T.IcosahedronGeometry(1,0),260,(o,i)=>{
  const [x,z]=surface();o.position.set(x,-.125,z);o.rotation.set(range(0,.35),rnd()*PI,range(-.35,.35));
  o.scale.set(range(.038,.19),range(.03,.13),range(.06,.25));
  return [0x514b3c,0x46402e,0x807460,0x817255,0x64523b][i%5];
});
const bladeGeo=new T.BufferGeometry();
bladeGeo.setAttribute('position',new T.Float32BufferAttribute([-.085,0,0,.085,0,0,.11,.5,.1,.11,.5,.1,.085,0,0,.19,.52,.1,.11,.5,.1,.19,.52,.1,.4,1,.28],3));
bladeGeo.computeVertexNormals();
const bushes=Array.from({length:148},surface);
instances(bladeGeo,2300,(o,i)=>{
  const [x,z]=bushes[i%bushes.length];
  o.position.set(x+range(-.2,.2),-.125,z+range(-.2,.2));o.rotation.set(rnd()*.54,range(0,TAU),range(-.4,.15));
  o.scale.setScalar(range(.12,.48));return [0x727837,0x9d8b37,0x596c35,0x536328][i%4];
},false);
for(const [x,z,f] of [[-1.91,.65,.82],[-2.15,.32,1.2],[-2.26,.78,.62],[1.76,-.77,1],[1.97,-.45,.65],[1.54,1.12,.52]]){
  const m=new T.Group();scene.add(m);m.position.set(x,-.12,z);m.scale.setScalar(f);m.rotation.z=range(-.33,.33);
  between(V(),V(0,.31,0),.074,.039,cream,m);
  const top=add(new T.SphereGeometry(.19,16,8,0,TAU,0,PI*.56),cap,m);top.scale.y=.74;top.position.y=.262;
  ellipse(V(0,.236,0),.186,.026,.186,cream,m);
  for(let i=0;i<8;i++){
    const t=i*.782,r=range(.015,.16);
    ellipse(V(cos(t)*r,.266+.14*Math.sqrt(1-(r/.19)**2),sin(t)*r),.019,.008,.015,cream,m);
  }
}
const birch=textured(barkTexture('#d4c398',true),.03);
const lightCut=textured(rings(stumpOutline,1.59,'#d7a563'),.016);
const stock=[];
for(let i=0;i<12;i++){
  const x=i<7?-2.8:2.86,z=i<7?-1.98:-1.64;
  const p=outline(.243,1.13),len=range(1.66,2.4);
  const log=logMesh(p,p,.243,len,[lightCut,i%3?bark:birch,endGrain]);
  const j=i<7?i:i-7;
  log.position.set(x+((j%3)-1)*.49+(j>2?.2:0),.1+Math.floor(j/3)*.455,z+range(-.19,.25));
  log.rotation.set(PI/2+sin(i)*.054,cos(i*.49)*.026,(x>0?-.64:.69)+sin(i*4.9)*.098);
  log.scale.set(1+.11*cos(i*4),1+.098*sin(i*.88),1-.072*sin(i));
  stock.push(log);
}
for(let i=0;i<12;i++){
  const t=range(0,TAU),r=range(4.6,6);
  const x=cos(t)*r,z=sin(t)*r;
  const trunk=between(V(x,-.14,z),V(x,2.3,z),range(.32,.54),.24,i%4?bark:birch);
  if(z<0)ellipse(V(x,1.9,z),.75,.4,.79,pine);
}
const flecks=instances(leafGeo,27,(o,i)=>leafColors[i%leafColors.length],false);
const fleckPaths=Array.from({length:27},()=>[range(-5,5),range(-3,4),range(.05,.13),range(0,TAU)]);

const axe=new T.Group();scene.add(axe);
const patina=texture(256,256,(g,w,h)=>{
  const wash=g.createLinearGradient(0,0,w,h);
  for(const [at,v] of [[0,'#526675'],[.26,'#788b91'],[.38,'#49616a'],[.53,'#344757'],[.89,'#78929b'],[1,'#4e6971']])wash.addColorStop(at,v);
  g.fillStyle=wash;g.fillRect(0,0,w,h);
  for(let j=0;j<260;j++){
    const x=(j*311)%w,y=j*19%h;
    g.fillStyle=j%3?'#dfd9c533':'#192e343e';g.fillRect(x,y,1+(j%3),2+j%37);
  }
  g.strokeStyle='#92a9ad75';g.lineWidth=7;g.strokeRect(4,4,w-8,h-8);
});
const steel=wood(0xffffff,{metalness:.34,roughness:.31,map:patina,bumpMap:patina,bumpScale:.018}),edge=wood(0xcfd4ca,{metalness:.32,roughness:.29}),leather=wood(0x603727);
const handle=textured(grain('#c5813b'),.019);
function wedge(profile,width,material){
  const vertices=[];
  const point=(i,side)=>[profile[i][0],profile[i][1],width[i]*side];
  for(let i=1;i<profile.length-1;i++){
    for(const s of [-1,1])vertices.push(...point(0,s),...point(i,s),...point(i+1,s));
  }
  for(let i=0;i<profile.length;i++){
    const n=(i+1)%profile.length;
    vertices.push(...point(i,1),...point(n,1),...point(n,-1),...point(i,1),...point(n,-1),...point(i,-1));
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
  const tex=[];
  for(let i=0;i<vertices.length;i+=9){
    const top=vertices[i+1]>.77&&vertices[i+4]>.77&&vertices[i+7]>.77;
    for(let j=i;j<i+9;j+=3)tex.push(vertices[j]+.5,top?.5+vertices[j+2]*3.6:vertices[j+1]/.78);
  }
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  material.side=T.DoubleSide;return add(geo,material,axe);
}
wedge([[-.48,.065],[0,.023],[.48,.065],[.31,.51],[.25,.78],[-.25,.78],[-.27,.46]],[.018,.018,.018,.118,.139,.139,.12],steel);
wedge([[-.48,.07],[0,.026],[.48,.07],[.515,-.033],[0,-.08],[-.515,-.033]],[.018,.018,.018,.003,.003,.003],edge);
const collar=add(new T.TorusGeometry(.117,.017,8,22),edge,axe);
collar.position.set(0,.564,.113);
const pin=add(new T.CylinderGeometry(.053,.046,.023,12),wood(0xc49359,{metalness:.25}),axe);
pin.position.set(-.174,.794,0);
between(V(0,.57,-.19),V(.015,.53,.42),.096,.106,handle,axe,16);
between(V(.015,.53,.41),V(.036,.488,.85),.106,.075,handle,axe,16);
between(V(.036,.488,.84),V(.05,.46,1.5),.075,.087,handle,axe,16);
for(let i=0;i<5;i++){
  const wrap=add(new T.TorusGeometry(.098,.014,7,18),i===2?edge:leather,axe);
  wrap.position.set(.007,.546-i*.002,.211+i*.032);wrap.rotation.x=.066;
}
between(V(.05,.46,1.48),V(0,.35,2.1),.084,.108,leather,axe);
between(V(0,.35,2.08),V(.008,.39,2.19),.111,.128,handle,axe);
for(let i=0;i<12;i++){
  const band=add(new T.TorusGeometry(.09+i*.0017,.008,6,14),i%3?soil:leather,axe);
  band.position.set(.05-i*.0043,.46-i*.0092,1.49+i*.052);band.rotation.x=.18;
}
// Unter den seitlichen Holzvorräten liegt ein weicher Kontaktschatten.
const contact=texture(128,128,g=>{
  const q=g.createRadialGradient(64,64,15,64,64,64);
  q.addColorStop(0,'#1b140cce');q.addColorStop(.63,'#1b140c84');q.addColorStop(1,'#1b140c00');
  g.fillStyle=q;g.fillRect(0,0,128,128);
});
for(const side of [-1,1]){
  const shade=add(new T.PlaneGeometry(3.43,3.8),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}),scene,false);
  shade.rotation.x=-PI/2;shade.position.set(side*2.85,-.071,-1.84);
}
const fragments=instances(new T.TetrahedronGeometry(1,0),52,(o,i)=>[0xf1c071,0xa66029,0xffd791,0xffba57,0x71442b][i%5],false);
fragments.visible=false;
let chips=[],chipAt=0;
function spray(at,dir,power){
  chipAt=performance.now()/1000;fragments.visible=true;
  chips=Array.from({length:fragments.count},(_,i)=>{
    const start=mul(dir,range(-.34,.34)),a=rnd()*TAU,r=range(.6,2.9)*power;
    return {p:V(at[0]+start[0],topY-.02,at[1]+start[1]),v:V(cos(a)*r,range(.9,3.8)*power,sin(a)*r),spin:range(-12,12),size:range(.015,.057),length:range(1.7,4.1)};
  });
}
let audio,noise;
const prefsKey='holzschlag.1';
let saved={count:0,best:0,pile:[],sound:true};
try{
  const v=JSON.parse(localStorage.getItem(prefsKey));
  if(v&&Number.isSafeInteger(v.count)&&v.count>=0&&Number.isFinite(v.best)&&Array.isArray(v.pile))saved={...saved,...v};
}catch{}
function persist(){
  try{localStorage.setItem(prefsKey,JSON.stringify(saved))}
  catch{$('#loss').textContent='Der Stapel bleibt nur in diesem Tab. Der Browser hat keinen Speicher freigegeben.'}
}
function prepareAudio(){
  if(!saved.sound||!window.AudioContext||audio)return;
  try{
    audio=new AudioContext();
    noise=audio.createBuffer(1,audio.sampleRate*.8,audio.sampleRate);
    const a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  }catch{audio=null;saved.sound=false}
}
function listen(){
  if(!saved.sound)return;
  prepareAudio();
  if(audio?.state==='suspended')audio.resume().catch(()=>{});
}
function sound(freq,dur,volume,delay=0,kind='noise',to=freq){
  if(!saved.sound||!audio)return;
  const t=audio.currentTime+delay;
  const gain=audio.createGain(),filter=audio.createBiquadFilter(),source=kind==='noise'?audio.createBufferSource():audio.createOscillator();
  filter.type='lowpass';filter.frequency.value=freq;
  filter.frequency.exponentialRampToValueAtTime(to,t+dur);
  if(kind==='noise'){source.buffer=noise;source.connect(filter).connect(gain)}
  else{source.type=kind;source.frequency.value=freq;source.frequency.exponentialRampToValueAtTime(to,t+dur);source.connect(gain)}
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  gain.connect(audio.destination);source.start(t);source.stop(t+dur+.02);
}
function strikeSound(power){
  sound(185,.29,.26*power,0,'triangle',58);sound(2700,.135,.46*power,0,'noise',250);
  sound(290,.37,.09*power,.024,'sine',85);
  for(let i=0;i<8;i++)sound(1400+Math.random()*3800,.05,.083,.012+i*.017+Math.random()*.025,'noise',600);
  sound(105,.22,.11,.14,'sine',38);
}
const kinds=[
  {name:'Bergahorn',heart:'#efb767',skin:'#795238',radius:1.04},
  {name:'Weißbirke',heart:'#f5cf82',skin:'#d3c9af',radius:.97},
  {name:'Traubeneiche',heart:'#cc8e45',skin:'#513522',radius:1.09},
  {name:'Waldkiefer',heart:'#eea866',skin:'#8b4123',radius:1}
];
let whole,total,materials=[],parts=[],selected=0,angle=.32,offset=0,history=[],round=0,kind,down=null,swing=null,settling=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cutPlane=new T.Plane(V(0,1,0),-topY);
const caster=new T.Raycaster();
const dpr=()=>Math.min(devicePixelRatio||1,2);
let dirty=true,pending=false;
let ratio=dpr(),viewW=0,viewH=0,baseCam=V(),aimTarget=V(),shake=0;
const project=([x,z])=>{
  const v=V(x,topY+.009,z).project(camera);
  return [(v.x+1)*viewW/2,(1-v.y)*viewH/2];
};
const point=(x,y)=>{
  caster.setFromCamera({x:x/viewW*2-1,y:1-y/viewH*2},camera);
  const a=caster.ray.intersectPlane(cutPlane,V());return a?[a.x,a.z]:[0,0];
};
function redraw(){
  dirty=true;
  if(!pending){pending=true;requestAnimationFrame(animate)}
}
function size(){
  redraw();
  viewW=innerWidth;viewH=innerHeight;
  const aspect=viewW/viewH,phone=aspect<.83;
  renderer.setDrawingBufferSize(viewW,viewH,ratio);
  overlay.width=viewW*dpr();overlay.height=viewH*dpr();ink.setTransform(dpr(),0,0,dpr(),0,0);
  camera.aspect=aspect;
  aimTarget.set(0,1.23,phone?.4:0);
  baseCam.set(0,phone?6.58:6.16,phone?3.7:4.15);
  camera.position.copy(baseCam);camera.lookAt(aimTarget);
  camera.fov=2*Math.atan(Math.max(3.55,2.65/aspect)/2/baseCam.distanceTo(aimTarget))*180/PI;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
window.addEventListener('resize',size);size();
function clearParts(){
  for(const p of parts){scene.remove(p.mesh);p.mesh.geometry.dispose()}
  parts=[];
}
function place(polys,previous=null){
  clearParts();
  parts=polys.map((poly,i)=>{
    const {area,center}=measure(poly);
    const mesh=logMesh(poly,whole,kind.radius,H,materials);
    const shift=polys.length===1?[0,0]:mul(center,.127);
    const from=previous?.[i]||shift;
    mesh.position.set(from[0],Y+H*.5,from[1]);
    return {poly,area,center,mesh,shift,from};
  });
  const sum=parts.reduce((s,p)=>s+p.area,0);
  if(Math.abs(sum-total)>1e-6)throw Error('Die Summe der Scheite stimmt nicht.');
  selected=parts.reduce((a,b,i)=>b.area>parts[a].area?i:a,0);
  offset=0;
  if(previous)settling=performance.now()/1000;
  ui();
}
function newRound(){
  clearParts();
  for(const mat of materials){mat.map.dispose();mat.dispose()}
  round=net.active?parseInt(net.round.slice(0,6),16)%1000:saved.count/4;
  for(const button of $('#actions').children)button.disabled=false;
  fragments.visible=false;
  seed=(19764+round*1437)>>>0;kind=kinds[round%kinds.length];
  whole=outline(kind.radius,1.05+(.7*rnd()));total=measure(whole).area;
  materials=[textured(rings(whole,kind.radius,kind.heart)),textured(barkTexture(kind.skin,kind.name==='Weißbirke'),.057),textured(grain(kind.heart))];
  angle=range(-.52,.62);history=[];swing=null;down=null;settling=0;
  place([whole]);offset=range(-.18,.18);
}
let solo;
const preview=()=>{
  const p=parts[selected],dir=[cos(angle),sin(angle)],normal=[-dir[1],dir[0]];
  const origin=plus(p.center,mul(normal,offset));
  const result=slice(p.poly,origin,dir);
  const valid=result.hits.length===2&&Math.min(...result.areas)>total*.029;
  return {...result,dir,normal,origin,valid,world:result.hits.map(v=>plus(v,p.shift)),p};
};
const score=()=>Math.max(0,Math.round(100*(1-parts.reduce((sum,p)=>sum+Math.abs(.25-p.area/total),0)/1.5)));
const percent=a=>(a/total*100).toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})+' %';
function ui(){
  redraw();
  const done=parts.length===4;
  $('#number').textContent=parts.length+' / 4 Scheite';
  $('#pieces').replaceChildren(...Array.from({length:4},(_,i)=>{
    const p=parts[i],div=document.createElement('div'),line=document.createElement('div'),fill=document.createElement('b');
    div.className='piece'+(p&&Math.abs(p.area/total-.25)<.027?' good':'')+(selected===i&&!done?' focus':'');
    line.className='track';fill.style.width=(p?p.area/total*100:0)+'%';line.append(fill);
    div.append(line,document.createTextNode(p?percent(p.area):'–'));return div;
  }));
  $('#caption').textContent=done?'Gleichmaß · '+score()+' %':['Erster Hieb','Zweiter Hieb','Letzter Hieb'][parts.length-1];
  $('#hint').textContent=net.active&&done?'Noch ändern oder das Gleichmaß bestätigen.':done?(score()>94?'Sauber geteilt. Zeit für den Holzstapel.':'Du kannst den letzten Hieb noch zurücknehmen.'):'Ziehe zum Spalten. Tippen oder Pfeiltasten zum Zielen.';
  $('#hit').textContent=done?(net.active?'Bestätigen':'Stapeln & weiter'):'Spalten';
  $('#select').disabled=parts.length===1||done;
  $('#undo').disabled=!history.length;
  for(const b of [$('#left'),$('#right')])b.hidden=done;
  $('#select').hidden=done;
  $('#species').textContent=kind.name+' · Stamm '+String(round+1).padStart(2,'0');
  $('#best').textContent=saved.count?saved.best+' %':'–';
  $('#count').textContent=saved.count;
  $('#shelf').title='Holzstapel '+saved.count+' Scheite';
  $('#sound').setAttribute('aria-pressed',String(saved.sound));
  $('#waves').setAttribute('d',saved.sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m-6 0 6-6');
  canvas.dataset.pieces=String(parts.length);
  canvas.dataset.balance=String(score());
  if(net.active&&!net.hold)net.send([score(),parts.length]);
}
function chop(power=1){
  if(swing||net.hold||net.ended)return;
  listen();
  if(parts.length===4){
    if(net.active){net.done(true,'Drei Hiebe','Deine vier Scheite sind fertig.');return}
    const value=score();
    saved.best=Math.max(saved.best,value);saved.count+=4;
    saved.pile.unshift({score:value,kind:kind.name,sections:parts.map(p=>p.poly),num:round+1});
    saved.pile.length=Math.min(24,saved.pile.length);persist();
    sound(340,.17,.1,0,'triangle',230);sound(300,.24,.085,.12,'triangle',180);
    newRound();return;
  }
  const cut=preview();
  if(!cut.valid){$('#hint').textContent='Die Schneide liegt zu weit außen. Ziele näher zur Mitte.';return}
  power=clamp(power,.7,1.44);
  const pivot=mul(plus(...cut.world),.5);
  swing={...cut,power,pivot,angle,start:null,hit:false};
  redraw();
  $('#online').disabled=true;
  for(const b of $('#actions').children)b.disabled=true;
  sound(170,.21,.17,0,'noise',2400);
}
function split(q){
  history.push({polys:parts.map(p=>p.poly),angle:q.angle,offset,selected});
  const polys=parts.map(p=>p.poly),previous=parts.map(p=>p.shift);
  polys.splice(selected,1,...q.polys);
  previous.splice(selected,1,q.p.shift,q.p.shift);
  place(polys,previous);
  angle=q.angle+PI/2+range(-.29,.29);
  offset=range(-.09,.09);
  for(const b of $('#actions').children)b.disabled=true;
  if(!reduce)shake=.065*q.power;
  strikeSound(q.power);spray(q.pivot,q.dir,q.power);
}
function undo(){
  if(swing||!history.length)return;
  const h=history.pop();place(h.polys);angle=h.angle;offset=h.offset;selected=h.selected;
  settling=0;fragments.visible=false;ui();
}
function shelf(){
  const gallery=$('#gallery');gallery.replaceChildren();
  $('#summary').textContent=saved.count?saved.count+' Scheite · Bestes Gleichmaß '+saved.best+' %':'Noch ist der Stapel leer. Viertele deinen ersten Stamm und lege die Scheite dazu.';
  for(const row of saved.pile){
    const fig=document.createElement('figure'),c=document.createElement('canvas'),caption=document.createElement('figcaption');
    c.width=c.height=256;
    const g=c.getContext('2d');g.translate(128,128);g.scale(96,96);
    for(const poly of row.sections){
      g.save();g.translate(...mul(measure(poly).center,.13));g.beginPath();for(const p of poly)g.lineTo(...p);g.closePath();g.fillStyle='#edb266';g.fill();g.clip();
      g.lineWidth=.014;g.strokeStyle='#76431561';
      for(let j=1;j<=16;j++){g.beginPath();g.arc(-.05,.08,j*.07,0,TAU);g.stroke()}
      g.restore();
    }
    caption.textContent=row.kind+' '+row.num+' · '+row.score+' %';fig.append(c,caption);gallery.append(fig);
  }
  $('#pile').showModal();
}

function targetAt(pos){
  return parts.findIndex(p=>{
    const v=minus(pos,p.shift);
    return p.poly.every((a,i)=>cross(a,p.poly[(i+1)%p.poly.length],v)>-.00001);
  });
}
function align(point){
  const piece=parts[selected];
  offset=dot(minus(minus(point,piece.shift),piece.center),[-sin(angle),cos(angle)]);
}
function aim(e){
  const a=point(down.x,down.y),b=point(e.clientX,e.clientY),delta=minus(b,a);
  if(Math.hypot(e.clientX-down.x,e.clientY-down.y)<9)return;
  down.drag=true;angle=Math.atan2(delta[1],delta[0]);
  const mid=mul(plus(a,b),.5);
  if(down.piece<0){
    let bestScore=-1e9,best=selected;
    for(let i=0;i<parts.length;i++){
      const p=parts[i],q=minus(mid,p.shift),f=slice(p.poly,q,[cos(angle),sin(angle)]);
      if(f.hits.length!==2)continue;
      const weight=Math.min(...f.areas)/total-Math.hypot(...minus(q,p.center))*.2;
      if(weight>bestScore){bestScore=weight;best=i}
    }
    if(selected!==best){selected=best;ui()}
  }
  align(mid);redraw();
}
canvas.addEventListener('pointerdown',e=>{
  if(net.hold||net.ended||e.button!==0||down||swing||parts.length>=4)return;
  listen();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
  const a=point(e.clientX,e.clientY),piece=targetAt(a);
  down={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,piece,drag:false};
  if(piece>=0){selected=piece;align(a);ui()}
});
canvas.addEventListener('pointermove',e=>{if(down?.id===e.pointerId)aim(e)});
canvas.addEventListener('pointerup',e=>{
  if(down?.id!==e.pointerId)return;aim(e);
  const distance=Math.hypot(e.clientX-down.x,e.clientY-down.y);
  const power=.67+distance/Math.max(28,e.timeStamp-down.at)*.45;
  if(down.drag)chop(power);
  down=null;
});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(down?.id===e.pointerId)down=null});
window.addEventListener('blur',()=>{down=null});
function control(action){
  if(net.hold||net.ended||swing||down)return;
  if(action==='undo')return undo();
  if(action==='hit')return chop();
  if(parts.length===4)return;
  switch(action){
    case 'left':angle-=PI/28;break;
    case 'right':angle+=PI/28;break;
    case 'up':offset=Math.max(-1,offset-.036);break;
    case 'down':offset=Math.min(1,offset+.036);break;
    case 'select':selected=(selected+1)%parts.length;offset=0;break;
  }
  ui();
}
for(const button of $('#actions').children)button.onclick=()=>control(button.id);
$('#sound').onclick=()=>{saved.sound=!saved.sound;persist();listen();ui();sound(270,.13,.06,0,'sine',180)};
$('#shelf').onclick=shelf;$('#help').onclick=()=>$('#instructions').showModal();
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>b.closest('dialog').close();
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
  if(net.active&&['Escape','KeyP'].includes(e.code)){net.pause();return}
  const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyS:'select',KeyZ:'undo',Space:'hit'}[e.code];
  if(!key||e.code==='Space'&&e.target.matches('button:focus-visible'))return;
  e.preventDefault();if(!e.repeat||key!=='hit'&&key!=='undo')control(key);
});
function drawPreview(){
  ink.clearRect(0,0,viewW,viewH);
  if(swing||parts.length===4){$('#hit').removeAttribute('aria-description');return}
  const f=preview(),target=p=>project(plus(p,f.p.shift));
  $('#hit').setAttribute('aria-description',f.valid?f.areas.map(percent).join(' und '):'Schneide weiter zur Mitte bewegen');
  ink.save();
  if(f.valid){
    for(const [i,poly] of f.polys.entries()){
      ink.beginPath();for(const vertex of poly)ink.lineTo(...target(vertex));ink.closePath();
      ink.fillStyle=i?'#ffbf3b26':'#10655d30';ink.fill();
    }
  }
  ink.strokeStyle='#ffefb5cd';ink.lineWidth=2;ink.beginPath();
  for(const a of f.p.poly)ink.lineTo(...target(a));ink.closePath();ink.stroke();
  const ends=f.world.length===2?f.world.map(project):[-.84,.84].map(k=>target(plus(f.origin,mul(f.dir,k))));
  ink.lineCap='round';
  ink.beginPath();ink.moveTo(...ends[0]);ink.lineTo(...ends[1]);ink.lineWidth=5;ink.strokeStyle='#422015a3';ink.stroke();
  ink.setLineDash([9,7]);ink.strokeStyle=f.valid?'#fffbd9':'#d3331b';ink.lineWidth=2.3;ink.stroke();
  ink.setLineDash([]);
  for(const v of ends){
    ink.beginPath();ink.arc(...v,5.3,0,TAU);ink.fillStyle=f.valid?'#fff4c6':'#ffb585';ink.fill();ink.strokeStyle='#713818';ink.lineWidth=1.5;ink.stroke();
  }
  if(f.valid){
    const labels=f.polys.map(poly=>target(measure(poly).center));
    if(Math.hypot(...minus(labels[0],labels[1]))>44){
      for(const [i,[x,y]] of labels.entries()){
        const balanced=Math.abs(f.areas[i]/total-.25)<.027;
        const text=(balanced?'✓ ':'')+percent(f.areas[i]);
        ink.font='600 '+(viewW<600?12:14)+'px system-ui';ink.textAlign='center';ink.textBaseline='middle';
        const w=ink.measureText(text).width+18;
        ink.beginPath();ink.roundRect(x-w*.5,y-13,w,26,13);ink.fillStyle=balanced?'#104937f5':i?'#613815ee':'#182c27ef';ink.fill();
        ink.fillStyle='#fff5cf';ink.fillText(text,x,y);
      }
    }
  }
  ink.restore();
}
const scratch=new T.Object3D();
let prev=0,frameCount=0,slowTime=0;
function animate(ms){
  pending=false;
  const t=ms/1000,dt=Math.min(.06,t-prev||.016);
  if(swing){
    if(swing.start===null)swing.start=t-Math.min(dt,1/60);
    else if(net.hold)swing.start+=t-prev;
  }
  prev=t;
  if(swing&&!net.hold){
    const time=(t-swing.start)/(reduce?.18:.57);
    const fall=clamp(time/.54,0,1),rebound=clamp((time-.54)/.46,0,1);
    const height=reduce?.15:2.1*(1-fall*fall)+1.85*rebound*rebound;
    axe.position.set(swing.pivot[0],topY-.065+height,swing.pivot[1]+height*.22);
    axe.rotation.order='YXZ';axe.rotation.y=-swing.angle;axe.rotation.z=0;axe.rotation.x=.22-height*.32;
    if(time>=.54&&!swing.hit){swing.hit=true;split(swing)}
    if(time>=1){
      swing=null;$('#online').disabled=false;
      for(const b of $('#actions').children)b.disabled=false;
      ui();
    }
  }else{
    axe.position.set(1.54,1.02,-.64);axe.rotation.set(.16,.29,-.22,'YXZ');
    axe.position.y+=reduce?0:sin(t*1.6)*.012;
  }
  const motion=settling?clamp((t-settling)/.37,0,1):1;
  for(const p of parts){
    const k=reduce?1:1-(1-motion)**3+.16*sin(PI*motion);
    p.mesh.position.x=p.from[0]+(p.shift[0]-p.from[0])*k;
    p.mesh.position.z=p.from[1]+(p.shift[1]-p.from[1])*k;
    p.mesh.position.y=Y+H*.5+(reduce?0:sin(PI*motion)*.028);
    p.mesh.rotation.x=(reduce?0:sin(PI*motion)*p.shift[1]*.45);
    p.mesh.rotation.z=(reduce?0:-sin(PI*motion)*p.shift[0]*.45);
  }
  if(fragments.visible){
    const elapsed=Math.max(0,t-chipAt);
    for(const [i,c] of chips.entries()){
      scratch.position.copy(c.p).addScaledVector(c.v,elapsed);
      scratch.position.y-=elapsed*elapsed*6;
      scratch.rotation.set(c.spin*elapsed,i,c.spin*elapsed*.8);
      scratch.scale.setScalar(Math.max(0,c.size*(1-elapsed*.86)));scratch.scale.y*=c.length;
      fragments.setMatrixAt(i,(scratch.updateMatrix(),scratch.matrix));
    }
    fragments.instanceMatrix.needsUpdate=true;
    if(elapsed>1.15)fragments.visible=false;
  }
  flecks.visible=!reduce;
  if(!reduce){
    for(let i=0;i<fleckPaths.length;i++){
      const [x,z,r,phase]=fleckPaths[i];
      const y=3.1-((t*(.33+r)+phase)%3.28);
      scratch.position.set(x+sin(t*.72+phase)*.7,y,z+cos(phase+t*.5)*.51);
      scratch.rotation.set(t*1.3+phase,phase,t+phase);scratch.scale.setScalar(r);
      scratch.updateMatrix();flecks.setMatrixAt(i,scratch.matrix);
    }
    flecks.instanceMatrix.needsUpdate=true;
  }
  if(shake>0){
    shake*=Math.exp(-dt*16);
    if(shake<.00001)shake=0;
    dirty=true;
  }
  camera.position.copy(baseCam);camera.position.x+=shake*sin(114*t);camera.position.y+=shake*cos(92*t);
  camera.updateMatrixWorld();
  // Der Schnitt hängt von Schneide und Kamera ab, nicht von schwebenden Blättern.
  if(dirty){drawPreview();dirty=false}
  renderer.render(scene,camera);
  if(dt>.022)slowTime+=dt;else slowTime=Math.max(0,slowTime-dt*.3);
  if(slowTime>1.55&&ratio>.82){ratio=Math.max(.82,ratio*.82);size();slowTime=0}
  if(++frameCount===2)$('#problem').hidden=true;
  if(!pending&&(!reduce||frameCount<2||swing||fragments.visible)){
    pending=true;requestAnimationFrame(animate);
  }
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL-Kontext verloren')});
// Der erste Hieb soll nicht auf das Öffnen des Audiogeräts warten. Töne entstehen erst bei Eingaben.
prepareAudio();
newRound();
online({
  id:'holzschlag',audio:listen,rule:'Es gewinnt das höhere Gleichmaß.',
  about:'Gleicher Stamm auf beiden Geräten. Teile ihn mit drei Hieben möglichst gleichmäßig. Vor dem Bestätigen kannst du jeden Hieb zurücknehmen. Das bessere Gleichmaß gewinnt.',
  keys:'Pfeile richten die Schneide aus. Mit S wechseln und mit der Leertaste spalten. Oder über das Holz ziehen.',
  start(){
    if(!solo)solo={polys:parts.map(p=>p.poly),angle,offset,selected,history,seed};
    newRound();$('#online').disabled=false;canvas.focus();
  },
  leave(){
    if(!solo)return;
    const restore=solo;solo=null;
    newRound();place(restore.polys);
    ({angle,offset,selected,history,seed}=restore);
    ui();$('#online').disabled=false;canvas.focus();
  },
  freeze(){down=null},
  thaw(){ui();canvas.focus()},
  read:()=>[score(),parts.length],
  show:v=>v[0]+' % Gleichmaß',
  accept:v=>v.length===2&&Number.isInteger(v[0])&&v[0]>=0&&v[0]<=100&&Number.isInteger(v[1])&&v[1]>=1&&v[1]<=4,
  badge:(v,done)=>v?(done?'Fertig · '+v[0]+' %':'Duell · '+v[1]+' / 4 Stück'):'Zu zweit'
});
$('#online').onclick=()=>{if(!swing&&!down)net.open()};
redraw();
}
