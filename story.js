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
 for(const button of dialog.querySelectorAll('[data-exit]'))button.onclick=()=>dialog.close()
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
 let frame
 function update(){
  frame=null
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
 dialog.addEventListener('close',()=>{
  cancelAnimationFrame(frame)
  window.removeEventListener('resize',queue)
  reduced.removeEventListener('change',queue)
  reveal.disconnect()
  dialog.classList.remove('story')
  dialog.removeAttribute('aria-label')
  dialog.setAttribute('aria-labelledby',previous.id)
  dialog.replaceChildren(placeholder)
 },{once:true})
}
