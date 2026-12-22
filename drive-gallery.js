// El contenido del template se carga únicamente al entrar a Test Drive.
customElements.define('drive-gallery',class extends HTMLElement {
 connectedCallback(){
  const frames=[...this.querySelectorAll('figure')]
  const stops=[...this.querySelectorAll('nav button')]
  const windowView=this.querySelector('.panorama')
  const [back,next]=windowView.querySelectorAll('button')
  let current=0
  const select=index=>{
   current=Math.max(0,Math.min(index,frames.length-1))
   this.style.setProperty('--offset',-100*current+'%')
   this.style.setProperty('--progress',current/(frames.length-1))
   frames.forEach((frame,i)=>{
    frame.setAttribute('aria-hidden',i!==current)
    stops[i].setAttribute('aria-current',i===current?'step':'false')
   })
   back.setAttribute('aria-disabled',current===0)
   next.setAttribute('aria-disabled',current===frames.length-1)
  }
  select(0)
  back.onclick=()=>select(current-1)
  next.onclick=()=>select(current+1)
  stops.forEach((stop,i)=>stop.onclick=()=>select(i))
  this.onkeydown=e=>{
   if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   select(current+(e.key==='ArrowLeft'?-1:1))
   if(stops.includes(e.target))stops[current].focus({preventScroll:true})
  }
  // El navegador mantiene el desplazamiento vertical y el zoom.
  let start
  windowView.onpointerdown=e=>{
   if(!e.isPrimary||e.target.closest('button'))return
   this.focus({preventScroll:true})
   start=e
   windowView.setPointerCapture(e.pointerId)
  }
  windowView.onpointercancel=()=>{start=null}
  windowView.onpointerup=e=>{
   if(start?.pointerId!==e.pointerId)return
   const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
   start=null
   if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.3))select(current-Math.sign(dx))
  }
 }
})
