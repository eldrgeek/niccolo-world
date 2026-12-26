'use strict';
// Shared pointer input for the atlas canvas and the illustrated lock chart.
// Coordinates are CSS pixels relative to the image, independent of screen density.
function mapGestures(canvas,{zoomAt,pan,minimum,maximum,scaleNow,inside=()=>true,
  hit=()=>null,onPin=()=>{},hover=()=>{}}) {
  const touches=new Map();
  let drag;
  function local(e){
    const r=canvas.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  function pinch(){
    const [a,b]=touches.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  canvas.onwheel=e=>{
    if(!e.deltaY||e.metaKey)return;
    const pt=local(e);
    if(!inside(pt))return;
    const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?canvas.clientHeight:1);
    // Browsers report a trackpad pinch as a Ctrl-wheel gesture.
    const k=Math.exp(Math.max(-.67,Math.min(.67,-dy*(e.ctrlKey ? .01 : .0028))));
    if(!e.ctrlKey && ((k<1&&scaleNow()<=minimum())||(k>1&&scaleNow()>=maximum())))return;
    e.preventDefault();
    zoomAt(k,pt);
  };
  // Safari reports trackpad pinches as gestures instead of wheel events.
  // Ignore those events on touch screens that already have two active fingers.
  let lastScale=1;
  canvas.addEventListener?.('gesturestart',e=>{
    lastScale=e.scale||1;
    e.preventDefault();
  },{passive:false});
  canvas.addEventListener?.('gesturechange',e=>{
    e.preventDefault();
    if(!touches.size&&e.scale>0){
      const pt=Number.isFinite(e.clientX)?local(e):{x:canvas.clientWidth/2,y:canvas.clientHeight/2};
      if(inside(pt))zoomAt(e.scale/lastScale,pt);
      lastScale=e.scale;
    }
  },{passive:false});
  canvas.ondblclick=e=>{
    if(hit(e))return;
    e.preventDefault();zoomAt(e.shiftKey ? .5 : 2,local(e));
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0||touches.size>=2)return;
    canvas.setPointerCapture(e.pointerId);
    const pt=local(e);
    touches.set(e.pointerId,pt);
    drag={...pt,moved:touches.size===2};
  };
  canvas.onpointermove=e=>{
    if(touches.has(e.pointerId)){
      const pt=local(e);
      if(touches.size===2){
        const before=pinch();
        touches.set(e.pointerId,pt);
        const after=pinch();
        if(before.span>4 && after.span>4)zoomAt(after.span/before.span,before,after);
        return;
      }
      touches.set(e.pointerId,pt);
      const dx=pt.x-drag.x,dy=pt.y-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)<4)return;
      drag={...pt,moved:true};pan(dx,dy);
    } else if(e.pointerType==='mouse'&&!touches.size){
      hover(hit(e)?.name||'');
    }
  };
  canvas.onpointerleave=()=>hover('');
  function release(e,cancelled){
    if(!touches.delete(e.pointerId))return;
    const name=!cancelled && !drag.moved && hit(e)?.name;
    // A lifted finger after a pinch must never be mistaken for a pin tap.
    drag=touches.size?{...touches.values().next().value,moved:true}:null;
    hover('');
    if(name)onPin(name);
  }
  canvas.onpointerup=e=>release(e,false);
  canvas.onpointercancel=canvas.onlostpointercapture=e=>release(e,true);
}
