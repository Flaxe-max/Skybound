import {crosswind} from './game.js'

// The preview gust starts 25 m ahead. Once the plane is in a gust, actual
// drift always takes precedence over any incoming change of direction.
export const gust=f=>f.wind||crosswind(f.d+25,f.u)*.42
const wrap=x=>x-Math.floor(x)
const noise=i=>wrap(Math.sin(i*139.7+4.71)*1459.24)
export class Weather{
 constructor(){
  this.canvas=document.createElement('canvas');this.canvas.className='weather'
  this.ctx=this.canvas.getContext('2d')
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  this.travel=0;this.last=0
 }
 draw(f){
  const canvas=this.canvas,c=this.ctx
  if(!canvas.isConnected)return
  const width=canvas.clientWidth,height=canvas.clientHeight
  if(!width)return
  const ratio=Math.min(devicePixelRatio,1.55),w=Math.round(width*ratio),h=Math.round(height*ratio)
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  c.setTransform(w/390,0,0,w/390,0,0)
  const H=390*h/w
  c.clearRect(0,0,390,H)
  const wind=gust(f),speed=Math.min(1.2,Math.abs(wind)/.095),polarity=Math.sign(wind)
  const dt=Math.max(0,Math.min(.1,f.time-this.last))
  this.travel+=dt*wind*11;this.last=f.time
  // Subtle directional wind ribbons that keep the center sightline crystal clear
  if(wind){
   c.save()
   if(wind<0){c.translate(390,0);c.scale(-1,1)}
   const edge=c.createLinearGradient(0,0,66,0)
   const tint=f.u===3?'255,146,84':f.u===4?'120,242,255':f.u===2?'255,204,140':'176,248,255'
   edge.addColorStop(0,`rgba(${tint},${(.06+.09*speed).toFixed(3)})`);edge.addColorStop(1,`rgba(${tint},0)`)
   c.fillStyle=edge;c.fillRect(0,0,66,H)
   const ribbons=this.reduced?4:7
   for(let i=0;i<ribbons;i++){
    const a=noise(i),phase=wrap(polarity*this.travel*(.58+.48*a)+noise(i+17))
    // Distribute ribbons mostly toward top & bottom bands, keeping center flight path unobstructed
    const rawY=.07+.86*noise(i+55)
    const y=rawY*H+6*Math.sin(phase*6+i)
    const centerFade=Math.abs(rawY-.47)<.22?.24:1
    const x=phase*620-80,L=58+78*a
    const gradient=c.createLinearGradient(x-L,0,x,0)
    gradient.addColorStop(0,'#ffffff00');gradient.addColorStop(.72,'#ffffffa8');gradient.addColorStop(1,'#ffffff00')
    c.strokeStyle=gradient;c.lineCap='round'
    c.globalAlpha=(.26+speed*.22)*centerFade
    c.lineWidth=.85+1.1*a
    const k=i%2===0?1:-1
    c.beginPath();c.moveTo(x-L,y)
    c.bezierCurveTo(x-L*.6,y+15*k,x-L*.32,y-14*k,x,y-4*k);c.stroke()
    if(i%3===0){
     c.lineWidth=1;c.beginPath()
     c.moveTo(x-L*.48,y);c.bezierCurveTo(x-L*.26,y-14*k,x-L*.22,y+6*k,x-L*.34,y+3*k);c.stroke()
    }
   }
   c.restore()
  }
  // Light universe-specific ambient particles
  if(wind||f.u>0){
   const counts=[10,36,14,18,18]
   const n=this.reduced?Math.min(8,counts[f.u]):counts[f.u]
   for(let i=0;i<n;i++){
    const a=noise(i+8)
    const x=wrap(noise(i+72)+this.travel*(.55+a)*.82+Math.sin(i+f.time*1.8)*.02)*420-15
    const yDir=f.u===3?-(.11+.15*a):(.07+.14*a)
    const y=wrap(noise(i+201)+f.time*yDir)*H
    c.save();c.translate(x,y);c.rotate(i+f.time*(2.5+a*3.5))
    const edgeBias=Math.abs(x-195)<85?.45:1
    c.globalAlpha=(f.u===0?Math.min(.68,speed*1.15):.54)*(.42+.58*a)*edgeBias
    if(f.u===0){
     c.scale(.44+a*.55,.35+Math.abs(Math.sin(f.time*6+i))*.58)
     c.fillStyle=['#ffe355','#89bd2f','#ef9433','#b8ec41'][i%4]
     c.beginPath();c.moveTo(-7,0);c.quadraticCurveTo(0,-6,7,0);c.quadraticCurveTo(0,7,-7,0);c.fill()
    }else if(f.u===1){
     c.fillStyle='#fff';c.beginPath();c.arc(0,0,.7+a*1.45,0,Math.PI*2);c.fill()
    }else if(f.u===2){
     c.fillStyle=i%2?'#ffd294':'#e68b4c';c.beginPath();c.arc(0,0,.75+a*1.3,0,Math.PI*2);c.fill()
    }else if(f.u===3){
     c.fillStyle=i%2?'#ffae36':'#ff4d1a';c.beginPath();c.arc(0,0,.85+a*1.5,0,Math.PI*2);c.fill()
    }else{
     c.fillStyle=i%2?'#63f5ff':'#ff5cf4';c.fillRect(-1.5,-1.5,2.2+a*2.4,2.2+a*2.4)
    }
    c.restore()
   }
  }
  // Subtle edge-only updraft/thermal wisps
  if(f.inFlow&&(f.u===0||f.u===2||f.u===3)){
   c.save();c.lineCap='round'
   const col=f.u===3?'255,112,48':f.u===2?'255,174,84':'255,232,102'
   for(let i=0;i<(this.reduced?4:8);i++){
    const a=noise(i+31),x=(i%2?22+a*42:326+a*42),phase=wrap(f.time*(1.05+.45*a)+noise(i+44))
    const y=(1-phase)*H,len=28+32*a
    const g=c.createLinearGradient(x,y+len,x,y)
    g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.5,`rgba(${col},.52)`);g.addColorStop(1,`rgba(${col},0)`)
    c.strokeStyle=g;c.lineWidth=1.3+1.1*a
    c.beginPath();c.moveTo(x,y+len);c.quadraticCurveTo(x+Math.sin(phase*9+i)*6,y+len*.5,x,y);c.stroke()
   }
   c.restore()
  }
  // Peripheral high-speed lines (kept far outside the center view)
  const fast=f.mode==='fly'?Math.max(f.inFlow&&f.u>=1?.62:0,Math.min(1,(f.v-29)/22)):0
  if(fast>.08&&!this.reduced){
   c.save();c.translate(195,H*.47);c.lineCap='round'
   const count=Math.round(6+fast*8)
   for(let i=0;i<count;i++){
    const ang=noise(i+91)*Math.PI*2,p=wrap(f.time*(2.1+noise(i+113)*1.2)+noise(i+127))
    const r0=158+p*68,r1=r0+24+fast*38
    c.strokeStyle=f.inFlow&&f.u===4?'rgba(220,120,255,'+(.18+.24*fast)+')':f.inFlow&&f.u>=1?'rgba(110,252,255,'+(.16+.22*fast)+')':'rgba(255,255,255,'+(.1+.18*fast)+')'
    c.lineWidth=.95+noise(i+141)*1.2
    c.beginPath();c.moveTo(Math.cos(ang)*r0,Math.sin(ang)*r0);c.lineTo(Math.cos(ang)*r1,Math.sin(ang)*r1);c.stroke()
   }
   c.restore()
  }
  const hitAge=f.time-f.hitTime
  if(hitAge>=0&&hitAge<.28&&!this.reduced){
   const k=hitAge/.28
   c.save();c.strokeStyle=f.perfect?'rgba(95,255,255,'+(1-k)*.55+')':'rgba(255,232,96,'+(1-k)*.48+')'
   c.lineWidth=3*(1-k)+.8
   c.beginPath();c.arc(195,H*.48,24+k*120,0,Math.PI*2);c.stroke();c.restore()
  }
  const nearAge=f.time-f.nearMissTime
  if(nearAge>=0&&nearAge<.24&&!this.reduced){
   const k=1-nearAge/.24
   c.save();c.strokeStyle='rgba(255,168,54,'+(k*.42)+')';c.lineWidth=9*k
   c.strokeRect(4,4,382,H-8);c.restore()
  }
 }
}
