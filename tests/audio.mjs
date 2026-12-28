import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage()
 const script=await build({entryPoints:['src/score.js'],bundle:true,write:false,format:'iife',globalName:'music'})
 await page.addScriptTag({content:script.outputFiles[0].text})
 const results=await page.evaluate(async encoded=>{
  const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))
  const results=[]
  for(const rate of [44100,48000]){
   const ctx=new OfflineAudioContext(2,rate*24,rate)
   const score=new music.Score(ctx,ctx.destination)
   const song=await ctx.decodeAudioData(bytes.slice().buffer)
   const original=song.getChannelData(0).slice()
   score.install('stinger',song)
   score.install('menu',ctx.createBuffer(2,rate,rate))
   score.activate();score.launch()
   const stop=ctx.suspend(18.5),done=ctx.startRendering()
   await stop
   const t=ctx.currentTime
   score.landed();score.home()
   if(score.phase!=='outro')throw Error('Report interrupted the outro')
   await ctx.resume()
   const samples=(await done).getChannelData(0)
   const error=(time,offset)=>{
    let max=0
    for(let j=0;j<rate*.45;j++){
     const diff=samples[Math.round(time*rate)+j]-original[Math.round(offset*rate)+j]
     max=Math.max(max,Math.abs(diff))
    }
    return max
   }
   results.push({rate,initial:error(.85,.85),firstLoop:error(11,5),secondLoop:error(17,5),end:error(t+.35,11.35)})
   // A short flight ends before loop-in. A new launch must take priority over a pending outro.
   const short=new OfflineAudioContext(2,rate*7,rate)
   const next=new music.Score(short,short.destination)
   next.install('stinger',await short.decodeAudioData(bytes.slice().buffer));next.activate();next.launch()
   const hit=short.suspend(1),retry=short.suspend(2),rendered=short.startRendering()
   await hit;const early=short.currentTime;next.landed();await short.resume()
   await retry;const again=short.currentTime;next.launch();await short.resume()
   const output=(await rendered).getChannelData(0)
   for(const [time,offset] of [[early,11],[again,0],[again+4,4]]){
    for(let j=rate*.82;j<rate*.95;j++){
     if(Math.abs(output[Math.round(time*rate)+j]-original[offset*rate+j])>.0001)throw Error('Short flight/relaunch audio mismatch')
    }
   }
  }
  return results
 },readFileSync('assets/audio/Launch Stinger.mp3').toString('base64'))
 console.log(results)
 for(const {initial,firstLoop,secondLoop,end} of results)assert(Math.max(initial,firstLoop,secondLoop,end)<.0001)
}finally{await browser.close()}
