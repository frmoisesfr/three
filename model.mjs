import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {writeFileSync} from 'node:fs'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const camera=new T.Group()
function part(name,g,color,x,y,z,metalness=.1,roughness=.38){
 const o=new T.Mesh(g,new T.MeshStandardMaterial({color,metalness,roughness}))
 o.position.set(x,y,z);o.name=name;camera.add(o);return o
}
const box=(n,c,w,h,d,x,y,z,r=.06)=>part(n,new RoundedBoxGeometry(w,h,d,2,r),c,x,y,z)
const ink='#1c1b2e',stone='#e2dedd',purple='#7147fd',orange='#ff6940'
box('Cuerpo',purple,2.38,1.44,.78,0,0,0,.15)
box('Placa',stone,2.41,.46,.81,0,.53,0,.12)
box('Empuñadura',ink,.46,1.18,.88,-.97,-.12,.025,.12)
box('Visor',ink,.46,.24,.1,.76,.53,.405)
box('Cristal', '#468dbf',.26,.15,.11,.76,.53,.415)
box('Pantalla',ink,1.94,1.06,.08,0,-.02,-.39)
box('LCD','#54749b',1.64,.86,.09,.08,-.02,-.4)
for(const [i,r,z,c] of [[1,.63,.405,ink],[2,.55,.49,stone],[3,.49,.59,ink],[4,.405,.68,'#595972'],[5,.36,.71,ink],[6,.285,.75,'#313e7b'],[7,.19,.77,'#13132e']]){
 part('Lente'+i,new T.CylinderGeometry(r,r,.13,64),c,.1,-.075,z,.38,.28).rotation.x=Math.PI/2
}
part('Destello',new T.SphereGeometry(.062,16,12),'#b2ebff',.01,.018,.842)
part('Disparo',new T.CylinderGeometry(.146,.146,.1,32),orange,-.88,.79,0)
part('Dial',new T.CylinderGeometry(.21,.21,.122,48),ink,.82,.795,-.02)
for(let i=0;i<5;i++)box('Ranura'+i,ink,.028,.14,.045,-.66+i*.06,.56,.4,.01)
const out=await new GLTFExporter().parseAsync(camera,{binary:true})
writeFileSync('public/foco.glb',Buffer.from(out))
