import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('checks',{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
const errors=[]
page.on('pageerror',e=>{errors.push(e);console.error(e)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300));if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,350))})
page.setDefaultTimeout(15000)
await page.addInitScript(()=>{
 window.audioLog=[];window.vibeLog=[]
 navigator.vibrate=p=>{window.vibeLog.push(p);return true}
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  window.audioLog.push({duration:this.buffer.duration,loop:this.loop,from:this.loopStart,to:this.loopEnd,offset:args[1]||0,at:this.context.currentTime})
  return start.apply(this,args)
 }
})
await page.goto(pathToFileURL(resolve('Skybound.html')).href)
const wait=n=>page.waitForTimeout(n),tap=async a=>page.locator('[data-do="'+a+'"]:visible').last().tap(),snap=async n=>{await wait(420);await page.screenshot({path:'checks/'+n+'.png'});console.log(n)}
await page.locator('#boot').waitFor({state:'detached'})
await snap('home')
await tap('settings');await snap('settings');assert(await page.locator('#ui').evaluate(el=>el.inert));await tap('close')
await tap('pack');await snap('pack');await tap('close')
await tap('fleet');await snap('fleet');await tap('close')
await tap('aim');await page.locator('.hint').waitFor();await snap('aim')
await page.mouse.move(195,450);await page.mouse.down();await page.mouse.move(200,680,{steps:5});await snap('pull');await page.mouse.up()
await wait(1550);await snap('flight')
await tap('pause');await snap('pause');await tap('close')
await page.locator('.impactLabel').waitFor({timeout:65000});await page.waitForTimeout(130);await page.screenshot({path:'checks/crash.png'});await snap('debris')
await page.locator('.report').waitFor({timeout:65000})
await snap('report')
const events=await page.evaluate(()=>window.audioLog)
const intro=events.find(e=>e.loop&&e.from===5&&e.to===11)
const outro=events.find(e=>!e.loop&&e.offset===11)
assert(events.some(e=>e.duration>130&&e.loop))
assert(events.some(e=>e.duration>.8&&e.duration<.85&&e.loop))
assert(intro&&outro&&intro.offset===0&&intro.duration===outro.duration&&intro.at<outro.at)
const vibes=await page.evaluate(()=>window.vibeLog)
assert(vibes.length>=8,'Expected haptics on taps, cord pull notches, launch, and impact')
assert(vibes.some(v=>Array.isArray(v)&&v[0]>=70),'Expected heavy crash haptic pattern')
console.log('Live menu, tension, launch, landing, and haptics ('+vibes.length+' events) passed')
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('skybound.save.v1')))
const first=await state();console.log(first);assert(first.coins>0)
await tap('double');assert.equal((await state()).coins,first.coins*2)
await tap('next')
const prior=await page.evaluate(()=>window.audioLog.length)
await tap('up1')
assert(await page.evaluate(()=>window.audioLog.length)>=prior+4)
await tap('chest');await snap('chest');await tap('breakSeal');await snap('opening');await page.waitForFunction(()=>document.querySelector('.caseView')?.style.getPropertyValue('--flash-time').startsWith('-0.9')||document.querySelector('.lootReveal'));await page.screenshot({path:'checks/openLid.png'});await page.locator('.lootReveal').waitFor();await snap('loot');await tap('close')
await tap('claim');await tap('pack');await tap('buy');await tap('close')
// Grant enough coins to test Plane Lv 5 milestone -> Wings + Plane Unlock Modal with EQUIP button
await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('skybound.save.v1'));s.coins=1200;s.skin=0;localStorage.setItem('skybound.save.v1',JSON.stringify(s))})
await page.reload();await page.locator('#boot').waitFor({state:'detached'})
await tap('up1');await tap('up1');await tap('up1')
await page.locator('.unlockPlane').waitFor();await snap('unlockPlane')
await tap('equip-1')
await page.reload();await page.locator('#boot').waitFor({state:'detached'});await snap('pro')
assert.equal((await state()).levels[1],5)
assert.equal((await state()).skin,1)
await page.setViewportSize({width:360,height:640});await snap('short')
await tap('aim');await page.locator('.hint').waitFor();await snap('proaim')
await page.keyboard.press('Space');await wait(2000);await snap('fly2')
assert.deepEqual(errors,[])
}finally{await b.close()}
