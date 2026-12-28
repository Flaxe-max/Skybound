import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {group,mesh,mat,rod,V} from './rig.js'
import {clamp} from './game.js'
export class ChestView{
 constructor(){
  const scene=this.scene=new T.Scene(),cam=this.cam=new T.PerspectiveCamera(37,.5,.1,50)
  scene.background=new T.Color('#092961')
  cam.position.set(0,2.4,12);cam.lookAt(0,0,0)
  const light=new T.DirectionalLight('#fff3cd',2.3)
  light.position.set(-4,6,5)
  const rim=new T.DirectionalLight('#91dfff',2);rim.position.set(5,2,-3)
  scene.add(light,rim,new T.HemisphereLight(0xfffcff,0xb09cef,1.53))
  const blue=this.blue=mat('#2461ef',null,60),gold=mat('#ffb615',null,55),bright=mat('#fff294'),dark=mat('#391b40')
  const base=this.base=group(scene),lid=this.lid=group(base,0,.09,-.74)
  const bevel=(p,m,x,y,z,a,b,c)=>mesh(p,new RoundedBoxGeometry(a,b,c,3,.068),m,x,y,z)
  bevel(base,blue,0,-.45,0,2.4,1.08,1.46)
  bevel(base,gold,0,-.96,0,2.5,.19,1.55)
  bevel(base,gold,0,.035,0,2.55,.18,1.59)
  const inner=this.inner=new T.MeshBasicMaterial({color:'#fff09f'})
  bevel(base,inner,0,.109,0,2.18,.05,1.25)
  const vault=(color,x,w,r)=>{
   const barrel=mesh(lid,new T.CylinderGeometry(r,r,w,36,1,false,0,Math.PI),color,x,.015,.74)
   barrel.rotation.z=Math.PI/2
  }
  vault(blue,0,2.39,.735)
  for(const side of [-1,1]){
   vault(gold,side*.91,.26,.79)
   bevel(base,gold,side*.91,-.45,0,.26,1.06,1.56)
   for(const y of [-.75,-.23])rod(base,bright,V(side*.91,y,.77),V(side*.91,y,.82),.062,.055,8)
   vault(gold,side*1.18,.09,.754)
  }
  bevel(lid,gold,0,.04,.74,2.5,.16,1.57)
  bevel(lid,gold,0,-.05,1.55,.53,.58,.14)
  rod(lid,dark,V(0,0,1.61),V(0,0,1.64),.096)
  bevel(lid,dark,0,-.098,1.625,.105,.17,.06)
  this.glow=new T.PointLight(0xffba33,0,7);this.glow.position.set(0,.5,.22);base.add(this.glow)
  this.coins=Array.from({length:21},(_,i)=>rod(base,gold,V(0,0,-.03),V(0,0,.03),.115,.115,16))
 }
 draw(renderer,elapsed,hit,gold){
  const aspect=renderer.domElement.clientWidth/renderer.domElement.clientHeight
  this.cam.aspect=aspect;this.cam.updateProjectionMatrix()
  const t=Math.max(0,hit),shake=hit>=0?clamp(1-t/.56,0,1):0
  const open=clamp((t-.43)/.37,0,1),p=1-(1-open)**3
  this.blue.color.set(gold?'#dd3b46':'#1b65fa')
  this.base.scale.setScalar(aspect*1.97*(1-.36*Math.exp(-elapsed*8)+.07*Math.sin(15*elapsed)*Math.exp(-4*elapsed)+.08*p))
  this.base.rotation.y=-.32+.18*Math.sin(elapsed*1.45)+shake*Math.sin(t*53)*.24
  this.base.rotation.z=shake*Math.sin(58*t)*.13
  this.base.position.y=-.19+Math.sin(elapsed*2.5)*.08-.21*p
  this.lid.rotation.x=-1.94*p
  this.glow.intensity=9*p
  this.coins.forEach((coin,i)=>{
   const age=(t-.45-i*.014)
   coin.visible=age>0
   if(age>0){
    coin.position.set(Math.cos(i*3.2)*age*3,.15+(4+i%6)*age-10*age*age,Math.sin(i)*age*2)
    coin.rotation.set(i+age*8,age*6,i)
    coin.scale.setScalar(clamp(1-age*.8,0,1))
   }
  })
  renderer.render(this.scene,this.cam)
 }
}
