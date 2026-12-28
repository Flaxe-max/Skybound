import {obstacles,contact,nearMiss,flow,tally,UNIVERSE_COUNT,GOALS} from './routes.js'
import {track,migrate,earn} from './progress.js'
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// Screen down = stick back = positive pitch. Normalize diagonals on the same circle.
export function stickInput(dx,dy,radius){
 const length=Math.hypot(dx,dy)
 const raw=length/radius
 if(raw<=.064)return {x:0,y:0}
 const magnitude=Math.min(1,(raw-.064)/.936)**1.18
 return {x:magnitude*dx/length,y:magnitude*dy/length}
}
export const key='skybound.save.v1'
export const MAX_LEVEL=25
export const planes=[
 // Universe 1 - Wind Valley (Starter is classic Cardboard)
 'Cardboard Plane','Red Comet','Blue Sparrow','Honey Bee','Mint Falcon','Royal Ace',
 // Universe 2 - Aurora Pass (Starter is Frost Pod - icy hull, NOT cardboard)
 'Frost Pod','Polar Star','Aurora','Flame Fox','Moon Rider','Solar Wing',
 // Universe 3 - Red Canyon (Starter is Sand Skiff - desert brass/sandstone)
 'Sand Skiff','Dune Hawk','Sun Viper','Canyon Wasp','Mirage King','Pharaoh Jet',
 // Universe 4 - Magma Core (Starter is Obsidian Dart - volcanic forged basalt)
 'Obsidian Dart','Cinder Wing','Magma Fin','Forge Rotor','Pyro Baron','Inferno Lord',
 // Universe 5 - Neon Void (Starter is Void Capsule - cosmic neon alloy)
 'Void Capsule','Cyber Glider','Nova Blade','Pulse Drive','Hyper Wing','Quantum Apex'
]
export const colors=[
 '#e9aa64','#f73830','#209dfb','#ffaf00','#1dc388','#804fe9',
 '#c8eeff','#3258c9','#12cdea','#f05024','#6c7aa0','#e9ac26',
 '#d99a56','#e0532c','#f2b705','#8e44ad','#2ecc71','#ff6b35',
 '#444254','#ff5722','#d81b60','#ff9800','#9c27b0','#ff1744',
 '#2c3566','#00e5ff','#ff2a85','#7c4dff','#00e676','#ffea00'
]
export const goal=u=>GOALS[u]??620
export const universe=s=>Math.floor((s.skin||0)/6)
export const universeUnlocked=(s,u)=>u===0||s.best[u-1]>=goal(u-1)
export const planeLevelOf=(s,u)=>u===universe(s)?s.levels[1]:(s.uLevels?.[u]?.[1]??1)
export const slingLevelOf=(s,u)=>u===universe(s)?s.levels[0]:(s.uLevels?.[u]?.[0]??1)

export function unlocked(s,i){
 const u=Math.floor(i/6),slot=i%6
 if(u<0||u>=UNIVERSE_COUNT||!planes[i])return false
 if(!universeUnlocked(s,u))return false
 if(slot===0)return true
 if(i===1&&s.pack)return true
 return planeLevelOf(s,u)>=slot*5
}

export function syncLevels(s){
 if(!Array.isArray(s.uLevels)||s.uLevels.length!==UNIVERSE_COUNT){
  s.uLevels=Array.from({length:UNIVERSE_COUNT},()=>[1,1])
 }
 const u=universe(s)
 s.uLevels[u]=[s.levels[0],s.levels[1]]
}

export function equipSkin(s,skin){
 if(!planes[skin])return false
 const prevU=universe(s),nextU=Math.floor(skin/6)
 syncLevels(s)
 s.skin=skin
 if(prevU!==nextU){
  const [sl,pl]=s.uLevels[nextU]||[1,1]
  s.levels=[sl,pl,s.levels[2]]
 }
 return true
}

export function fresh(){
 return {
  coins:0,gems:0,skin:0,
  best:Array(UNIVERSE_COUNT).fill(0),
  mastery:Array.from({length:UNIVERSE_COUNT},()=>[0,0,0]),
  uLevels:Array.from({length:UNIVERSE_COUNT},()=>[1,1]),
  levels:[1,1,1],
  pack:false,flights:0,claims:3,pass:track(),
  volume:.65,music:.4,vibrate:true,tr:false
 }
}

