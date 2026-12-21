// Coordenadas del mapa escalado a 1000 unidades de ancho.
export const stations = [
 ['Taller de servicio',298,155,'service'],
 ['Vitrina de lanzamientos',512,129,'show'],
 ['Pabellón cultural coreano',718,157,'culture'],
 ['Test Drive',797,253,'track'],
 ['Centro de contenidos',603,415,'studio'],
 ['Arena de experiencias',411,415,'arena'],
 ['Concesionario',268,274,'dealer']
]
const nodes=[]
function node(x,y){
 const p={x,y,links:[]}
 nodes.push(p)
 return p
}
const distance=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y)
function road(...points){
 let last
 for(const point of points){
  const p=Array.isArray(point)?node(...point):point
  if(last){last.links.push(p);p.links.push(last)}
  last=p
 }
}
const south=node(506,329), east=node(658,262), west=node(355,262)
const ne=node(611,207), nw=node(403,206), north=node(512,184)
const se=node(635,302), sw=node(377,301)
const fork=node(505,514), start=node(505,476)
const nodeJoin=node(432,195), secondJoin=node(586,196)
const stops={
 arena:node(506,391),studio:node(506,444),dealer:node(321,315),
 service:node(362,182),show:north,culture:node(659,185),track:east
}
road(south,[460,326],[417,317],sw,[361,283],west,[362,240],[379,221],nw,
 nodeJoin,[468,187],north,[553,187],secondJoin,ne,[637,223],[653,244],east,
 [653,284],se,[598,317],[556,326],south)
road(south,stops.arena,stops.studio,start,fork)
road(fork,[449,518],[389,532],[354,545],[336,558])
road(fork,[569,518],[632,532],[673,545],[695,558])
road(sw,stops.dealer,[290,321])
road(nw,stops.service,[336,170])
road(nodeJoin,[437,185],[431,164],[413,149],[386,136])
road(north,[514,162])
road(ne,stops.culture,[694,180])
road(secondJoin,[589,183],[598,158],[616,142],[643,131])
road(se,[678,309],[700,315])
// Dijkstra desde cada destino. En mitad de un tramo se evalúan ambos extremos.
function distances(goal){
 const cost=new Map([[goal,0]])
 const pending=new Set(nodes)
 while(pending.size){
  const p=[...pending].reduce((a,b)=>(cost.get(a)??Infinity)<(cost.get(b)??Infinity)?a:b)
  pending.delete(p)
  for(const q of p.links){
   const d=cost.get(p)+distance(p,q)
   if(d<(cost.get(q)??Infinity)) cost.set(q,d)
  }
 }
 return cost
}
const costs=stations.map(s=>distances(stops[s[3]]))
export function driver(){
 let a=start,b=start
 const car={x:start.x,y:start.y,heading:0}
 function options(){return a===b?a.links:[a,b]}
 function move(amount,dx,dy,target){
  const cost=costs[target]
  while(amount>0){
   let next, best=cost?-Infinity:0.12
   for(const p of options()){
    const d=distance(car,p)
    const score=cost? -cost.get(p)-d : ((p.x-car.x)*dx+(p.y-car.y)*dy)/d
    if(score>best){best=score;next=p}
   }
   if(!next) break
   const d=distance(car,next)
   const x=(next.x-car.x)/d,y=(next.y-car.y)/d
   car.heading=Math.atan2(x,-y)*4/Math.PI
   if(amount<d){
    if(a===b)b=next
    car.x+=x*amount;car.y+=y*amount
    break
   }
   a=b=next
   car.x=a.x;car.y=a.y
   amount-=d
   if(cost?.get(a)===0)return true
  }
  return false
 }
 function remaining(i){
  return Math.min(...options().map(p=>distance(car,p)+costs[i].get(p)),a===b?costs[i].get(a):Infinity)
 }
 return {car,move,remaining}
}
