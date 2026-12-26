'use strict';
// Scale the original artwork in its own coordinate system, so route markers
// and the changing positions of a dispatch remain attached to the drawing.
function lockChart(get) {
  const map=get('map'), slider=get('lockZoom');
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  let cx=320,cy=255,scale=1;
  function render(){
    const halfW=320/scale,halfH=255/scale;
    cx=clamp(cx,halfW,640-halfW);
    cy=clamp(cy,halfH,510-halfH);
    map.setAttribute('viewBox',[cx-halfW,cy-halfH,2*halfW,2*halfH].join(' '));
    const level=Number(scale.toFixed(1))+'×';
    slider.value=scale;
    slider.setAttribute('aria-valuetext',level);
    get('lockLevel').textContent=level;
    get('lockOut').disabled=scale<=1;
    get('lockIn').disabled=scale>=8;
  }
  function zoomAt(k,from,to=from) {
    if(!Number.isFinite(k)||k<=0)return;
    const next=clamp(scale*k,1,8);
    const w=map.clientWidth,h=map.clientHeight;
    const units=Math.max(640/w,510/h);
    if(from&&w&&h){
      cx+=units*((from.x-w/2)/scale-(to.x-w/2)/next);
      cy+=units*((from.y-h/2)/scale-(to.y-h/2)/next);
    }
    scale=next;render();
  }
  const pan=(dx,dy)=>zoomAt(1,{x:0,y:0},{x:dx,y:dy});
  const reset=()=>{scale=1;render();};
  mapGestures(map,{zoomAt,pan,minimum:()=>1,maximum:()=>8,scaleNow:()=>scale});
  get('lockIn').onclick=()=>zoomAt(1.5);
  get('lockOut').onclick=()=>zoomAt(1/1.5);
  get('lockReset').onclick=reset;
  slider.oninput=()=>zoomAt(Number(slider.value)/scale);
  map.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const direction={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];
    if(direction)pan(...direction);
    else if(e.key==='Home')reset();
    else if(['+','=','-'].includes(e.key))zoomAt(e.key==='-'?1/1.5:1.5);
    else return;
    e.preventDefault();
  };
  render();
  return {focus(x,y){cx=x;cy=y;render();},reset};
}
const lockView=lockChart(id=>document.getElementById(id));