export function load(){
 try{
  const d=JSON.parse(localStorage.getItem(key))
  if(d && Array.isArray(d.levels) && d.levels.length===3 && d.levels.every(n=>Number.isInteger(n)&&n>0&&n<=MAX_LEVEL) && Array.isArray(d.best) && d.best.length>=2 && planes[d.skin]){
   const base=fresh()
   const best=base.best.map((_,i)=>d.best[i]||0)
   const mastery=base.mastery.map((m,i)=>Array.isArray(d.mastery?.[i])&&d.mastery[i].length===3?d.mastery[i].slice():m)
   const uLevels=base.uLevels.map((lv,i)=>Array.isArray(d.uLevels?.[i])&&d.uLevels[i].length===2?d.uLevels[i].slice():lv)
   const activeU=Math.floor(d.skin/6)
   uLevels[activeU]=[d.levels[0],d.levels[1]]
   return {...base,...migrate(d),best,mastery,uLevels}
  }
 }catch{}
 return fresh()
}

export const parts=s=>({
 wings:s.levels[1]>=5,
 tail:s.levels[1]>=10,
 prop:s.levels[1]>=15,
 biplane:s.levels[1]>=20,
 turbo:s.levels[1]>=25,
 string:s.levels[0]>=5
})

export const partName=(lv,tr)=>({
 5:tr?'KANATLAR':'WINGS',
 10:tr?'KUYRUK':'TAIL',
 15:tr?'PERVANE':'PROPELLER',
 20:tr?'ÇİFT KANAT':'TOP WING',
 25:tr?'TURBO İTİCİ':'TURBO JET'
})[lv]||''

export const unlockedPlaneAt=(u,planeLv)=>planeLv>0&&planeLv%5===0&&planeLv<=25?u*6+planeLv/5:-1

export const income=s=>+(1+(s.levels[2]-1)*.25).toFixed(2)

export function price(s,i){
 const n=s.levels[i]
 if(n>=MAX_LEVEL)return null
 // Every 10th plane level uses a small gem milestone; all other levels use coins so players never stall
 if(i===1&&(n===10||n===20))return ['gems',n===10?2:4]
 const uScale=i===2?1:1+universe(s)*.42
 const base=[110,105,95][i]*uScale
 return ['coins',Math.round(base*1.23**(n-1))]
}

export function upgrade(s,i){
 const cost=price(s,i)
 if(!cost||s[cost[0]]<cost[1])return false
 s[cost[0]]-=cost[1];s.levels[i]++
 syncLevels(s)
 return true
}

export function settle(s,f){
 if(f.report)return f.report
 const u=universe(s),dist=Math.min(goal(u),Math.floor(f.d)),mult=income(s),base=Math.round(dist*mult)+f.bonus
 const record=dist>s.best[u],next=u<UNIVERSE_COUNT-1&&s.best[u]<goal(u)&&dist>=goal(u)
 s.coins+=base;s.best[u]=Math.max(s.best[u],dist);s.flights++
 if(s.flights%3===0)s.claims=3
 return f.report={dist,base,total:base,mult,doubled:false,record,next,nextU:next?u+1:-1,...earn(s,f,dist,record),...tally(s,f,dist)}
}

export function double(s,r){if(!r||r.doubled)return false;s.coins+=r.base;r.total=r.base*2;r.doubled=true;return true}

export const ring=(i,u)=>({
 d:62+(u>=3?82:85)*i,
 x:Math.sin(i*2.17)*(u?3.6+Math.min(u,3)*.32:3),
 y:(i===0?6.5:i===1?10:i===2?8:10.5)+Math.sin(i*1.6+u)*1.45
})

export const ramp=z=>Math.max(0,(-z-4)*.235)

// Crosswinds grow stronger and shift more rapidly in later universes.
export function crosswind(d,u){
 const start=u>=3?112:138
 if(d<start)return 0
 const span=[100,100,92,84,76][u]||100
 const sector=Math.floor((d-start)/span),t=(d-start)%span
 const fade=clamp(Math.min(t/16,(span-4-t)/20),0,1)
 const strength=[.083,.092,.103,.112,.121][u]||.083
 return ([1,-1,-1,1,1,-1,1,-1][sector%8])*fade*strength
}

