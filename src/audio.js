import click from '../assets/audio/click.wav'
import latch from '../assets/audio/latch.wav'
import wood from '../assets/audio/wood.wav'
import strain from '../assets/audio/strain.wav'
import thump from '../assets/audio/thump.wav'
import burst from '../assets/audio/burst.wav'
import cloth from '../assets/audio/cloth.wav'
import dirt from '../assets/audio/dirt.wav'
import skid from '../assets/audio/skid.wav'
import stone from '../assets/audio/stone.wav'
import metal from '../assets/audio/metal.wav'
import clank from '../assets/audio/clank.wav'
import lid from '../assets/audio/lid.wav'
import glint from '../assets/audio/glint.wav'
import snap from '../assets/audio/snap.wav'
import swipe from '../assets/audio/swipe.wav'
import menu from '../assets/audio/Sunlit Excursion.mp3'
import stinger from '../assets/audio/Launch Stinger.mp3'
import {Score} from './score.js'

const files={click,latch,wood,strain,thump,burst,cloth,dirt,skid,stone,metal,clank,lid,glint,snap,swipe}
const kit={
 click:[['click',.38,1.1]],orbit:[['swipe',.36,.72],['latch',.23,1,.85]],
 grip:[['wood',.49,.86],['cloth',.18,1.25]],
 taut:[['latch',.56,1.24],['wood',.3,1.7,.025],['metal',.14,1.56,.045]],
 slingUp:[['thump',.65,.84],['wood',.54,1.22,.04],['snap',.45,1.5,.12],['latch',.58,1.42,.19],['glint',.34,1.65,.24]],
 planeUp:[['thump',.66,.73],['clank',.34,1.12,.035],['latch',.52,1.4,.095],['metal',.42,1.45,.17],['glint',.46,1.86,.23]],
 incomeUp:[['thump',.41,1.14],['metal',.33,1.65,.025],['clank',.3,1.92,.077],['metal',.38,2.1,.14],['glint',.42,2.25,.22]],
 fitted:[['swipe',.36,1.25,.19],['lid',.46,.9,.32],['glint',.5,2,.4]],
 launch:[['snap',.72,1.4],['thump',.38,.85],['swipe',.45,.62,.17],['cloth',.4,.8,.36]],
 ring:[['glint',.46,1.51],['metal',.18,2.3,.08]],
 reward:[['latch',.36,1.15],['glint',.33,1.65,.12],['clank',.16,2.4,.22]],
 report:[['cloth',.32,1.3],['click',.42,1.32,.18]],
 shake:[['wood',.4,1.82],['clank',.23,1.22,.06],['stone',.34,1.1,.18]],
 open:[['latch',.6,1],['lid',.42,.87,.09],['swipe',.47,.91,.14],['metal',.3,1.9,.3],['glint',.5,1.4,.4]],
 touchdown:[['dirt',.53,.7],['skid',.5,.7,.1],['cloth',.32,.6,.21]],
 crash:[['stone',.8,.75],['thump',.95,.38],['burst',.8,.48,.018],['clank',.68,.64,.04],['wood',.68,1.64,.07],['skid',.74,.48,.1],['snap',.5,.63,.13],['metal',.42,1.1,.2],['stone',.62,.72,.32],['dirt',.55,.75,.46],['thump',.35,1.15,.67],['metal',.18,1.8,.83]]
}
function bytes(url){
 const s=atob(url.substring(url.indexOf(',')+1)),arr=new Uint8Array(s.length)
 for(let i=0;i<s.length;i++)arr[i]=s.charCodeAt(i)
 return arr.buffer
}
export class Mixer{
 constructor(s){
  this.s=s;this.buffers={};this.paused=false
  if(!window.AudioContext)return
  try{
   const ctx=this.ctx=new AudioContext()
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-12;limiter.ratio.value=6;limiter.connect(ctx.destination)
   this.fx=ctx.createGain();this.music=ctx.createGain()
   this.fx.connect(limiter);this.music.connect(limiter);this.volume()
   this.score=new Score(ctx,this.music)
   for(const [name,url] of Object.entries({menu,stinger})){
    ctx.decodeAudioData(bytes(url)).then(buf=>this.score.install(name,buf))
     .catch(e=>console.warn('Could not decode '+name,e))
   }
   this.ready=Promise.all(Object.entries(files).map(async ([name,url])=>{
    this.buffers[name]=await ctx.decodeAudioData(bytes(url))
   })).then(()=>{this.readyToPlay=true}).catch(e=>console.error('Audio decoding failed',e))
  }catch{this.ctx=null}
 }
 startMusic(){this.brandDone=true;this.activate()}
 activate(){
  if(!this.ctx)return
  this.active=true
  if(!this.paused&&['suspended','interrupted'].includes(this.ctx.state))this.ctx.resume().catch(()=>{})
  if(this.brandDone)this.score.activate()
 }
 volume(){
  if(!this.ctx)return
  this.fx.gain.setTargetAtTime(this.s.volume,this.ctx.currentTime,.018)
  const gain=this.music.gain,t=this.ctx.currentTime
  const current=gain.value
  gain.cancelScheduledValues(t);gain.setValueAtTime(current,t)
  gain.linearRampToValueAtTime(this.s.music*.62,t+.045)
 }
 setPaused(paused){
  this.paused=paused
  if(!this.ctx||!this.active)return
  if(paused)this.ctx.suspend().catch(()=>{})
  else this.activate()
 }
 async custom(file){
  this.score.install('custom',await this.ctx.decodeAudioData(await file.arrayBuffer()))
 }
 beginPull(){
  this.endPull()
  if(!this.readyToPlay)return
  this.play('grip')
  const c=this.ctx,src=c.createBufferSource(),gain=c.createGain()
  src.buffer=this.buffers.strain;src.loop=true
  gain.gain.value=0;src.connect(gain).connect(this.fx);src.start()
  this.pull={src,gain,level:0,step:0,lastTick:-1}
 }
 stretch(power){
  const p=this.pull
  if(!p)return
  const t=this.ctx.currentTime,change=Math.abs(power-p.level)
  if(change<.001)return
  p.level=power
  p.src.playbackRate.setTargetAtTime(.69+power*.94,t,.025)
  const volume=p.gain.gain
  volume.cancelScheduledValues(t)
  volume.setTargetAtTime(.25+.44*power,t,.012)
  volume.setTargetAtTime(0,t+.045,.085)
  const step=Math.floor(power*5)
  if(step>p.step&&(t-p.lastTick>.065||step===5)){
   if(step===5)this.play('taut')
   else this.sample('latch',.21+.04*step,.72+.16*step)
   p.lastTick=t
  }
  if(step>p.step||power<(p.step-.16)/5)p.step=step
 }
 endPull(){
  if(!this.pull)return
  const {src,gain}=this.pull,t=this.ctx.currentTime
  gain.gain.cancelScheduledValues(t)
  gain.gain.setTargetAtTime(0,t,.009);src.stop(t+.055);this.pull=null
 }
 sample(id,level,rate,delay=0){
  const c=this.ctx,src=c.createBufferSource(),g=c.createGain()
  src.buffer=this.buffers[id];src.playbackRate.value=rate*(.96+Math.random()*.08)
  g.gain.value=level;src.connect(g).connect(this.fx);src.start(c.currentTime+delay)
 }
 play(event){
  if(!this.readyToPlay||!this.s.volume)return
  const c=this.ctx
  // Run the short impact transient through a second, falling low-pass resonance.
  if(event==='crash'){
   const body=c.createBufferSource(),low=c.createBiquadFilter(),amp=c.createGain(),t=c.currentTime
   body.buffer=this.buffers.burst;body.playbackRate.value=.29
   low.type='lowpass';low.Q.value=5
   low.frequency.setValueAtTime(620,t);low.frequency.exponentialRampToValueAtTime(82,t+.24)
   amp.gain.setValueAtTime(.87,t);amp.gain.exponentialRampToValueAtTime(.005,t+.86)
   body.connect(low).connect(amp).connect(this.fx);body.start(t)
  }
  for(const layer of kit[event])this.sample(...layer)
 }
 flight(speed,prop,wind=0){
  if(!this.readyToPlay)return
  const c=this.ctx
  if(!this.air){
   // Aerodynamic noise filtered by current airspeed and modulated by blade passage.
   const buffer=c.createBuffer(1,2*c.sampleRate,c.sampleRate),samples=buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   const node=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain()
   node.buffer=buffer;node.loop=true;filter.type='lowpass';filter.Q.value=1.8
   amp.gain.value=0;node.connect(filter).connect(amp)
   const pan=c.createStereoPanner?.()
   if(pan)amp.connect(pan).connect(this.fx)
   else amp.connect(this.fx)
   node.start()
   const pulse=c.createBufferSource(),blade=c.createGain()
   pulse.buffer=this.buffers.thump;pulse.loop=true;pulse.loopStart=.02;pulse.loopEnd=.12
   blade.gain.value=0;pulse.connect(blade).connect(this.fx);pulse.start()
   this.air={amp,filter,pulse,blade,pan}
  }
  const a=this.air,t=c.currentTime,v=Math.min(1,speed/45)
  a.pan?.pan.setTargetAtTime(wind*6,t,.09)
  a.amp.gain.setTargetAtTime(v*.24+Math.abs(wind)*1.9,t,.09)
  a.filter.frequency.setTargetAtTime(300+v*1550,t,.07)
  a.blade.gain.setTargetAtTime(prop?.15*v:0,t,.08)
  a.pulse.playbackRate.setTargetAtTime(.52+v*2.35,t,.08)
 }
}
