// Positions are measured from the ramp lip. Geometry, collision and HUD use the same route.
const arch=d=>({kind:'arch',d})
const bridge=(d,h)=>({kind:'bridge',d,h})
const mill=(d,side,h)=>({kind:'mill',d,side,h})
const ice=(d,x)=>({kind:'ice',d,x})
const ridge=(d,h)=>({kind:'ridge',d,h})
const pillar=(d,x,w=2.5)=>({kind:'pillar',d,x,w})
const canyonGate=(d,x,h)=>({kind:'canyonGate',d,x,h})
const magma=(d,h,phase=0)=>({kind:'magma',d,h,phase})
const crusher=(d,x,speed=2.45)=>({kind:'crusher',d,x,speed})
const laser=(d,h,span=3.2,phase=0)=>({kind:'laser',d,h,span,phase})
const turbine=(d,side,h,speed=2.1)=>({kind:'turbine',d,side,h,speed})
const phaseWall=(d,x,speed=2.85)=>({kind:'phaseWall',d,x,speed})

export const UNIVERSE_COUNT=5
export const GOALS=[620,1250,1650,2050,2500]

function makeCanyon(){
 const list=[canyonGate(36,0,15.5)]
 const pattern=[
  (d,i)=>pillar(d,(i%2?1:-1)*(1.8+(i%3)*.8),2.0),
  (d,i)=>bridge(d,4.2+(i%3)*1.1),
  (d,i)=>canyonGate(d,Math.sin(i*1.7)*1.8,15),
  (d,i)=>pillar(d,Math.cos(i*2.1)*2.0,2.05),
  (d,i)=>mill(d,i%2?1:-1,8.5+(i%3)*1.8)
 ]
 for(let d=105,i=0;d<1600;d+=84+(i%3)*9,i++)list.push(pattern[i%pattern.length](d,i))
 return list
}

function makeMagma(){
 const list=[crusher(36,0,2.1)]
 const pattern=[
  (d,i)=>magma(d,5.8+(i%3)*1.15,i*1.4),
  (d,i)=>crusher(d,Math.sin(i*1.9)*1.75,2.3+(i%3)*.18),
  (d,i)=>bridge(d,5.0+(i%3)*1.1),
  (d,i)=>magma(d,6.5+(i%2)*1.25,i*2.1),
  (d,i)=>pillar(d,(i%2?1:-1)*1.95,2.05)
 ]
 for(let d=104,i=0;d<2000;d+=80+(i%2)*8,i++)list.push(pattern[i%pattern.length](d,i))
 return list
}

function makeVoid(){
 const list=[phaseWall(36,0,2.4)]
 const pattern=[
  (d,i)=>laser(d,7.4+(i%3)*1.4,3.1,i*1.3),
  (d,i)=>turbine(d,i%2?1:-1,8.5+(i%3)*1.9,2.0+(i%3)*.18),
  (d,i)=>phaseWall(d,Math.sin(i*2.1)*1.8,2.55+(i%3)*.18),
  (d,i)=>laser(d,6.4+(i%4)*1.25,3.2,i*1.9),
  (d,i)=>crusher(d,Math.cos(i*1.6)*1.8,2.55)
 ]
 for(let d=102,i=0;d<2450;d+=78+(i%3)*6,i++)list.push(pattern[i%pattern.length](d,i))
 return list
}

export const obstacles=[
 [arch(33),bridge(87,3.2),mill(133,1,12),arch(233),mill(282,-1,8),bridge(346,4),mill(394,1,9),arch(433),mill(527,-1,7),bridge(568,2.1)],
 [ice(33,0),ridge(96,6),ice(140,1),ice(233,-1),ridge(285,5),ice(349,1.45),ice(428,-1.5),ridge(492,6.4),ice(556,1.4),ice(635,-1.2),ridge(699,7),ice(755,1.35),ice(837,-1.3),ridge(906,5.4),ice(972,1.45),ice(1050,-1.3),ridge(1125,3.3),ice(1200,.6)],
 makeCanyon(),
 makeMagma(),
 makeVoid()
]

export const currents=[
 [169,307,459],
 [180,385,600,794,1003,1158],
 [155,345,565,785,1015,1245,1470],
 [145,355,580,810,1040,1275,1510,1745,1920],
 [140,340,550,765,985,1205,1430,1660,1890,2120,2340]
]

export const millAngle=(o,t)=>o.side*(t*(o.speed||1.32)+o.d*.07)
export const iceGap=(o,t)=>6.15+.72*Math.sin(t*1.8+o.d)
export const ridgeTop=(o,t)=>o.h+1.08*Math.sin(t*2+o.d)
export const magmaTop=(o,t)=>o.h+2.05*Math.sin(t*2.55+o.phase+o.d*.04)
export const crusherGap=(o,t)=>5.85+.92*Math.sin(t*(o.speed||2.4)+o.d*.07)
export const laserY=(o,t)=>o.h+Math.sin(t*1.65+o.phase)*o.span
export const phaseGap=(o,t)=>5.65+.92*Math.sin(t*(o.speed||2.65)+o.d*.09)
export const flow=(d,u)=>currents[u].some(p=>Math.abs(d-p)<19)

