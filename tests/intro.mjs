import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {fresh,key} from '../src/game.js'
import fs from 'node:fs'
fs.mkdirSync('checks',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const wide of [false,true]){
  const p=await browser.newPage({viewport:wide?{width:360,height:640}:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  const shot=label=>p.screenshot({path:'checks/'+(wide?'wide-':'')+label+'.png'})
  await p.addInitScript(({key,state})=>{
   localStorage.setItem(key,JSON.stringify(state))
   // Step through just the camera move without changing the game clock in production.
   const raf=window.requestAnimationFrame.bind(window)
   window.requestAnimationFrame=cb=>raf(t=>{
    if(window.freezeView&&cb.name===window.frameName){
     window.pendingFrame=cb;window.fakeNow??=t
    }else cb(t)
   })
   const old=window.requestAnimationFrame
   window.requestAnimationFrame=cb=>{
    if(window.freezeView && window.frameName===undefined)window.frameName=cb.name
    return old(cb)
   }
  },{key,state:{...fresh(),levels:wide?[5,5,2]:[1,1,1],tr:wide}})
  await p.goto(pathToFileURL(resolve('Skybound.html')).href)
  await p.waitForTimeout(840);await shot('logo')
  await p.locator('.loading').waitFor()
  await p.waitForTimeout(390);await shot('load')
  await p.locator('#boot').waitFor({state:'detached'})
  await p.evaluate(()=>window.freezeView=true)
  await p.waitForFunction(()=>!!window.pendingFrame,null,{polling:50})
  await p.locator('.tap').tap()
  for(let i=0;i<16;i++){
   await p.waitForFunction(()=>!!window.pendingFrame,null,{polling:40})
   await p.evaluate(()=>{const fn=window.pendingFrame;window.pendingFrame=null;fn(window.fakeNow+=80)})
   if([1,4,7,9,11,13,15].includes(i))await shot('turn'+i)
  }
  assert(await p.locator('.hint').isVisible())
  assert.deepEqual(errors,[])
  console.log(wide?'Short':'Tall','intro and orbit passed')
  await p.close()
 }
}finally{await browser.close()}
