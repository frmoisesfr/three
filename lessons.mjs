export const lessons=[]
const base=`import * as THREE from 'three'

const canvas = document.querySelector('canvas')
const escena = new THREE.Scene()
const camara = new THREE.PerspectiveCamera(42, 640 / 420, 0.1, 100)
camara.position.z = 6
const motor = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
motor.setSize(640, 420, false)

function dibujar() {
  motor.render(escena, camara)
}`
const plain=`<canvas aria-label="Composición tridimensional"></canvas>`
const style=`* { box-sizing: border-box }
body {
  margin: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  min-height: 100svh;
  background: #eeefff;
  color: #242046;
  font: 16px system-ui, sans-serif;
}
canvas { display: block; width: min(100%, 960px); height: auto; min-width: 0 }
button, a { font: inherit; color: inherit; cursor: pointer }
button { border: 1px solid; border-radius: 2rem; padding: .6rem 1rem; background: transparent }
button:hover { background: #d3cbff }`
const intro=`Selecciona el lienzo, crea el mundo vacío y sitúa la cámara a seis unidades. El motor queda listo. Hasta añadir una malla solo verás el fondo CSS.`
function item(name,parts,control,options={}){
 const {html=plain,css=style,start=base,imports='',end='dibujar()',desc=intro}=options
 const first=[(imports+"\n"+start).trim(),desc]
 const steps=[first,...parts].map(([code,text])=>({code:code.trimEnd(),text}))
 const js=steps.map(s=>s.code).join('\n\n')+'\n\n'+end+'\n'
 return {name,steps,control,js,end,css,html:`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${name}</title>
  <link rel="stylesheet" href="./style.css">
</head>
<body>
${html}
<script type="module" src="./main.js"></script>
</body>
</html>`,body:html}
}
const logo=`const forma = new THREE.TorusKnotGeometry(1, 0.32, 96, 12)
const tinta = new THREE.MeshNormalMaterial()
const pieza = new THREE.Mesh(forma, tinta)
escena.add(pieza)`
const knot=[logo,'El nudo sigue una curva cerrada. Los cuatro números indican radio, grosor del tubo y divisiones a lo largo y alrededor. MeshNormalMaterial convierte la orientación de la superficie en color sin luces. Verás un lazo de tonos cambiantes.']
const box=[`const forma = new THREE.BoxGeometry(1.7, 1.7, 1.7)
const tinta = new THREE.MeshBasicMaterial({ color: '#6746e8' })
const pieza = new THREE.Mesh(forma, tinta)
escena.add(pieza)`,'BoxGeometry define ancho, alto y fondo. MeshBasicMaterial pinta todas las caras igual sin depender de luces. Mesh reúne ambos objetos y add lo incorpora. De frente parece un cuadrado.']
const normalBox=[box[0].replace("MeshBasicMaterial({ color: '#6746e8' })","MeshNormalMaterial()"),'Las normales son flechas perpendiculares a las caras. MeshNormalMaterial muestra cada orientación con un color distinto. La cara frontal queda azulada.']
const tilt=[`pieza.rotation.set(0.42, 0.65, 0)`,'set asigna tres ángulos en radianes en una llamada. La inclinación deja ver la tapa y un lateral.']
const scale=['Escala','pieza.scale.setScalar(V)',.4,1.3,1]
const angle=['Giro Y','pieza.rotation.y = V',-3.14,3.14,.65]
const zoom=['Distancia','camara.position.z = V',4.6,10,6]
lessons.push([
 item('Mi primer píxel 3D',[box],scale),
 item('La estructura del cubo',[box,[`tinta.wireframe = true
pieza.rotation.y = 0.65`,'wireframe dibuja las aristas de cada triángulo. rotation.y gira alrededor de la vertical. Observa las diagonales que dividen las caras.']],angle),
 item('Insignia para tu perfil',[normalBox,tilt,[`pieza.scale.setScalar(1.18)`,'setScalar aplica el mismo factor a los tres ejes. El símbolo crece un 18 % sin deformarse.']],['Tamaño','pieza.scale.setScalar(V)',.5,1.45,1.18])
])
const axes=[`const ejes = new THREE.AxesHelper(2.4)
escena.add(ejes)
camara.position.set(3, 2, 6)
camara.lookAt(0, 0, 0)`,'AxesHelper dibuja X rojo, Y verde y Z azul. lookAt reorienta la cámara desplazada hacia el origen. Verás el eje azul salir en diagonal.']
const shift=[`pieza.position.set(-1.25, 0.35, 0)`,'Desplaza el centro en X e Y. La esquina superior se acerca al borde izquierdo y queda espacio para contenido a la derecha.']
lessons.push([
 item('Mapa de coordenadas',[axes,normalBox,[`pieza.scale.setScalar(0.45)
pieza.position.x = 1.2`,'La escala reduce los tres lados y position.x mueve el centro por el eje rojo.']],['Posición X','pieza.position.x = V',-2,2,1.2]),
 item('Un objetivo gran angular',[normalBox,tilt,[`camara.fov = 65
camara.updateProjectionMatrix()`,'El campo vertical aumenta en grados. Actualiza la matriz que traduce el mundo a la pantalla después de cambiar la lente. Cabe más fondo.']],['Ángulo','camara.fov = V; camara.updateProjectionMatrix()',28,90,65]),
 item('Encuadre editorial',[normalBox,tilt,shift,[`camara.position.z = 7
camara.lookAt(0, 0, 0)`,'La cámara retrocede sin desplazar el centro óptico. Reserva aire alrededor de la pieza.']],['Distancia','camara.position.z = V',5,10,7])
])
const group=[`const grupo = new THREE.Group()
escena.add(grupo)
const tinta = new THREE.MeshNormalMaterial()
const aro = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.2, 20, 72), tinta)
grupo.add(aro)`,'Group crea un sistema de coordenadas local. El toro es un anillo con radios mayor y menor y dos niveles de subdivisión. El aro rodea el origen.']
const ball=[`const esfera = new THREE.Mesh(new THREE.SphereGeometry(0.53, 32, 20), tinta)
esfera.position.x = 0.42
grupo.add(esfera)`,'SphereGeometry recibe radio y segmentos horizontales y verticales. La esfera se desplaza respecto al grupo. Verás un núcleo descentrado.']
const orbit=[`grupo.rotation.set(0.5, 0.65, -0.4)
grupo.scale.setScalar(1.22)`,'Rotar y escalar el padre transforma a todos los hijos. El núcleo sigue dentro de su órbita.']
const rotG=['Inclinación','grupo.rotation.y = V',-1.6,1.6,.65]
lessons.push([
 item('El volumen de un trazo',[group],['Anchura','aro.scale.x = V',.3,2,1]),
 item('Origen compartido',[group,ball],['Desfase','esfera.position.x = V',-1.6,1.6,.42]),
 item('Órbita · símbolo de marca',[group,ball,[`const copia = aro.clone()
copia.rotation.x = Math.PI / 2
grupo.add(copia)`,'clone comparte geometría y material, pero permite otra transformación. Media pi corresponde a 90 grados. Ahora hay un aro perpendicular.'],orbit],rotG)
])
const light=[`const luz = new THREE.DirectionalLight('#ffffff', 3)
luz.position.set(3, 4, 5)
escena.add(luz, new THREE.AmbientLight('#e2e4ff', 0.85))`,'DirectionalLight envía rayos paralelos desde su posición hacia el origen. AmbientLight aporta relleno uniforme. La intensidad es el segundo argumento. Las luces solas no dibujan objetos.']
const finish=[`const tinta = new THREE.MeshStandardMaterial({
  color: '#8253ff', roughness: 0.27, metalness: 0.18
})
const pieza = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.36, 144, 24), tinta)
escena.add(pieza)`,'MeshStandardMaterial calcula la respuesta a la luz. roughness dispersa el reflejo y metalness aproxima el comportamiento de un conductor. Verás un brillo concentrado sobre el nudo.']
const rough=['Rugosidad','tinta.roughness = V',.02,1,.27]
const pattern=[`const lienzo = document.createElement('canvas')
lienzo.width = lienzo.height = 256
const pincel = lienzo.getContext('2d')
pincel.fillStyle = '#5329bf'
pincel.fillRect(0, 0, 256, 256)
pincel.fillStyle = '#aef8da'
for (let x = 0; x < 256; x += 32) {
  pincel.fillRect(x, 0, 12, 256)
}
const mapa = new THREE.CanvasTexture(lienzo)
mapa.colorSpace = THREE.SRGBColorSpace`,'Un segundo canvas no visible fabrica la imagen. fillRect recibe origen, ancho y alto en píxeles. La repetición deja ocho franjas. CanvasTexture permite leer esos píxeles y sRGB identifica una imagen de color. Todavía falta asignarla.']
const pack=[`const tinta = new THREE.MeshBasicMaterial({ map: mapa })
const pieza = new THREE.Mesh(new THREE.BoxGeometry(2, 2.7, 0.72, 32, 32, 8), tinta)
escena.add(pieza)`,'map coloca las franjas mediante las coordenadas UV de la caja. Las tres últimas cifras subdividen las caras. El color base blanco respeta la imagen.']
lessons.push([
 item('Del mate al satinado',[light,finish],rough),
 item('Patrón sin descargas',[pattern,pack,tilt],angle),
 item('Edición limitada · packaging',[light,pattern,[pack[0].replace('MeshBasicMaterial({ map: mapa })','MeshStandardMaterial({ map: mapa, roughness: 0.27 })'),'Al sustituir el material básico por el estándar, cada cara del envase recibe distinta luz. La cara frontal muestra las franjas.'],tilt,[`mapa.wrapS = THREE.RepeatWrapping
mapa.repeat.x = 2
mapa.needsUpdate = true`,'wrapS permite repetir en horizontal. repeat.x duplica los motivos y needsUpdate pide reenviar la textura. Debes contar dieciséis franjas en la cara principal.']],['Repeticiones','mapa.repeat.x = V',1,5,2])
])
const envImport="import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'"
const env=[`const sala = new RoomEnvironment()
const filtro = new THREE.PMREMGenerator(motor)
const entorno = filtro.fromScene(sala, 0.04)
escena.environment = entorno.texture
escena.environmentIntensity = 0.75
sala.dispose()
filtro.dispose()`,'RoomEnvironment es un estudio generado con código. PMREMGenerator lo filtra en varios niveles de nitidez. environment ilumina materiales estándar sin sustituir el fondo. Libera la sala y el filtro tras calcular el mapa, conserva entorno mientras lo uses.']
const floor=[`motor.shadowMap.enabled = true
luz.castShadow = true
pieza.castShadow = true
const suelo = new THREE.Mesh(
  new THREE.PlaneGeometry(12, 12),
  new THREE.ShadowMaterial({ opacity: 0.24 })
)
suelo.rotation.x = -Math.PI / 2
suelo.position.y = -1.68
suelo.receiveShadow = true
escena.add(suelo)
camara.position.set(0, 1.3, 6.8)
camara.lookAt(0, 0, 0)`,'Activa sombras en motor, luz y objeto. El plano empieza vertical. Al tumbarlo y bajarlo queda bajo el producto. ShadowMaterial solo muestra la sombra. Al elevar la cámara verás la separación respecto al suelo.']
const intensity=['Intensidad','luz.intensity = V',0,7,3]
lessons.push([
 item('Luz de estudio',[light,finish],intensity),
 item('Una sombra de contacto',[light,finish,floor],['Luz en X','luz.position.x = V',-6,6,3]),
 item('Expositor · objeto de diseño',[light,env,finish,[`tinta.metalness = 0.82
tinta.roughness = 0.19`,'Con un entorno visible en los reflejos puedes aumentar la respuesta metálica sin perder la silueta. Busca las bandas claras.'],floor],['Entorno','escena.environmentIntensity = V',0,2,.75],{imports:envImport})
])
const motion=[`let velocidad = 0.7
let anterior
let tiempo = 0
function animar(ms) {
  const dt = anterior === undefined ? 0 : Math.min((ms - anterior) / 1000, 0.05)
  anterior = ms
  tiempo += dt * velocidad
  pieza.rotation.y = tiempo
  dibujar()
}`,'El motor entregará milisegundos. La primera llamada avanza cero. Dividir por mil convierte a segundos y min limita saltos tras una pausa. A 0,7 rad/s el giro completo tarda unos nueve segundos. La función aún no se ha iniciado.']
const float=[motion[0].replace('  dibujar()', '  pieza.position.y = Math.sin(tiempo * 2) * 0.24\n  dibujar()'),'sin oscila de −1 a 1. Multiplicar el tiempo por dos duplica la frecuencia y 0,24 limita la altura. La rotación y la altura usan el mismo reloj.']
const play=[`const reducido = matchMedia('(prefers-reduced-motion: reduce)')
let activo = !reducido.matches
const boton = document.querySelector('button')
function aplicar() {
  anterior = undefined
  boton.textContent = activo ? 'Pausar' : 'Animar'
  motor.setAnimationLoop(activo && !document.hidden ? animar : null)
  dibujar()
}
boton.onclick = () => {
  activo = !activo
  aplicar()
}
document.addEventListener('visibilitychange', aplicar)
reducido.onchange = () => {
  activo = !reducido.matches
  aplicar()
}`,'La preferencia del sistema determina el arranque. Un botón alterna el estado. null detiene el bucle y visibilitychange evita seguir dibujando en una pestaña oculta. Restablece anterior para reanudar sin salto.']
const speed=['Velocidad','velocidad = V',0,2,.7]
const animOpt={css:style+'\ncanvas { width: min(100%, 120svh) }',html:plain+'\n<button>Animar</button>',end:'aplicar()'}
lessons.push([
 item('Un giro por tiempo',[knot,motion,play],speed,animOpt),
 item('Flotación periódica',[knot,float,play],speed,animOpt),
 item('Cabecera · Pulso digital',[light,finish,float,play],speed,{...animOpt,html:`<header><p>ESTUDIO CREATIVO</p><h1>Pulso digital</h1><button>Animar</button></header>
${plain}`,css:style+`
body { grid-template-columns: 2fr 3fr; padding: 5%; background: #e9eaff }
h1 { font-size: clamp(2rem, 7vw, 7rem); line-height: .96; margin: .25em 0 }
@media (max-width: 550px) { body { grid-template-columns: 1fr } }`})
])
const orbitImport="import { OrbitControls } from 'three/addons/controls/OrbitControls.js'"
const controls=[`const control = new OrbitControls(camara, canvas)
control.enablePan = false
control.minDistance = 4
control.maxDistance = 9
control.addEventListener('change', dibujar)
control.update()`,'OrbitControls escucha el lienzo. Desactiva el desplazamiento lateral y acota la distancia del zoom. Cada cambio dibuja otra vista. update sincroniza la cámara. Prueba arrastre y rueda o pellizco.']
const pointer=[`canvas.addEventListener('pointermove', evento => {
  const rect = canvas.getBoundingClientRect()
  const x = (evento.clientX - rect.left) / rect.width
  const y = (evento.clientY - rect.top) / rect.height
  pieza.rotation.y = (x - 0.5) * 1.8
  pieza.rotation.x = (y - 0.5) * 1.8
  dibujar()
})`,'Resta el origen del rectángulo a la posición del puntero. Dividir por las dimensiones CSS da valores de 0 a 1. El centro queda neutro. Mover el cursor hacia una esquina inclina el objeto.']
const pick=[`const rayo = new THREE.Raycaster()
const punto = new THREE.Vector2()
function cambiar() {
  tinta.wireframe = !tinta.wireframe
  dibujar()
}
canvas.onclick = evento => {
  const rect = canvas.getBoundingClientRect()
  punto.x = 2 * (evento.clientX - rect.left) / rect.width - 1
  punto.y = 1 - 2 * (evento.clientY - rect.top) / rect.height
  rayo.setFromCamera(punto, camara)
  if (rayo.intersectObject(pieza).length > 0) cambiar()
}
document.querySelector('button').onclick = cambiar`,'Convierte la posición a −1…1 e invierte Y porque en el DOM crece hacia abajo. Raycaster lanza una semirrecta desde la cámara. La lista contiene impactos ordenados por distancia. Pulsa sobre el nudo o usa el botón con el teclado para cambiar de vista.']
lessons.push([
 item('Paralaje con el puntero',[knot,pointer],scale),
 item('Cámara orbital',[light,finish,controls],rough,{imports:orbitImport}),
 item('Visor · sólido o malla',[light,finish,controls,pick],intensity,{imports:orbitImport,html:plain+'\n<button>Alternar malla</button>'})
])
const gltf="import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'"
const loading=[`const lector = new GLTFLoader()
const estado = document.querySelector('output')
const ruta = import.meta.env.BASE_URL + 'foco.glb'
const pieza = new THREE.Group()
escena.add(pieza)`,'El cargador se importa aparte. Vite copia public/foco.glb a la raíz del resultado. BASE_URL antepone la base configurada. Un grupo vacío admite transformaciones antes de recibir el modelo. Debes ver el mensaje de carga.']
const loadModel=[`async function cargar() {
  try {
    const archivo = await lector.loadAsync(ruta)
    pieza.add(archivo.scene)
    estado.textContent = 'Foco · Cámara compacta'
    dibujar()
  } catch (error) {
    estado.textContent = 'No se pudo abrir la cámara. Comprueba la ruta.'
    console.error(error)
  }
}`,'async permite esperar la descarga con await sin bloquear la página. scene es la raíz del modelo. Solo después de añadirla vuelve a dibujar. Si falla la red, catch comunica el problema al usuario.']
const center=[loadModel[0].replace('    pieza.add(archivo.scene)',`    const modelo = archivo.scene
    const caja = new THREE.Box3().setFromObject(modelo)
    const centro = caja.getCenter(new THREE.Vector3())
    const tamano = caja.getSize(new THREE.Vector3())
    modelo.position.sub(centro)
    pieza.add(modelo)
    pieza.scale.setScalar(3 / Math.max(tamano.x, tamano.y, tamano.z))`),'Box3 mide la caja que contiene el objeto. getCenter y getSize escriben en vectores con x, y, z. Resta el centro a la raíz, aquí sin padre transformado, y escala el grupo hasta que la medida mayor sea tres. Girará sobre sí mismo.']
