import {lessons} from './lessons.mjs'
import {chapters} from './src/course.js'
import {plans,diagnose,phases} from './src/notes.js'
import {build} from 'vite'
import {resolve} from 'node:path'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
for(const [i,chapter] of chapters.entries()){
 assert.equal(plans[i].length,6)
 assert.equal(diagnose[i].length,3)
 assert.equal(phases[i].length,lessons[i][2].steps.length)
 assert.equal(chapter.task.length,6)
 for(const [j,label] of ['ejemplo-a','ejemplo-b','proyecto'].entries()){
  const root=resolve('work',String(i+1).padStart(2,'0'),label)
  const it=lessons[i][j]
  for(const [file,value] of [['main.js',it.js],['style.css',it.css],['index.html',it.html]]) assert.equal(read(root+'/'+file,'utf8'),value)
  assert.equal(JSON.parse(read(root+'/package.json')).dependencies.three,'0.188.0')
  await build({root,logLevel:'error',build:{write:false}})
  console.log(i+1,label,it.name)
 }
}
