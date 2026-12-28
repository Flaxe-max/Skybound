import * as T from 'three'
import {group,mesh,mat,box,rod,V} from './rig.js'
import {obstacles,currents,millAngle,ridgeTop,iceGap,magmaTop,crusherGap,laserY,phaseGap} from './routes.js'

const frost='#b9faff',pine='#733725',orange='#ff5029',ivory='#fff4cf'
const glow=color=>new T.MeshBasicMaterial({color})
const cyan=glow('#65ffff'),gold=glow('#fff668'),lava=glow('#ff5e14'),magenta=glow('#ff2ef5')

function mill(g,o,u){
 const h=o.h,x=o.side*9.2
 const hub=group(g,x,h,0)
 const tower=u===2?'#d99559':ivory
 const roof=u===2?'#99351e':'#b92527'
 rod(g,tower,V(x,-.5,-2),V(x,h,-2),2.3,1.56,12)
 rod(g,roof,V(x,h,-2),V(x,h+2.2,-2),2.14,.2,12)
 for(const y of [h*.22,h*.58,h*.84])box(g,'#644039',x,y,-.4,.72,1,.47)
 rod(g,pine,V(x,h,-1.8),V(x,h,.52),.48)
 rod(g,gold,V(x,h,.51),V(x,h,.67),.34)
 for(let i=0;i<4;i++){
  const blade=group(hub);blade.rotation.z=i*Math.PI/2
  box(blade,pine,3.22,0,0,6.42,.21,.22)
  box(blade,ivory,3.99,.29,0,4.7,.96,.14)
  for(let k=0;k<3;k++)box(blade,orange,6.1-k*1.72,.29,.08,.48,.96,.04)
 }
 return t=>{hub.rotation.z=millAngle(o,t)}
}

function turbine(g,o){
 const h=o.h,x=o.side*9.2
 const hub=group(g,x,h,0)
 rod(g,'#1e2348',V(x,-.5,-2),V(x,h,-2),2.05,1.4,8)
 rod(g,cyan,V(x,h,-2),V(x,h+2.1,-2),1.7,.16,8)
 rod(g,'#2d356b',V(x,h,-1.8),V(x,h,.62),.56)
 rod(g,magenta,V(x,h,.56),V(x,h,.74),.4)
 for(let i=0;i<4;i++){
  const blade=group(hub);blade.rotation.z=i*Math.PI/2
  box(blade,'#182047',3.22,0,0,6.45,.28,.22)
  box(blade,magenta,3.6,.22,0,5.2,.52,.14)
  box(blade,cyan,5.9,.22,.08,.65,.54,.08)
 }
 return t=>{hub.rotation.z=millAngle(o,t)}
}

function bridge(g,h,u){
 const body=u===3?'#2d2429':u===2?'#a64b2a':pine
 const trim=u===3?'#ff5a1f':u===2?'#e89c4c':orange
 const plankA=u===3?'#45343b':u===2?'#cc6b35':'#ac5c2b'
 const plankB=u===3?'#5e4347':u===2?'#e0894a':'#d48a41'
 box(g,body,0,h*.5,0,26,h,2.6)
 for(const side of [-1,1]){
  for(const x of [7.9,11]){
   box(g,'#3b221e',side*x,h*.5+.96,0,.79,h+2.1,3.16)
   box(g,trim,side*x,h+1.48,0,.82,.45,3.18)
  }
  for(let i=0;i<2;i++)box(g,u===3?lava:ivory,side*9.5,h+.52+i*.96,0,4,.33,.28)
  for(let x=0;x<10;x++){
   box(g,x%2?plankA:plankB,side*(x+.5)*.75,h*.47,1.34,.724,h,.13)
  }
 }
 box(g,'#3e2320',0,h-.62,1.55,15.2,1.26,.21)
 for(let j=-3;j<=3;j++)for(const side of [-1,1])box(g,u===3?lava:gold,j*2+side*.32,h-.6,1.7,.84,.28,.09).rotation.z=-side*.6
}

