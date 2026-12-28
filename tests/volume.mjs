import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
fs.mkdirSync('checks',{recursive:true})
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
try{
 const p=await b.newPage({viewport:{width:360,height:640},isMobile:true,hasTouch:true})
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(dest,...rest){
   if(dest===this.context.destination){window.m=this.context.createAnalyser();connect.call(this,m)}
   return connect.call(this,dest,...rest)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer.duration>100&&!window.begin)window.begin={hidden:document.querySelector('.brand')?.hidden,t:performance.now()}
   return start.apply(this,args)
  }
 })
 await p.goto(pathToFileURL(resolve('Skybound.html')).href)
 await p.locator('#boot').waitFor({state:'detached'})
 const initial=await p.evaluate(()=>window.begin)
 console.log('music start',initial);assert(initial.hidden)
 const peak=async()=>{await p.waitForTimeout(600);return p.evaluate(()=>{const data=new Float32Array(m.fftSize);m.getFloatTimeDomainData(data);return Math.max(...data)})}
 const value=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('skybound.save.v1')).music)
 assert((await peak())>.0001)
 await p.locator('[data-do=settings]').tap()
 await p.waitForTimeout(380)
 const slider=p.locator('[data-key=music]'),rect=await slider.boundingBox()
 const drag=async(end)=>{
  await p.mouse.move(rect.x+rect.width*0.4,rect.y+rect.height/2);await p.mouse.down()
  await p.mouse.move(rect.x+rect.width*end,rect.y+rect.height/2,{steps:8});await p.mouse.up()
 }
 await drag(-.2)
 const quiet=await peak()
 assert.equal(await value(),0);assert(quiet<.000001)
 await drag(1.2)
 const loud=await peak()
 assert.equal(await value(),1);assert(loud>.001)
 await p.screenshot({path:'checks/slider.png'})
 await p.reload();await p.locator('#boot').waitFor({state:'detached'})
 assert.equal(await value(),1);assert(await peak()>.001)
 console.log({quiet,loud})
}finally{await b.close()}
