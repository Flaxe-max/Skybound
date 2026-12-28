import {build} from 'esbuild'
import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
const b64=f=>fs.readFileSync(f).toString('base64')
const bundle=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',loader:{'.png':'dataurl','.wav':'dataurl','.mp3':'dataurl'}})
const css=read('src/style.css').replace(/url\(([^)]+\.woff2)\)/g,(_,f)=>'url(data:font/woff2;base64,'+b64('assets/'+f)+')')
const inlineIcons=`<link rel="icon" type="image/x-icon" href="data:image/x-icon;base64,${b64('assets/favicon.ico')}"><link rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,${b64('assets/apple-touch-icon.png')}">`
const webIcons=`<link rel="icon" href="favicon.ico" sizes="any"><link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">`
const license='\n<!--\n'+['Three','Barlow'].map(n=>read('assets/'+n+'-LICENSE.txt')).join('\n').replaceAll('--','- -')+'\n-->'
const baseHtml=read('src/template.html').replace('<!--feware-->',()=>read('assets/feware.svg')).replace('/*style*/',()=>css).replace('/*bundle*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
fs.writeFileSync('Skybound.html',baseHtml.replace('<!--icons-->',()=>inlineIcons)+license)
fs.mkdirSync('www',{recursive:true})
fs.writeFileSync('www/index.html',baseHtml.replace('<!--icons-->',()=>webIcons)+license)
fs.copyFileSync('assets/favicon.ico','www/favicon.ico')
fs.copyFileSync('assets/apple-touch-icon.png','www/apple-touch-icon.png')
fs.copyFileSync('assets/app-icon-192.png','www/icon-192.png')
fs.copyFileSync('assets/app-icon-512.png','www/icon-512.png')
fs.writeFileSync('www/manifest.webmanifest',JSON.stringify({
 name:'Skybound • Slingshot',
 short_name:'Skybound',
 start_url:'.',
 display:'standalone',
 orientation:'portrait',
 background_color:'#0a2241',
 theme_color:'#10233c',
 icons:[
  {src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any maskable'},
  {src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}
 ]
},null,2))
import {paths,sprites} from './src/symbols.js'
fs.mkdirSync('assets/icons',{recursive:true})
for(const [id,svg] of Object.entries(paths)){
 fs.writeFileSync('assets/icons/'+id+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100">'+svg+'</svg>')
}
for(const [id,text,bg] of [['low-speed','LOW SPEED','#f74437'],['got-propeller','GOT PROPELLER!','#0866cf']]){
 fs.writeFileSync('assets/icons/'+id+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="512" height="112" viewBox="0 0 512 112"><rect x="5" y="5" width="502" height="102" rx="35" fill="'+bg+'" stroke="#0b2958" stroke-width="8"/><text x="256" y="73" fill="white" text-anchor="middle" font-family="Arial Black,sans-serif" font-weight="900" font-size="46" stroke="#091f3c" stroke-width="6" paint-order="stroke">'+text+'</text></svg>')
}
fs.writeFileSync('assets/manifest.json',JSON.stringify({
 atlas:{image:'atlas.png',size:[1254,1254],coordinates:'left, top, width, height in pixels',sprites},
 planes:{image:'planes.png',size:[768,768],quadrants:['uPlane1','uPlane2','uPlane3','uPlane4']},
 appIcon:{master:'../resources/icon-only.png',favicon:'favicon.ico',appleTouch:'apple-touch-icon.png',pwa:['app-icon-192.png','app-icon-512.png']},
 illustration:'hero.png',loading:'loading.png',brand:'feware.svg',audio:fs.readdirSync('assets/audio').map(n=>'audio/'+n),symbols:[...Object.keys(paths),'low-speed','got-propeller'].map(n=>'icons/'+n+'.svg'),
 rig:{source:'src/rig.js',forward:'-Z',up:'+Y',nose:[0,0,-1.52],propeller:[0,0,-1.615],blades:3,wingLevels:{wings:5,tail:10,propeller:15,biplane:20,turbo:25},slingshot:{goldCord:5}}
},null,2))
