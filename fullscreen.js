const control=document.getElementById('full')
const root=document.documentElement
const supported=document.fullscreenEnabled ?? document.webkitFullscreenEnabled
const active=()=>document.fullscreenElement || document.webkitFullscreenElement

export function addFullscreen(container){
 if(!supported)return
 const button=control.cloneNode(true)
 button.removeAttribute('id')
 container.append(button)
}
function sync(){
 const label=active()?'Salir de pantalla completa':'Pantalla completa'
 for(const button of document.querySelectorAll('.fullscreen')){
  button.title=label
  button.setAttribute('aria-label',label)
  button.querySelector('span').textContent=label
  button.querySelector('path').setAttribute('d',active()
   ?'M2 7H7V2 M13 2V7H18 M18 13H13V18 M7 18V13H2'
   :'M2 7V2H7 M13 2H18V7 M18 13V18H13 M7 18H2V13')
 }
}
if(supported){
 document.querySelectorAll('.campaign').forEach(addFullscreen)
 document.addEventListener('fullscreenchange',sync)
 document.addEventListener('webkitfullscreenchange',sync)
 document.addEventListener('click',async event=>{
  const button=event.target.closest('.fullscreen')
  if(!button)return
  try{
   if(active())await (document.exitFullscreen || document.webkitExitFullscreen).call(document)
   else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root)
   sync()
   if(button===control)button.blur()
  }catch{
   alert('El navegador no permitió cambiar el modo de pantalla. Usa la opción de pantalla completa de su menú.')
  }
 })
 sync()
}else control.remove()
