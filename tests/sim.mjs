import {strict as assert} from 'node:assert'
import {unlockPlus,claimTier,migrate,contents,openBox} from '../src/progress.js'
import {obstacles,ridgeTop,magmaTop,laserY,UNIVERSE_COUNT} from '../src/routes.js'
import {clamp,crosswind,Flight,settle,upgrade,price,fresh,parts,double,unlocked,universeUnlocked,equipSkin,unlockedPlaneAt,goal,income,stickInput,MAX_LEVEL} from '../src/game.js'

function fly(s,power=1,x=0,y=0,angle=0){
 const f=new Flight(s,power,angle)
 for(let j=0;j<18000&&f.mode!=='land';j++)f.step(1/120,{x,y})
 assert.equal(f.mode,'land');assert(f.d>0&&Number.isFinite(f.h));return f
}

// Smart test pilot that steers around every universe's obstacle types and counters wind.
function piloted(s){
 const f=new Flight(s,1,0)
 for(let j=0;j<24000&&f.mode!=='land';j++){
  let tx=0,ty=0
  const course=obstacles[f.u]
  const nextLat=course.find(o=>o.d>f.d-3.3&&o.d-f.d<130&&['mill','turbine','pillar','ice','crusher','phaseWall','canyonGate','arch'].includes(o.kind))
  if(nextLat){
   if(nextLat.kind==='mill'||nextLat.kind==='turbine')tx=-nextLat.side*2.8
   else if(nextLat.kind==='pillar')tx=nextLat.x>=0?-5.4:5.4
   else if(nextLat.kind==='arch')tx=0
   else tx=nextLat.x
  }
  const nextVert=course.find(o=>o.d>f.d-3.3&&o.d-f.d<120&&['bridge','ridge','magma','canyonGate','laser'].includes(o.kind))
  if(nextVert){
   const eta=f.time+Math.max(0,nextVert.d-f.d)/Math.max(8,f.v*1.85)
   if(nextVert.kind==='bridge')ty=f.h<nextVert.h+2.8?.9:0
   else if(nextVert.kind==='ridge')ty=f.h<ridgeTop(nextVert,eta)+3?.95:0
   else if(nextVert.kind==='magma')ty=f.h<magmaTop(nextVert,eta)+3.3?.95:0
   else if(nextVert.kind==='canyonGate'&&f.h>nextVert.h-3.6)ty=-.75
   else if(nextVert.kind==='laser'){
    const ly=laserY(nextVert,eta)
    const targetH=ly<7.6?ly+3.6:Math.max(2.2,ly-3.8)
    ty=clamp((targetH-f.h)*.75,-1,1)
   }
  }
  if(!ty&&f.h<4.5)ty=.55
  if(!ty&&f.h>11.5)ty=-.35
  const x=clamp(((tx-f.x)*2.8-crosswind(f.d+14,f.u)*f.v*1.85)/11.8,-1,1)
  f.step(1/120,{x,y:ty})
 }
 assert.equal(f.mode,'land')
 return f
}

const s=fresh()
assert.equal(price(s,0)[1],110);assert(!upgrade(s,1));assert(!parts(s).wings)
let f=fly(s)
assert(fly(s,.2).d<f.d)
// Aim sharply and keep turning toward the first arch support.
assert(fly(s,1,1,0,1).crash)
assert(fly({...s,levels:[5,5,1]},1,1).crash)
assert.deepEqual(stickInput(2,1,55),{x:0,y:0})
const diagonal=stickInput(100,-100,55)
assert(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-6)
function pitchTest(dy){
 const run=new Flight(s,1,0)
 Object.assign(run,{mode:'fly',v:24,h:9,z:-14})
 for(let i=0;i<120;i++)run.step(1/120,stickInput(0,dy,55))
 assert.equal(run.bonus,0)
 return run
}
const climb=pitchTest(55),dive=pitchTest(-55)
assert(climb.pitch>0 && climb.h>9 && climb.v<24)
assert(dive.pitch<0 && dive.h<9 && dive.v>24)
console.log('From 86.4 km/h after one second:',climb.v*3.6,dive.v*3.6)

let r=settle(s,f)
assert.equal(s.coins,r.total);assert.equal(settle(s,f),r);assert.equal(s.flights,1)
assert(double(s,r));assert(!double(s,r));assert.equal(s.coins,r.total)
assert(!unlocked(s,1));assert(!universeUnlocked(s,1))

