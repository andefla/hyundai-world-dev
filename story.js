import {addFullscreen} from "./fullscreen.js"
// Cada estación aporta una plantilla y sus estilos. El diálogo gestiona la navegación.
export function present(dialog, template){
 const previous=dialog.firstElementChild
 const placeholder=document.createDocumentFragment()
 placeholder.append(...dialog.childNodes)
 dialog.classList.add('story')
 dialog.removeAttribute('aria-labelledby')
 dialog.setAttribute('aria-label',template.dataset.name)
 dialog.innerHTML='<div class="reader" tabindex="0" autofocus></div><button class="back" data-exit>← &nbsp; Volver al universo</button>'
 const reader=dialog.firstChild
 reader.append(template.content.cloneNode(true))
 for(const button of dialog.querySelectorAll('[data-exit]'))button.onclick=()=>{dialog.close();restore()}
 addFullscreen(dialog)
 dialog.showModal()
 reader.focus()
 const reveal=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries)if(isIntersecting){
   target.classList.add('visible')
   reveal.unobserve(target)
  }
 },{root:reader})
 reader.querySelectorAll('[data-in]').forEach(el=>reveal.observe(el))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const layers=[...reader.querySelectorAll('[data-depth]')]
 const scene=reader.querySelector('.convergence, .model')
 const compact=matchMedia('(max-width:800px),(max-aspect-ratio:1/1)')
 const steps=scene?.matches('.model') ? [...scene.querySelectorAll('[data-step]')].map(el=>{
  const [start,end]=el.dataset.step.split(' ').map(Number)
  return {el,start,end}
 }) : scene?[
  ['header',0,.29],['.phone',.21,.52],['.laptop',.37,.66],
  ['.mic',.49,.76],['.audio',.57,.83],['.orbit',.68,.91],['strong',.8,1]
 ].map(([selector,start,end])=>({el:scene.querySelector(selector),start,end})):[]
 function converge(){
  if(!scene)return
  const {top,height}=scene.getBoundingClientRect()
  // Completar las capas cuando el bloque ya cabe entero en pantalla.
  const travel=scene.matches('.model') ? reader.clientHeight+height*.10 : Math.min(height,reader.clientHeight)
  const progress=(reader.clientHeight-top)/travel
  for(const {el,start,end} of steps){
   const t=reduced.matches||compact.matches?1:Math.min(1,Math.max(0,(progress-start)/(end-start)))
   const show=t*t*(3-2*t)
   if(el.style.getPropertyValue('--show')!==String(show)){
    el.style.setProperty('--show',show)
    el.style.setProperty('--rest',1-show)
   }
  }
 }
 let frame
 function update(){
  frame=null
  converge()
  for(const layer of layers){
   const {top,height}=layer.parentElement.getBoundingClientRect()
   const offset=layer.closest(".portrait")?(reader.clientHeight-height)/2-top:-Math.abs(top)
   layer.style.translate=reduced.matches?'none': '0 '+Math.max(-32,Math.min(32,offset*.07))+'px'
  }
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update)}
 reader.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',queue)
 reduced.addEventListener('change',queue)
 update()
 dialog.addEventListener('close',restore)
 function restore(){
  if(dialog.open)return
  dialog.removeEventListener('close',restore)
  cancelAnimationFrame(frame)
  window.removeEventListener('resize',queue)
  reduced.removeEventListener('change',queue)
  reveal.disconnect()
  dialog.classList.remove('story')
  dialog.removeAttribute('aria-label')
  dialog.setAttribute('aria-labelledby',previous.id)
  dialog.replaceChildren(placeholder)
 }
}