function glacier(g,o){
 const jaws=[]
 for(const side of [-1,1]){
  const jaw=group(g)
  jaws.push(jaw);jaw.scale.x=side
  box(jaw,'#36588f',5,11,0,9.8,24,3)
  for(let i=0;i<6;i++){
   const h=21+5*Math.sin(i*3.8+o.d)
   rod(jaw,i%2?'#4297cc':'#68cbf6',V(1+i*1.66,-1,1),V(1+i*1.66,h,1),1.1,.92,5)
   rod(jaw,frost,V(1+i*1.66,h,1),V(1+i*1.66,h+3,1),.96,.02,5)
  }
  box(jaw,cyan,.12,10,2,.22,22,.24)
  for(let i=0;i<5;i++)for(const s of [-1,1])
   box(jaw,ivory,.94,2+4*i+s*.35,2.14,1.12,.26,.15).rotation.z=.73*s
 }
 return t=>{const gap=iceGap(o,t);jaws[0].position.x=o.x-gap;jaws[1].position.x=o.x+gap}
}

function ridge(g,o){
 const shelf=group(g)
 box(shelf,'#2755ad',0,-5,0,25,8,3.2)
 for(let x=-12;x<=12;x++){
  rod(shelf,x%2?'#659ae7':'#80e6fb',V(x,-10,1),V(x,-1.32,1),.71,.61,5)
  rod(shelf,frost,V(x,-1.32,1),V(x,0,1),.64,.03,5)
 }
 box(shelf,cyan,0,-1.48,1.73,24,.15,.12)
 for(let j=-2;j<=2;j++)for(const side of [-1,1])box(shelf,gold,j*3+side*.48,-2.45,1.88,1.35,.34,.1).rotation.z=-side*.65
 return t=>{shelf.position.y=ridgeTop(o,t)}
}

function pillar(g,o,u){
 const main=u===3?'#2d242c':'#b8522e',band=u===3?'#ff521b':'#e6964e',cap=u===3?'#4a373f':'#d9783e'
 const w=o.w*1.9
 box(g,main,o.x,8.2,0,w,17,3.1)
 box(g,cap,o.x,16.8,0,w*1.12,1.2,3.4)
 for(let y=2.4;y<15;y+=3.2)box(g,band,o.x,y,0,w*1.05,.62,3.26)
 for(let j=0;j<4;j++)box(g,u===3?lava:gold,o.x,3+j*3.6,1.7,w*.7,.36,.12)
}

function canyonGate(g,o){
 const x=o.x,h=o.h
 for(const side of [-1,1]){
  box(g,'#a84627',x+side*9.5,h*.5,0,7,h+2,3.4)
  box(g,'#d97a42',x+side*9.5,h*.6,0,7.2,1.6,3.55)
  box(g,gold,x+side*6.05,h*.5,1.8,.28,h,.2)
 }
 box(g,'#b84f2b',x,h+2.2,0,26,4.4,3.8)
 box(g,'#e5924d',x,h+.35,1.95,12.5,.7,.2)
 for(let j=-2;j<=2;j++)for(const side of [-1,1])box(g,gold,x+j*2.2+side*.35,h+.35,2.1,.85,.28,.1).rotation.z=side*.6
}

function magma(g,o){
 const col=group(g)
 box(col,'#291d23',0,-6.2,0,25,9.5,3.2)
 for(let x=-11;x<=11;x+=2){
  rod(col,x%4?'#ff4a12':'#ff8a1f',V(x,-10,1),V(x,-1.2,1),.95,.82,6)
  rod(col,'#ffe359',V(x,-1.2,1),V(x,0,1),.82,.18,6)
 }
 box(col,lava,0,-1.1,1.75,24,.35,.22)
 for(let j=-2;j<=2;j++)for(const side of [-1,1])box(col,gold,j*3+side*.48,-2.2,1.92,1.35,.34,.1).rotation.z=-side*.65
 return t=>{col.position.y=magmaTop(o,t)}
}

function crusher(g,o,u){
 const jaws=[]
 const body=u===4?'#1b1f47':'#2a222b',edgeCol=u===4?magenta:lava,stripeCol=u===4?cyan:gold
 for(const side of [-1,1]){
  const jaw=group(g)
  jaws.push(jaw);jaw.scale.x=side
  box(jaw,body,5,11,0,9.8,24,3.2)
  box(jaw,edgeCol,.18,10,1.7,.38,22,.34)
  for(let i=0;i<5;i++)for(const s of [-1,1])
   box(jaw,stripeCol,1.15,2+4*i+s*.35,1.82,1.2,.28,.16).rotation.z=.72*s
 }
 return t=>{const gap=crusherGap(o,t);jaws[0].position.x=o.x-gap;jaws[1].position.x=o.x+gap}
}