// Test 5-level part + plane unlocks across Universe 1 (Lv 5, 10, 15, 20, 25)
s.coins=1e9;s.gems=200
for(let lv=2;lv<=MAX_LEVEL;lv++){
 assert(upgrade(s,0));assert(upgrade(s,1));assert(upgrade(s,2))
 assert.equal(parts(s).wings,lv>=5)
 assert.equal(parts(s).string,lv>=5)
 assert.equal(parts(s).tail,lv>=10)
 assert.equal(parts(s).prop,lv>=15)
 assert.equal(parts(s).biplane,lv>=20)
 assert.equal(parts(s).turbo,lv>=25)
 if(lv%5===0){
  const unlockedId=unlockedPlaneAt(0,lv)
  assert.equal(unlockedId,lv/5)
  assert(unlocked(s,unlockedId))
 }
}
assert.equal(income(s),7)
assert(!upgrade(s,0));assert(!upgrade(s,1));assert(!upgrade(s,2))

// Verify all 5 universes: finishing each unlocks the next, and switching resets sling/plane to [1,1] while keeping Income!
for(let u=0;u<UNIVERSE_COUNT;u++){
 if(u>0){
  assert(universeUnlocked(s,u),'Universe '+(u+1)+' should unlock after beating Universe '+u)
  equipSkin(s,u*6)
  // Fresh universe MUST start at Slingshot 1 & Plane 1 while preserving global Income!
  assert.equal(s.levels[0],1,'Universe '+(u+1)+' sling should reset to 1')
  assert.equal(s.levels[1],1,'Universe '+(u+1)+' plane should reset to 1')
  assert.equal(s.levels[2],MAX_LEVEL,'Global income must be preserved')
  assert(!parts(s).wings,'New universe starter plane should have no wings yet')
  assert(unlocked(s,u*6),'Starter plane of Universe '+(u+1)+' must be unlocked')
  assert(!unlocked(s,u*6+1),'Second plane of Universe '+(u+1)+' must require Plane Lv 5')
  // Upgrade to max in this universe to beat it
  for(let lv=2;lv<=MAX_LEVEL;lv++){assert(upgrade(s,0));assert(upgrade(s,1))}
  assert(unlocked(s,u*6+5),'Ultimate plane of Universe '+(u+1)+' unlocks at Lv 25')
 }
 const run=piloted(s)
 const before=s.coins
 const rep=settle(s,run)
 assert.equal(s.coins-before,rep.total)
 console.log('Universe',u+1,'goal',goal(u),'piloted dist',Math.floor(run.d),'win',run.win,'impact',run.impact)
 assert.equal(run.d,goal(u),'Piloted max-level run must be able to finish Universe '+(u+1))
}
// Returning to Universe 1 preserves its saved levels (25, 25)
equipSkin(s,5)
assert.deepEqual(s.levels,[MAX_LEVEL,MAX_LEVEL,MAX_LEVEL])
console.log('All 5 universes, per-universe resets, preserved income, and 5-level part/plane unlocks passed.')

// Hands-off invariant across ALL 5 universes!
let count=0,furthest=0
for(let u=0;u<UNIVERSE_COUNT;u++){
 for(const lv of [1,5,10,15,20,25]){
  for(const power of [.4,.88,1])for(const angle of [-1,-.5,0,.5,1]){
   const st=fresh();st.skin=u*6;st.levels=[lv,lv,1]
   const idle=fly(st,power,0,0,angle)
   count++;furthest=Math.max(furthest,idle.d)
   assert(!idle.win && idle.d<goal(u),[u,lv,power,angle,idle.d].join('/'))
  }
 }
}
console.log('Hands off',count,'flights across 5 universes. Longest distance',furthest)

assert.equal(fly({...fresh(),levels:[25,25,1]}).impact,'arch')
assert.equal(fly(fresh(),1,0,-1).impact,'ground')
assert.equal(migrate({chest:true}).pass.boxes,1)
assert.equal(migrate({chest:false}).pass.boxes,0)
const p=fresh()
assert(!claimTier(p,0,0))
assert(!unlockPlus(p))
for(let j=0;j<3;j++){
 const run=fly(p),r=settle(p,run),check=JSON.stringify(p)
 assert.equal(r.boxes,j===2?1:0)
 assert.equal(settle(p,run),r);assert.equal(check,JSON.stringify(p))
}
assert(p.pass.xp>=100)
assert(claimTier(p,0,0));assert(!claimTier(p,0,0));assert(!claimTier(p,0,1))
p.gems=18;assert(unlockPlus(p));assert.equal(p.gems,0);assert(!unlockPlus(p))
assert(claimTier(p,0,1));assert(!claimTier(p,0,1));assert.equal(p.gems,1)
assert.equal(p.pass.boxes,2);p.pass.opened=3
assert(!openBox(p).gold);const preview=contents(p.pass)
assert(preview.gold);assert.deepEqual(preview,openBox(p));assert(!openBox(p))
p.pass.xp=1399
assert.equal(settle(p,fly(p)).boxes,1)
assert.equal(settle(p,fly(p)).boxes,0)
assert.equal(p.pass.boxes,1)
console.log('Pass migration, XP, bonus, preview, unlock and duplicate guards passed.')
