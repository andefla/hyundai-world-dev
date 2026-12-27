// Los componentes viven solo mientras está abierta su estación.
customElements.define('boutique-map',class extends HTMLElement {
 connectedCallback(){
  const details=this.querySelector('aside')
  const points=this.querySelectorAll('[data-info]')
  let active
  const select=point=>{
   if(active)active.setAttribute('aria-expanded','false')
   active=point
   details.hidden=!point
   if(!point)return
   point.setAttribute('aria-expanded','true')
   details.querySelector('b').textContent=point.getAttribute('aria-label')
   details.querySelector('span').textContent=point.dataset.info
   details.style.setProperty("--anchor",point.style.left)
  }
  for(const point of points){
   point.setAttribute('aria-expanded','false')
   point.onclick=()=>select(point===active?null:point)
  }
  this.querySelector('img').onclick=()=>select(null)
  details.querySelector('button').onclick=()=>{active?.focus({preventScroll:true});select(null)}
 }
})

customElements.define('festival-photos',class extends HTMLElement {
 connectedCallback(){
  const [group,panel]=this.querySelectorAll('img')
  const button=this.querySelector('button')
  button.onclick=()=>{
   const showPanel=this.classList.toggle('panel')
   group.setAttribute('aria-hidden',showPanel)
   panel.setAttribute('aria-hidden',!showPanel)
   button.textContent=showPanel?'← Ver grupo':'Ver panel →'
  }
 }
})

customElements.define('inspira-results',class extends HTMLElement {
 connectedCallback(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const numbers=[...this.querySelectorAll('b')].map(el=>{
   el.setAttribute('aria-label',el.textContent)
   const value=Number(el.textContent.replace('.',''))
   el.textContent='+0'
   return {el,value}
  })
  this.observer=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return
   this.observer.disconnect()
   const start=performance.now()
   const draw=now=>{
    const t=Math.max(0,Math.min(1,(now-start)/1150))
    for(const {el,value} of numbers){
     el.textContent='+'+Math.round(value*(1-(1-t)**3)).toLocaleString('es-CO')
    }
    if(t<1)this.frame=requestAnimationFrame(draw)
   }
   this.frame=requestAnimationFrame(draw)
  },{root:this.closest('.reader'),threshold:.12})
  this.observer.observe(this)
 }
 disconnectedCallback(){
  this.observer?.disconnect()
  cancelAnimationFrame(this.frame)
 }
})
