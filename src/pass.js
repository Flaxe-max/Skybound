import {icon as I} from './art.js'
import {cost,stepXP,tiers,available,contents} from './progress.js'
import {modal,overlay,dialog,ui} from './ui.js'

const button=(id,text,cls='')=>`<button data-do="${id}" class="${cls}">${text}</button>`
const close=()=>button('close','×','exit bevel')
const row=(award)=>award.map((n,i)=>n?`<b>${I(['coin','gem','chest'][i])} ${n}</b>`:'').join('')
export function passBadge(s){
 const p=s.pass,ready=tiers.some((_,i)=>available(p,i,0)||available(p,i,1))
 return button('pass',`${I('star')}<strong>SKY PASS</strong><span>${p.xp%stepXP} / 100 XP</span>${ready?'<i>!</i>':''}`,'passBadge')
}
export function showPass(s,idx=-1){
 const tr=s.tr,p=s.pass,lv=Math.floor(p.xp/stepXP)
 const track=(lane)=>tiers.map((items,i)=>{
  const reward=items[lane],taken=p.claimed.includes(i*2+lane),can=available(p,i,lane)
  const cls=taken?'taken':can?'ready':'wait'
  return button('tier-'+i+'-'+lane,`<div>${I(reward[0]?'coins':reward[2]?'chest':'gem')}</div>
  <span>${reward[0]||reward[2]||reward[1]}${reward[0]&&reward[1]?' + '+reward[1]+I('gem'):''}${reward[2]&&reward[0]?' + '+reward[2]+I('chest'):''}</span>
  <small>${taken?'✓':can?(tr?'AL':'CLAIM'):lane&&!p.plus?I('lock'):(i+1)*stepXP+' XP'}</small>`,'tier '+cls)
 }).join('')
 modal(`<div class="passPanel">${close()}<h2>SKY <b>PASS</b></h2>
 <div class="level"><b>${I('star')} ${lv}</b><div><i style="width:${p.xp%stepXP}%"></i><span>${p.xp%stepXP} / 100 XP</span></div>${I('gem')}${s.gems}</div>
 <p>${lv>=12?(tr?'Her 200 XP için bir sandık':'One more chest every 200 XP'):(tr?'Uçuş yap, halkalardan geç ve XP kazan':'Fly through rings to earn extra XP')}</p>
 <header>${tr?'ÜCRETSİZ':'FREE'} <span>${tr?'KAYDIR':'SWIPE'} ›</span></header>
 <div class="strip"><section>${track(0)}</section><div>${tiers.map((_,i)=>`<i class="${i<lv?'earned':''}">${i+1}</i>`).join('')}</div>
 <section>${track(1)}</section></div>
 <header>★ PLUS</header>
 ${p.plus?button('close',tr?'TAMAM':'DONE','green bevel premium'):button('confirmPlus',(tr?'PLUS AÇ ':'UNLOCK PLUS ')+I('gem')+cost,'bevel premium')}
 </div>`)
 const strip=overlay.querySelector('.strip')
 const target=idx>=0?idx:tiers.findIndex((_,i)=>available(p,i,0)||available(p,i,1))
 const i=target<0?Math.min(lv,11):target
 strip.scrollLeft=Math.max(0,i-1)*strip.scrollWidth/12
 strip.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();strip.scrollLeft+=e.deltaY}}
}
export function confirmPlus(s){
 dialog('SKY PASS +','<p>'+(s.tr?'18 oyun içi elmasla 12 ek ödülü aç. Geçtiğin kademeler de dahil.':'Spend 18 in-game gems to unlock all 12 Plus rewards as you level up, including past tiers.')+'</p>',
 button('unlockPlus',I('gem')+' 18 • '+(s.tr?'ONAYLA':'CONFIRM'),'green bevel')+button('pass',s.tr?'GERİ':'BACK','bevel'))
}
export function showBox(s){
 const r=contents(s.pass)
 modal(`<div class="caseView"><div class="rays"></div><div class="sunburst"></div>
 <h2>${r.gold?'GOLD':'SKY'} <b>${s.tr?'SANDIK':'CHEST'}</b></h2>
 <p>${row([r.coins,r.gems])}</p>
 ${button('breakSeal','<span>'+(s.tr?'AÇMAK İÇİN DOKUN':'TAP TO OPEN')+'</span>','seal')}
 ${button('close','×','exit bevel')}</div>`)
 ui.hidden=true;overlay.classList.add('unbox')
}
export function reveal(s,reward,back){
 const {coins,gems,boxes}=reward
 const spark=Array.from({length:26},(_,i)=>`<i style="--a:${i*360/26}deg;--d:${(i%5)*.043}s;--c:${['#fff','#ffd314','#44e0ff'][i%3]}"></i>`).join('')
 modal(`<div class="lootReveal"><div class="rays"></div><section>${spark}</section>
 <h2>${s.tr?'ÖDÜLLER':'REWARDS'}!</h2>
 <article>${[coins,gems,boxes].map((n,i)=>n?`<div>${I(['coins','gem','chest'][i])}<b>+${n}</b></div>`:'').join('')}</article>
 ${button(back,s.tr?'TAMAM':'COLLECT','green bevel')}</div>`)
 ui.hidden=true;overlay.classList.add('loot')
}
