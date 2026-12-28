import {setupTour} from './recorrido.js'
import {present} from './story.js'
import {stations,driver} from './roads.js'
const $=s=>document.querySelector(s)
const {car,remaining,move}=driver()
const dialog=$('dialog')
const visited=new Set()
const storage='hyundai-world-v01'
try{for(const id of JSON.parse(localStorage.getItem(storage)||'[]'))visited.add(id)}catch{}
let target=null,speed=0,near=-1,angle=0,last=performance.now()
const keys=new Set()
const paused=setupTour(()=>{keys.clear();speed=0})
const sprites='n ne e se s sw w nw'.split(' ').map(dir=>{
 const img=new Image()
 img.src='assets/sprites/tucson-'+dir+'.png'
 img.alt=''
 $('#car').append(img)
 return img
})
function position(el,x,y){
 el.style.left=x/10+'%'
 el.style.top=y*167.2/941+'%'
}
const pins=stations.map(([name,x,y],i)=>{
 const button=document.createElement('button')
 button.className='pin'
 button.innerHTML='<i></i><span>'+name+'</span>'
 button.setAttribute('aria-label',name)
 position(button,x,y)
 button.onclick=()=>{
  button.blur()
  keys.clear()
  target=i
  if(remaining(i)<1)openStation(i)
 }
 $('main').append(button)
 return button
})
function progress(){
 pins.forEach((pin,i)=>pin.classList.toggle('done',visited.has(i)))
 $('#count').textContent=visited.size+' / 7 estaciones exploradas'
 $('#bars').innerHTML=stations.map((_,i)=>i<visited.size?'<i class="lit"></i>':'<i></i>').join('')
}
function openStation(i){
 target=null
 speed=0
 keys.clear()
 visited.add(i)
 try{localStorage.setItem(storage,JSON.stringify([...visited]))}catch{}
 progress()
 const template=document.getElementById(stations[i][3])
 if(template)return present(dialog,template)
 $('#title').textContent=stations[i][0]
 dialog.showModal()
}
const controls=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD']
window.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.repeat){e.preventDefault();return}
 if(paused()||dialog.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(controls.includes(e.code)){
  e.preventDefault()
  keys.add(e.code)
  target=null
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
 }else if(e.key==='Enter'&&!e.repeat&&near>=0&&document.activeElement===document.body){e.preventDefault();openStation(near)}
 else if(e.key==='Escape')target=null
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{keys.clear();speed=0})
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
const held=(a,b)=>keys.has(a)||keys.has(b)
let dx=0,dy=0
function frame(now){
 const dt=Math.min(.05,(now-last)/1000)
 last=now
 if(!dialog.open&&!paused()){
  const x=held('ArrowRight','KeyD')-held('ArrowLeft','KeyA')
  const y=held('ArrowDown','KeyS')-held('ArrowUp','KeyW')
  const length=Math.hypot(x,y)
  if(length){dx=x/length;dy=y/length}
  if(target!==null){
   dx=dy=0
   speed=Math.min(108,speed+240*dt,Math.sqrt(600*remaining(target))+4)
  }else speed=length?Math.min(84,speed+210*dt):Math.max(0,speed-360*dt)
  if(speed&&move(speed*dt,dx,dy,target))openStation(target)
  position($('#car'),car.x,car.y)
  const delta=(car.heading-angle+12)%8-4
  angle=(angle+Math.sign(delta)*Math.min(Math.abs(delta),dt*15)+8)%8
  sprites.forEach((img,i)=>img.style.opacity=Number(Math.round(angle)%8===i))
  near=stations.findIndex((_,i)=>remaining(i)<22)
  pins.forEach((pin,i)=>{
   const close=near===i&&target===null
   pin.classList.toggle('near',close)
   pin.classList.toggle('going',target===i)
   const label=stations[i][0]+(close?'\nENTER · Explorar':'')
   if(pin.lastChild.textContent!==label)pin.lastChild.textContent=label
  })
 }
 requestAnimationFrame(frame)
}
progress()
position($("#car"),car.x,car.y)
sprites[0].style.opacity=1
frame(last)
