import loadingArt from '../assets/loading.png'
import atlas from '../assets/atlas.png'
import planesSheet from '../assets/planes.png'
import {World} from './world.js'
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))

export async function boot(canvas,s,onReady,startMusic){
 const layer=document.querySelector('#boot')
 const logo=layer.querySelector('.brand'),screen=layer.querySelector('.loading')
 const progress=screen.querySelector('progress'),title=screen.querySelector('span')
  const tip=document.createElement('small')
  tip.textContent=s.tr?'↓ Tırmanış     •     ↑ Dalış':'↓ Pull to climb     •     ↑ Push to dive'
  progress.after(tip)
 const art=screen.querySelector('img')
 const label=(value,en,tr)=>{
  progress.value=value
  title.textContent=s.tr?tr:en
 }
 try{
  art.src=loadingArt
  const artwork=art.decode()
  const icons=new Image()
  icons.src=atlas
  const uIcons=new Image()
  uIcons.src=planesSheet
  const assets=Promise.all([artwork,icons.decode(),uIcons.decode(),document.fonts.load('24px Game')])
  // Finish the brand fade before doing synchronous WebGL work.
  await delay(2290)
  logo.hidden=true
  startMusic()
  await assets
  screen.hidden=false
  label(9,'Loading sky','Gökyüzü yükleniyor')
  await paint()
  label(27,'Preparing hangar','Hangar hazırlanıyor')
  await delay(260)
  const world=new World(canvas)
  label(52,'Assembling aircraft','Uçak hazırlanıyor')
  await paint()
  await delay(230)
  world.sync(s)
  label(75,'Preparing runway','Pist hazırlanıyor')
  await paint()
  if(world.renderer.compileAsync)await world.renderer.compileAsync(world.scene,world.camera)
  world.draw(0,'home',null,0,0,0)
  label(93,'Checking controls','Kontroller hazırlanıyor')
  await paint()
  await delay(260)
  label(100,'Ready to fly','Uçuşa hazır')
  await delay(340)
  onReady(world)
  layer.classList.add('leaving')
  await delay(480)
  layer.remove()
  document.querySelector('#ui').inert=false
 }catch(error){
  console.error(error)
  layer.textContent=s.tr?'Oyun yüklenemedi. WebGL 2 desteğini kontrol et.':'Could not load the game. Check WebGL 2 support.'
  layer.className='bootError'
 }
}