export function contact(o,f){
 if(Math.abs(f.d-o.d)>3.15)return false
 const radius=f.lv[1]>=5?2.53:.49,y=f.h+.82
 const x=f.x,edge=Math.abs(x)+radius
 switch(o.kind){
  case 'arch':return Math.hypot(edge,Math.max(0,y+.28-(o.d===33?14:19.85)))>6.5
  case 'canyonGate':return Math.abs(x-o.x)+radius>6.2||y>o.h
  case 'bridge':return f.h<o.h-.12||edge>7.5&&f.h<o.h+2.25
  case 'ridge':return f.h<ridgeTop(o,f.time)-.12
  case 'magma':return f.h<magmaTop(o,f.time)-.12
  case 'ice':return Math.abs(x-o.x)+radius>iceGap(o,f.time)
  case 'crusher':return Math.abs(x-o.x)+radius>crusherGap(o,f.time)
  case 'phaseWall':return Math.abs(x-o.x)+radius>phaseGap(o,f.time)
  case 'pillar':return Math.abs(x-o.x)<o.w+radius*.75&&y<16.5
  case 'laser':return Math.abs(f.d-o.d)<1.85&&Math.abs(y-laserY(o,f.time))<1.25
  case 'mill':
  case 'turbine':{
   const dx=x-o.side*9.2
   if(Math.abs(dx)<radius+1.6&&y<o.h+.9)return true
   if(Math.abs(f.d-o.d)>1.9)return false
   for(let i=0;i<4;i++){
    const a=millAngle(o,f.time)+Math.PI*i/2
    for(let r=.65;r<=6.25;r+=.36){
     const front=dx-Math.cos(a)*r
     if(Math.abs(front)<radius+.43&&Math.abs(y-Math.sin(a)*r-o.h+Math.sin(f.roll)*front)<.87)return true
    }
   }
   return false
  }
 }
 return false
}

export function nearMiss(o,f){
 const radius=f.lv[1]>=5?2.53:.49,y=f.h+.82,edge=Math.abs(f.x)+radius
 switch(o.kind){
  case 'arch':return 6.5-Math.hypot(edge,Math.max(0,y+.28-(o.d===33?14:19.85)))<1.45
  case 'canyonGate':return 5.95-(Math.abs(f.x-o.x)+radius)<1.55||o.h-y<1.8
  case 'bridge':return f.h-o.h<2.15
  case 'ridge':return f.h-ridgeTop(o,f.time)<2.35
  case 'magma':return f.h-magmaTop(o,f.time)<2.45
  case 'ice':return iceGap(o,f.time)-(Math.abs(f.x-o.x)+radius)<1.75
  case 'crusher':return crusherGap(o,f.time)-(Math.abs(f.x-o.x)+radius)<1.75
  case 'phaseWall':return phaseGap(o,f.time)-(Math.abs(f.x-o.x)+radius)<1.75
  case 'pillar':return Math.abs(f.x-o.x)-(o.w+radius*.75)<1.9
  case 'laser':return Math.abs(y-laserY(o,f.time))<2.95
  case 'mill':
  case 'turbine':return Math.abs(f.x-o.side*9.2)<8.8&&y<o.h+7.5
 }
 return false
}

export const routeName=(u,tr)=>([
 tr?'RÜZGÂR VADİSİ':'WIND VALLEY',
 tr?'KUTUP GEÇİDİ':'AURORA PASS',
 tr?'KIZIL KANYON':'RED CANYON',
 tr?'LAV ÇEKİRDEĞİ':'MAGMA CORE',
 tr?'NEON BOŞLUK':'NEON VOID'
])[u]||''

export const routeRule=(u,tr)=>([
 tr?'Altın akım yükseltir':'Gold currents give lift',
 tr?'Mavi akım hız verir':'Blue currents boost speed',
 tr?'Kızıl termaller hem yükseltir hem hızlandırır':'Red thermals boost lift & speed',
 tr?'Lav bacaları güçlü itiş verir · Ağır yerçekimi':'Lava plumes surge hard · Heavy gravity',
 tr?'Warp akımları ultra hız · Sert lazer & rüzgâr':'Warp streams hyper-boost · Lasers & wild gusts'
])[u]||''

export const medalGoals=u=>([
 [1,3,620],
 [3,5,1250],
 [4,6,1650],
 [5,7,2050],
 [6,8,2500]
])[u]||[1,3,620]

export function tally(s,f,dist){
 const pb=s.mastery[f.u],targets=medalGoals(f.u)
 let earned=0
 ;[f.clean,f.longest,dist].forEach((value,i)=>{
  if(value>=targets[i]&&pb[i]<targets[i])earned++
  pb[i]=Math.max(pb[i],value)
 })
 s.gems+=earned*2
 return {earned,clean:f.clean,chain:f.longest,medals:pb.filter((v,i)=>v>=targets[i]).length}
}
