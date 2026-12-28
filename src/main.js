import {boot} from './boot.js'
import {key,load,Flight,clamp,goal,universe,universeUnlocked,upgrade,price,settle,double,unlocked,equipSkin,unlockedPlaneAt,partName,planes,stickInput} from './game.js'
import * as U from './ui.js'
import {icon} from './art.js'
import {Mixer} from './audio.js'
import {Haptics} from './haptics.js'
import {ChestView} from './chest.js'
import {showPass,confirmPlus,showBox,reveal} from './pass.js'
import {claimTier,unlockPlus,openBox,cost} from './progress.js'
const canvas=document.querySelector('#scene'),s=load(),{ui,overlay,flash,modal}=U
let world,orbitTime=0
const orbitDuration=matchMedia('(prefers-reduced-motion: reduce)').matches?.22:1.22
let mode='home',f=null,power=0,angle=0,drag=null,axis={x:0,y:0},last=performance.now(),clock=0,landing=0,keys=new Set(),selected=0
const audio=new Mixer(s),haptics=new Haptics(s)
let saveFailed=false,chestScene,unbox=null,paused=false,pullStep=0
const sound=name=>audio.play(name)
document.addEventListener('pointerdown',()=>audio.activate(),true)
document.addEventListener('pointerup',()=>audio.activate(),true)
document.addEventListener('keydown',()=>audio.activate(),true)
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{if(!saveFailed){flash('Storage unavailable');saveFailed=true}}}
function buzz(kind='tap',strength=1){haptics.play(kind,strength)}
function resetInput(){audio.endPull();pullStep=0;drag=null;keys.clear();axis.x=axis.y=0}
function home(sync=true){
 paused=false;audio.setPaused(false);audio.flight(0,false);audio.score?.home()
 document.documentElement.lang=s.tr?"tr":"en"
 mode='home';f=null;resetInput();power=angle=0;modal();if(sync)world.sync(s);U.home(s)
 ui.classList.remove('departing');ui.inert=!!document.querySelector('#boot')
 ui.querySelector('.nameplate').classList.add('model'+s.skin);U.tint()
}
function aim(){
 if(mode!=='home')return
 resetInput();power=angle=orbitTime=0;mode='orbit'
 sound('orbit');world.startOrbit();ui.inert=true;ui.classList.add('departing');U.toast.hidden=true
}
function launch(){
 if(mode!=='aim')return
 audio.endPull();pullStep=0
 carry=0;f=new Flight(s,power<.05?.88:power,angle);mode='ramp';drag=null;U.hud();sound('launch');audio.score?.launch();buzz('launch')
}
function pause(){resetInput();paused=true;U.pause(s);audio.setPaused(true)}
function close(){
 if(unbox?.reward)return
 unbox=null;paused=false;modal();audio.setPaused(false)
}
function choose(u){selected=u;U.fleet(s,u);U.tint()}
function action(id){
 if(unbox?.reward)return
 sound('click');buzz('tap')
 if(id==='pass')return showPass(s)
 if(id==='confirmPlus')return confirmPlus(s)
 if(id==='unlockPlus'){
  if(!unlockPlus(s))return flash((s.tr?'EKSİK ELMAS ':'GEMS NEEDED ')+(cost-s.gems))
  save();home();showPass(s);sound('reward');return
 }
 if(id.startsWith('tier-')){
  const [,i,lane]=id.split('-').map(Number)
  if(s.pass.claimed.includes(i*2+lane))return flash('✓ '+(s.tr?'ALINDI':'CLAIMED'))
  if(lane&&!s.pass.plus)return confirmPlus(s)
  const reward=claimTier(s,i,lane)
  if(!reward)return flash('SKY PASS • '+(i+1)*100+' XP')
  save();home();sound('reward');buzz('reward');return reveal(s,reward,'pass')
 }
 if(id==='breakSeal'&&unbox){
  const reward=openBox(s)
  if(!reward)return close()
  unbox.reward=reward;unbox.hit=0;save()
  unbox.panel=overlay.querySelector('.caseView')
  unbox.panel.classList.add('bursting')
  sound('shake');buzz('tap');return
 }
 if(id==='close')return close()
 if(id==='retry'&&mode==='report'){home();world.draw(0,'home',null,0,0,clock);aim();return}
 if(id==='next'||id==='back')return home()
 if(id==='aim')return aim()
 if(id==='pause')return pause()
 if(id==='double'&&double(s,f?.report)){save();U.report(s,f.report);buzz('reward');sound('reward');return}
 if(id==='fleet')return choose(universe(s))
 if(/^u\d$/.test(id))return choose(+id[1])
 if(id.startsWith('equip-')){
  const skinId=+id.slice(6)
  if(!unlocked(s,skinId))return close()
  const switched=Math.floor(skinId/6)!==universe(s)
  equipSkin(s,skinId);save();home();sound('fitted');buzz('unlock')
  flash('★ '+planes[skinId].toUpperCase()+(switched?(s.tr?' · YENİ EVREN!':' · NEW UNIVERSE!'):''))
  return
 }
 if(id.startsWith('skin')){
  const i=+id.slice(4),u=Math.floor(i/6),slot=i%6
  if(!unlocked(s,i)){
   if(!universeUnlocked(s,u))return flash((s.tr?'GEREKEN MESAFE ':'REACH ')+goal(u-1)+'M • '+(s.tr?'EVREN ':'UNIVERSE ')+u)
   return flash((s.tr?'GEREKEN: UÇAK SV ':'NEED PLANE LV ')+(slot*5))
  }
  equipSkin(s,i);save();return home()
 }
 if(id.startsWith('up')){
  const i=+id[2],cost=price(s,i)
  if(!cost)return flash('MAX')
  if(!upgrade(s,i))return flash((s.tr?'EKSİK ':'NEED ')+(cost[1]-s[cost[0]])+' '+cost[0].toUpperCase())
  save();home();sound(['slingUp','planeUp','incomeUp'][i]);buzz('upgrade')
  const n=s.levels[i],u=universe(s)
  if(i===1&&n%5===0){
   const skinId=unlockedPlaneAt(u,n),pLabel=partName(n,s.tr)
   if(skinId>=0){sound('fitted');buzz('unlock');return U.unlockPlane(s,skinId,pLabel,n)}
  }
  if(i===0&&n===5){sound('fitted');buzz('unlock');U.prize('sling',s.tr?'ALTIN İP!':'GOT GREAT STRING!',s.tr?'SAPAN • SV 5':'SLINGSHOT • LV 5')}
  else flash('★ '+[(s.tr?'SAPAN':'SLINGSHOT'),(s.tr?'UÇAK':'PLANE'),(s.tr?'GELİR':'INCOME')][i]+' '+(s.tr?'SV ':'LV ')+n)
  return
 }
 if(id==='pack')return U.pack(s)
 if(id==='buy'){
  if(s.pack)return close()
  if(s.gems<3)return flash(s.tr?'3 ELMAS GEREKİYOR':'NEED 3 GEMS')
  s.pack=true;s.gems+=5-3;s.coins+=549;equipSkin(s,1);save();home();return U.prize('plane','RED COMET','+5 GEMS • +549 COINS')
 }
 if(id==='shop')return U.shop(s)
 if(id==='chest'&&s.pass.boxes){
  chestScene??=new ChestView()
  unbox={elapsed:0,hit:-1,gold:(s.pass.opened+1)%5===0}
  showBox(s);sound('shake');return
 }
 if(id==='claim'||id==='exchange'){
  const inShop=!overlay.hidden
  if(id==='claim'){
   if(!s.claims)return flash(s.tr?'Her 3 uçuşta yenilenir':'Refills every 3 flights')
   s.gems++;s.claims--
  }else{
   if(!s.gems)return flash(s.tr?'1 ELMAS GEREKİYOR':'NEED 1 GEM')
   s.gems--;s.coins+=200
  }
  save();home();if(inShop)U.shop(s);return flash(id==='claim'?'+1 '+icon('gem'):'+200 '+icon('coin'))
 }
 if(id==='settings')return U.settings(s)
 if(id==='vibrate'||id==='language'){
  if(id==='vibrate'){s.vibrate=!s.vibrate;if(s.vibrate)buzz('upgrade')}else{s.tr=!s.tr;document.documentElement.lang=s.tr?'tr':'en';U.home(s);ui.querySelector('.nameplate').classList.add('model'+s.skin);U.tint()}
  save();U.settings(s);return
 }
 if(id==='privacy')return U.dialog(s.tr?'GİZLİLİK':'PRIVACY','<p>'+(s.tr?'Oyun kaydı bu tarayıcıda tutulur. Müzik yalnızca cihazında çalar. Veri gönderilmez.':'Progress is stored in this browser. Music stays on your device. No data is sent.')+'</p>','<button class="bevel green" data-do="settings">OK</button>')
 if(id==='restore'){
  if(load().pack){s.pack=true;save();flash('✓ STARTER PACK')}
  else flash(s.tr?'Kayıtlı paket yok':'No local pack to restore')
  return
 }
 if(id==='musicfile')return overlay.querySelector('input[type=file]').click()
 if(['google','apple','discord'].includes(id))return flash(s.tr?'Çevrimdışı sürümde kullanılamıyor':'Unavailable in offline build')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b&&(overlay.hidden||overlay.contains(b)))action(b.dataset.do)
})
overlay.addEventListener('input',e=>{
 const t=e.target
 if(t.type==='range'){
  s[t.dataset.key]=+t.value;t.parentNode.style.setProperty('--pct',Math.round(+t.value*100)+'%')
  t.parentNode.querySelector('strong').textContent=Math.round(+t.value*100)+'%'
  audio.volume();buzz('slider');save()
 }
})
overlay.addEventListener('change',e=>{
 const file=e.target.files?.[0]
 if(file){
  audio.custom(file).catch(()=>flash('Audio unavailable'))
 }
})
canvas.addEventListener('pointerdown',e=>{
 if(!overlay.hidden||drag||!e.isPrimary||e.button!==0)return
 if(mode==='home'){aim();return}
 if(!['aim','ramp','fly'].includes(mode))return
 canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 if(mode==='aim')audio.beginPull()
 if(mode!=='aim'){
  const rect=ui.querySelector('.stick').getBoundingClientRect()
  const x=rect.left+rect.width/2,y=rect.top+rect.height/2
  // Touch the pad directly, or use the rest of the screen as a relative stick.
  if(Math.hypot(e.clientX-x,e.clientY-y)<rect.width*.56){drag.x=x;drag.y=y}
  drag.radius=rect.width*.34
  axis=stickInput(e.clientX-drag.x,e.clientY-drag.y,drag.radius)
 }
})
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||!overlay.hidden)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y,w=canvas.clientWidth
 if(mode==='aim'){
  power=clamp(dy/(w*.5),0,1);angle=clamp(-dx/(w*.28),-1,1)
  audio.stretch(power)
  const step=Math.floor(power*5)
  if(step>pullStep){buzz(step===5?'taut':'pullTick',step);pullStep=step}
  else if(power<(pullStep-.16)/5)pullStep=step
  ui.querySelector('.meter div').style.width=power*100+'%'
 }else{axis=stickInput(dx,dy,drag.radius)}
})
canvas.addEventListener('pointerup',e=>{
 if(drag?.id!==e.pointerId)return
 resetInput();if(mode==='aim')launch()
})
canvas.addEventListener('pointercancel',()=>{
 resetInput();power=angle=0
 if(mode==='aim')ui.querySelector('.meter div').style.width='0%'
})
canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)resetInput()})
window.addEventListener('blur',resetInput)
window.addEventListener('keydown',e=>{
 if(e.repeat||document.querySelector('#boot'))return
 if(e.key==='Escape'||e.code==='KeyP'){
  if(!overlay.hidden)close();else if(['fly','ramp'].includes(mode))pause();else if(mode==='aim'||mode==='orbit')home()
  return
 }
 if(!overlay.hidden)return
 if(e.code==='Space'){
  e.preventDefault()
  if(mode==='home')aim();else if(mode==='aim'){power=1;launch()}else if(mode==='report')home()
 }else keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){resetInput();audio.setPaused(true);if(['fly','ramp'].includes(mode))pause()}
 else if(!paused)audio.setPaused(false)
})
let carry=0,paint=0
function frame(now){
 const dt=clamp((now-last)/1000,0,.092);last=now;requestAnimationFrame(frame)
 if(unbox){
  unbox.elapsed+=dt
  if(unbox.reward){
   unbox.hit+=dt
   unbox.panel.style.setProperty('--flash-time',-unbox.hit+'s')
   if(!unbox.open&&unbox.hit>=.43){unbox.open=true;sound('open');buzz('chestOpen')}
   if(unbox.hit>1.27){
    const reward=unbox.reward;unbox=null;home();paint=null
    reveal(s,reward,'close');sound('reward');return
   }
  }
  chestScene.draw(world.renderer,unbox.elapsed,unbox.hit,unbox.gold)
  return
 }
 if(!overlay.hidden){
  if(paint!==mode){world.draw(0,mode,f,power,angle,clock);paint=mode}
  return
 }
 clock+=dt
 if(mode==='orbit'){
  orbitTime=Math.min(orbitDuration,orbitTime+dt)
  world.draw(dt,mode,f,0,0,clock,orbitTime/orbitDuration)
  if(orbitTime>=orbitDuration){
   ui.classList.remove('departing');ui.inert=false;mode='aim';U.aim(s)
  }
  return
 }else if(mode==='ramp'||mode==='fly'){
  if(!drag){
   const held=(a,b)=>+(keys.has(a)||keys.has(b))
   axis=stickInput(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),1)
  }
  const hits=f.hits,near=f.nearMisses,wasFlow=f.inFlow,wasRec=f.recordPassed
  carry+=dt
  while(carry>=1/120){f.step(1/120,axis);carry-=1/120}
  audio.flight(f.v,world.rig.prop.visible,f.wind)
  if(f.hits>hits){sound('ring');if(f.chain>=3&&audio.readyToPlay)audio.sample('glint',.26,1.52+Math.min(f.chain,6)*.12,.13);buzz(f.perfect||f.chain>=3?'ringHot':'ring')}
  if(f.nearMisses>near&&audio.readyToPlay){audio.sample('swipe',.34,1.35);audio.sample('glint',.32,1.88,.04);buzz('nearMiss')}
  if(!wasFlow&&f.inFlow&&audio.readyToPlay){audio.sample('swipe',.28,f.u?1.5:1.05);audio.sample('glint',.22,f.u?1.95:1.42,.05);buzz('flow')}
  if(!wasRec&&f.recordPassed){sound('reward');buzz('record')}
  if(Math.abs(f.wind)>.045)buzz('wind',Math.abs(f.wind)/.12)
  if(f.mode==='land'){
   resetInput();landing=0;mode='land';U.toast.hidden=true;audio.flight(0,false);audio.score?.landed()
   ui.innerHTML='<div class="impactLabel">'+(f.crash?'CRASH!':f.win?(s.tr?'BİTİŞ!':'FINISH!'):(s.tr?'YUMUŞAK İNİŞ':'SMOOTH LANDING'))+'</div>'
   buzz(f.crash?'crash':f.win?'unlock':'touchdown');sound(f.crash?'crash':f.win?'reward':'touchdown')
  }else{mode=f.mode;U.updateHUD(f,axis,goal(f.u))}
 }else if(mode==='land'){
  landing+=dt;f.elapsed=landing;f.pitch*=Math.exp(-dt*6);f.roll*=Math.exp(-dt*6)
  f.h=Math.max(0,f.h-dt*(f.crash?Math.max(0,landing-.16)*14:24))
  if(landing>(f.crash?1.94:1.12)){mode='report';U.toast.hidden=true;settle(s,f);save();U.report(s,f.report);sound('report')}
 }
 world.draw(dt,mode,f,power,angle,clock);paint=mode
}
boot(canvas,s,w=>{
 world=w
 new ResizeObserver(()=>{world.resize();paint=null}).observe(canvas)
 home(false);last=performance.now()
 requestAnimationFrame(frame)
},()=>audio.startMusic())
