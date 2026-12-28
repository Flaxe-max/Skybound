import * as T from 'three'
import {group,mesh,V} from './rig.js'
import {clamp} from './game.js'
const random=(lo,hi)=>lo+Math.random()*(hi-lo)

export class Impact{
 constructor(scene){
  this.root=group(scene)
  this.light=new T.PointLight(0xff9c28,0,12)
  this.root.add(this.light)
  this.puffs=[];this.bits=[]
  const image=document.createElement('canvas')
  image.width=image.height=128
  const ctx=image.getContext('2d'),glow=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [at,color] of [[0,'#ffffed'],[.22,'#fff79d'],[.46,'#ffab32a8'],[.68,'#ff632948'],[1,'#ff4a0900']])glow.addColorStop(at,color)
  ctx.fillStyle=glow;ctx.fillRect(0,0,128,128)
  const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace
  this.flash=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,depthTest:false,blending:T.AdditiveBlending}))
  this.flash.position.set(0,1.02,.8);this.flash.renderOrder=2;this.root.add(this.flash)
  const sphere=new T.IcosahedronGeometry(1,1)
  for(let i=0;i<32;i++){
   const fire=i<15
   const material=fire?new T.MeshBasicMaterial({color:i%3?'#ff8c13':'#fff7aa',transparent:true,depthWrite:false}):
    new T.MeshLambertMaterial({color:i%3?'#534a4b':'#938779',transparent:true,depthWrite:false})
   const o=mesh(this.root,sphere,material);o.castShadow=false
   this.puffs.push({o,fire,dir:V(random(-1,1),random(.3,1.6),random(-1,1)),size:random(.52,1.08)})
  }
  const shard=new T.BoxGeometry(.07,.06,.38),spark=new T.MeshBasicMaterial({color:'#ffe56a'})
  for(let i=0;i<45;i++)this.bits.push(mesh(this.root,shard,i%2?spark:new T.MeshLambertMaterial({color:i%4?'#d58e42':'#483127'})))
  this.root.visible=false
 }
 clear(){
  this.root.visible=false
  if(this.rig)this.rig.root.visible=true
  for(const o of this.fragments||[])o.removeFromParent()
  this.fragments=[]
 }
 start(rig,f){
  this.clear();this.rig=rig
  const origin=V(f.x,f.h+.66,f.z)
  this.root.position.copy(origin);this.root.visible=true
  this.light.position.set(0,.65,.3)
  this.floor=-origin.y+.05
  const take=(node,local,spin=1)=>{
   const clone=node.clone(true),pivot=group(this.root,...local)
   clone.position.sub(V(...local));pivot.add(clone)
   pivot.userData.spin=spin;this.fragments.push(pivot)
  }
  // Only the wreck clones break apart. The hangar always retains the same rig and pivots.
  if(rig.wings.visible){
   take(rig.panels[0],[-1.45,0,-.3]);take(rig.panels[1],[1.45,0,-.3])
   if(rig.struts.visible)take(rig.struts,[0,.8,0])
  }
  if(rig.tail.visible)take(rig.tail,[0,.3,1.58])
  if(rig.turbo?.visible)take(rig.turbo,[0,.05,.35])
  take(rig.nose,[0,0,-1.5]);take(rig.cabin,[0,.47,0])
  const body=group(this.root)
  for(const part of rig.root.children)if(part.isMesh)body.add(part.clone())
  body.userData.spin=.38;this.fragments.push(body)
  rig.root.visible=false
  this.debris=[...this.fragments,...this.bits].map((o,i)=>{
   const chip=this.bits.includes(o)
   if(chip){o.position.set(0,0,0);o.scale.setScalar(random(.38,1.3))}
   const k=chip?1.95:1,spin=V(random(-6,6),random(-5,5),random(-6,6)).multiplyScalar(o.userData.spin||1)
   const v=V((Math.sign(o.position.x)||Math.sign(random(-1,1)))*random(.65,2.7),random(2,6),random(-3,1.9)).multiplyScalar(k)
   return {o,spin,v,base:this.floor+(chip?0:o===body?.53:.19),spark:chip&&o.material.isMeshBasicMaterial}
  })
 }
 update(dt,t,camera){
  if(!this.root.visible)return
  for(const {o,spin,v,base,spark} of this.debris){
   o.visible=!spark||t<.65
   if(!o.visible)continue
   v.y-=17*dt
   o.position.addScaledVector(v,dt)
   o.rotation.x+=spin.x*dt;o.rotation.y+=spin.y*dt;o.rotation.z+=spin.z*dt
   if(o.position.y<base){
    o.position.y=base;v.y=Math.abs(v.y)*.27;v.x*=.68;v.z*=.68;spin.multiplyScalar(.61)
   }
  }
  for(const {o,fire,dir,size} of this.puffs){
   const age=fire?t/.56:(t-.095)/1.65
   o.visible=age>=0&&age<1
   if(!o.visible)continue
   o.position.copy(dir).multiplyScalar((fire?1.45:1.85)*Math.sqrt(age))
   o.position.y+=(fire?.27:2.8)*age
   o.scale.setScalar(size*(fire?Math.sin(Math.PI*Math.sqrt(age))*1.32:.32+age*1.2))
   o.material.opacity=(fire?1:.82)*(1-age**1.5)
   if(fire){
    // A hot core and darker outer flames keep the blast readable in bright daylight.
    const edge=clamp(dir.length()*.86-.45,0,1)
    o.material.color.setHSL(Math.max(.007,.148-age*.112-edge*.092),1,.72-age*.3-edge*.22,T.SRGBColorSpace)
    o.material.opacity*=1-edge*.37
   }
  }
  this.flash.visible=t<.57
  this.flash.material.opacity=1.02*clamp(1-t/.57,0,1)
  this.flash.scale.setScalar(3.65+1.8*Math.sin(t*5.6))
  this.light.intensity=45*Math.exp(-t*8)
  const shake=.16*clamp(1-t/.5,0,1)**2
  camera.position.x+=shake*Math.sin(81*t);camera.position.y+=shake*Math.cos(63*t)
 }
}
