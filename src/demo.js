import data from './data.json'
const params=new URLSearchParams(location.search)
const i=Number(params.get('c')),j=Number(params.get('p'))
const piece=data.lessons[i][j]
document.title=piece.name+' · Three.js Lab'
const style=document.createElement('style')
style.textContent=piece.css+'\n[hidden]{display:none!important} body>canvas:only-of-type {max-width:100%}'+(i<9&&i!==5&&!(i==8&&j===2)?'body>canvas{width:min(100%,125svh);height:auto}':'')+(i===11?'body{background:#110d27;color:white}':'')
document.head.append(style)
document.body.innerHTML=piece.body
const modules=import.meta.glob('./demos/*.js')
const fail=e=>{document.body.insertAdjacentHTML('beforeend','<p role="alert">Error al cargar la escena</p>');console.error(e)}
window.addEventListener('error',fail)
modules['./demos/'+i+'-'+j+'.js']().catch(fail)