const modelOpt={css:style+'\ncanvas { width: min(100%, 115svh) }',imports:gltf,html:plain+'\n<output aria-live="polite">Cargando cámara…</output>',end:'dibujar()\ncargar()'}
const view=[`pieza.rotation.set(0.23, -0.5, 0)`,'La vista de tres cuartos dejará ver el lateral, el disparador y la lente. La inclinación se aplica al grupo.']
lessons.push([
 item('Abrir el archivo GLB',[light,loading,loadModel],intensity,modelOpt),
 item('Centrar y normalizar',[light,loading,view,center],['Orientación','pieza.rotation.y = V',-3.14,3.14,-.5],modelOpt),
 item('Foco · ficha de producto',[light,env,loading,view,controls,center,[`document.querySelector('button').onclick = () => {
  control.reset()
  dibujar()
}`,'reset devuelve la cámara al encuadre orbital inicial. Comprueba el botón después de girar el producto.']],intensity,{...modelOpt,imports:[gltf,envImport,orbitImport].join('\n'),html:modelOpt.html+'\n<button>Vista inicial</button>'})
])
const points=[`const cantidad = 1800
const datos = new Float32Array(cantidad * 3)
for (let i = 0; i < cantidad; i++) {
  datos[3 * i] = (Math.random() - 0.5) * 9
  datos[3 * i + 1] = (Math.random() - 0.5) * 5
  datos[3 * i + 2] = (Math.random() - 0.5) * 4
}
const forma = new THREE.BufferGeometry()
forma.setAttribute('position', new THREE.BufferAttribute(datos, 3))`,'Cada punto necesita tres decimales de 32 bits. Para i = 1 se escriben los índices 3, 4 y 5. random menos 0,5 centra la distribución. El atributo position agrupa los números de tres en tres. Los datos aún no se ven.']
const stars=[`const tinta = new THREE.PointsMaterial({ color: '#b8afff', size: 0.027 })
const pieza = new THREE.Points(forma, tinta)
escena.add(pieza)`,'PointsMaterial controla color y tamaño en unidades de escena con atenuación por distancia. Points envía todas las posiciones de una vez. Verás un campo diferente con cada recarga.']
const night=style+`
body { background: radial-gradient(ellipse at center, #312158, #0d1027); color: white }
button:hover { background: #373474 }`
const dust=['Tamaño','tinta.size = V',.01,.09,.027]
const spiral=[points[0].replace(/  datos\[3 \* i\] =[\s\S]*?\n}/,`  const angulo = i * 0.11
  const radio = 0.15 + i / cantidad * 2.4
  datos[3 * i] = Math.cos(angulo) * radio
  datos[3 * i + 1] = Math.sin(angulo) * radio
  datos[3 * i + 2] = (Math.random() - 0.5) * 0.6
}`),'cos y sin convierten ángulo y radio en X e Y. El radio creciente abre una espiral. Solo la profundidad conserva una pequeña variación aleatoria.']
const dustMove=[motion[0].replace('0.7','0.12').replace('rotation.y','rotation.z'),'Un solo giro en Z mueve el campo completo. Evitas reescribir y transferir miles de coordenadas por fotograma.']
lessons.push([
 item('Nube de puntos',[points,stars],dust,{css:night}),
 item('Una espiral de datos',[spiral,stars],dust,{css:night}),
 item('Órbita nocturna · fondo reactivo',[points,stars,pointer,dustMove,play],dust,{...animOpt,html:plain+'\n<h1>Órbita nocturna</h1><button>Animar</button>',css:night+`
body { position: relative; overflow: hidden }
canvas { position: absolute; width: 100%; height: 100%; object-fit: cover }
h1 { position: relative; font-size: 8vw; letter-spacing: -.06em; pointer-events: none }
button { position: absolute; bottom: 8% }`})
])
const flexible=base.replace('640 / 420','1').replace('motor.setSize(640, 420, false)','motor.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))')
const resize=[`function ajustar() {
  const ancho = canvas.clientWidth
  const alto = canvas.clientHeight
  if (!ancho || !alto) return
  motor.setSize(ancho, alto, false)
  camara.aspect = ancho / alto
  camara.position.z = 6 / Math.min(1, camara.aspect)
  camara.updateProjectionMatrix()
  dibujar()
}
const observador = new ResizeObserver(ajustar)
observador.observe(canvas)`,'ResizeObserver avisa si cambia la caja CSS. Lee tamaños en píxeles CSS, evita dividir por cero y actualiza lienzo y lente juntos. false conserva el tamaño CSS. Retrocede en retrato para que quepa todo el ancho.']
const flexOpt={start:flexible,desc:'El aspecto inicial 1 es provisional. El límite de densidad de 1,5 reduce el coste en pantallas de alta resolución. Ajustarás el tamaño tras montar la escena.',end:'ajustar()',css:style+'\ncanvas { width: 100%; height: 75svh }'}
const banner=`<main>
  <div><p>ESTUDIO DE DISEÑO</p><h1>Nexo.</h1>
    <a href="mailto:hola@example.com">Escríbenos</a>
  </div>
  <canvas aria-hidden="true"></canvas>
</main>`
const bannerCSS=style+`
main { display: grid; width: 100%; grid-template-columns: 2fr 3fr; align-items: center; padding: 5vw }
canvas { width: 100%; height: 72svh }
h1 { margin: 0 0 .22em; font-size: 11vw; letter-spacing: -.07em }
a { text-underline-offset: .35em }
@media (max-width: 580px) {
  main { grid-template-columns: 1fr }
  canvas { height: 48svh }
}`
const brandOpt={...flexOpt,html:banner,css:bannerCSS}
lessons.push([
 item('Lienzo flexible',[knot,resize],scale,flexOpt),
 item('Maquetación en dos columnas',[group,ball,orbit,resize],rotG,brandOpt),
 item('Nexo · identidad interactiva',[light,finish,resize,pointer,[`canvas.addEventListener('pointerleave', () => {
  pieza.rotation.set(0, 0, 0)
  dibujar()
})`,'pointerleave recupera la composición inicial al salir del área. El enlace se mantiene en una columna independiente.']],rough,brandOpt)
])
const gs="import { gsap } from 'gsap'"
const scroll=gs+"\nimport { ScrollTrigger } from 'gsap/ScrollTrigger'"
const tween=[`document.querySelector('button').onclick = () => {
  gsap.to(pieza.rotation, {
    y: pieza.rotation.y + Math.PI,
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1.2,
    ease: 'power2.inOut',
    overwrite: true,
    onUpdate: dibujar
  })
}`,'to interpola desde el valor actual. Suma media vuelta en 1,2 segundos con aceleración y frenada. overwrite cancela la animación previa sobre ese objeto. onUpdate redibuja solo mientras cambia el ángulo.']
const story=`<main>
  <canvas aria-hidden="true"></canvas>
  <section><p>01 / FORMA</p><h1>Origen</h1></section>
  <section><p>02 / MATERIA</p><h1>Textura</h1></section>
  <section><p>03 / MOVIMIENTO</p><h1>Ritmo</h1></section>
</main>`
const storyCSS=style+`
body { display: block }
main { position: relative }
canvas { position: sticky; top: 0; width: 64%; height: 100svh; margin: 0 0 -100svh auto; pointer-events: none }
section { height: 100svh; padding: 6vw; display: flex; flex-direction: column; justify-content: center }
h1 { font-size: 9vw; margin: 0; letter-spacing: -.06em }
@media (max-width: 560px) {
  canvas { width: 100%; height: 64svh; top: 32svh; margin-bottom: -64svh }
  section { justify-content: start; padding-top: 12svh }
}`
const storyOpt={...flexOpt,imports:scroll,html:story,css:storyCSS}
const bind=[`gsap.registerPlugin(ScrollTrigger)
const medios = gsap.matchMedia()
medios.add('(prefers-reduced-motion: no-preference)', () => {
  gsap.to(pieza.rotation, {
    y: Math.PI * 2, ease: 'none', onUpdate: dibujar,
    scrollTrigger: {
      trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true
    }
  })
})`,'Registra el complemento. matchMedia monta y revierte la animación según la preferencia del usuario. La parte superior de main inicia el recorrido y su borde inferior lo termina al tocar el pie de la ventana. scrub vincula la posición sin inercia.']
const timeline=[`gsap.registerPlugin(ScrollTrigger)
const medios = gsap.matchMedia()
medios.add('(prefers-reduced-motion: no-preference)', () => {
  const secuencia = gsap.timeline({
    onUpdate: dibujar,
    defaults: { ease: 'none', duration: 1 },
    scrollTrigger: {
      trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true
    }
  })
  secuencia.to(pieza.rotation, { y: Math.PI })
  secuencia.to(pieza.rotation, { x: Math.PI, y: Math.PI * 2 })
  secuencia.to(tinta, { roughness: 0.93 }, 0)
})`,'timeline organiza tramos. Las dos rotaciones se encadenan y duran lo mismo. El 0 final coloca el cambio de acabado al comienzo, en paralelo al primer giro. En la segunda pantalla debes ver media vuelta y superficie mate.']
lessons.push([
 item('Giro al pulsar',[light,finish,resize,tween],rough,{...flexOpt,imports:gs,html:plain+'\n<button>Media vuelta</button>'}),
 item('Desplazamiento reversible',[knot,resize,bind],scale,storyOpt),
 item('Origen · relato en tres actos',[light,finish,resize,timeline],intensity,storyOpt)
])
const effects=['EffectComposer','RenderPass','UnrealBloomPass','OutputPass'].map(n=>"import { "+n+" } from 'three/addons/postprocessing/"+n+".js'").join('\n')
const glow=[`tinta.emissive.set('#7844ff')
tinta.emissiveIntensity = 1.65
escena.background = new THREE.Color('#110d27')`,'emissive añade color propio aun en sombra. Su intensidad puede superar uno antes de la conversión a pantalla. El color de fondo opaco da contraste. El objeto brilla sin iluminar el entorno.']
const post=[`const cadena = new EffectComposer(motor)
cadena.addPass(new RenderPass(escena, camara))
const halo = new UnrealBloomPass(new THREE.Vector2(640, 420), 0.9, 0.35, 0.32)
cadena.addPass(halo)
cadena.addPass(new OutputPass())`,'EffectComposer guarda imágenes intermedias. RenderPass obtiene la escena, UnrealBloomPass difumina las zonas luminosas y OutputPass prepara los colores para pantalla. Los argumentos del halo son resolución, fuerza, radio y umbral.']
const fxOpt={imports:effects,start:base.replace('motor.render(escena, camara)','cadena.render()'),desc:'Sustituye el render directo por cadena.render dentro de la función. Como cadena se define después, espera a crear todos los pases para llamar a dibujar. El lienzo conservará la resolución fija de 640 × 420.'}
const neon=['Halo','halo.strength = V',0,2,.9]
lessons.push([
 item('Superficie emisiva',[light,finish,glow],['Emisión','tinta.emissiveIntensity = V',0,3,1.65]),
 item('Difusión de luces',[light,finish,glow,post],neon,fxOpt),
 item('Rótulo de neón · antes y después',[light,finish,glow,post,[`const boton = document.querySelector('button')
boton.onclick = () => {
  halo.enabled = !halo.enabled
  boton.textContent = halo.enabled ? 'Quitar halo' : 'Aplicar halo'
  dibujar()
}`,'enabled permite saltar una etapa sin reconstruir la cadena. Compara los bordes contra el fondo oscuro con el botón.']],neon,{...fxOpt,css:style+'\ncanvas { width: min(100%, 120svh) }',html:plain+'\n<button>Quitar halo</button>'})
])
const report=[`const informe = document.querySelector('output')
function medir() {
  dibujar()
  const datos = motor.info.render
  informe.textContent = canvas.width + ' × ' + canvas.height +
    ' px · ' + datos.calls + ' llamadas · ' + datos.triangles + ' triángulos'
}
document.querySelector('button').onclick = medir`,'Después de dibujar, info.render indica llamadas y triángulos de ese render. width y height del lienzo son píxeles internos. Pulsa Medir tras redimensionar. Las cifras no equivalen a fotogramas por segundo.']
const budget=[`const boton = document.querySelector('button')
let ahorro = false
boton.onclick = () => {
  ahorro = !ahorro
  motor.setPixelRatio(ahorro ? 0.75 : Math.min(devicePixelRatio, 1.5))
  ajustar()
  boton.textContent = ahorro ? 'Calidad normal' : 'Ahorrar píxeles'
  document.querySelector('output').textContent = canvas.width * canvas.height + ' píxeles'
}`,'Cambia la densidad y ajusta de nuevo. Pasar de 1,5 a 0,75 reduce el área interna a una cuarta parte. El espacio CSS se mantiene igual.']
const cleanup=[`function desmontar() {
  observador.disconnect()
  pieza.geometry.dispose()
  tinta.dispose()
  motor.dispose()
}
window.addEventListener('pagehide', evento => {
  if (!evento.persisted) desmontar()
})`,'El observador deja de vigilar. Libera geometría, material y motor al abandonar definitivamente la página. Si el navegador conserva la página en su caché de navegación, mantenla viva.']
const reportOpt={...flexOpt,html:plain+'\n<button>Medir</button>\n<output aria-live="polite"></output>',end:'ajustar()\nmedir()'}
const cheapOpt={...flexOpt,html:plain+'\n<button>Ahorrar píxeles</button>\n<output aria-live="polite"></output>'}
const safe=[`if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  canvas.hidden = true
  document.querySelector('button').hidden = true
  document.querySelector('output').textContent = 'Vista estática · Símbolo orbital'
  document.body.classList.add('estatica')
} else {
  montar()
}`,'Pide WebGL 2 con los mismos atributos antes de montar. Si no está disponible, oculta la acción sin efecto y ofrece una composición CSS con texto. La declaración de función montar se puede usar antes de su definición.']
function safeOpt(opt,parts){
 const pieces=[[opt.start.slice(opt.start.indexOf('const escena = ')), 'Abre montar y coloca dentro la escena y el motor. Completa la función antes de probar los botones.'],...parts,[opt.end,'Llama al ajuste inicial y cierra la función. Pulsa el botón para comparar el número de píxeles.']]
 const inside=pieces.map(([code,text],i)=>[(i===0?'function montar() {\n':'')+code.split('\n').map(l=>'  '+l).join('\n')+(i===pieces.length-1?'\n}':''),text])
 return [[safe,...inside],{...opt,start:"import * as THREE from 'three'\nconst canvas = document.querySelector('canvas')",desc:'Importa la biblioteca y busca el lienzo. Todavía no abras un contexto gráfico.',end:'',css:opt.css+`
[hidden] { display: none }
.estatica::before { content: ''; width: 10rem; height: 10rem; border: 2rem solid #6445eb; border-radius: 50% }
:focus-visible { outline: 3px solid #6336ee; outline-offset: 4px }`}]
}
const [safeSteps,safeOptions]=safeOpt(cheapOpt,[light,finish,resize,budget,cleanup])
lessons.push([
 item('Medir antes de optimizar',[knot,resize,report],scale,reportOpt),
 item('Control de resolución',[light,finish,resize,budget],rough,cheapOpt),
 item('Componente con alternativa',[...safeSteps],null,safeOptions)
])
const pathInfo=[`document.querySelector('output').textContent =
  'Base de publicación · ' + import.meta.env.BASE_URL`,'Vite sustituye BASE_URL al compilar. Observa el valor tanto en desarrollo como en preview. No escribas la dirección de tu ordenador en el código.']