function phaseWall(g,o){
 const jaws=[]
 const panelMat=new T.MeshBasicMaterial({color:'#6f2cff',transparent:true,opacity:.68,depthWrite:false})
 for(const side of [-1,1]){
  const jaw=group(g);jaws.push(jaw);jaw.scale.x=side
  box(jaw,'#151a3d',5.4,11,0,9.2,24,2.4)
  box(jaw,panelMat,.55,11,0,1.2,23,2.55).castShadow=false
  box(jaw,cyan,.08,11,1.35,.26,23,.26)
  for(let i=0;i<6;i++)box(jaw,magenta,1.4,2+i*3.4,1.35,1.8,.22,.14)
 }
 return t=>{const gap=phaseGap(o,t);jaws[0].position.x=o.x-gap;jaws[1].position.x=o.x+gap}
}

function laser(g,o){
 for(const side of [-1,1]){
  box(g,'#1a1f45',side*11.2,9,0,2.2,20,2.4)
  box(g,cyan,side*10.1,9,1.25,.25,19,.2)
 }
 const bar=group(g)
 box(bar,magenta,0,0,0,21.5,.58,.58).castShadow=false
 box(bar,glow('#ffffff'),0,0,0,21.5,.2,.2).castShadow=false
 for(const side of [-1,1])box(bar,cyan,side*9.9,0,0,1.2,1.4,1.4)
 return t=>{bar.position.y=laserY(o,t)}
}

function current(g,u){
 const col=['#ffe858','#5affff','#ff9436','#ff5a1f','#d94cff'][u]||'#ffe858'
 const light=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.72,depthWrite:false})
 const bands=[]
 for(let i=0;i<5;i++){
  const strip=mesh(g,new T.TorusGeometry(6.6,.085,4,36,Math.PI*1.66),light)
  strip.castShadow=false;bands.push(strip)
 }
 return t=>bands.forEach((b,i)=>{
  const f=(t*(.65+u*.08)+i/5)%1
  b.rotation.set(Math.PI*.5,0,2*f+i*1.3)
  b.position.y=.15+f*13
  b.scale.setScalar(.76+f*.24)
 })
}

export function buildCourse(parent,u){
 const objects=[]
 for(const o of obstacles[u]){
  if(o.kind==='arch')continue
  const g=group(parent,0,0,-14-o.d)
  let update=null
  if(o.kind==='mill')update=mill(g,o,u)
  else if(o.kind==='turbine')update=turbine(g,o)
  else if(o.kind==='bridge')bridge(g,o.h,u)
  else if(o.kind==='ridge')update=ridge(g,o)
  else if(o.kind==='ice')update=glacier(g,o)
  else if(o.kind==='pillar')pillar(g,o,u)
  else if(o.kind==='canyonGate')canyonGate(g,o)
  else if(o.kind==='magma')update=magma(g,o)
  else if(o.kind==='crusher')update=crusher(g,o,u)
  else if(o.kind==='phaseWall')update=phaseWall(g,o)
  else if(o.kind==='laser')update=laser(g,o)
  objects.push({g,d:o.d,update})
 }
 for(const d of currents[u]){
  const g=group(parent,0,0,-14-d)
  objects.push({g,d,update:current(g,u)})
 }
 return (distance,t)=>{
  for(const {g,d,update} of objects){
   g.visible=d-distance<142&&d-distance>-13
   if(g.visible&&update)update(t)
  }
 }
}

