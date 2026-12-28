// Las portadas solo controlan la visibilidad y el foco. El mapa permanece montado.
export function setupTour(onPause){
 const city=document.querySelector('main')
 const footer=document.querySelector('footer')
 const welcome=document.querySelector('.welcome')
 const farewell=document.querySelector('.farewell')
 const finish=document.querySelector('#finish')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function setPaused(value){
  city.inert=footer.inert=value
  if(value)onPause()
 }
 async function returnToCity(screen){
  if(screen.classList.contains('leaving'))return
  screen.classList.add('leaving')
  if(!reduced.matches){
   const fade=screen.animate([{opacity:1},{opacity:0}],{delay:180,duration:470,easing:'ease-in-out'})
   await fade.finished
  }
  screen.hidden=true
  screen.classList.remove('leaving')
  setPaused(false)
  screen.querySelector('button').blur()
 }
 welcome.onkeydown=e=>{
  if(e.target===welcome&&e.key==='Enter')returnToCity(welcome)
 }
 welcome.querySelector('button').onclick=()=>returnToCity(welcome)
 finish.onclick=()=>{
  setPaused(true)
  farewell.hidden=false
  farewell.querySelector('button').focus({preventScroll:true})
 }
 farewell.querySelector('button').onclick=()=>returnToCity(farewell)
 farewell.onkeydown=e=>{
  if(e.key==='Escape')returnToCity(farewell)
 }
 return ()=>city.inert
}
