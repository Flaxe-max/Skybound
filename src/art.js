import atlas from '../assets/atlas.png'
import planesSheet from '../assets/planes.png'
import {sprites,paths} from './symbols.js'

const uSprites={
 uPlane1:[0,0],
 uPlane2:[100,0],
 uPlane3:[0,100],
 uPlane4:[100,100]
}

export function icon(n,cls=''){
 if(uSprites[n]){
  const [px,py]=uSprites[n]
  return `<i class="art uplane ${n} ${cls}" style="background-position:${px}% ${py}%;background-size:200% 200%"></i>`
 }
 if(sprites[n]){
  let [x,y,w,h]=sprites[n]
  return `<i class="art ${n} ${cls}" style="background-position:${100*x/(1254-w)}% ${100*y/(1254-h)}%;background-size:${125400/w}% ${125400/h}%"></i>`
 }
 return `<svg class="art ${n} ${cls}" viewBox="0 0 100 100" aria-hidden="true">${paths[n]}</svg>`
}

export const planeSprite=skin=>{
 const u=Math.floor((skin||0)/6)
 if(u===0)return skin===0?'card':'plane'
 return 'uPlane'+u
}

const style=document.createElement("style")
style.textContent=`i.art{background-image:url("${atlas}")}i.art.uplane{background-image:url("${planesSheet}")}`
document.head.append(style)