// Distinct biome cliff/valley terrain for all 5 universes.
export function terrain(u,j,add){
 const start=-j*100
 if(j<0)return
 for(const side of [-1,1]){
  for(let k=0;k<8;k++){
   const z=start-9-k*12.5
   const height=5+5*(1+Math.cos(.093*z+side*3))+6*Math.sin(.024*z)**2
   const x=side*(18+Math.sin(z*.123)*3)
   if(z>-28)continue
   if(u===0){
    add('rock','#ab7041',x,height*.19,z,14,height*1.5,17,.04,.16)
    add('rock','#74bb39',x,height*.69,z,14,height*.79,17,.04,.16)
    add('rock','#a9df36',side*14,height*.06,z,10,height*.52,14)
   }else if(u===1){
    add('rock','#294771',x,height*.55,z,12,height*2.3,18,.13,.3,side*.14)
    add('rock','#b5dbff',x,height*1.26,z,10,height*.66,17)
    for(let i=0;i<3;i++)add('cone',i===0?'#2799cf':'#99f4ff',side*(11.8+i*1.2),height*.42,z+i*1.4,4,height*(.93+i*.3),4,0,.2,-side*.12)
   }else if(u===2){
    // Red Canyon stepped terracotta mesas
    add('box','#9e3d24',x,height*.42,z,14,height*1.35,14,0,.15)
    add('box','#cc6234',x,height*.92,z,12.5,height*.55,12.5,0,.15)
    add('box','#e8964e',x,height*1.22,z,10.5,height*.22,10.5,0,.15)
    if(k%2===0)add('cone','#b54d2b',side*13.2,height*.3,z,3.4,height*.8,3.4)
   }else if(u===3){
    // Magma Core jagged obsidian ridges with lava glow seams
    add('rock','#221c24',x,height*.55,z,13,height*2.2,16,.18,.4,side*.12)
    add('cone','#342731',side*13.5,height*.45,z,4.8,height*1.25,4.8,0,.3,-side*.1)
    if(k%2===0)add('box','#ff5317',side*12.5,height*.25,z,1.2,height*.7,1.4)
   }else{
    // Neon Void cyber monoliths and glowing crystal spires
    add('box','#14193b',x,height*.65,z,10,height*2.1,10,0,.2)
    add('box',k%2?'#00e5ff':'#ff2ef5',x-side*4.6,height*.72,z,.55,height*1.7,.55)
    add('cone',k%2?'#8c38ff':'#20b8ff',side*13.2,height*.38,z,3.6,height*1.05,3.6,0,.3,-side*.08)
   }
  }
 }
 if(u===0){
  const z=start-71,x=(j%2?1:-1)*19,y=15+4*Math.sin(j*3)
  add('rock',j%2?'#f24343':'#ff951a',x,y,z,6.2,7.2,6.2)
  add('pole','#fff4cc',x,y,z,6.2,1.2,6.2)
  add('box','#9f5029',x,y-4.98,z,1.52,.91,1.52)
  for(let side of [-1,1])add('box','#674b2d',x+.63*side,y-3.93,z,.09,1.85,.09,0,0,-side*.15)
 }
}

export const riverX=(z,u)=>u===1?2.3*Math.cos(z*.055):u>=3?3.2*Math.sin(z*.042):5.4*Math.sin(z*.048)

export function river(parent,u){
 const bank=new T.BufferGeometry(),p=[],c=[],indices=[]
 const palettes=[
  ['#dda75d','#ffe5ab','#9ff5ed','#4acfd5','#1a9fce','#45cfdb','#a7f2ec','#ffe6ab'],
  ['#86cfed','#65fcfe','#54c3ef','#1b83c2','#266abc','#55d2ff','#65fcfe','#86cfed'],
  ['#b55b33','#e09356','#79d8cf','#2ca8b8','#197896','#2fa8b8','#7ad6cc','#e09356'],
  ['#331c22','#6b2619','#ff4c14','#ff8f1f','#ffe04d','#ff7b1c','#ff4612','#5c2117'],
  ['#1b1442','#3e1e82','#00d9ff','#5e48ff','#ff2ef5','#4c5eff','#00e5ff','#331a6b']
 ]
 const colors=(palettes[u]||palettes[0]).map(x=>new T.Color(x))
 const width=u===1?9:u===3?6.5:u===4?7.5:3.75
 const steps=Math.ceil(([620,1250,1650,2050,2500][u]+160)/2)
 for(let i=0;i<=steps;i++){
  const z=-17-i*2,x=riverX(z,u)
  ;[-1.15,-1,-.94,-.83,.32,.91,1,1.15].forEach((a,k)=>{
   p.push(x+a*width,-.124,z);c.push(...colors[k].toArray())
   if(i&&k){const b=i*8+k;indices.push(b-9,b-8,b,b-9,b,b-1)}
  })
 }
 bank.setAttribute('position',new T.Float32BufferAttribute(p,3));bank.setAttribute('color',new T.Float32BufferAttribute(c,3))
 bank.setIndex(indices)
 const sheet=mesh(parent,bank,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));sheet.castShadow=false
}
