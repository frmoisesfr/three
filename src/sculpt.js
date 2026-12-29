import * as T from 'three'
import {CPU} from './software.js'
export function sculpt(root){
 const canvas=root.querySelector('canvas'),box=canvas.parentElement
 const hasGL=!!canvas.getContext('webgl2',{alpha:true,antialias:true})
 const renderer=new (hasGL?T.WebGLRenderer:CPU)({canvas,alpha:true,antialias:true})
 const coarse=new T.TorusKnotGeometry(1,.405,96,12)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,30)
 const geom=new T.TorusKnotGeometry(1,.405,576,54,2,3)
 const {position:p,normal:n,uv}=geom.attributes
 const colors=new T.BufferAttribute(new Float32Array(p.count*3),3)
 geom.setAttribute('color',colors)
 const m=new T.MeshBasicMaterial({vertexColors:true}),obj=new T.Mesh(geom,m)
 scene.add(obj)
 const palettes=[
 ['#160660','#3421d8','#7252ff','#a88afa','#f0caff','#70dcff'],
 ['#042b70','#005fdd','#0c9bff','#54d9ff','#cff6ff','#b8a4ff'],
 ['#03394b','#017477','#10b7a5','#5ee9be','#d5ffd9','#b1eafa'],
 ['#680d52','#df2c60','#ff653c','#ff9763','#ffefc3','#ff99ee'],
 ['#530d87','#af22b6','#f45398','#ff92cd','#fff0ff','#99bfff']
 ].map(row=>row.map(hex=>new T.Color(hex).convertLinearToSRGB()))
 let palette=0,x=-.27,y=.14,phase=0,speed=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,last=0,raf
 const v=new T.Vector3(),a=new T.Color(),normal=new T.Matrix3(),ridge=[]
 for(let i=0;i<p.count;i++){
   const k=Math.cos(uv.getX(i)*Math.PI*2*144)
   ridge[i]=k
   v.fromBufferAttribute(n,i).multiplyScalar(.008*k)
   p.setXYZ(i,p.getX(i)+v.x,p.getY(i)+v.y,p.getZ(i)+v.z)
 }
 function draw(){
   obj.rotation.set(x+.22*Math.sin(phase),y+.38*Math.sin(phase*.8),.54+phase*.28)
   obj.updateMatrixWorld()
   normal.getNormalMatrix(obj.matrixWorld)
   const cl=palettes[palette]
   if(!m.wireframe)for(let i=0;i<n.count;i++){
     v.fromBufferAttribute(n,i).applyMatrix3(normal)
     const depth=p.getX(i)*obj.matrix.elements[2]+p.getY(i)*obj.matrix.elements[6]+p.getZ(i)*obj.matrix.elements[10]
     let l=.46+.36*v.y-.15*v.x+.16*depth+.10*Math.sin(uv.getX(i)*6*Math.PI+phase)+.055*ridge[i]
     l=T.MathUtils.clamp(l*4,0,3.999)
     const j=Math.floor(l)
     a.copy(cl[j]).lerp(cl[j+1],l-j)
     a.lerp(cl[5],.83*Math.pow(Math.max(0,.84*v.x+.51*v.y+.17*v.z),4))
     a.lerp(cl[4],.52*Math.pow(1-Math.max(0,v.z),3))
     a.lerp(cl[4],.55*Math.pow(Math.max(0,-.52*v.x+.6*v.y+.61*v.z),22))
     a.convertSRGBToLinear()
     colors.setXYZ(i,a.r,a.g,a.b)
   }
   colors.needsUpdate=true
   renderer.render(scene,camera)
 }
 function step(t){
  if(t-last>=(hasGL?28:58)){phase+=Math.min(.1,(t-last)/1000)*speed*.64;last=t;draw()}
  if(playing&&visible)raf=requestAnimationFrame(step)
 }
 function start(){cancelAnimationFrame(raf);draw();if(playing&&visible)raf=requestAnimationFrame(step)}
 const ro=new ResizeObserver(()=>{
  const w=box.clientWidth,h=box.clientHeight
  renderer.setPixelRatio(hasGL?Math.min(2,devicePixelRatio):1.25)
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=(w<480?9.35:7.8)/Math.min(1,camera.aspect);camera.updateProjectionMatrix();draw()
 })
 ro.observe(box)
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()})
 observer.observe(box)
 let drag
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y]}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onpointermove=e=>{if(drag){x=drag[2]+(e.clientY-drag[1])*.009;y=drag[3]+(e.clientX-drag[0])*.009;draw()}}
 canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();x+=e.key==='ArrowDown'?.15:e.key==='ArrowUp'?-.15:0;y+=e.key==='ArrowRight'?.15:e.key==='ArrowLeft'?-.15:0;draw()}}
 const buttons=[...root.querySelectorAll('.swatch')],play=root.querySelector('.play'),slider=root.querySelector('[type=range]'),wire=root.querySelector('[type=checkbox]')
 function update(){
   play.dataset.pause=String(playing);play.setAttribute('aria-label',playing?'Pausar':'Reproducir')
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===palette)))
   slider.value=speed;slider.style.setProperty('--pos',(speed/2*100)+'%')
   root.querySelector('output').textContent=speed.toFixed(1)+'×'
   wire.checked=m.wireframe
   obj.geometry=m.wireframe?coarse:geom; m.vertexColors=!m.wireframe;m.color.set(m.wireframe?clHex():'#ffffff');m.needsUpdate=true;start()
 }
 function clHex(){return buttons[palette].dataset.hex}
 buttons.forEach((b,i)=>b.onclick=()=>{palette=i;update()})
 play.onclick=()=>{playing=!playing;update()}
 slider.oninput=()=>{speed=+slider.value;playing=speed>0;update()}
 wire.onchange=()=>{m.wireframe=wire.checked;update()}
 root.querySelector('.reset').onclick=()=>{phase=0;x=-.27;y=.14;palette=0;speed=1;m.wireframe=false;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;update()}
 update()
 return ()=>{ro.disconnect();observer.disconnect();cancelAnimationFrame(raf);geom.dispose();coarse.dispose();m.dispose();renderer.dispose();renderer.forceContextLoss?.()}
}
