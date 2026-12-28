import {Capacitor} from '@capacitor/core'
import {Haptics as CapHaptics,ImpactStyle,NotificationType} from '@capacitor/haptics'

// Cross-platform haptics:
// 1) Native iOS/Android via @capacitor/haptics (UIImpactFeedbackGenerator / Android Vibrator)
// 2) Android Web via Vibration API (navigator.vibrate)
// 3) iOS Safari 17.4+ via WebKit native <input type="checkbox" switch> Taptic Engine
const PATTERNS={
 tap:10,
 slider:8,
 pullTick:11,
 taut:[18,18,28],
 launch:[24,16,42],
 ring:16,
 ringHot:[16,20,26],
 nearMiss:[14,16,30],
 flow:[12,16,22],
 wind:12,
 record:[18,22,22,22,42],
 touchdown:[18,26,14],
 crash:[75,28,55,24,36],
 upgrade:[16,20,28],
 unlock:[20,22,26,22,46],
 reward:[18,22,32],
 chestOpen:[26,20,48]
}

const IOS_STYLE={
 tap:'LIGHT',slider:'LIGHT',pullTick:'LIGHT',wind:'LIGHT',
 ring:'MEDIUM',flow:'MEDIUM',touchdown:'MEDIUM',upgrade:'MEDIUM',nearMiss:'MEDIUM',
 taut:'HEAVY',launch:'HEAVY',ringHot:'HEAVY',crash:'HEAVY',chestOpen:'HEAVY',
 record:'SUCCESS',unlock:'SUCCESS',reward:'SUCCESS'
}

export class Haptics{
 constructor(s){
  this.s=s
  this.lastWind=0
  this.lastAny=0
  this.native=Capacitor.isNativePlatform()
  this.iosSwitch=null
  this.iosLabel=null
  if(!this.native&&typeof document!=='undefined'&&!navigator.vibrate){
   // Hidden WebKit switch element triggers native iOS Taptic Engine on iOS 17.4+ Safari
   const label=document.createElement('label')
   label.setAttribute('aria-hidden','true')
   label.style.cssText='position:fixed;left:-99px;top:-99px;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden'
   const input=document.createElement('input')
   input.type='checkbox'
   input.setAttribute('switch','')
   input.tabIndex=-1
   input.addEventListener('click',e=>e.stopPropagation())
   label.addEventListener('click',e=>e.stopPropagation())
   label.append(input)
   document.body.append(label)
   this.iosSwitch=input
   this.iosLabel=label
  }
 }

 triggerNative(kind){
  const style=IOS_STYLE[kind]||'LIGHT'
  if(this.native){
   if(style==='SUCCESS')CapHaptics.notification({type:NotificationType.Success}).catch(()=>{})
   else if(kind==='crash')CapHaptics.notification({type:NotificationType.Error}).catch(()=>{})
   else if(style==='HEAVY')CapHaptics.impact({style:ImpactStyle.Heavy}).catch(()=>{})
   else if(style==='MEDIUM')CapHaptics.impact({style:ImpactStyle.Medium}).catch(()=>{})
   else CapHaptics.impact({style:ImpactStyle.Light}).catch(()=>{})
   return true
  }
  const wk=window.webkit?.messageHandlers?.haptics
  if(wk){
   try{wk.postMessage({kind,style})}catch{}
   return true
  }
  return false
 }

 triggerIOS(){
  if(!this.iosLabel)return
  try{this.iosLabel.click()}catch{}
 }

 play(kind='tap',strength=1){
  if(!this.s.vibrate)return
  const now=performance.now()
  if(kind==='wind'){
   if(now-this.lastWind<240)return
   this.lastWind=now
  }else if(kind==='slider'){
   if(now-this.lastAny<55)return
  }
  this.lastAny=now
  if(this.triggerNative(kind))return
  if(typeof navigator!=='undefined'&&navigator.vibrate){
   let pattern=PATTERNS[kind]??16
   if(kind==='pullTick')pattern=Math.round(8+Math.min(5,strength)*2.2)
   else if(kind==='wind')pattern=Math.round(8+Math.min(1,strength)*10)
   try{navigator.vibrate(pattern)}catch{}
   return
  }
  this.triggerIOS()
 }
}