export class Flight{
 constructor(s,power,angle){
  this.hits=0;this.clean=0;this.chain=0;this.longest=0;this.time=0;this.courseIndex=0;this.cleared=-1
  this.hitTime=-9;this.nearMisses=0;this.nearMissTime=-9;this.recordTime=-9;this.recordPassed=false
  this.elevator=0;this.bank=0;this.wind=0;this.drift=0
  this.u=universe(s);this.prevBest=s.best[this.u];this.power=power;this.angle=angle;this.lv=s.levels.slice()
  this.d=0;this.z=power*2.4;this.x=-angle*.8;this.h=0;this.v=0;this.vy=0;this.vx=0;this.roll=0;this.pitch=0;this.bonus=0;this.gate=0;this.mode='ramp'
 }
 step(dt,axis){
  const [a,b]=this.lv,u=this.u
  if(this.mode==='ramp'){
   this.v+=dt*(7+this.power*(10+a*1.75+b*.52))
   this.z-=dt*this.v
   this.x=-this.angle*.8*clamp((this.z+9)/9,0,1)
   this.h=ramp(this.z);this.pitch=clamp((-this.z-3)*.15,0,.23)
   if(this.z<=-14){
    this.mode='fly';this.z=-14;this.h=2.35
    this.vy=this.v*(.22+.065*this.power)+.12*a
    this.vx=this.angle*this.v*.28
   }
   return
  }
  if(this.mode!=='fly')return
  this.time+=dt
  this.inFlow=flow(this.d,u)
  this.elevator+=(axis.y-this.elevator)*(1-Math.exp(-dt*11))
  this.bank+=(axis.x-this.bank)*(1-Math.exp(-dt*10))
  const steer=this.bank,pull=this.elevator
  this.vx+=(steer*11.8-this.vx)*dt*5.0
  this.wind=crosswind(this.d,u)
  this.drift=this.wind*this.v*1.85
  this.x=clamp(this.x+(this.vx+this.drift)*dt,-8,8)
  this.roll+=(-this.vx*.062-this.wind*1.6-this.roll)*dt*5
  // 5-level part milestones grant real aerodynamic leaps
  const wingLift=b>=5?.34:0,biplaneLift=b>=20?.42:0
  const lift=clamp((this.v-7)/20,0,1.12)*(4.86+Math.min(3.35,(b-1)*.205)+wingLift+biplaneLift+.065*a)
  const authority=clamp((this.v-8)/10,0,1)
  const elevator=pull>0?pull*9.2*authority:pull*12
  const grav=[7.8,7.88,8.04,8.24,7.68][u]||7.8
  const sink=grav+steer*steer*1.12+Math.max(0,this.h-12.5)*1.68
  const flowLift=this.inFlow?[4.5,0,3.2,4.8,1.5][u]:0
  this.vy+=(lift+elevator+flowLift-sink-this.vy*(.55+Math.abs(pull)*.52))*dt
  // Trade actual altitude for kinetic energy. Opposite stick taps cannot generate speed.
  const dh=Math.max(-this.h,this.vy*dt)
  const partDrag=(b>=10?-.09:0)+(b>=15?-.18:0)+(b>=25?-.19:0)
  const drag=1.63-.031*Math.min(b,20)+partDrag+steer*steer*.84+pull*pull*.32+Math.max(0,this.v-33)*.042
  const flowThrust=this.inFlow?[0,1.25,.85,1.45,2.25][u]:0
  const turboThrust=b>=25?.52:0
  const energy=this.v*this.v-2*17*dh
  this.v=clamp(Math.sqrt(Math.max(0,energy))+dt*(flowThrust+turboThrust-drag),4,68)
  this.h+=dh
  const nose=clamp(Math.atan2(this.vy,this.v)+.15*pull*authority,-.82,.67)
  this.pitch+=(nose-this.pitch)*(1-Math.exp(-dt*6))
  this.d+=dt*this.v*1.85;this.z=-14-this.d
  const g=ring(this.gate,u)
  if(this.d>=g.d){
   const miss=Math.hypot(this.x-g.x,this.h+.82-g.y)
   if(miss<3.15){
    this.hits++;this.chain++;this.longest=Math.max(this.longest,this.chain)
    this.perfect=miss<1.25
    if(this.perfect)this.clean++
    this.v+=1.38
    this.hitTime=this.time;this.ringValue=40+Math.min(5,this.chain-1)*20+(this.perfect?25:0);this.bonus+=this.ringValue
   }else this.chain=0
   this.gate++
  }
  const course=obstacles[u]
  if(course[this.courseIndex]?.d<this.d-3.15)this.courseIndex++
  const obstacle=course[this.courseIndex]
  this.crash=!!obstacle&&contact(obstacle,this)
  if(!this.crash&&obstacle&&this.d>=obstacle.d&&this.cleared<this.courseIndex){
   this.cleared=this.courseIndex
   if(nearMiss(obstacle,this)){this.nearMisses++;this.nearMissTime=this.time;this.bonus+=30}
  }
  if(!this.recordPassed&&this.prevBest>=40&&this.d>this.prevBest){
   this.recordPassed=true;this.recordTime=this.time
  }
  if(this.crash || this.h<=0 || this.d>=goal(u)){
   this.win=this.d>=goal(u);this.d=Math.min(this.d,goal(u))
   this.impact=this.crash?obstacle.kind:this.win?'finish':this.vy< -3.35||Math.abs(this.roll)>.42||this.pitch<-.32?'ground':'touchdown'
   this.crash=this.impact!=='touchdown'&&this.impact!=='finish'
   this.h=Math.max(this.h,0);this.mode='land'
  }
 }
}
