import * as T from 'three'
import {parts,colors} from './game.js'
export const V=(...a)=>new T.Vector3(...a)
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function mat(color,map=null,shine=12){
 return new T.MeshPhongMaterial({color,map,shininess:shine,specular:0x23201e})
}
export function mesh(g,geo,m,x=0,y=0,z=0){
 const o=new T.Mesh(geo,m.isMaterial?m:mat(m));g.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o
}
const cube=new T.BoxGeometry(1,1,1)
export function box(g,m,x,y,z,a,b,c){
 const o=mesh(g,cube,m,x,y,z);o.scale.set(a,b,c);return o
}
export function rod(g,m,a,b,r,s=r,n=12){
 const d=b.clone().sub(a),c=a.clone().lerp(b,.5)
 const o=mesh(g,new T.CylinderGeometry(s,r,d.length(),n),m,...c.toArray())
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
export function grain(wood=false){
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d');ctx.fillStyle='#fdfaf5';ctx.fillRect(0,0,256,256)
 for(let i=0;i<7800;i++){
  ctx.fillStyle='rgba(83,43,11,'+Math.random()*.095+')'
  ctx.fillRect(Math.random()*256,Math.random()*256,wood?Math.random()*43:Math.random()*2,Math.random()*1.6)
 }
 if(wood)for(let i=0;i<22;i++){
  ctx.strokeStyle='rgba(82,22,4,.09)';ctx.beginPath();let y=Math.random()*256
  ctx.moveTo(0,y);ctx.bezierCurveTo(70,y-3,120,y+8,256,y);ctx.stroke()
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
function plate(parent,m,pts,h,bev=.024){
 const path=new T.Shape(pts.map(p=>new T.Vector2(...p)))
 const geo=new T.ExtrudeGeometry(path,{depth:h,bevelSize:bev,bevelThickness:bev,bevelSegments:3})
 geo.translate(0,0,-h/2);return mesh(parent,geo,m)
}
function hull(g,m,profile,n=32){
 const geo=new T.LatheGeometry(profile.map(([z,r])=>new T.Vector2(r,z)),n)
 geo.rotateX(Math.PI/2);return mesh(g,geo,m)
}
export class AircraftRig{
 constructor(scene){
  const pivot=this.root=group(scene),paper=grain(),body=this.body=mat('#ecb878',paper),trim=this.trim=mat('#9f5626',paper),stripe=this.stripe=mat('#ffdb95'),dark=mat('#402832'),metal=mat('#a0b6ca',null,80)
  this.paper=paper;this.wings=group(pivot);this.tail=group(pivot);this.struts=group(this.wings);this.turbo=group(pivot);this.wheels=group(pivot);this.flames=[];this.panels=[]
  this.uParts=Array.from({length:5},()=>group(pivot))
  const nose=this.nose=group(pivot,0,0,-1.52)
  this.prop=group(nose,0,0,-.095)
  hull(pivot,body,[[-1.52,.43],[-1.46,.46],[-.86,.49],[-.23,.5],[.4,.44],[1.58,.19],[1.95,.12],[2,.06],[2,0]])
  hull(nose,trim,[[-.025,.41],[0,.442],[.04,.449]])
  rod(nose,trim,V(0,0,.08),V(0,0,.01),.414,.414,32)
  for(let k=0;k<36;k++){
   const a=k*Math.PI/18;box(nose,body,.418*Math.cos(a),.418*Math.sin(a),-.022,.046,.036,.019).rotation.z=a
  }
  for(const z of [-1.02,.61,1.42]){
   const r=z<0?.49:z<1?.405:.235
   hull(pivot,z===.61?stripe:trim,[[z,r],[z+(z===.61?.14:.025),r+(z===.61?-.029:0)]])
  }
  const glass=this.glass=mat('#523834',null,90)
  const cabin=this.cabin=group(pivot,0,.365,-.17)
  const window=mesh(cabin,new T.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),glass)
  window.scale.set(.379,.38,.65)
  for(const z of [-.31,.12,.42]){
   let points=[]
   for(let i=0;i<=20;i++){let a=Math.PI*i/20,r=.39*Math.sqrt(1-(z/.65)**2);points.push(V(Math.cos(a)*r,Math.sin(a)*r,z))}
   mesh(cabin,new T.TubeGeometry(new T.CatmullRomCurve3(points),20,.025,6),body)
  }
  for(const side of [-1,1]){
   let wing=group(this.wings);wing.scale.x=side;this.panels.push(wing)
   let shape=[[.26,-.41],[.54,-.55],[2.29,-.29],[2.51,-.17],[2.6,.03],[2.55,.27],[2.38,.39],[.43,.56],[.26,.46]]
   for(let i=0;i<2;i++){
    const a=plate(wing,i?body:trim,shape,.042);a.rotation.x=Math.PI/2;a.position.set(0,i?.003:-.043,-.33)
   }
   box(wing,stripe,1.99,.057,-.29,.19,.012,.78)
   box(wing,trim,1.78,.057,-.29,.04,.012,.81)
   const upper=plate(this.struts,body,shape,.055)
   upper.scale.x=side;upper.rotation.x=Math.PI/2;upper.position.set(0,.87,-.47)
   for(const span of [.6,2.12])for(const dz of [-.18,.16])rod(this.struts,trim,V(side*span,.03,-.33+dz),V(side*span,.85,-.47+dz),.03)
   let fin=plate(this.tail,body,[[0,-.22],[.95,-.12],[1,.12],[.88,.23],[0,.32]],.05)
   fin.rotation.x=Math.PI/2;fin.scale.x=side;fin.position.set(0,.06,1.58)
   const z=-.79
   rod(this.wheels,trim,V(side*.25,-.3,z),V(side*.54,-.62,z),.049)
   // Twin Lv 25 Turbo Jet pods mounted on fuselage sides
   const pod=group(this.turbo,side*.56,.04,.35)
   rod(pod,metal,V(0,0,-.46),V(0,0,.42),.16,.13,16)
   rod(pod,trim,V(0,0,-.48),V(0,0,-.34),.165,.14,16)
   rod(pod,dark,V(0,0,.4),V(0,0,.52),.13,.1,16)
   const flame=mesh(pod,new T.ConeGeometry(.11,.78,10),new T.MeshBasicMaterial({color:'#48f2ff',transparent:true,opacity:.88,depthWrite:false}),0,0,.86)
   flame.rotation.x=Math.PI/2;flame.castShadow=false;this.flames.push(flame)
   rod(this.wheels,metal,V(side*.17,-.3,z+.39),V(side*.54,-.62,z),.027)
   rod(this.wheels,dark,V(side*.48,-.61,z),V(side*.62,-.61,z),.212,.212,24)
   rod(this.wheels,body,V(side*.62,-.61,z),V(side*.635,-.61,z),.124)
   rod(this.wheels,metal,V(side*.635,-.61,z),V(side*.656,-.61,z),.058)
   // U2 (Aurora Pass) — Polar Snow Skis & Ice Intake Fin
   const u2=this.uParts[1]
   rod(u2,metal,V(side*.26,-.28,-.72),V(side*.54,-.68,-.72),.042)
   rod(u2,metal,V(side*.22,-.28,-.15),V(side*.54,-.68,-.15),.032)
   box(u2,stripe,side*.54,-.71,-.45,.22,.055,1.55)
   box(u2,trim,side*.54,-.64,-1.25,.22,.055,.32).rotation.x=.42
   // U3 (Red Canyon) — Twin Brass Exhaust Stacks & Armored Intake Cheek
   const u3=this.uParts[2]
   rod(u3,mat('#c98636',null,90),V(side*.46,-.06,-1.18),V(side*.58,-.02,-.42),.058,.048,10)
   rod(u3,dark,V(side*.58,-.02,-.42),V(side*.62,0,-.3),.05,.046,10)
   box(u3,trim,side*.46,.04,-.95,.14,.22,.65)
   // U4 (Magma Core) — Volcanic Obsidian Skids, Ember Side Vents & Dorsal Spine
   const u4=this.uParts[3]
   const magmaGlow=new T.MeshBasicMaterial({color:'#ff681a'})
   rod(u4,dark,V(side*.26,-.3,-.72),V(side*.52,-.68,-.72),.046)
   box(u4,dark,side*.52,-.7,-.42,.18,.07,1.42)
   box(u4,magmaGlow,side*.52,-.7,-.42,.08,.09,1.22).castShadow=false
   box(u4,magmaGlow,side*.48,.02,-.55,.11,.12,.92).castShadow=false
   // U5 (Neon Void) — Cosmic Hover Skids & Glowing Side Rail Emitters
   const u5=this.uParts[4]
   const neonCyan=new T.MeshBasicMaterial({color:'#4af5ff'})
   const neonPink=new T.MeshBasicMaterial({color:'#ff3ef5'})
   box(u5,dark,side*.52,-.62,-.45,.2,.08,1.3)
   box(u5,neonCyan,side*.52,-.66,-.45,.16,.04,1.18).castShadow=false
   box(u5,neonPink,side*.52,.08,-.3,.08,.08,1.55).castShadow=false
  }
  // Centerline unique silhouettes per universe
  const iceGlow=new T.MeshBasicMaterial({color:'#78f4ff'})
  mesh(this.uParts[1],new T.TorusGeometry(.445,.038,8,28),iceGlow,0,0,-1.44).castShadow=false
  box(this.uParts[2],mat('#c98636',null,80),0,-.46,-1.02,.32,.18,.68)
  const magmaGlowC=new T.MeshBasicMaterial({color:'#ff681a'})
  mesh(this.uParts[3],new T.TorusGeometry(.44,.045,8,24),magmaGlowC,0,0,-1.46).castShadow=false
  for(let k=0;k<3;k++)box(this.uParts[3],dark,0,.44-k*.07,.55+k*.32,.09,.36-k*.05,.24).rotation.x=-.35
  const halo=mesh(this.uParts[4],new T.TorusGeometry(.72,.042,8,32),new T.MeshBasicMaterial({color:'#3cf2ff'}),0,.05,.92)
  halo.castShadow=false
  this.voidHalo=halo
  rod(this.wheels,trim,V(0,-.1,1.6),V(0,-.69,1.77),.045)
  rod(this.wheels,dark,V(-.06,-.69,1.77),V(.06,-.69,1.77),.13)
  let top=plate(this.tail,body,[[1.06,.14],[1.54,.77],[1.78,.8],[1.94,.05]],.072)
  top.rotation.y=-Math.PI/2
  rod(this.prop,metal,V(0,0,.15),V(0,0,-.04),.165)
  rod(this.prop,trim,V(0,0,-.04),V(0,0,-.205),.158,.05)
  for(let i=0;i<3;i++){
   const blade=group(this.prop);blade.rotation.z=i*Math.PI*2/3
   plate(blade,metal,[[-.04,0],[-.123,.51],[-.064,.675],[.052,.69],[.13,.59],[.054,0]],.023,.015).rotation.y=.25
   box(blade,stripe,0,.565,0,.247,.076,.092)
  }
  this.lines=[-1,1].map(side=>{
   const o=mesh(scene,new T.CylinderGeometry(.018,.018,1,8),mat('white'))
   return {side,o,anchor:V(3.14*side,1.18,-1.55)}
  })
 }
 sync(s){
  const p=parts(s),u=Math.floor(s.skin/6),slot=s.skin%6,cardboard=s.skin===0
  this.struts.visible=p.biplane
  this.turbo.visible=p.turbo
  for(const panel of this.panels){
   const swept=[2,4,5].includes(slot)
   panel.rotation.y=swept?-Math.sign(panel.scale.x)*.25:0
   panel.rotation.z=u>0?Math.sign(panel.scale.x)*(.09+Math.min(u,3)*.015):0
  }
  this.wings.visible=p.wings;this.tail.visible=p.tail;this.prop.visible=p.prop
  this.wheels.visible=u===0||u===2
  this.uParts.forEach((g,idx)=>{g.visible=idx===u})
  this.body.color.set(cardboard?'#f5bf83':colors[s.skin])
  this.body.map=cardboard?this.paper:null
  this.body.shininess=cardboard?10:[48,78,56,88,112][u]||48
  this.body.needsUpdate=true
  // Distinct non-cardboard trim, stripe, and glass themes for each universe starter and fleet
  const trims=['#253454','#1d5a8a','#6b3316','#ff5514','#00e5ff']
  const stripes=['#fff','#e6fbff','#ffe49c','#ffae2b','#ff42c6']
  const glasses=['#115587','#0e3e6b','#592d14','#ff6a1a','#0d1847']
  this.trim.color.set(cardboard?'#a5592b':trims[u])
  this.stripe.color.set(cardboard?'#ffe0a7':stripes[u])
  this.glass.color.set(cardboard?'#513433':glasses[u])
  for(const flame of this.flames)flame.material.color.set(u===3?'#ff7b1c':u===4?'#ff3ef5':'#4ef3ff')
  for(const {o} of this.lines)o.material.color.set(p.string?'#ffc839':'#fff3db')
 }
 update(dt,spin,attached){
  this.prop.rotation.z+=spin*dt
  if(this.voidHalo&&this.uParts[4].visible)this.voidHalo.rotation.z-=Math.max(1.5,spin*.18)*dt
  if(this.turbo.visible){
   const active=spin>3
   for(const f of this.flames){
    f.visible=active
    if(active)f.scale.set(1,0.78+Math.random()*.55,1)
   }
  }
  this.root.updateMatrixWorld()
  for(let {side,o,anchor} of this.lines){
   let p=attached?this.root.localToWorld(V(.45*side,.105,.155)):V(0,1.18,-1.55)
   const d=p.clone().sub(anchor)
   o.position.copy(p).lerp(anchor,.5);o.scale.y=d.length()
   o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())
  }
 }
}
