import {build} from 'vite'
import {lessons} from './lessons.mjs'
import {chapters} from './src/course.js'
import {mkdirSync,writeFileSync,readFileSync,copyFileSync,rmSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import './model.mjs'
const write=(f,t)=>{mkdirSync(dirname(f),{recursive:true});writeFileSync(f,t)}
const read=f=>readFileSync(f,'utf8')
const shared=Object.fromEntries(['package.json','vite.config.js','pages.yml'].map(f=>[f,read('alumno/'+f)]))
const zip=(dir,path)=>{rmSync(path,{force:true});execFileSync('zip',['-qr',resolve(path),'.'],{cwd:dir})}
rmSync('work',{force:true,recursive:true})
const modNames=['ejemplo-a','ejemplo-b','proyecto']
for(let [i,row] of lessons.entries()){
 const num=String(i+1).padStart(2,'0')
 for(let [j,it] of row.entries()){
 const dir='work/'+num+'/'+modNames[j]+'/'
 const src={'index.html':it.html,'main.js':it.js,'style.css':it.css,'package.json':shared['package.json'],'vite.config.js':shared['vite.config.js'],'.gitignore':'node_modules/\ndist/\n.DS_Store\n.env*\n','package-lock.json':read('alumno/package-lock.json')}
 if(i>=13)src['.github/workflows/pages.yml']=shared['pages.yml']
 if(it.js.includes('foco.glb'))src['public/foco.glb']=readFileSync('public/foco.glb')
 src['LEEME.md']='# '+it.name+'\n\nAbre esta carpeta en VS Code con Node 24 instalado. Ejecuta npm ci y después npm run dev. Abre la URL de Vite. Prueba npm run build y npm run preview para revisar la producción. Requiere WebGL 2 para la experiencia completa.\n\nCódigo y modelo Foco originales de Three.js Lab, reutilizables con licencia MIT. Three.js y Vite se distribuyen bajo MIT. GSAP se rige por https://gsap.com/standard-license/. La identidad de ejemplo es ficticia. Sustituye sus datos antes de publicar.\n'
 src['LICENSE']=read('node_modules/three/LICENSE').replace(/Copyright.*/,'Copyright (c) 2026 Three.js Lab')
 for(const [f,d] of Object.entries(src))write(dir+f,d)
 if(i===14&&j===2)zip(dir,'public/portfolio.zip')
 const instance=it.js
 .replaceAll("canvas.getContext('webgl2', { alpha: true, antialias: true })","(webgl || !real)")
 .replace('new THREE.WebGLRenderer','new (webgl ? THREE.WebGLRenderer : CPU)')
 .replace("import.meta.env.BASE_URL + 'foco.glb'","new URL('foco.glb', document.baseURI).href")
 .replace(/const sala = new RoomEnvironment\(\)[\s\S]*?filtro.dispose\(\)/,s=>'if(webgl){'+s+'}else escena.environment = {isTexture:true}')
 .replace(/const cadena = new EffectComposer\(motor\)[\s\S]*?cadena.addPass\(new OutputPass\(\)\)/,`let cadena, halo
if(webgl){
 cadena = new EffectComposer(motor)
 cadena.addPass(new RenderPass(escena, camara))
 halo = new UnrealBloomPass(new THREE.Vector2(640, 420), 0.9, 0.35, 0.32)
 cadena.addPass(halo)
 cadena.addPass(new OutputPass())
} else {
 halo={enabled:true,strength:.9}
 cadena={render:()=>{
   canvas.style.filter=halo.enabled?'drop-shadow(0 0 '+(halo.strength*11)+'px #9060ff)':'none'
   motor.render(escena,camara)
 }}
}`)
 const more=it.control?`
window.addEventListener('message', e=>{
 if(e.source!==parent || e.origin!==location.origin || !Number.isFinite(e.data.value))return
 const V = e.data.value
 ${it.control[1]}
 dibujar()
})`:''
 const head=`import {CPU} from '../software.js'
const webgl=!!document.querySelector('canvas').getContext('webgl2',{alpha:true,antialias:true})
const real=location.search.includes('real=1')
window.addEventListener('pagehide',()=>{})
`
 write('src/demos/'+i+'-'+j+'.js',head+instance+more+`
parent.postMessage({ready:true,webgl},location.origin)
`)
 }
 zip('work/'+num,'public/capitulo-'+num+'.zip')
}
write('src/data.json',JSON.stringify({lessons,shared}))
write('public/licencias.txt', ['three','lucide','@fontsource-variable/inter','highlight.js'].map(x=>x+'\n'+read('node_modules/'+x+'/LICENSE')).join('\n\n')+'\nGSAP: https://gsap.com/standard-license/\nModelo Foco: MIT, Three.js Lab, 2026.\n')
console.log('Curso de',chapters.length,'capítulos')
await build({base:'./',build:{chunkSizeWarningLimit:850,rolldownOptions:{input:['index.html','demo.html']}}})
