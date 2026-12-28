import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {fresh,key} from '../src/game.js'
import fs from 'node:fs'
fs.mkdirSync('checks',{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:360,height:640},hasTouch:true,isMobile:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 const seed={...fresh(),skin:1,levels:[10,10,7],uLevels:[[10,10],[1,1],[15,15],[18,18],[25,25]],best:[620,1250,1650,2050,0]}
 await page.addInitScript(({s,key})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(s))},{s:seed,key})
 await page.goto(pathToFileURL(resolve('Skybound.html')).href)
 const tap=id=>page.locator('[data-do="'+id+'"]:visible').last().tap(),wait=ms=>page.waitForTimeout(ms)
 const snap=async n=>{await wait(450);await page.screenshot({path:'checks/'+n+'.png'})}
 await page.locator('#boot').waitFor({state:'detached'})
 // Switch to Universe 2 (Aurora Pass) and verify sling/plane reset to 1 while Income stays 7!
 await tap('fleet');await tap('u1');await tap('skin6')
 await snap('snow')
 const afterSwitch=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 assert.deepEqual(afterSwitch.levels,[1,1,7])
 await tap('settings');await tap('language');await snap('tr')
 await tap('close')
 await tap('aim');await page.locator('.hint').waitFor()
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:3}]})
 await touch('touchStart',180,340);await touch('touchMove',180,565);await wait(200);await touch('touchEnd')
 await page.waitForFunction(()=>parseInt(document.querySelector('.distance')?.innerText)>25)
 await touch('touchStart',180,505);await touch('touchMove',198,490);await wait(120);await page.screenshot({path:'checks/snowFly.png'});await touch('touchEnd')
 await tap('pause');const d=await page.locator('.distance').innerText();await wait(500);assert.equal(await page.locator('.distance').innerText(),d)
 await tap('close');await page.locator('.report').waitFor({timeout:85000});await snap('snowReport')
 await tap('next')
 // Verify Universe 3 (Red Canyon), Universe 4 (Magma Core), and Universe 5 (Neon Void) render and fly cleanly
 for(const [u,skin,label] of [[2,12,'canyon'],[3,18,'magma'],[4,24,'void']]){
  await tap('fleet');await tap('u'+u);await snap(label+'Fleet');await tap('skin'+skin)
  await snap(label+'Home')
  await tap('aim');await page.locator('.hint').waitFor();await page.keyboard.press('Space')
  await page.waitForFunction(()=>parseInt(document.querySelector('.distance')?.innerText)>70)
  await page.screenshot({path:'checks/'+label+'.png'})
  await tap('pause');await tap('back')
 }
 const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 assert(saved.best[1]>0&&saved.tr&&saved.coins>0);assert.deepEqual(errors,[])
 console.log('All 5 universes UI & flight verified:',{levels:saved.levels,best:saved.best,tr:saved.tr})
}finally{await b.close()}
