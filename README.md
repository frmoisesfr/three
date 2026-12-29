# Three.js Lab

[**Abrir el curso interactivo**](https://frmoisesfr.github.io/three/)

Curso en español para estudiantes con conocimientos básicos de HTML, CSS y JavaScript. Los 15 capítulos conducen desde la primera escena hasta la publicación de un portfolio tridimensional. Incluye 30 ejemplos, 15 proyectos guiados, actividades autónomas, retos y controles interactivos.

## Para el alumnado

En la web, abre **Recursos del curso** y descarga el capítulo que estés estudiando. Descomprime el ZIP y abre en VS Code una sola carpeta, por ejemplo `ejemplo-a`, `ejemplo-b` o `proyecto`. Instala Node.js 24 y ejecuta en esa carpeta

```sh
npm ci
npm run dev
```

Abre la dirección local indicada en el terminal. Las prácticas emplean Three.js r188 y requieren WebGL 2 para ver todos los efectos. El manual incorpora una vista de apoyo por CPU. Los marcadores y el progreso se guardan en el navegador.

[Descargar el portfolio de referencia](https://frmoisesfr.github.io/three/portfolio.zip) · [Modelo de cámara Foco](https://frmoisesfr.github.io/three/foco.glb)

## Para editar el manual

Necesitas Node.js 24, npm y la utilidad `zip` de Info-ZIP. Desde la raíz del repositorio ejecuta

```sh
npm ci
npm run build
node check.mjs
npx vite preview
```

- `src/course.js` y `src/notes.js` contienen las lecciones, actividades y pautas.
- `lessons.mjs` define las prácticas y los proyectos descargables.
- `model.mjs` genera la cámara Foco. El proceso de compilación reconstruye el modelo, las 45 prácticas, los ZIP y la web estática en `dist/`.
- `work/` es una carpeta temporal que se regenera en cada compilación. Guarda tus cambios en los archivos fuente.

GitHub Actions compila la rama `main` y publica `dist/` en GitHub Pages. Los archivos generados se descargan desde la web.

Las prácticas contienen sus licencias. Consulta también los [créditos y licencias de la web](https://frmoisesfr.github.io/three/licencias.txt).
