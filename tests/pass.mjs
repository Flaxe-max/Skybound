import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {fresh,key} from '../src/game.js'
import fs from 'node:fs'
fs.mkdirSync('checks',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e);console.log(e)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,350))}})
 const s=fresh();s.gems=19;s.tr=true;s.pass.xp=342;s.pass.opened=4;s.levels=[12,12,7]
 await page.addInitScript(({key,s})=>{
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s))
  window.decoded=0
  const decode=AudioContext.prototype.decodeAudioData
  AudioContext.prototype.decodeAudioData=async function(...a){
    let buf=await decode.apply(this,a)
    if(buf.getChannelData(0).some(v=>Math.abs(v)>.001))window.decoded++
    return buf
  }
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(dest,...rest){
    if(dest===this.context.destination){
     window.monitor=this.context.createAnalyser()
     connect.call(this,window.monitor)
    }
    return connect.call(this,dest,...rest)
  }
 },{s,key})
 const tap=id=>page.locator('[data-do="'+id+'"]:visible').last().tap(),wait=ms=>page.waitForTimeout(ms)
 const snap=async n=>{await wait(380);await page.screenshot({path:'checks/'+n+'.png'});console.log(n)}
 const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 await page.goto(pathToFileURL(resolve('Skybound.html')).href)
 await page.locator('#boot').waitFor({state:'detached'})
 await tap('pass');await snap('pass')
 const panel=await page.locator('.passPanel').boundingBox()
 assert(panel.x>=0&&panel.x+panel.width<=360)
 assert(await page.locator('.strip').evaluate(el=>el.scrollWidth>el.clientWidth*3))
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:252,id:4}]})
 await touch('touchStart',285)
 for(let x=265;x>=65;x-=20){await touch('touchMove',x);await wait(16)}
 await touch('touchEnd');await wait(600)
 assert(await page.locator('.strip').evaluate(el=>el.scrollLeft>60))
 await page.locator('.strip').evaluate(el=>{el.scrollLeft=el.scrollWidth})
 await snap('lastTier')
 await page.locator('.strip').evaluate(el=>{el.scrollLeft=0})
 await wait(800)
 const audio=await page.evaluate(()=>{const data=new Float32Array(monitor.fftSize);monitor.getFloatTimeDomainData(data);return [decoded,monitor.context.state,Math.max(...data)]})
 console.log(audio);assert.equal(audio[0],18);assert(audio[2]>.00001)
 await tap('tier-0-0');await snap('paidReward');await tap('pass')
 assert.equal((await state()).coins,100)
 await tap('confirmPlus');await snap('confirm');await tap('unlockPlus');await snap('plus')
 assert.equal((await state()).gems,1)
 await tap('tier-0-1');await tap('pass');await tap('close')
 await tap('chest');assert(await page.locator('#ui').isHidden());await snap('gold');await tap('breakSeal')
 await page.locator('.lootReveal').waitFor();await snap('goldenReward')
 await tap('close')
 const after=await state()
 assert.equal(after.coins,1010);assert.equal(after.gems,7);assert.equal(after.pass.boxes,0)
 await page.reload();await page.locator('#boot').waitFor({state:'detached'})
 assert.deepEqual(await state(),after)
 await tap('aim');await page.locator('.hint').waitFor();await page.keyboard.press('Space')
 await page.locator('.wind').waitFor({timeout:30000});await snap('wind')
 await page.locator('.impactLabel').waitFor({timeout:30000});await wait(115);await page.screenshot({path:'checks/arch.png'})
 await page.locator('.report').waitFor();await snap('passReport')
 await tap('next');await snap('restored')
 assert((await state()).best[0]<620);assert.deepEqual(errors,[])
}finally{await browser.close()}
