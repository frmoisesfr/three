import './style.css'
import {chapters} from './course'
import {sculpt} from './sculpt'
import {lessons,shared} from './data.json'
import {BookOpen,SquareTerminal,Layers,PenLine,Trophy,FolderDown,PanelLeft,Search,Sun,Moon,Clock3,ChartNoAxesColumn,ChevronRight,Maximize,Minimize,Pause,Play,RotateCcw,MousePointer2,Box,Check,Copy,ExternalLink,Download,Target,Lightbulb,CheckCircle2,X,FlaskConical,Code2,Bookmark,FileCode2,Menu,Mouse,GraduationCap,Axis3d,Package,Monitor,Camera,Move3d,GitBranch,Orbit,Palette,Scan,Eye,Sparkles,Info,ChevronDown,Hand} from 'lucide'
import hljs from 'highlight.js/lib/core'
import js from 'highlight.js/lib/languages/javascript'
import xml from 'highlight.js/lib/languages/xml'
import css from 'highlight.js/lib/languages/css'
import bash from 'highlight.js/lib/languages/bash'
import yaml from 'highlight.js/lib/languages/yaml'
import {extra,diagram,plans,phases,diagnose} from './notes'
for(const [lang,fn] of Object.entries({js,xml,css,bash,yaml}))hljs.registerLanguage(lang,fn)
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const icon=(ic,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ic[2].map(([t,o])=>'<'+t+' '+Object.entries(o).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
const num=i=>String(i+1).padStart(2,'0')
const groups=['Fundamentos','Movimiento e interacción','Integración web','Proyecto y publicación']
const level=i=>i<5?0:i<9?1:i<13?2:3
const levels=['Básico','Intermedio','Intermedio','Avanzado']
const tabs=[['Lección',BookOpen],['Ejemplos',Code2],['Ejercicio guiado',Layers],['Tu turno',PenLine],['Reto',Trophy]]
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('lab-'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('lab-'+k,JSON.stringify(v))}catch{}}
let done=read('done',[]),fav=read('fav',[]),index=0,tab=0,chapter,items,dispose,blocks=[],toast
const dark=()=>document.documentElement.classList.contains('dark')
document.documentElement.classList.toggle('dark',read('dark',false))
const labelButton=(name,ic,cls)=>`<button class="icon ${cls}" aria-label="${name}" title="${name}">${icon(ic,19)}</button>`
const path=(i,t=0)=>'#capitulo-'+num(i)+(t?'/'+t:'')
const download=i=>`<a class="button" download href="./capitulo-${num(i)}.zip">${icon(Download)} Descargar capítulo ${num(i)}</a>`
function say(msg){$('#notice').textContent=msg;$('#notice').classList.add('show');clearTimeout(toast);toast=setTimeout(()=>$('#notice').classList.remove('show'),2500)}
function sidebar(){
 const top=$('aside nav')?.scrollTop||0
 $('aside').innerHTML=`<div class="brand"><a href="#capitulo-01"><img src="./marca.svg" alt="" width="31">Three.js <b>Lab</b></a>${labelButton('Cerrar menú',X,'mobile close')}</div>
 <div class="progress"><div>Tu progreso<span>${done.length} de 15</span></div><progress value="${done.length}" max="15" aria-label="Capítulos completados"></progress></div>
 <nav aria-label="Capítulos">${chapters.map((c,i)=>`${!i||level(i)!==level(i-1)?'<h3>'+groups[level(i)]+'</h3>':''}<a ${i===index?'aria-current="page"':''} href="${path(i)}"><span>${done.includes(i)?icon(Check,16):num(i)}</span>${c.short}${fav.includes(i)?icon(Bookmark,14):''}</a>`).join('')}</nav>
 <div class="resources"><button>${icon(FolderDown,20)} Recursos del curso</button></div>`
 $('aside nav').scrollTop=top
 const active=$('aside nav [aria-current]')
 if(active.offsetTop+active.offsetHeight>top+$('aside nav').clientHeight||active.offsetTop<top)$('aside nav').scrollTop=active.offsetTop-70
 $('.resources button').onclick=resources
 $('aside .close').onclick=closeNav
 all('aside a').forEach(a=>a.onclick=()=>{closeNav();if(a.hash===location.hash)window.scrollTo(0,0)})
}
function closeNav(){document.body.classList.remove('open')}
$('#velo').onclick=closeNav
function header(){
 $('header').innerHTML=`${labelButton('Mostrar u ocultar capítulos',PanelLeft,'menu')}<div class="crumb"><span>Curso de Three.js</span>${icon(ChevronRight,15)}${groups[level(index)]}</div>
 <button class="search" aria-label="Buscar en el curso">${icon(Search,17)}<span>Buscar en el curso</span><kbd>⌘ K</kbd></button>
 ${labelButton(dark()?'Tema claro':'Tema oscuro',dark()?Sun:Moon,'theme')}`
 $('.menu').onclick=()=>document.body.classList.toggle(matchMedia('(max-width: 930px)').matches?'open':'collapsed')
 $('.search').onclick=search
 $('.theme').onclick=()=>{document.documentElement.classList.toggle('dark');save('dark',dark());header()}
}
const dialog=$('dialog')
function modal(title,content){
 dialog.innerHTML=`<div class="row"><h2>${title}</h2>${labelButton('Cerrar',X,'close')}</div>${content}`
 dialog.querySelector('.close').onclick=()=>dialog.close()
 dialog.showModal()
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close();if(e.target.closest('a')?.hash)dialog.close()}
}
function search(){
 modal('Buscar en el curso','<input type="search" aria-label="Buscar" placeholder="Prueba con cámara, GLB o GSAP…" autofocus><div class="results"></div>')
 const clean=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 const q=$('dialog input')
 q.oninput=()=>{
 let v=clean(q.value.trim())
 $('.results').innerHTML=chapters.flatMap((c,i)=>{
 const hit=[JSON.stringify(c),JSON.stringify(lessons[i].slice(0,2)),JSON.stringify(lessons[i][2])].findIndex(x=>clean(x).includes(v))
 return hit<0?[]:[`<a href="${path(i,hit)}">${num(i)} · ${c.title}${icon(ChevronRight,15)}</a>`]}).join('')||'<p>No se han encontrado capítulos.</p>'
 }
 q.onkeydown=e=>{if(e.key==='Enter')$('.results a')?.click()};q.oninput();q.focus()
}
function resources(){
 modal('Recursos del curso',`<p>Abre cada carpeta en VS Code. Instala con <code>npm ci</code> y ejecuta <code>npm run dev</code>. Cada ZIP incluye dos ejemplos y el proyecto guiado.</p>
 ${download(index)} <a class="button secondary" href="./portfolio.zip" download>Portfolio final</a>
 <div class="results"><a href="./foco.glb" download>Modelo Foco · GLB ${icon(Download)}</a><a href="./licencias.txt" target="_blank">Créditos y licencias ${icon(ExternalLink)}</a></div>
 <h3>Capítulos guardados</h3><div class="results">${fav.length?fav.map(i=>'<a href="'+path(i)+'">'+num(i)+' · '+chapters[i].title+'</a>').join(''):'<p>Usa el marcador junto al título para guardar una lección en este dispositivo.</p>'}</div>
 <h3>Todos los capítulos</h3><div class="results">${chapters.map((c,i)=>`<a href="./capitulo-${num(i)}.zip" download>${num(i)} · ${c.short} ${icon(Download,16)}</a>`).join('')}</div>`)
}
function code(text,file='main.js',lang='js'){
 const id=blocks.push(text)-1
 return `<div class="code"><div>${icon(FileCode2,16)}${file}<button data-copy="${id}">${icon(Copy,15)} Copiar</button></div><pre tabindex="0"><code>${hljs.highlight(text,{language:lang}).value}</code></pre></div>`
}
const colors=['#7053f2','#318afa','#10b895','#ff7747','#e951a1']
function hero(){
 return `<div class="lab sculpture"><div class="stage">
 <canvas tabindex="0" aria-label="Escultura tridimensional de un nudo. Gira con las flechas o arrastra."></canvas>
 <span class="live"><i></i>Demo interactiva</span>
 ${labelButton('Ampliar escena',Maximize,'expand')}
 <div class="drag">${icon(Hand,16)} Arrastra para girar</div>
 <div class="transport">${labelButton('Reiniciar',RotateCcw,'reset')}<button class="icon play">${icon(Pause)}${icon(Play)}</button></div>
 </div><div class="settings">
 <div>Color <div class="palette">${colors.map((c,i)=>`<button aria-label="${['Violeta','Azul','Turquesa','Naranja','Rosa'][i]}" class="swatch" data-hex="${c}" style="--swatch:${c}"></button>`).join('')}</div></div>
 <div><label for="speed">Velocidad</label><input id="speed" type="range" min="0" max="2" step=".1"><output></output></div>
 <label>Malla <input type="checkbox" role="switch"></label>
 </div></div>`
}
function frame(j){
 const it=items[j],control=it.control,url='./demo.html?c='+index+'&p='+j
 return `<div class="lab demo"><div class="screens"><iframe src="${url}" title="${it.name}"></iframe></div>
 <div class="tools">${control?`<label>${control[0]} <input aria-label="${control[0]}" type="range" min="${control[2]}" max="${control[3]}" step="${control[0]==='Repeticiones'?1:.01}" value="${control[4]}"><output>${control[4]}</output></label><button class="compare" aria-pressed="false">${icon(Layers,17)} Comparar</button>`:`<span>${it.name}</span>`}
 <a class="icon" title="Abrir en otra pestaña" aria-label="Abrir en otra pestaña" href="${url}" target="_blank">${icon(ExternalLink)}</a>${labelButton('Reiniciar',RotateCcw,'reload')}${labelButton('Ampliar escena',Maximize,'expand')}</div></div>`
}
function explain(it){
 return `<ol class="read">${it.steps.map(s=>'<li>'+s.text+'</li>').join('')}</ol>`
}
function files(it,open=false){
 return `<div class="files">${[['main.js',it.js,'js'],['index.html',it.html,'xml'],['style.css',it.css,'css'],['package.json',shared['package.json'],'js'],['vite.config.js',shared['vite.config.js'],'js']].map(([f,t,l],i)=>`<details ${open&&!i?'open':''}><summary>${f}</summary>${code(t,f,l)}</details>`).join('')}${it.js.includes('foco.glb')?'<a class="button secondary" href="./foco.glb" download>Descargar public/foco.glb</a>':''}</div>`
}
function practice(){
 return `<h2>Ejemplos prácticos</h2><p>${plans[index][0]} Usa las carpetas <code>ejemplo-a</code> y <code>ejemplo-b</code> del capítulo. Cada una funciona por separado.</p>${download(index)}
 ${items.slice(0,2).map((it,j)=>`<article><h2><em>${j?'B':'A'}</em>${it.name}</h2><p>${plans[index][j+1]}</p>${frame(j)}<h3>Cómo funciona</h3>${explain(it)}<h3>Código completo</h3>${files(it,true)}<p class="tip">${icon(FlaskConical,20)}<span>Experimenta con <strong>${it.control[0].toLowerCase()}</strong>. El valor inicial es ${it.control[4]}. Pulsa Comparar para conservar una referencia y mueve el deslizador. En tu archivo cambia <code>${it.control[1].replaceAll('V','valor')}</code> usando un número en lugar de <code>valor</code>, antes del dibujo final.</span></p></article>`).join('')}`
}
function guided(){
 const it=items[2]
 return `<h2>${it.name}</h2><p>${plans[index][3]}</p>${frame(2)}
 <h3>Prepara el proyecto</h3><p>Abre la carpeta <code>proyecto</code> del ZIP en VS Code, conserva una copia del original y ejecuta <code>npm ci</code> y <code>npm run dev</code> en esa carpeta. Sustituye el contenido de los archivos indicados. Si prefieres empezar con una carpeta vacía, sigue la instalación del capítulo 1.</p>${download(index)}
 <h3>1. Estructura y presentación</h3><p>Escribe el HTML en <code>index.html</code> y el estilo en <code>style.css</code>. ${plans[index][4]}</p>${code(it.html,'index.html','xml')}${code(it.css,'style.css','css')}
 ${it.js.includes('foco.glb')?'<p>Usa el modelo incluido o guarda <a href="./foco.glb" download>foco.glb</a> en la carpeta <code>public</code>. No lo renombres.</p>':''}
 <h3>2. Construye la escena</h3><p>Vacía <code>main.js</code>. Añade los bloques en orden, uno debajo de otro. ${index===14?'Los bloques desde la apertura de iniciar hasta su llave final forman una función. Escríbelos juntos antes de guardar.':index===12?'Escribe los bloques de montar hasta la llave de cierre antes de guardar.':index===11?'Completa la cadena antes de dibujar.':'Para previsualizar una fase con el motor listo, añade temporalmente dibujar() al final y retíralo antes de seguir. Si la escena incluye ajustar(), usa esa llamada en cuanto la hayas definido. Los modelos y las animaciones se activarán en la puesta en marcha.'}</p>
 ${it.steps.map((s,k)=>`<section class="step"><h4>Fase ${k+1} · ${phases[index][k]}</h4><p>${s.text}</p>${code(s.code)}</section>`).join('')}
 ${it.end?'<h3>3. Puesta en marcha</h3><p>Añade estas llamadas al final de main.js. '+(it.end.includes('cargar')?'La primera vista estará lista mientras se descarga el archivo.':it.end.includes('aplicar')?'aplicar decide si arrancar el movimiento.':'Se calcula la primera imagen.')+'</p>'+code(it.end):''}
 <h3>Comprobación</h3><p>${plans[index][5]}</p>
 <div class="tip">${icon(FlaskConical,22)}<div><strong>Laboratorio de diagnóstico · ${diagnose[index][0]}</strong><p>${diagnose[index][1]}</p><details><summary>Cómo interpretarlo</summary><p>${diagnose[index][2]}</p></details></div></div><details><summary>Revisar el proyecto completo</summary>${files(it)}</details>${[13,14].includes(index)?extra(index,code,shared,true):''}`
}
function lesson(){
 const c=chapter
 return `
 <h2 class="goals">${icon(Target,24)} Objetivos de aprendizaje</h2>
 <ul class="goallist">${c.goals.map(t=>'<li>'+icon(CheckCircle2,18)+t+'</li>').join('')}</ul>
 ${c.theory.map(([title,a,b],j)=>`<h2>${title}</h2><p>${a}</p>${!j?diagram(index,icon,[Box,Camera,Monitor,Orbit,Palette,Move3d,GitBranch,Package,Eye,Sparkles]):''}<p>${b}</p>`).join('')}
 ${extra(index,code,shared,false)}
 <div class="tip">${icon(Lightbulb,22)}<span><strong>Antes de continuar</strong><br>${plans[index][0]}</span></div>
 <a href="${c.quiz[3]}" target="_blank" rel="noopener" class="ref">${icon(BookOpen)} Documentación · ${c.quiz[2]} ${icon(ExternalLink,15)}</a>`
}
function task(){
 const [title,brief,req,hint,expected,challenge]=chapter.task
 const [q,a]=chapter.quiz
 return tab===3?`<div class="assignment"><small>PRÁCTICA AUTÓNOMA</small><h2>${title}</h2><p>${brief}</p><h3>Requisitos</h3>${req.split(';').map(t=>`<label class="req"><input type="checkbox">${t}</label>`).join('')}<details><summary>Ver pista</summary><p>${hint}</p></details><h3>Resultado esperado</h3><p>${expected}</p></div><h2>Comprueba lo que has aprendido</h2><p>${q}</p><details><summary>Contrastar mi respuesta</summary><p>${a}</p></details>`:`<div class="assignment challenge"><small>AMPLIACIÓN OPCIONAL</small><h2>${title}</h2><p>${challenge}</p><h3>Documenta tu decisión</h3><p>Guarda la versión original y la variante. Presenta las dos en el mismo tamaño y explica qué parámetro cambiaste, qué esperabas y qué observaste.</p></div><h2>Cierre del capítulo</h2><p>Antes de marcarlo como completado, comprueba que puedes explicar el resultado sin consultar el código y ejecutar tu proyecto desde una carpeta limpia.</p>`
}
function show(){
 blocks=[]
 const c=chapter
 $('#contenido').innerHTML=`<div class="meta"><strong>CAPÍTULO ${num(index)}</strong><span>${icon(Clock3,15)} ${c.time} min</span><span>${icon(ChartNoAxesColumn,16)} ${index===14?'Proyecto final':levels[level(index)]}</span>${labelButton('Guardar capítulo',Bookmark,'bookmark')}</div>
 <h1>${c.title}</h1><p class="lead">${c.lead}</p>
 ${tab===0?'<div id="showcase">'+(index?frame(2)+'<p class="caption">'+plans[index][5]+'</p>':hero())+'</div>':''}
 <nav class="tabs" aria-label="Apartados">${tabs.map(([t,ic],j)=>`<a href="${path(index,j)}" ${j===tab?'aria-current="page"':''}>${icon(ic,17)}${t}</a>`).join('')}</nav>
 <div class="body">${[lesson,practice,guided,task,task][tab]()}</div>
 <footer>${tab?`<a href="${path(index,tab-1)}">${tabs[tab-1][0]}</a>`:download(index)}
 ${tab<4?`<a class="button" href="${path(index,tab+1)}">Continuar con ${tabs[tab+1][0].toLowerCase()}</a>`:`<button class="button complete"></button>${index<14?'<a href="'+path(index+1)+'">Siguiente capítulo</a>':'<a href="./portfolio.zip" download>Descargar portfolio</a>'}`}</footer>`
 if(!tab&&!index)dispose=sculpt($('#showcase'))
 const saveState=()=>{$('.bookmark').setAttribute('aria-pressed',String(fav.includes(index)));if($('.complete'))$('.complete').innerHTML=icon(Check)+(done.includes(index)?'Completado · Desmarcar':'Marcar como completado')}
 saveState()
 $('.bookmark').onclick=()=>{fav=fav.includes(index)?fav.filter(x=>x!==index):[...fav,index];save('fav',fav);say(fav.includes(index)?'Guardado en Recursos del curso':'Marcador eliminado');sidebar();saveState()}
 if($('.complete'))$('.complete').onclick=()=>{done=done.includes(index)?done.filter(x=>x!==index):[...done,index];save('done',done);saveState();sidebar();say(done.length+' capítulos completados')}
 all('.req input').forEach((input,i)=>{const k='task-'+index+'-'+i;input.checked=read(k,false);input.onchange=()=>save(k,input.checked)})
 all('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(blocks[+b.dataset.copy]);say('Código copiado')}catch{const sel=getSelection();sel.selectAllChildren(b.closest('.code').querySelector('code'));say('Texto seleccionado. Usa Ctrl+C o ⌘C')}})
 all('.lab').forEach(bindLab)
 const active=$('.tabs [aria-current]');$('.tabs').scrollLeft=active.offsetLeft-30
}
function bindLab(lab){
 const find=s=>lab.querySelector(s)
 find('.expand').onclick=()=>{
 const full=lab.classList.toggle('full')
 document.body.classList.toggle('locked',full)
 find('.expand').innerHTML=icon(full?Minimize:Maximize);find('.expand').setAttribute('aria-label',full?'Reducir escena':'Ampliar escena');find('.expand').title=find('.expand').ariaLabel
 }
 if(!find('iframe'))return
 const f=find('iframe'),slider=find('input')
 const send=()=>{if(slider){find('output').textContent=slider.value;f.contentWindow.postMessage({value:+slider.value},location.origin)}}
 find('.reload').onclick=()=>{if(slider)slider.value=slider.defaultValue;lab.querySelectorAll('iframe').forEach(el=>el.src=el.src)}
 if(slider){
 slider.oninput=send
 find('.compare').onclick=e=>{
 const b=e.currentTarget,open=b.getAttribute('aria-pressed')!=='true'
 b.setAttribute('aria-pressed',open);find('.screens').classList.toggle('split',open)
 if(open){const ref=f.cloneNode();ref.title='Referencia inicial';find('.screens').append(ref);say('Primera vista ajustable · Segunda vista inicial')}
 else find('.screens').lastElementChild.remove()
 }
 }
 f.onload=send
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||!e.data?.ready)return
 const f=all('iframe').find(el=>el.contentWindow===e.source)
 if(!f)return
 const lab=f.closest('.lab')
 if(!e.data.webgl&&!lab.querySelector('.fallback'))lab.insertAdjacentHTML('beforeend','<small class="fallback">Vista CPU · WebGL 2 no disponible. Luces, texturas, sombras y efectos aproximados.</small>')
})
$('.skip').onclick=e=>{e.preventDefault();$('#contenido').tabIndex=-1;$('#contenido').focus()}
function route(){
 dispose?.();dispose=null;document.body.classList.remove('locked');closeNav()
 const [,n,t]=location.hash.match(/^#capitulo-(\d{2})(?:\/([0-4]))?$/)||[]
 index=chapters[n-1]?n-1:0;tab=+t||0;chapter=chapters[index];items=lessons[index]
 document.title=chapter.title+' · Three.js Lab';sidebar();header();show();window.scrollTo(0,0)
}
window.onhashchange=route
window.onkeydown=e=>{if(e.key==='Escape'){closeNav();$('.full .expand')?.click()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!dialog.open)search()}}
route()