const testOpt={...flexOpt,html:plain+'\n<output></output>'}
lessons.push([
 item('Diagnóstico de rutas',[knot,resize,pathInfo],scale,testOpt),
 item('Recurso bajo una subcarpeta',[light,loading,center,view],intensity,modelOpt),
 item('Micrositio listo para Pages',[light,loading,view,resize,center,controls],intensity,{...flexOpt,imports:gltf+'\n'+orbitImport,html:banner.replace('Nexo.','Foco.').replace('ESTUDIO DE DISEÑO','CÁMARA DIGITAL').replace('</h1>','</h1><output aria-live="polite">Cargando…</output><br><br>').replace('aria-hidden="true"','aria-label="Cámara Foco en tres dimensiones"'),css:bannerCSS,end:'ajustar()\ncargar()'})
])
const projects=[`const proyectos = [
  ['Pulso', new THREE.TorusKnotGeometry(1, 0.35, 150, 24), '#6841ed'],
  ['Órbita', new THREE.TorusGeometry(1.13, 0.42, 32, 96), '#ff5635'],
  ['Nexo', new THREE.IcosahedronGeometry(1.52, 0), '#018979']
]
const tinta = new THREE.MeshStandardMaterial({ roughness: 0.25, metalness: 0.22 })
const pieza = new THREE.Mesh(proyectos[0][1], tinta)
escena.add(pieza)`,'Cada fila contiene título, geometría y color. El índice cero elige la primera fila y el uno su geometría. IcosahedronGeometry crea un sólido de veinte caras. Se comparte un solo material.']
const gallery=[`const botones = document.querySelectorAll('[data-obra]')
function elegir(indice) {
  const [nombre, geometria, color] = proyectos[indice]
  pieza.geometry = geometria
  tinta.color.set(color)
  document.querySelector('output').textContent = nombre
  botones.forEach((boton, i) => {
    boton.setAttribute('aria-pressed', String(i === indice))
  })
  dibujar()
}
botones.forEach((boton, i) => {
  boton.onclick = () => elegir(i)
})`,'La desestructuración nombra cada columna. Cambia la referencia de la geometría, conserva las demás para volver y comunica la selección con aria-pressed. Cada botón captura su índice y comparte elegir.']
const galleryHTML=`<div role="group" aria-label="Selecciona una obra">
  <button data-obra>Pulso</button>
  <button data-obra>Órbita</button>
  <button data-obra>Nexo</button>
</div>`
const galleryOpt={...flexOpt,html:plain+'\n<output aria-live="polite"></output>\n'+galleryHTML,css:flexOpt.css+'\n[aria-pressed="true"] { background: #281c53; color: white }',end:'ajustar()\nelegir(0)'}
const bio=`<header><strong>Vera Sol®</strong><nav><a href="#perfil">Perfil</a><a href="#obras">Proyectos</a></nav></header>
<main>
  <div class="escenario"><canvas aria-hidden="true"></canvas></div>
  <section><p>DISEÑO DIGITAL · ALMERÍA</p><h1>Vera<br>Sol.</h1>
    <a class="accion" href="#obras">Ver proyectos</a></section>
  <section id="perfil"><p>PERFIL</p><h2>Diseño con volumen.</h2>
    <p>Combino diseño gráfico y programación para convertir identidades de marca en experiencias interactivas.</p></section>
  <section id="obras"><p>SELECCIÓN DE PROYECTOS</p><h2><output aria-live="polite">Pulso</output></h2>
    ${galleryHTML}
    <p id="detalle">Sistema gráfico para un estudio musical.</p>
  </section>
</main>
<footer><span>¿Creamos algo juntos?</span><a href="mailto:hola@example.com">hola@example.com</a></footer>`.replace('Sol®','Sol')
const folioCSS=`* { box-sizing: border-box }
body { margin: 0; font: 18px/1.5 system-ui, sans-serif; color: #201738; background: #edeaff }
header, footer { padding: 1.3rem 6%; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 1rem }
header { position: absolute; z-index: 1; width: 100% }
nav { display: flex; gap: 1.3rem }
a { color: inherit; text-underline-offset: .25em }
main { display: flow-root }
.escenario {
  position: sticky; top: 0; width: 58%; height: 100svh; margin: 0 0 -100svh auto;
  background: radial-gradient(ellipse, #c0b6ff 0%, transparent 64%);
}
canvas { width: 100%; height: 100%; display: block }
section {
  position: relative; width: 46%; min-height: 100svh;
  padding: 6vw 0 6vw 6vw; display: flex; flex-direction: column;
  align-items: flex-start; justify-content: center;
}
h1, h2 { font-size: clamp(5rem, 14vw, 14rem); line-height: .87; letter-spacing: -.085em; margin: .15em 0 .26em }
h2 { font-size: clamp(3rem, 6vw, 8rem); line-height: 1 }
p:first-child { font: bold .8rem monospace; letter-spacing: .12em }
button, .accion {
  font: inherit; text-decoration: none; background: transparent; color: inherit;
  border: 1px solid; padding: .62rem 1rem; border-radius: 2rem; cursor: pointer; margin: .2rem 0;
}
[aria-pressed="true"], .accion, footer { background: #201738; color: white }
:focus-visible { outline: 3px solid #9760ff; outline-offset: 4px }
footer { padding-block: 4rem }
.estatica .escenario::after {
  content: ''; position: absolute; inset: 20%; border: 6vw solid #6448dc;
  border-radius: 50%; transform: skewY(-20deg);
}
@media (max-width: 720px) {
  body { font-size: 16px }
  .escenario { width: 100%; height: 44svh; top: 10svh; margin-bottom: -44svh }
  section { width: 100%; padding: 54svh 6% 3rem; justify-content: start; pointer-events: none }
  section a, section button { pointer-events: auto }
  h1 { font-size: min(17vw, 12svh) }
  h2 { font-size: 12vw }
}
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth }
  button, .accion { transition: transform .24s }
  button:hover, .accion:hover { transform: translateY(-4px) }
}`
const names=[`const fichas = [
  ['Pulso', 'Sistema gráfico para un estudio musical.'],
  ['Órbita', 'Identidad circular para un encuentro de astronomía.'],
  ['Nexo', 'Símbolo modular para un laboratorio de arquitectura.']
]
const botones = document.querySelectorAll('[data-obra]')
let mostrar3D = () => {}
function seleccionar(i) {
  document.querySelector('output').textContent = fichas[i][0]
  document.querySelector('#detalle').textContent = fichas[i][1]
  botones.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)))
  mostrar3D(i)
}
botones.forEach((b, i) => { b.onclick = () => seleccionar(i) })
seleccionar(0)`,'Monta primero la galería HTML. mostrar3D empieza como función vacía para que la selección funcione sin tarjeta gráfica. Verifica los tres títulos y sus descripciones antes de añadir la escena.']
const links=[`mostrar3D = i => {
  pieza.geometry = proyectos[i][1]
  tinta.color.set(proyectos[i][2])
  gsap.fromTo(pieza.scale, { x: 0.8, y: 0.8, z: 0.8 }, {
    x: 1, y: 1, z: 1, overwrite: true,
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.4,
    onUpdate: dibujar
  })
}
seleccionar(0)`,'Conecta las dos capas reasignando mostrar3D. fromTo define escala inicial y final de cada cambio. La rotación sigue perteneciendo al scroll y no hay dos animaciones escribiendo la misma propiedad.']
const guard=[`if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
  iniciar()
} else {
  document.body.classList.add('estatica')
  canvas.hidden = true
}`,'Solo inicia el motor si existe contexto. La clase estatica aporta un anillo CSS y siguen disponibles las fichas y el contacto. Añade a continuación la función iniciar completa.']
const finalParts=[light,projects,resize,[`ajustar()`,'Confirma que el lazo cabe tanto en vertical como en horizontal.'],links,bind,[`window.addEventListener('pagehide', evento => {
  if (evento.persisted) return
  medios.revert()
  gsap.killTweensOf(pieza.scale)
  observador.disconnect()
  proyectos.forEach(fila => fila[1].dispose())
  tinta.dispose()
  motor.dispose()
})`,'revert elimina los disparadores de la consulta. Detén la escala, desconecta el observador y libera cada forma una vez y el material común una sola vez.']]
const indent=s=>s.split('\n').map(line=>'  '+line).join('\n')
const inside=[[flexible.replace("const canvas = document.querySelector('canvas')","").split('\n').slice(1).join('\n').trim(),'Crea la escena dentro de iniciar para que sus recursos tengan un único propietario.'],...finalParts]
const bodySteps=inside.map(([s,t],i)=>[(i===0?'function iniciar() {\n':'')+indent(s)+(i===inside.length-1?'\n}':''),t])
lessons.push([
 item('Galería en una sola escena',[light,projects,resize,gallery],rough,galleryOpt),
 item('Transición entre piezas',[light,projects,resize,[gallery[0].replace('  dibujar()',`  gsap.fromTo(pieza.scale, { x: 0.7, y: 0.7, z: 0.7 }, {
    x: 1, y: 1, z: 1, overwrite: true,
    duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.4,
    onUpdate: dibujar
  })`),'fromTo inicia a escala 0,7 y termina a escala real. overwrite impide acumular transiciones cuando pulsas varias veces.'] ],rough,{...galleryOpt,imports:gs}),
 item('Vera Sol · portfolio 3D',[names,guard,...bodySteps],null,{html:bio,css:folioCSS,imports:scroll,start:"import * as THREE from 'three'\nconst canvas = document.querySelector('canvas')",desc:'Carga GSAP, su complemento y Three.js. Comprueba las anclas de navegación del HTML antes de continuar.',end:''})
])
