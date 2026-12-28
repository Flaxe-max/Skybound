import * as T from 'three'
import {buildCourse,terrain,river,riverX} from './scenery.js'
import {obstacles,medalGoals} from './routes.js'
import {Impact} from './impact.js'
import {AircraftRig,group,mesh,mat,box,rod,V,grain} from './rig.js'
import {clamp,ring,goal,universe} from './game.js'
function hangar(scene){
 const h=group(scene),wood=grain(true),light=mat('#d6975d',wood),edge=mat('#824621',wood),roof=mat('#794023',wood),riv=mat('#452d25')
 for(let i=-5;i<=7;i++){
  const z=i*.81+.44
  box(h,mat(i%2?'#d69c68':'#dca976',wood),0,-.115,z,16,.23,.807)
  for(const x of [-3,3])rod(h,riv,V(x,0,z),V(x,.004,z),.034)
 }
 for(let i=0;i<12;i++){
  const z=-4-(i+.5)*10/12
  box(h,i%2?light:mat('#e4ac75',wood),0,(-z-4)*.235-.115,z,6.3,.23,.852).rotation.x=.231
 }
 for(let side of [-1,1]){
  const x=side*3.14
  box(h,light,x,.68,-1.55,.17,1.36,.17)
  for(let y of [.18,1.1,1.26])box(h,edge,x,y,-1.55,.195,.073,.195)
  for(let z of [-3.9,1.7,6]){
   if(z!==6||side>0)box(h,edge,side*7.35,1.58,z,.45,3.4,.42)
   box(h,edge,side*3.78,4.63,z,8.27,.36,.36).rotation.z=-side*.37
   if(z!==6||side>0)box(h,edge,side*6.36,3.07,z,3.1,.28,.35).rotation.z=-side*.74
  }
  for(let j=0;j<10;j++)box(h,roof,side*3.79,4.92,-3.67+j*1.1,8.24,.27,1.094).rotation.z=-side*.37
  box(h,edge,side*7.38,3.25,1,.41,.46,10.67)
  
 }
 box(h,edge,0,6.07,1,.38,.46,10.68)
 for(let i=0;i<8;i++)box(h,edge,0,.002,1-i*.35,.3,.004,.044)
 
}
const up=V(0,1,0)
function landscape(scene,u){
 const g=group(scene),pieces=[],base=['#94d045','#d8efff','#d98e54','#362930','#181c3f'][u]||'#94d045'
 let seed=32+u*17;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const geo={box:new T.BoxGeometry(),rock:new T.DodecahedronGeometry(.57,0),cone:new T.ConeGeometry(.6,1,8),pole:new T.CylinderGeometry(.48,.58,1,7),leaf:new T.ConeGeometry(.52,1,3)}
 const diffuse=new T.MeshLambertMaterial()
 const field=grain(),lawn=new T.MeshLambertMaterial({map:field})
 field.repeat.set(6,22)
 const blades=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const blade=geo.leaf=new T.BufferGeometry()
 // One instance per tuft instead of uploading a separate matrix for each blade.
 const points=[],tints=[]
 for(let i=-2;i<=2;i++){
  const baseX=i*.049,depth=Math.cos(i*4)*.068
  points.push(baseX-.05,-.5,depth,baseX+.05,-.5,depth+.02,baseX+i*.107,.53-.047*Math.abs(i),depth+.065)
  tints.push(.28,.43,.26,.42,.56,.32,1.7,1.75,1.33)
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(points,3))
 blade.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 blade.computeVertexNormals()
 const dummy=new T.Object3D()
 const water=new T.MeshPhongMaterial({color:['#3ebee5','#60add6','#2a8ca8','#d94514','#1d1654'][u]||'#3ebee5',shininess:64})
 box(g,water,0,-.64,-1250,560,.1,3200).castShadow=false
 river(g,u)
 const course=buildCourse(g,u)
 const spans= Math.ceil((goal(u)+280)/100)
 for(let j=-1;j<spans;j++){
  const start=-j*100,chunk=group(g),sets={}
  pieces.push({start,chunk})
  function add(type,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
   ;(sets[type]??=[]).push([dummy.matrix.clone(),new T.Color(color)])
  }
  terrain(u,j,add)
  add('lawn',base,0,-1.16,start-50,38,2,100.01)
  for(let side of [-1,1]){
   for(let i=0;i<8;i++){
    const z=start-i*13,ht=12+rand()*37
    const mtA=['#79abc0','#849dcc','#b85a3a','#2c1f29','#1b1745'][u]
    const mtB=['#a1cacc','#edfaff','#e08a53','#572a28','#3a247a'][u]
    add('rock',mtA,side*(54+rand()*21),ht*.23,z,38,ht,35,0,rand())
    add('rock',mtB,side*(54+rand()*21),ht*.44,z,30,ht*.77,34,0,rand())
    if(u<2&&i%2===0)for(let k=-2;k<3;k++)add('rock','#fff',side*(32+rand()*30)+k*4,26+rand()*9,z,15,6,13)
   }
   for(let i=0;i<35;i++){
    let x=side*(16+rand()*12),z=start-rand()*100
    add('rock',base,x,-2,z,10,4.1,12,0,rand())
    if(i%2) add('rock',['#bec5a3','#a3cde4','#b56b43','#4c343d','#2a3478'][u],x,-.23,z,5,4*rand(),4,.2,rand())
   }
   const treeCount=[34,15,14,12,12][u]||12
   for(let i=0;i<treeCount;i++){
    let x=side*(10+rand()*13),z=start-rand()*100,H=(5+rand()*10)*(Math.abs(z)<14?.72:1)
    if(u===0||u===1){
     let birch=i%3===0
     if(Math.abs(z)<20){x=side*(12+rand()*6);birch=true;H=6+rand()*3}
     add('pole',birch?'#fff6d9':'#79492d',x,H*.25-.2,z,.042*H,H*.6,.042*H)
     if(birch){
      for(let k=1;k<=6;k++)add('pole','#766359',x,H*.061*k,z,.047*H,.046,.047*H,0,0,.17)
      for(let k=0;k<6;k++)add('rock',u?'#effaff':k%2?'#a1dc38':'#6ec940',x+rand()*3-1.5,H*.52+rand()*1.8,z+rand()*2,3.9,3.8,4,0,rand())
     }else for(let k=0;k<4;k++)add('cone',(u?['#397899','#569abb','#89c3d3','#edfaff']:['#19775b','#2d9a5a','#5aba42','#94d541'])[k],x,(.36+.15*k)*H,z,(.47-.064*k)*H,H*.45,(.47-.064*k)*H)
    }else if(u===2){
     // Saguaro cacti & sandstone hoodoos
     const cH=3.5+rand()*4.5
     add('pole','#3a8f49',x,cH*.5-.2,z,.65,cH,.65)
     add('pole','#46a656',x+side*.75,cH*.62,z,.45,cH*.42,.45,0,0,-side*.45)
    }else if(u===3){
     // Obsidian spikes & magma vents
     add('cone','#271d24',x,H*.45-.2,z,1.7,H*.9,1.7,0,rand())
     if(i%3===0)add('cone','#ff571a',x,H*.2,z,.9,H*.4,1.1)
    }else{
     // Neon Void glowing crystal obelisks
     add('cone',i%2?'#00e5ff':'#ff2ef5',x,H*.45-.2,z,1.3,H*.85,1.3,0,rand())
     add('box','#1c2459',x,H*.12,z,1.9,H*.28,1.9)
    }
   }
   const grassCount=[3600,560,260,180,200][u]||200
   for(let i=0;i<grassCount;i++){
    let x=side*rand()*19,z=start-rand()*100
    if(z>-17 && Math.abs(x)<8.2)continue
    if(z<=-17&&Math.abs(x-riverX(z,u))<(u===1?10.25:u>=3?7.8:4.3)){
     if(i%29===0)add('box',['#96fff7','#b4ecff','#8ef2e8','#ffd24d','#70f8ff'][u],x,-.094,z,.58,.017,.085,0,rand()*.35)
     continue
    }
    if(u<=1){
     const size=.21+rand()*.56,col=u?'#b2dcef':rand()>.6?'#cced47':rand()>.5?'#96e331':'#6cb91a'
     add('leaf',col,x,size*.37-.16,z,.93,size,.9,0,rand()*2.4-1.2,.25*rand())
     if(!u&&i%37===0)add('rock',i%2?'#fff':'#ffcf2c',x,size*.8-.1,z,.26,.19,.24)
    }else{
     const col=u===2?(i%2?'#c46837':'#e5a15a'):u===3?(i%3?'#452c35':'#ff5a1f'):(i%2?'#2c3880':'#00e5ff')
     add('rock',col,x,.1,z,.5+rand()*.8,.35+rand()*.45,.5+rand()*.8,0,rand())
    }
   }
   for(let i=0;i<6;i++){
    let z=start-3-i*17,x=side*(10.6+rand()*5)
    for(let k=0;k<3;k++){
     let h=.52+rand()*1.6
     add('box',['#a8aba4','#a8aba4','#b35a34','#2d232b','#1a204d'][u],x+k*1.5,h*.5-.3,z,1.48,h,1.74,0,0,.07)
     add('box',['#94b827','#fff','#e59850','#ff571a','#00e5ff'][u],x+k*1.5,h-.26,z,1.49,.15,1.77,0,0,.07)
    }
   }
   if(!obstacles[u].some(o=>o.kind==='arch'&&o.d===33+j*100))continue
   const z=start-47
   const blocks=j===0?7:10
   for(let k=0;k<blocks;k++){
    add('box',k%2?'#c2bfb4':'#d4cfbf',side*8,1+k*1.95,z,2.9,1.93,3.1)
    if(k===blocks-1||k===0)add('box','#96998c',side*8,1.73+k*1.95,z,3.54,.56,3.63)
   }
   for(let k=0;k<9;k++){
    const a=(k+.5)*Math.PI/18,x=side*8*Math.cos(a),y=14+(blocks-7)*1.95+8*Math.sin(a)
    add('box',k%2?'#d1cabc':'#bdb7ad',x,y,z,2.8,1.5,3.16,0,0,side*a)
    add('box',u?'#fff':'#91b42d',x*1.18,y+(y-14)*.18,z, .31,1.68,3.23,0,0,side*a)
   }
  }
  for(const [type,items] of Object.entries(sets)){
   const o=new T.InstancedMesh(geo[type]||geo.box,type==="leaf"?blades:type==="lawn"?lawn:diffuse,items.length)
   items.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color)})
   chunk.add(o)
  }
 }
 const hoops=[]
 for(let i=0;ring(i,u).d<goal(u);i++){
  const p=ring(i,u),hoop=group(g,p.x,p.y,-14-p.d);hoops.push(hoop)
  mesh(hoop,new T.TorusGeometry(3.12,.18,8,48),mat(u===4?'#00e5ff':'#ffa711'))
  for(let k=0;k<8;k++)mesh(hoop,new T.TorusGeometry(3.12,.19,6,5,.28),mat(u===4?'#ff42eb':'#fff6a2')).rotation.z=k*Math.PI/4
  rod(hoop,mat('#ffbf00'),V(0,0,-.12),V(0,0,.12),.81,.81,24)
  mesh(hoop,new T.TorusGeometry(.62,.055,6,24),mat('#fff177'),0,0,.14)
 }
 const end=group(g,0,0,-goal(u)-14)
 for(const side of [-1,1])box(end,'#e14a38',side*15,10,0,.33,20,.33)
 for(let i=0;i<30;i++)for(let j=0;j<3;j++)box(end,(i+j)%2?'#fff':'#202437',i-14.5,17+j,0,1,1,.14)
 return {g,pieces,hoops,end,course}
}
export class World{
 constructor(canvas){
  const r=this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  const s=this.scene=new T.Scene()
  this.camera=new T.PerspectiveCamera(53,.52,.08,265)
  s.background=new T.Color('#b2e5ff');s.fog=new T.Fog(s.background,29,145)
  this.hemi=new T.HemisphereLight(0xfff8ec,0xffdfcf,1.55);s.add(this.hemi)
  const fill=new T.DirectionalLight(0xfffaff,1.37)
  fill.position.set(5,6,-2);s.add(fill)
  const sky=this.sky=new T.Mesh(new T.SphereGeometry(202,32,16),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{base:{value:s.background},biome:{value:0},clock:{value:0}},
   vertexShader:'varying vec3 dir;void main(){dir=position/202.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 dir;uniform vec3 base;uniform float biome,clock;
   void main(){
    vec3 d=normalize(dir);
    vec3 col=mix(base,vec3(.042,.31,.93),smoothstep(.0,.49,d.y));
    if(biome>.5&&biome<1.5){
     col=mix(base,vec3(.012,.022,.15),smoothstep(-.1,.24,d.y));
     float x=d.x+.04*clock;
     float h=d.y-.09-.063*sin(9.*x)-.021*cos(17.*x);
     float glow=exp(-abs(h)*17.)*(.6+.18*sin(97.*x)+.1*sin(186.*x));
     col+=vec3(.01,.8,.46)*glow+vec3(.2,.05,.44)*exp(-abs(h-.12)*17.);
     float star=fract(sin(dot(floor(d.xy*315.),vec2(12.75,62.83)))*43758.);
     col+=vec3(step(.998,star)*smoothstep(.0,.25,d.y));
    }else if(biome>=1.5&&biome<2.5){
     col=mix(vec3(.99,.67,.36),vec3(.78,.24,.18),smoothstep(-.02,.28,d.y));
     col=mix(col,vec3(.28,.12,.34),smoothstep(.25,.68,d.y));
     float sun=exp(-length(d-normalize(vec3(.12,.16,-.97)))*12.);
     col+=vec3(1.,.86,.45)*sun*.85;
    }else if(biome>=2.5&&biome<3.5){
     col=mix(vec3(.88,.25,.08),vec3(.18,.04,.07),smoothstep(-.05,.38,d.y));
     float pulse=.75+.25*sin(clock*2.2+d.x*6.);
     col+=vec3(.95,.32,.04)*exp(-abs(d.y-.02)*11.)*.45*pulse;
    }else if(biome>=3.5){
     col=mix(vec3(.28,.07,.48),vec3(.02,.03,.12),smoothstep(-.05,.35,d.y));
     float band=exp(-abs(d.y-.08-.04*sin(d.x*7.+clock*.6))*16.);
     col+=vec3(.0,.85,1.)*band*.55+vec3(.95,.15,.85)*exp(-abs(d.y-.16)*15.)*.42;
     float star=fract(sin(dot(floor(d.xy*340.),vec2(12.75,62.83)))*43758.);
     col+=vec3(step(.996,star)*smoothstep(.0,.22,d.y));
    }
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
  }));s.add(sky)
  const sun=this.sun=new T.DirectionalLight(0xffedce,2.06)
  sun.position.set(8,9,-7);s.add(sun,sun.target)
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:40})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00035;sun.shadow.normalBias=.014
  hangar(s)
  this.impact=new Impact(s);this.rig=new AircraftRig(s);this.maps=[]
  this.wakes=this.rig.panels.map(panel=>{
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute([2.48,0,.02,2.54,0,.02,2.47,.04,3.7],3))
   const wake=mesh(panel,geo,new T.MeshBasicMaterial({color:'#fff',opacity:.42,transparent:true,side:T.DoubleSide,depthWrite:false}))
   wake.castShadow=wake.receiveShadow=false
   return wake
  })
  const c=document.createElement('canvas');c.width=c.height=128;let ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,'#251001bd');grad.addColorStop(.5,'#35220673');grad.addColorStop(1,'#36220100')
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
  const shadow=this.shadow=mesh(s,new T.PlaneGeometry(3,5),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(c),depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.castShadow=shadow.receiveShadow=false
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const rg=this.recordGate=group(s)
  const goldGlow=new T.MeshBasicMaterial({color:'#ffe44d',transparent:true,opacity:.82,depthWrite:false})
  for(const side of [-1,1]){
   box(rg,'#ffae12',side*10.5,6.5,0,.38,13,.38).castShadow=false
   box(rg,goldGlow,side*9.2,11.6,0,2.5,1.25,.18).castShadow=false
  }
  box(rg,goldGlow,0,.15,0,21,.22,.42).castShadow=false
  rg.visible=false
  this.resize()
 }
 resize(){
  const canvas=this.renderer.domElement,w=canvas.clientWidth,h=canvas.clientHeight
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75,1040/h))
  this.renderer.setSize(w,h,false);this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
 }
 sync(s){
  const medals=s.mastery[universe(s)].filter((v,i)=>v>=medalGoals(universe(s))[i]).length
  this.wakes.forEach(wake=>wake.material.color.set(['#ffffff','#7ffffd','#ffcc40','#ff76f6'][medals]))
  this.impact.clear();this.shadow.visible=true;this.rig.sync(s);let u=universe(s)
  if(this.map)this.map.g.visible=false
  this.map=this.maps[u]??=landscape(this.scene,u);this.map.g.visible=true
  this.sky.material.uniforms.biome.value=u
  this.sun.color.set(['#ffedce','#c9d7ff','#ffd199','#ff9466','#b8d8ff'][u]||'#ffedce')
  this.hemi.groundColor.set(['#ffdfcf','#87baff','#e69c6c','#a84432','#58389c'][u]||'#ffdfcf')
  this.scene.background.set(['#a9e2ff','#707acb','#f59b62','#732422','#24174f'][u]||'#a9e2ff')
  this.scene.fog.color.copy(this.scene.background)
  const pb=s.best[u]
  this.recordGate.visible=pb>=40&&pb<goal(u)
  if(this.recordGate.visible)this.recordGate.position.set(0,0,-14-pb)
 }
 startOrbit(){
  this.orbitStart=this.camera.position.clone()
 }
 draw(dt,mode,f,power,angle,time,transition=0){
  const orbit=mode==='orbit'
  const c=this.camera,r=this.rig,plane=r.root,home=mode==='home'||orbit,aim=mode==='aim',launch=mode==='ramp',land=mode==='land'||mode==='report'
  const x=home?0:aim?-angle*.8:f.x,z=home?0:aim?power*2.4:f.z,h=home||aim?0:f.h
  plane.position.set(x,h+.82-(home||aim||launch?0:.16*Math.max(0,1-h)),z);plane.rotation.set(home||aim?0:f.pitch,home?0:aim?-angle*.16:-Math.atan2(f.vx,Math.max(f.v,1)),home||aim?0:f.roll,'YXZ')
  for(const wake of this.wakes){
   wake.visible=mode==='fly'&&f.v>14
   if(wake.visible)wake.material.opacity=clamp((f.v-14)*.023,.05,.55)
  }
  r.update(dt,home?1:aim?2:land?0:Math.max(5,f.v*1.9),home||aim||launch&&z>-1.55)
  this.shadow.position.set(x,(home||aim||launch?h:-.16)+(launch?.04:.012),z)
  this.shadow.rotation.x=-Math.PI/2+(launch?f.pitch:0)
  this.shadow.material.opacity=clamp(1-h*.045,.22,1)
  this.sun.position.set(x+8,9+h,z-7);this.sun.target.position.set(x,h,z)
  const aspect=.53/c.aspect
  if(!orbit && c.zoom!==1){c.zoom=1;c.updateProjectionMatrix()}
  if(orbit){
   // Rotate around the plane instead of crossing its center. Rise only after clearing the side eave.
   const src=this.orbitStart,t=transition*transition*(3-2*transition)
   const a=Math.atan2(src.x,src.z)*(1-t)
   const up=clamp((t-.6)/.4,0,1),rise=up*up*(3-2*up)
   const start=Math.hypot(src.x,src.z),end=(r.wings.visible?11.5:8.78)*aspect
   const distance=T.MathUtils.lerp(start,end,t)
   const sideLimit=6.52/Math.max(.01,Math.sin(a))
   const blend=Math.max(0,1-Math.abs(sideLimit-distance)/1.4)
   const radius=Math.min(distance,sideLimit)-.35*blend*blend
   // Compensate the shorter radius at the side so both tips remain in frame.
   c.zoom=radius/(distance+.58*Math.sin(Math.PI*t)**2)
   c.updateProjectionMatrix()
   const y=T.MathUtils.lerp(src.y,r.wings.visible?5.5:4.52,rise)-.28*Math.sin(Math.PI*t)
   c.position.set(Math.sin(a)*radius,y,Math.cos(a)*radius)
   c.lookAt(0,1.68-.43*t,.16-3.51*rise)
  }else if(home){
   const a=.856+.037*Math.sin(time*.48),radius=(r.wings.visible?9.75:7.55)*aspect
   c.position.set(Math.sin(a)*radius,2.53,-Math.cos(a)*radius)
   c.lookAt(0,1.68,.16)
  }else if(aim||launch){
   c.position.set(x*.6,(r.wings.visible?5.5:4.52)+Math.max(0,h-.1),z+(r.wings.visible?11.5:8.78)*aspect)
   c.lookAt(x*.6,1.25+h,z-3.35)
  }else{
   const dx=land?Math.sin(time*.34)*2.7:0
   c.position.set(x+dx,h+(r.wings.visible?5.38:4.12),z+(r.wings.visible?11.96:8.35)*aspect)
   c.lookAt(x,1.21+h,z-.9)
  }
  this.map.course(-z-14,f?.time||0)
  for(let {start,chunk} of this.map.pieces)chunk.visible=start>=z-160&&start<=z+118
  this.map.hoops.forEach((o,i)=>{
   o.visible=o.position.z<z+1&&o.position.z>z-144;o.rotation.z=time*.65
   const passed=f&&mode==='fly'&&i<f.gate&&f.d-ring(i,f.u).d<18
   o.scale.setScalar(passed?1+clamp((f.d-ring(i,f.u).d)/18,0,1)*.55:1)
  })
  const wantFov=mode==='fly'&&!this.reduced?53+clamp((f.v-18)*.26,0,9.5)+(f.inFlow&&f.u>=1?2.2:0):53
  if(Math.abs(c.fov-wantFov)>.02){
   c.fov+=(wantFov-c.fov)*(dt?1-Math.exp(-dt*7):1)
   c.updateProjectionMatrix()
  }
  // Follow in aircraft space so the camera cannot lag behind at high speed.
  const wanted=c.position.clone().sub(plane.position)
  if(!this.offset||home||Math.abs(this.offset.z-wanted.z)>10){
   this.offset=wanted;this.rotation=c.quaternion.clone()
  }else{
   const alpha=1-Math.exp(-dt*9)
   this.offset.lerp(wanted,alpha);this.rotation.slerp(c.quaternion,alpha)
   c.position.copy(plane.position).add(this.offset);c.quaternion.copy(this.rotation)
  }
  if(mode==='fly'&&!this.reduced&&Math.abs(f.wind)>.01){
   const gustAmt=Math.abs(f.wind)/.09*.055
   c.position.x+=Math.sin(time*27)*gustAmt;c.position.y+=Math.cos(time*21)*gustAmt*.6
  }
  if(land&&f.crash){
   if(!this.impact.root.visible)this.impact.start(r,f)
   this.shadow.visible=false
   this.impact.update(dt,f.elapsed||0,c)
  }
  this.sky.material.uniforms.clock.value=time;this.sky.position.copy(c.position);this.renderer.render(this.scene,c)
 }
}
