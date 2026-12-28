// One permanent track. There are no expiry timers or randomized paid rewards.
export const cost=18
export const stepXP=100
export const tiers=[
 [[100,0],[320,1]],[[0,1],[440,0]],[[0,0,1],[0,0,2]],[[230,0],[650,1]],
 [[0,2],[900,0]],[[350,0],[0,0,3]],[[0,0,1],[1250,0]],[[0,2],[1500,3]],
 [[630,0],[0,0,4]],[[0,3],[2100,2]],[[0,0,2],[2800,0]],[[1300,3],[4000,5,2]]
]
export const track=()=>({xp:0,plus:false,claimed:[],boxes:1,opened:0})
export function migrate(save){
 if(!save.pass)save.pass={...track(),boxes:save.chest?1:0}
 delete save.chest
 return save
}
export function earn(s,f,dist,record){
 const p=s.pass
 const xp=10+Math.floor(dist/12)+f.hits*12+f.clean*5+(record?20:0)+(f.win?45:0)
 const before=Math.floor(p.xp/stepXP)
 p.xp+=xp
 const level=Math.floor(p.xp/stepXP)
 const boxes=Number(s.flights%3===0)+Math.max(0,Math.floor((level-tiers.length)/2))-Math.max(0,Math.floor((before-tiers.length)/2))
 p.boxes+=boxes
 return {xp,boxes,levelUp:level>before}
}
export function unlockPlus(s){
 if(s.pass.plus||s.gems<cost)return false
 s.gems-=cost;s.pass.plus=true;return true
}
export function available(p,i,lane){
 return Boolean(tiers[i]?.[lane])&&p.xp>=(i+1)*stepXP&&(!lane||p.plus)&&!p.claimed.includes(i*2+lane)
}
export function claimTier(s,i,lane){
 if(!available(s.pass,i,lane))return false
 s.pass.claimed.push(i*2+lane)
 const [coins,gems,boxes=0]=tiers[i][lane]
 s.coins+=coins;s.gems+=gems;s.pass.boxes+=boxes
 return {coins,gems,boxes}
}
export function contents(p){
 const gold=(p.opened+1)%5===0
 return {coins:(gold?500:120)+Math.min(1000,Math.floor(p.xp/100)*30),gems:gold?5:2,gold}
}
export function openBox(s){
 const p=s.pass
 if(p.boxes<1)return false
 const reward=contents(p)
 p.boxes--;p.opened++;s.coins+=reward.coins;s.gems+=reward.gems
 return reward
}
