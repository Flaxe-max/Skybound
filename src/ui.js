import {icon as I,planeSprite} from './art.js'
import hero from '../assets/hero.png'
import {passBadge} from './pass.js'
import {Weather,gust} from './weather.js'
import {medalGoals,routeName,routeRule,obstacles,ridgeTop,magmaTop,laserY,UNIVERSE_COUNT} from './routes.js'
let weather
import {price,planes,colors,unlocked,universeUnlocked,income,universe,goal} from './game.js'
export const ui=document.querySelector('#ui'),overlay=document.querySelector('#overlay'),toast=document.querySelector('output')
let timer
export function flash(msg){clearTimeout(timer);toast.hidden=false;toast.innerHTML=msg;timer=setTimeout(()=>toast.hidden=true,2200)}
const btn=(id,txt,css='')=>`<button aria-label="${id}" class="${css}" data-do="${id}">${txt}</button>`
const fmt=n=>n<1000?n:n<1000000?(n/1000).toFixed(n>=100000?1:2)+'K':(n/1000000).toFixed(2)+'M'
const HUES=[
 // U1 Wind Valley (cardboard native, Red Comet + 4 hue variants)
 0,0,210,41,154,275,
 // U2 Aurora Pass (Frost Pod native 0deg, then 5 polar variants)
 0,25,330,150,55,195,
 // U3 Red Canyon (Sand Skiff native 0deg, then 5 canyon variants)
 0,-22,22,250,110,-45,
 // U4 Magma Core (Obsidian Dart native 0deg, then 5 volcanic variants)
 0,-18,310,25,260,340,
 // U5 Neon Void (Void Capsule native 0deg, then 5 cosmic variants)
 0,40,-45,85,155,220
]
export function wallet(s,shop=false){
 return `<div class="wallet"><b>${I('coin')}${fmt(s.coins)}</b><b>${I('gem')}${s.gems}${shop?btn('shop','+','plus'):''}</b></div>`
}
function badge(i,locked=false,sub=''){
 return `${I(planeSprite(i))}${locked?I('lock')+(sub?'<small class="req">'+sub+'</small>':''):'<span>'+planes[i].toUpperCase().replace(' ','<br>')+'</span>'}`
}
export function home(s){
 const tr=s.tr,u=universe(s)
 ui.innerHTML=wallet(s,true)+btn('settings',I('gear'),'gearBtn bevel')+btn('fleet',badge(s.skin),'nameplate')+
 `<aside>${btn('shop',I('shop'))}${!s.pack?btn('pack',I('ads')):''}
 ${btn('claim',I('gem')+'<strong>×1</strong><small>'+s.claims+'/3</small>','daily')}
 ${s.flights&&!s.pack?btn('pack',I('plane')+'<small>STARTER PACK</small>','offer'):''}</aside>`+
 passBadge(s)+(s.pass.boxes?btn('chest',I('chest')+'<small>×'+s.pass.boxes+'</small><b class="bevel green">'+(tr?'AÇ':'OPEN')+'</b>','chestBtn'):'')+
 btn('aim',tr?'UÇMAK İÇİN DOKUN':'TAP TO FLY','tap')+
 `<footer>${s.levels.map((lv,i)=>{
 const p=price(s,i),count=(lv-1)%5+1,can=p&&s[p[0]]>=p[1]
 const faceIcon=i===1?(u?planeSprite(u*6):'plane'):['sling','plane','coins'][i]
 return btn('up'+i,`<header><span>${(tr?['SAPAN','UÇAK','GELİR']:['SLINGSHOT','PLANE','INCOME'])[i]}</span>${lv}</header>
 <div class="face">${I(faceIcon)}${i===2?'<em>×'+income(s)+'</em>':''}</div>
 <div class="pips">${[1,2,3,4,5].map(n=>'<i class="'+(n<=count?(count===5?'full':'lit'):'')+'"></i>').join('')}</div>
 <div class="cost bevel purple ${p&&!can?'dim':''}">${p?I(p[0]==='coins'?'coin':'gem')+fmt(p[1]):'MAX'}</div>`,'upgrade'+(can?' ready':''))
 }).join('')}</footer>`
}
function medals(s){
 const tr=s.tr,u=universe(s),pb=s.mastery[u]
 const names=tr?['İSABET','SERİ','METRE']:['BULLSEYE','STREAK','METRES']
 return '<div class="medals">'+medalGoals(u).map((n,i)=>'<div class="'+(pb[i]>=n?'won':'')+'">'+I('star')+'<span>'+names[i]+'<br>'+Math.min(pb[i],n)+' / '+n+'</span></div>').join('')+'</div>'
}
export function aim(s){
 const u=universe(s),tr=s.tr
 ui.innerHTML=btn('back','‹','backMini bevel')+`<div class="mission"><b>${routeName(u,tr)}</b>${medals(s)}<small>${tr?'Her yıldız +2 elmas':'Each star +2 gems'} · ${routeRule(u,tr)}</small></div><div class="hint">${s.tr?'GERİ ÇEK VE BIRAK':'PULL BACK & RELEASE'}<div class="meter"><div></div></div><span>↓</span></div>`
}
export function hud(){
 ui.innerHTML=`<div class="dial">${I('speed')}<i></i><b></b><small>KM/H</small><strong hidden>LOW SPEED</strong></div>${btn('pause','Ⅱ','pause')}
 <div class="track"><div></div><b>${I('mark')}<span></span></b></div>
 <div class="distance"></div><div class="routeTip" hidden></div><div class="streak" hidden></div><div class="recordBanner" hidden></div><div class="wind" hidden></div><div class="stick"><b></b></div>`
 weather=new Weather();ui.prepend(weather.canvas)
}
export function updateHUD(f,axis,goalDist){
 const q=x=>ui.querySelector(x),speed=Math.round(f.v*3.6),pct=Math.floor(100*f.d/goalDist)
 q('.dial b').textContent=speed;q('.dial i').style.transform='rotate('+(-106+Math.min(212,speed*1.35))+'deg)'
 q('.dial strong').hidden=speed>=46||f.mode!=='fly'
 q('.track b').style.bottom=pct+'%';q('.track span').textContent=pct+'%'
 q('.distance').textContent=Math.floor(f.d)+'M'
 const wind=gust(f),tr=document.documentElement.lang==='tr'
 weather.draw(f)
 const obstacle=obstacles[f.u][f.courseIndex]
 const tip=q('.routeTip')
 let msg=''
 if(obstacle&&obstacle.d>f.d&&obstacle.d-f.d<78){
  const {kind}=obstacle
  const gap=obstacle.d-f.d
  const eta=f.time+gap/Math.max(1,f.v*1.85)
  const projH=f.h+f.vy*gap/Math.max(1,f.v*1.85)
  if(kind==='ridge'||kind==='bridge'||kind==='magma'){
   const target=kind==='ridge'?ridgeTop(obstacle,eta):kind==='magma'?magmaTop(obstacle,eta):obstacle.h
   if(projH<target+1.7)msg=(tr?'↑ TIRMAN':'↑ CLIMB')+' · '+Math.ceil(gap)+' m'
  }else if(kind==='mill'||kind==='turbine'){
   if(f.x*obstacle.side>-.5)msg=obstacle.side>0?(tr?'❮ SOLA':'❮ LEFT'):(tr?'SAĞA ❯':'RIGHT ❯')
  }else if(kind==='ice'||kind==='crusher'||kind==='phaseWall'){
   if(Math.abs(f.x-obstacle.x)>2.1)msg=obstacle.x<f.x?(tr?'❮ SOLA':'❮ LEFT'):(tr?'SAĞA ❯':'RIGHT ❯')
  }else if(kind==='pillar'){
   if(Math.abs(f.x-obstacle.x)<obstacle.w+2.8)msg=obstacle.x>=f.x?(tr?'❮ SOLA':'❮ LEFT'):(tr?'SAĞA ❯':'RIGHT ❯')
  }else if(kind==='canyonGate'){
   if(Math.abs(f.x-obstacle.x)>2.6)msg=obstacle.x<f.x?(tr?'❮ SOLA':'❮ LEFT'):(tr?'SAĞA ❯':'RIGHT ❯')
   else if(projH>obstacle.h-2)msg=(tr?'↓ ALÇAL':'↓ DIVE')+' · '+Math.ceil(gap)+' m'
  }else if(kind==='laser'){
   const ly=laserY(obstacle,eta)
   if(Math.abs(projH+.82-ly)<2.4)msg=(projH+.82>=ly?(tr?'↑ TIRMAN':'↑ CLIMB'):(tr?'↓ ALÇAL':'↓ DIVE'))+' · '+Math.ceil(gap)+' m'
  }
 }
 tip.classList.toggle('stream',!msg)
 if(!msg&&f.inFlow){
  msg=([
   tr?'↑ SICAK HAVA':'↑ UPDRAFT',
   tr?'HIZ ARTIŞI »':'SPEED BOOST »',
   tr?'↑ TERMAL İTİŞ':'↑ THERMAL BOOST',
   tr?'↑ LAV İTİŞİ »':'↑ LAVA SURGE »',
   tr?'⚡ WARP AKIMI »':'⚡ WARP STREAM »'
  ])[f.u]||''
 }
 tip.hidden=!msg;tip.textContent=msg
 const streak=q('.streak')
 const ringFresh=f.hits&&f.time-f.hitTime<=1.15,nearFresh=f.nearMisses&&f.time-f.nearMissTime<=1.15
 const showRing=ringFresh&&(!nearFresh||f.hitTime>=f.nearMissTime)
 streak.hidden=!ringFresh&&!nearFresh
 if(!streak.hidden){
  const label=showRing
   ?(f.perfect?(tr?'TAM İSABET':'PERFECT'):f.chain>1?(tr?'SERİ':'STREAK'):(tr?'HALKA':'RING'))+' ×'+f.chain+'  +'+f.ringValue
   :(tr?'KIL PAYI!':'CLOSE CALL!')+'  +30'
  if(streak.textContent!==label){streak.textContent=label;streak.style.animation='none';streak.offsetWidth;streak.style.animation=''}
  streak.classList.toggle('perfect',showRing&&!!f.perfect)
  streak.classList.toggle('hot',showRing&&f.chain>=4&&!f.perfect)
  streak.classList.toggle('close',!showRing)
 }
 const rec=q('.recordBanner')
 rec.hidden=!f.recordPassed||f.time-f.recordTime>1.85
 if(!rec.hidden)rec.textContent=tr?'★ YENİ REKOR!':'★ NEW RECORD!'

 q('.wind').hidden=!wind
 if(wind)q('.wind').textContent=(wind<0?'❮❮ ':'')+(tr?'RÜZGÂR':'WIND')+(wind>0?' ❯❯':'')
 q('.stick b').style.transform=`translate(${axis.x*120}%,${axis.y*120}%)`
}
function nextGoal(s){
 const tr=s.tr,names=tr?['Sapan','Uçak','Gelir']:['Slingshot','Plane','Income']
 const costs=[0,1,2].map(i=>({i,p:price(s,i)})).filter(x=>x.p)
 const affordable=costs.find(({p})=>s[p[0]]>=p[1])
 if(affordable)return `<div class="nextGoal ready">${tr?'✓ Hangarda yükseltme hazır!':'✓ Upgrade ready in Hangar!'}</div>`
 const coinUp=costs.filter(({p})=>p[0]==='coins').sort((a,b)=>(a.p[1]-s.coins)-(b.p[1]-s.coins))[0]
 if(coinUp){
  const need=coinUp.p[1]-s.coins
  return `<div class="nextGoal">${tr?`${names[coinUp.i]} Sv ${s.levels[coinUp.i]+1} için ${fmt(need)} sikke`:`${fmt(need)} coins to ${names[coinUp.i]} Lv ${s.levels[coinUp.i]+1}`}</div>`
 }
 return ''
}
export function report(s,r){
 const tr=s.tr
 const nextBanner=r.next?btn('equip-'+r.nextU*6,(tr?`★ EVREN ${r.nextU+1}: ${planes[r.nextU*6].toUpperCase()} — KUŞAN`:`★ UNIVERSE ${r.nextU+1}: EQUIP ${planes[r.nextU*6].toUpperCase()}`),'bevel green nextUnivBtn'):''
 ui.innerHTML=wallet(s)+`<div class="report"><h1>${tr?'UÇUŞ RAPORU':'FLIGHT REPORT'}</h1><article>
 <div>${I('pin')}${tr?'MESAFE':'DISTANCE REACHED'}<b>${r.dist}</b>${I('coin')}</div>
 <div>${I('multi')}${tr?'GELİR ÇARPANI':'INCOME MULTIPLIER'}<b>×${r.mult}</b> »</div>
 <section>${tr?'TOPLAM':'TOTAL'}<b>${r.total} ${I('coins')}</b></section>
 </article><p>${r.next?(tr?'YENİ EVREN AÇILDI ★ ':'UNIVERSE '+(r.nextU+1)+' ★ '):r.record?(tr?'YENİ REKOR':'NEW RECORD')+' ★ ':''}${r.base-Math.round(r.dist*r.mult)?' +'+(r.base-Math.round(r.dist*r.mult))+' BONUS':''}</p></div>
 <div class="flightStats">${medals(s)}<small>${tr?'SERİ':'STREAK'} ×${r.chain} · ${tr?'İSABET':'PERFECT'} ${r.clean}${r.earned?' · +'+r.earned*2+I('gem'):''}</small>${nextBanner||nextGoal(s)}</div>
 <nav>${r.doubled?'<div class="bevel purple">'+I('tick')+' ×2</div>':btn('double',I('coin')+' ×2','bevel purple')}${btn('retry','↻','bevel retry')}${btn('next',tr?'İLERİ':'NEXT','bevel green')}</nav>`
 ui.querySelector('.report').insertAdjacentHTML('beforeend','<p class="progressXP">SKY PASS  +'+r.xp+' XP'+(r.levelUp?'  ★':'')+(r.boxes?'  +'+r.boxes+I('chest'):'')+'</p>')
}
export function modal(html){
 overlay.classList.remove('unbox','loot');ui.hidden=false
 ui.inert=!!html;overlay.hidden=!html;overlay.innerHTML=html||'';toast.hidden=true
}
const close=()=>btn('close','×','exit bevel')
export function pack(s){
 modal(`<div class="pack">${close()}<img class="hero" alt="" src="${hero}">
 <h1>STARTER<br><b>PACK</b></h1><div class="value">150%<br>VALUE</div>
 <p>${s.tr?'Kırmızı uçak ve uçuş bonusları':'Fly higher with the Red Comet!'}</p>
 <div class="loot"><span>${I('ads')}NO ADS</span><span><div class="gems">${I('gem').repeat(3)}</div>5 GEMS</span><span>${I('coins')}549 COINS</span></div>
 <div class="perks"><span>★ &nbsp; ×2 BONUS</span><span>✓ &nbsp; OFFLINE</span></div>
 ${btn('buy',s.pack?'✓':(s.tr?'AL ':'BUY ')+I('gem')+' 3','green bevel buy')}</div>`)
}
export function settings(s){
 const tr=s.tr
 modal(`<div class="settings"><h2>${tr?'AYARLAR':'SETTINGS'}</h2><section>
 <div class="sliders">${['volume','music'].map((key,i)=>`<label style="--pct:${Math.round(s[key]*100)}%"><strong>${Math.round(s[key]*100)}%</strong><input aria-label="${key}" type="range" data-key="${key}" min="0" max="1" step=".01" value="${s[key]}"><i>${I(i?'music':'sound')}</i></label>`).join('')}</div>
 <div class="mini">${btn('vibrate',I('vibrate'),'bevel '+(s.vibrate?'':'dim'))}${btn('restore',I('restore'),'bevel')}${btn('language',I('globe')+(tr?'TR':'EN'),'bevel')}</div>
 ${btn('musicfile',tr?'♫ Müzik seç':'♫ Choose music','musicfile')}<input type="file" hidden accept="audio/*">
 ${btn('privacy',tr?'Gizlilik Politikası':'Privacy Policy','bevel')}
 ${btn('discord','Discord','bevel discord')}
 ${btn('apple','Sign in with Apple','bevel apple')}
 ${btn('google','<b>G</b> Sign in with Google','bevel google')}
 <small>SKYBOUND • 1.5.0 • WEB / OFFLINE</small></section>
 ${btn('close',tr?'TAMAM':'DONE','bevel green')}</div>`)
}
export function fleet(s,u=universe(s)){
 const tr=s.tr,uOpen=universeUnlocked(s,u)
 modal(`<div class="fleet"><div class="line">${Array.from({length:UNIVERSE_COUNT},(_,n)=>btn('u'+n,'U'+(n+1)+(universeUnlocked(s,n)?'':' 🔒'),n===u?'active':'')).join('')}</div>
 <div class="fleetHead"><b>${routeName(u,tr)}</b><span>${uOpen?(tr?`HEDEF ${goal(u)}M · GELİR KORUNUR`:`GOAL ${goal(u)}M · INCOME SHARED`):(tr?`EVREN ${u}: ${goal(u-1)}M GEREKLİ`:`REACH ${goal(u-1)}M IN UNIVERSE ${u}`)}</span></div>
 <section>${Array.from({length:6},(_,k)=>{
 const i=5-k+u*6,slot=i%6,locked=!unlocked(s,i)
 const req=!uOpen?`U${u} ${goal(u-1)}M`:slot?(tr?`UÇAK SV ${slot*5}`:`PLANE LV ${slot*5}`):''
 return btn('skin'+i,badge(i,locked,req),'nameplate '+(locked?'locked ':'')+(s.skin===i?'equipped ':'')+'model'+i)
 }).join('')}</section>${btn('close',tr?'GERİ':'BACK','fleetBack')}</div>`)
}
export function tint(){
 for(const el of document.querySelectorAll('.nameplate')){
 const m=el.className.match(/\bmodel(\d+)\b/)
 const i=m?+m[1]:0
 if(i&&!el.classList.contains('locked'))el.style.backgroundColor=colors[i]
 if(i)el.style.setProperty('--hue',(HUES[i]??0)+'deg')
 }
}
export function dialog(title,body,buttons=''){
 modal(`<div class="dialog">${close()}<h2>${title}</h2>${body}${buttons}</div>`)
}
export function shop(s){
 dialog(s.tr?'MAĞAZA':'SHOP',wallet(s)+btn('pack',I('plane')+' Starter Pack','bevel')+
 btn('exchange',I('gem')+' 1 &nbsp; › &nbsp; '+I('coin')+' 200','bevel green')+btn('claim',I('gem')+' +1 &nbsp; ('+s.claims+'/3)','bevel purple'))
}
export function pause(s){dialog(s.tr?'DURAKLATILDI':'PAUSED',btn('close',s.tr?'DEVAM':'RESUME','green bevel')+btn('back',s.tr?'HANGAR':'HANGAR','bevel'))}
export function prize(art,title,sub){
 modal(`<div class="prize"><div></div>${I(art)}<h2>${title}</h2><p>${sub}</p>${btn('close','OK','bevel green')}</div>`)
}
export function unlockPlane(s,skinId,partLabel,level){
 const tr=s.tr,hue=HUES[skinId]??0,col=colors[skinId]||'#32aaff'
 modal(`<div class="prize unlockPlane"><div></div>
 <span class="partTag">★ ${partLabel} ${tr?'EKLENDİ!':'FITTED!'}</span>
 <div class="planeMedallion" style="--col:${col};--hue:${hue}deg">${I(planeSprite(skinId))}</div>
 <h2>${planes[skinId].toUpperCase()}</h2>
 <p>${tr?`YENİ UÇAK AÇILDI • SV ${level}`:`NEW PLANE UNLOCKED • LV ${level}`}</p>
 <div class="unlockActions">${btn('equip-'+skinId,tr?'KUŞAN':'EQUIP','bevel green equipBtn')}${btn('close',tr?'SONRA':'LATER','bevel laterBtn')}</div></div>`)
}
