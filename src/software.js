import * as T from 'three'
// Vista de apoyo para el aula. Proyecta la misma escena sin usar WebGL.
export class CPU {
  constructor({canvas}) {
    this.domElement=canvas
    this.ctx=canvas.getContext('2d')
    this.ratio=1
    this.shadowMap={}
    this.info={render:{}}
  }
  setPixelRatio(d){this.ratio=Math.min(d,1.5)}
  setSize(w,h,css=true){
    const c=this.domElement
    this.w=c.width=Math.max(1,Math.round(w*this.ratio))
    this.h=c.height=Math.max(1,Math.round(h*this.ratio))
    if(css){c.style.width=w+'px';c.style.height=h+'px'}
    this.buf=this.ctx.createImageData(this.w,this.h)
    this.depth=new Float32Array(this.w*this.h)
  }
  setAnimationLoop(fn){
    cancelAnimationFrame(this.id)
    if(!fn)return
    let last=-100
    const loop=t=>{this.id=requestAnimationFrame(loop);if(t-last>=48){fn(t);last=t}}
    this.id=requestAnimationFrame(loop)
  }
  dispose(){this.setAnimationLoop(null)}
  render(scene,camera){
    const {w,h,ctx,buf,depth}=this
    if(!buf)return
    const pixels=buf.data
    pixels.fill(0);depth.fill(Infinity)
    scene.updateMatrixWorld()
    camera.updateMatrixWorld()
    let calls=0,triangles=0,lights=[],ambient=0
    const lines=[],points=[],shadows=[]
    scene.traverseVisible(o=>{
      if(o.isDirectionalLight) lights.push([o.position.clone().normalize().transformDirection(camera.matrixWorldInverse),o.intensity])
      if(o.isAmbientLight||o.isHemisphereLight)ambient+=o.intensity*.36
    })
    scene.traverseVisible(o=>{
      if(!o.isMesh&&!o.isPoints&&!o.isLine)return
      const g=o.geometry,m=o.material,a=g.attributes,p=a.position,n=a.normal,idx=g.index?.array
      if(!p||!m.visible)return
      if(m.isShadowMaterial){
        const light=scene.children.find(x=>x.isDirectionalLight)
        if(light){
          const pos=light.position
          const v=new T.Vector3(pos.x*o.position.y/pos.y,o.position.y,pos.z*o.position.y/pos.y).project(camera)
          shadows.push([(v.x+1)*w/2,(1-v.y)*h/2,m.opacity])
        }
        return
      }
      calls++
      const mv=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
      const normal=new T.Matrix3().getNormalMatrix(mv)
      const proj=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,mv)
      const c=(m.color||new T.Color()).clone().convertLinearToSRGB()
      const v=new T.Vector3(),nv=new T.Vector3(),col=new T.Color()
      const data=new Float32Array(p.count*6)
      const texture=m.map?.image
      const tex=texture?.getContext?.('2d').getImageData(0,0,texture.width,texture.height).data
      const uv=a.uv
      for(let i=0,k=0;i<p.count;i++,k+=6){
        v.fromBufferAttribute(p,i).applyMatrix4(proj)
        data[k]=(v.x+1)*w/2;data[k+1]=(1-v.y)*h/2;data[k+2]=v.z
        let l=1,spec=0
        if(n&&!m.isMeshBasicMaterial){
          nv.fromBufferAttribute(n,i).applyNormalMatrix(normal)
          l=ambient+(scene.environment ? .12+.45*scene.environmentIntensity : .12)
          for(const [d,f] of lights){
            l+=Math.max(nv.dot(d),0)*f*.28
            spec+=Math.pow(Math.max(0,(nv.dot(d)+nv.z)/Math.sqrt(2+2*d.z)),8+65*(1-(m.roughness??.6)))*f*65
          }
          l=Math.sqrt(l)
        }
        if(m.isMeshNormalMaterial){col.setRGB(nv.x*.5+.5,nv.y*.5+.5,nv.z*.5+.5).convertLinearToSRGB();l=1;spec=0}else col.copy(c)
        if(m.vertexColors&&a.color)col.fromBufferAttribute(a.color,i).convertLinearToSRGB().multiply(c)
        
        if(m.emissive)spec+=m.emissive.r*(m.emissiveIntensity||1)*40
        data[k+3]=col.r*255*l+spec;data[k+4]=col.g*255*l+spec;data[k+5]=col.b*255*l+spec
      }
      if(o.isPoints){points.push([data,c.getStyle(T.LinearSRGBColorSpace),m.size,m.opacity]);return}
      if(o.isLine||m.wireframe){lines.push([data,idx,o.isLine,m.color?.getStyle()]);return}
      const count=idx?.length||p.count
      triangles+=count/3
      for(let i=0;i<count;i+=3){
        const A=(idx?idx[i]:i)*6,B=(idx?idx[i+1]:i+1)*6,C=(idx?idx[i+2]:i+2)*6
        const x=data[A],y=data[A+1],x1=data[B],y1=data[B+1],x2=data[C],y2=data[C+1]
        const bx=x1-x,by=y1-y,cx=x2-x,cy=y2-y,det=bx*cy-cx*by
        if(!det||det>0&&m.side===T.FrontSide)continue
        const minX=Math.max(0,Math.ceil(Math.min(x,x1,x2))),maxX=Math.min(w-1,Math.max(x,x1,x2))
        const minY=Math.max(0,Math.ceil(Math.min(y,y1,y2))),maxY=Math.min(h-1,Math.max(y,y1,y2))
        for(let ty=minY;ty<=maxY;ty++)for(let tx=minX;tx<=maxX;tx++){
          const u=((tx-x)*cy-(ty-y)*cx)/det,b=((ty-y)*bx-(tx-x)*by)/det,r=1-u-b
          if(u<0||b<0||r<0)continue
          const j=ty*w+tx,z=r*data[A+2]+u*data[B+2]+b*data[C+2]
          if(z>=depth[j]||z>1||z< -1)continue
          depth[j]=z
          for(let k=0;k<3;k++)pixels[4*j+k]=r*data[A+3+k]+u*data[B+3+k]+b*data[C+3+k]
          if(tex&&uv){
            const uu=(r*uv.getX(A/6)+u*uv.getX(B/6)+b*uv.getX(C/6))*m.map.repeat.x
            const vv=(r*uv.getY(A/6)+u*uv.getY(B/6)+b*uv.getY(C/6))*m.map.repeat.y
            const k=4*(Math.floor((uu%1)*texture.width)+(texture.height-1-Math.floor((vv%1)*texture.height))*texture.width)
            for(let channel=0;channel<3;channel++) pixels[4*j+channel]*=tex[k+channel]/255
          }
          pixels[4*j+3]=255
        }
      }
    })
    ctx.putImageData(buf,0,0)
    for(const [x,y,opacity] of shadows){
      ctx.save()
      ctx.globalCompositeOperation='destination-over'
      ctx.filter='blur(8px)';ctx.fillStyle='rgba(20,12,56,'+opacity+')'
      ctx.beginPath();ctx.ellipse(x,y,h*.21,h*.048,0,0,Math.PI*2);ctx.fill()
      ctx.restore()
    }
    for(const [d,idx,line,color] of lines){
      ctx.strokeStyle=color||'#6355ef';ctx.lineWidth=.85
      const path=i=>6*(idx?idx[i]:i)
      ctx.beginPath()
      for(let i=0;i<(idx?.length||d.length/6);i+=line?2:3){
        let t=path(i);ctx.moveTo(d[t],d[t+1])
        t=path(i+1);ctx.lineTo(d[t],d[t+1])
        if(!line){t=path(i+2);ctx.lineTo(d[t],d[t+1]);ctx.closePath()}
        else if(i<6){ctx.strokeStyle=['#e05253','#29ac79','#3d64f0'][i/2];ctx.stroke();ctx.beginPath()}
      }
      ctx.stroke()
    }
    for(const [d,c,size,alpha] of points){
      ctx.fillStyle=c;ctx.globalAlpha=alpha
      for(let i=0;i<d.length;i+=6)ctx.fillRect(d[i],d[i+1],Math.max(1,size*h*.19),Math.max(1,size*h*.19))
      ctx.globalAlpha=1
    }
    Object.assign(this.info.render,{calls,triangles})
  }
}
