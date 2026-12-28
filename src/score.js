const LOOP_IN=5, LOOP_OUT=11

// Move only the last 8 ms toward the samples immediately preceding the loop
// start. Both endpoints stay on the audio clock. The outro is untouched.
function smoothSeam(buffer){
 const start=Math.round(buffer.sampleRate*LOOP_IN)
 const end=Math.round(buffer.sampleRate*LOOP_OUT)
 const width=Math.round(buffer.sampleRate*.008)
 for(let ch=0;ch<buffer.numberOfChannels;ch++){
  const data=buffer.getChannelData(ch)
  for(let i=0;i<width;i++){
   const blend=.5-.5*Math.cos(Math.PI*i/(width-1))
   const j=end-width+i
   data[j]+=(data[start-width+i]-data[j])*blend
  }
 }
}

export class Score{
 constructor(ctx,output){
  this.ctx=ctx;this.output=output;this.buffers={}
  this.phase='menu';this.active=false;this.track=null
 }
 install(name,buffer){
  if(name==='stinger'){
   if(buffer.duration<=LOOP_OUT)throw Error('Launch Stinger has no outro')
   smoothSeam(buffer)
  }
  this.buffers[name]=buffer
  this.refresh()
 }
 activate(){this.active=true;this.refresh()}
 launch(){this.phase='flight';this.refresh()}
 landed(){
  if(this.phase!=='flight')return
  this.phase='outro';this.refresh()
 }
 home(){
  // NEXT and reward modals may arrive before the final note.
  if(this.phase==='outro')return
  this.phase='menu';this.refresh()
 }
 fade(node,from,to,start,duration){
  const level=node.gain.gain
  level.cancelScheduledValues(start)
  level.setValueAtTime(from,start)
  // Equal-power ramps on the audio clock, also interruptible during a quick restart.
  for(let i=1;i<=24;i++){
   const a=Math.PI*i/48
   level.linearRampToValueAtTime(from*Math.cos(a)+to*Math.sin(a),start+duration*i/24)
  }
 }
 start(buffer,phase,t,fade){
  const src=this.ctx.createBufferSource(),gain=this.ctx.createGain()
  src.buffer=buffer;src.loop=phase!=='outro'
  if(phase==='flight'){src.loopStart=LOOP_IN;src.loopEnd=LOOP_OUT}
  src.connect(gain).connect(this.output)
  const node={src,gain,phase}
  gain.gain.value=0;this.fade(node,0,1,t,fade)
  src.start(t,phase==='outro'?LOOP_OUT:0)
  return node
 }
 refresh(){
  if(!this.active)return
  const phase=this.phase,menu=phase==='menu',outro=phase==='outro'
  const buffer=menu?(this.buffers.custom||this.buffers.menu):this.buffers.stinger
  const prev=this.track
  if(!buffer||prev?.phase===phase&&prev.src.buffer===buffer)return
  const ctx=this.ctx,t=ctx.currentTime
  const fade=outro?.22:.72
  for(const node of [prev,this.pending]){
   if(!node)continue
   node.src.onended=null
   this.fade(node,node.gain.gain.value,0,t,fade)
   node.src.stop(t+fade)
  }
  this.pending=null
  const current=this.track=this.start(buffer,phase,t,fade)
  if(!outro)return
  const song=this.buffers.custom||this.buffers.menu
  if(song){
   const overlap=Math.min(.82,(buffer.duration-LOOP_OUT)*.42)
   const at=t+buffer.duration-LOOP_OUT-overlap
   this.fade(current,1,0,at,overlap)
   this.pending=this.start(song,'menu',at,overlap)
  }
  current.src.onended=()=>{
   if(this.track!==current)return
   this.track=this.pending;this.pending=null;this.phase='menu';this.refresh()
  }
 }
}
