'use strict';
// Only the projection, graticule and spherical geometry come from D3.
// The flat chart and the globe share the same points and selection.
function createChart(canvas, places, onPin, onZoom=()=>{}, onExplore=()=>{}) {
  const ctx = canvas.getContext('2d'), geo = d3.geo;
  const rad = Math.PI / 180;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const wrap = x => ((x + 180) % 360 + 360) % 360 - 180;
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * rad / 2));
  const inverse = y => (Math.atan(Math.exp(y)) - Math.PI / 4) * 2 / rad;
  const point = name => [places[name].lon, places[name].lat];
  const land = {type:'MultiPolygon', coordinates:coastline.map(ring => {
    const pts = [];
    let x = 0, y = 0;
    for (let i = 0; i < ring.length; i += 2) {
      pts.push([(x += ring[i]) / 1000, (y += ring[i+1]) / 1000]);
    }
    return [pts];
  })};
  const grid = geo.graticule().step([15,15])();
  let width, height, radius, cx, cy, scale, flat = false, lon = 10, lat = 34;
  let events = [], selected, pins = [], animation, drawRequest, trace;
  let zoom = 1, fitted = false, manualZoom = false, mapScale = 1, hovered = '';
  // A log slider gives equal space to each doubling, from hemisphere to local detail.
  const minimum=()=>flat ? Math.max(70,width/(2*Math.PI)) : radius;
  const maximum=()=>flat ? 95000 : radius*256;
  const scaleNow=()=>flat ? mapScale : radius*zoom;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const names = () => trace || [...new Set(events.map(e=>e.place))];
  // A deterministic star field and stipple tile keep the paper still while the globe turns.
  let seed = 725;
  function rand() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  const stars = Array.from({length:700},()=>[rand(),rand(),rand()]);
  const paper = document.createElement('canvas');
  paper.width = paper.height = 160;
  const stipple = paper.getContext('2d');
  for(let i=0; i<12500; i++) {
    stipple.fillStyle = i % 2 ? '#4c311929' : '#fffffa32';
    stipple.fillRect(rand()*160,rand()*160,1.15,1.15);
  }
  const grain = ctx.createPattern(paper,'repeat');
  function disk(x,y,r) {
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
  }
  function brass() {
    for(const offset of [7,11,21,23]) {
      disk(cx,cy,radius+offset);
      ctx.strokeStyle = offset===7 ? '#ecc780ab' : '#dab27453';
      ctx.lineWidth = offset===21 ? 1.5 : .75;
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(cx,cy);
    for(let i=0;i<180;i++) {
      ctx.rotate(Math.PI/90);
      ctx.fillStyle=i%5 ? '#e6ca8c71':'#ecc787db';
      ctx.fillRect(-.5,radius+11,1,i%5?3:9);
    }
    ctx.restore();
  }
  function projection() {
    scale = scaleNow();
    const p = flat
      ? geo.mercator().center([0,lat]).rotate([-lon,0])
      : geo.orthographic().rotate([-lon,-lat]).clipAngle(90);
    return p.precision(.55).scale(scale).translate([cx,cy]).clipExtent([[0,0],[width,height]]);
  }
  function draw() {
    if(!selected || !width || !height) return;
    const project=projection(), path=geo.path().projection(project).context(ctx);
    const factor=scale/minimum();
    onZoom({factor,percent:clamp(100*Math.log(factor)/Math.log(maximum()/minimum()),0,100)});
    ctx.clearRect(0,0,width,height);
    ctx.save();
    if(!flat) {
      for(const [x,y,s] of stars) {
        ctx.fillStyle='rgba(242,221,174,'+(s*.45+.09)+')';
        ctx.fillRect(x*width,y*height,s*1.45+.35,s*1.45+.35);
      }
      if(zoom===1)brass();
      if(scale<Math.hypot(cx,cy)+40){
        disk(cx,cy,scale);
        ctx.shadowColor='#3cbcca66';
        ctx.shadowBlur=22;
        ctx.fillStyle='#193c46';
        ctx.fill();
        ctx.shadowBlur=0;
        ctx.clip();
      }
    }
    let light=ctx.createRadialGradient(cx*.72,cy*.55,0,cx,cy,flat?width:scale*1.1);
    light.addColorStop(0,'#347681');
    light.addColorStop(.65,'#185464');
    light.addColorStop(1,'#0c3447');
    ctx.fillStyle=light;
    ctx.fillRect(0,0,width,height);
    ctx.beginPath();
    path(land);
    let parchment=ctx.createLinearGradient(0,0,width*.5,height);
    parchment.addColorStop(0,'#e4d9ae');
    parchment.addColorStop(.47,'#d2ba84');
    parchment.addColorStop(1,'#ac8655');
    ctx.fillStyle=parchment;
    ctx.fill();
    ctx.fillStyle=grain;
    ctx.fill();
    ctx.lineWidth=1.15;
    ctx.strokeStyle='#f3de9c';
    ctx.stroke();
    ctx.beginPath();
    if(scale>900 && Math.abs(lat)<80 && Math.abs(lon)<160) {
      const step=scale>40000 ? .1 : scale>14000 ? .25 : scale>4800?1:scale>2100?2:5;
      const x=Math.min(120,width/scale/rad/(flat?1:Math.cos(lat*rad)))+step;
      const y=height/scale/rad+step;
      path(geo.graticule().extent([[lon-x,clamp(lat-y,-84,84)],[lon+x,clamp(lat+y,-84,84)]]).step([step,step])());
    } else path(grid);
    ctx.strokeStyle='#ebebc844';ctx.lineWidth=.7;ctx.stroke();
    if(!flat && scale*.45<Math.hypot(cx,cy)) {
      const shadow=ctx.createRadialGradient(cx,cy,scale*.45,cx,cy,scale);
      shadow.addColorStop(0,'#06272f00');shadow.addColorStop(.8,'#06192238');shadow.addColorStop(.987,'#03192394');shadow.addColorStop(1,'#eac98544');
      ctx.fillStyle=shadow;ctx.fillRect(0,0,width,height);
      disk(cx,cy,scale-.7);ctx.lineWidth=1.7;ctx.strokeStyle='#fae8a1bc';ctx.stroke();
    }
    // Draw paths as great-circle segments. Never bridge volume boundaries.
    function arc(a,b,ink,size,dashes) {
      if(a===b)return;
      ctx.beginPath();path({type:'LineString',coordinates:[point(a),point(b)]});
      ctx.setLineDash(dashes);ctx.lineWidth=size;ctx.strokeStyle=ink;ctx.stroke();
    }
    if(trace){
      arc(...trace,'#072534',4,[]); arc(...trace,'#fbe48f',2.7,[6,3]);
    } else {
      const multi=events[0].book!==events.at(-1).book;
      events.forEach((e,i)=>{
        const before=events[i-1];
        if(!before || before.book!==e.book)return;
        const active=e.book===selected.book;
        if(active||!multi)arc(before.place,e.place,'#72362690',1.6,[4,3]);
        else arc(before.place,e.place,'#65372c45',1,[]);
      });
      const i=events.indexOf(selected);
      const before=events[i-1];
      if(before?.book===selected.book){
        arc(before.place,selected.place,'#662819',3.4,[]);
        arc(before.place,selected.place,'#ffdd88',1.8,[6,4]);
      }
    }
    ctx.setLineDash([]);
    const priority = [hovered, ...trace||[], selected.place,'Timbuktu','Trebizond','Danzig','Westman Islands','Moscow','Venice','Edinburgh','Alexandria','Tabriz','Madeira','Famagusta','Taghaza','Oran','Scapa Flow','Bruges'];
    const rank=n=>priority.includes(n)?priority.indexOf(n):99;
    pins = [];
    for(const name of names().sort((a,b)=>rank(a)-rank(b))){
      const pos=point(name);
      if(!flat && geo.distance([lon,lat],pos)>Math.PI/2)continue;
      const [x,y]=project(pos);
      if(x<0||x>width||y<0||y>height)continue;
      if(pins.some(v=>Math.hypot(x-v.x,y-v.y)<(flat?8:10)) && !trace)continue;
      pins.push({name,x,y});
    }
    for(const {name,x,y} of pins.slice().reverse()) {
      const active=name===selected.place||name===hovered||!!trace;
      if(active) {
        disk(x,y,11);ctx.fillStyle='#ac3c29a6';ctx.fill();
        ctx.strokeStyle='#ffdb89';ctx.lineWidth=1.5;ctx.stroke();
      }
      disk(x,y,active?5.9:3.55);ctx.fillStyle=active?'#9b3225':'#122d39';ctx.fill();
      ctx.lineWidth=active?2:1.35;ctx.strokeStyle=active?'#fff4b7':'#ffe59d';ctx.stroke();
    }
    ctx.restore();
    // Keep labels clear of the bezel, controls and one another.
    const blocked = [[0,0,175,48],[width-126,0,126,48],[0,height-24,width,24]];
    const overlap = (a,b) => a[0]<b[0]+b[2] && a[0]+a[2]>b[0] && a[1]<b[1]+b[3] && a[1]+a[3]>b[1];
    for(const item of pins){
      const {name,x,y}=item;
      const focus=name===selected.place||name===hovered||!!trace;
      if(!focus&&blocked.length>(width<460?10:flat?23:15))continue;
      ctx.font=focus?'bold 16px Georgia,serif':'14px Georgia,serif';
      const w=ctx.measureText(name).width+14, h=focus?26:21;
      const choices=[[x+12,y-h/2],[x-12-w,y-h/2],[x-w/2,y-15-h],[x-w/2,y+14],
        [x+7,y-h-10],[x-w-7,y-h-10]];
      let rect=choices.map(([a,b])=>[a,b,w,h]).find(box=>box[0]>2&&box[0]+w<width-2&&box[1]>0&&box[1]+h<height &&
        !blocked.some(b=>overlap(box,b))&&!pins.some(p=>p!==item && overlap(box,[p.x-4,p.y-4,8,8])));
      if(!rect && focus) {
        // In a cluster give the active place priority over minor pins.
        rect=choices.map(([a,b])=>[a,b,w,h]).find(box=>box[0]>2&&box[0]+w<width-2&&box[1]>0&&box[1]+h<height&&!blocked.some(b=>overlap(box,b)));
      }
      if(!rect)continue;
      item.rect=rect;blocked.push(rect);
      ctx.fillStyle=focus?'#752f25':'#0a2832e8';
      ctx.beginPath();ctx.roundRect(...rect,3);ctx.fill();
      if(focus){ctx.strokeStyle='#ffdb91';ctx.lineWidth=1;ctx.stroke();}
      ctx.fillStyle=focus?'#fff3d3':'#ffefc6';
      ctx.textBaseline='middle';ctx.fillText(name,rect[0]+7,rect[1]+h/2+.5);
    }
    if(flat){
      ctx.strokeStyle='#dec28b66';ctx.strokeRect(.5,.5,width-1,height-1);
    }
  }
  function paint() {
    if(!drawRequest)drawRequest=requestAnimationFrame(()=>{drawRequest=null;draw();});
  }
  function fit(list) {
    const pts=list.map(point), xs=pts.map(p=>p[0]), ys=pts.map(p=>merc(p[1]));
    const left=Math.min(...xs),right=Math.max(...xs),top=Math.max(...ys),bottom=Math.min(...ys);
    lon=(left+right)/2;lat=inverse((top+bottom)/2);
    mapScale=clamp(Math.min((width-140)/Math.max(.002,(right-left)*rad),(height-144)/Math.max(.002,top-bottom)),minimum(),55000);
    fitted=true;
  }
  function reset() {
    cancelAnimationFrame(animation);
    zoom=1;manualZoom=false;hovered='';
    if(flat)fit(names());
    else { [lon,lat] = events[0]?.book===events.at(-1)?.book ? point(selected.place) : [10,34]; }
    paint();
  }
  function fly(name) {
    cancelAnimationFrame(animation);
    const [a,b]=point(name);
    if(reduced.matches){lon=a;lat=b;paint();return;}
    const start=performance.now(), u=lon, v=lat;
    function frame(now) {
      const t=clamp((now-start)/530,0,1), f=t*t*(3-2*t);
      lon=wrap(u+wrap(a-u)*f);lat=v+(b-v)*f;paint();
      if(t<1)animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
  }
  function resize(){
    const ratio=Math.min(2,window.devicePixelRatio||1);
    width=canvas.clientWidth;height=canvas.clientHeight;
    canvas.width=width*ratio;canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    cx=width/2;cy=height/2+(width<545?11:0);
    radius=Math.max(50,Math.min(width-58,height-(width<545?100:70))/2);
    if(flat&&fitted)fit(names());
    else if(flat)mapScale=clamp(mapScale,minimum(),maximum());
    paint();
  }
  function explore(){
    onExplore();
    cancelAnimationFrame(animation);
    hovered='';
    canvas.title='';
  }
  function setScale(value){
    const size=clamp(value,minimum(),maximum());
    if(flat)mapScale=size;
    else zoom=size/radius;
    fitted=false;manualZoom=true;
    paint();
  }
  // Keep a geographic point under the pointer, or under the moving midpoint
  // between two fingers. An orthographic globe requires a rotation as it grows.
  function zoomAt(k,from,to=from){
    if(!Number.isFinite(k)||k<=0||!width)return;
    explore();
    const old=scaleNow();
    const next=clamp(old*k,minimum(),maximum());
    if(flat) {
      lon=wrap(lon+((from.x-cx)/old-(to.x-cx)/next)/rad);
      lat=clamp(inverse(merc(lat)+(cy-from.y)/old-(cy-to.y)/next),-84,84);
    } else if(Math.hypot(from.x-cx,from.y-cy)<old){
      const anchor=projection().invert([from.x,from.y]);
      const x=(to.x-cx)/next, y=(cy-to.y)/next;
      if(x*x+y*y<1){
        const z=Math.sqrt(1-x*x-y*y);
        const offset=Math.atan2(y,z);
        const angle=Math.asin(clamp(Math.sin(anchor[1]*rad)/Math.hypot(y,z),-1,1));
        // There can be two rotations near a pole. Use the closest valid one.
        const options=[angle-offset,Math.PI-angle-offset,-Math.PI-angle-offset]
          .map(a=>a/rad).filter(a=>Math.abs(a)<=90);
        if(options.length){
          lat=options.sort((a,b)=>Math.abs(a-lat)-Math.abs(b-lat))[0];
          lon=wrap(anchor[0]-Math.atan2(x,z*Math.cos(lat*rad)-y*Math.sin(lat*rad))/rad);
        }
      }
    }
    setScale(next);
  }
  function magnify(k) {
    // On the initial overview, keep the selected stop in sight as the user
    // zooms in. After a pan, the centre of the view is the new focal point.
    const target=(!manualZoom&&!trace&&k>1)&&pins.find(p=>p.name===selected.place);
    if(target){[lon,lat]=point(selected.place);}
    zoomAt(k,{x:cx,y:cy});
  }
  function setZoom(percent) {
    const target=minimum()*(maximum()/minimum())**(clamp(percent,0,100)/100);
    magnify(target/scaleNow());
  }
  function focusPlace(){
    explore();
    [lon,lat]=point(selected.place);
    // At this scale the Sluis, Damme and Bruges markers separate clearly.
    setScale(Math.max(scaleNow(),Math.max(14000,radius*84)*(flat?Math.cos(lat*rad):1)));
  }
  function pan(dx,dy) {
    explore();
    const s=scaleNow();
    lon=wrap(lon-dx/s/rad);
    lat=flat ? clamp(inverse(merc(lat)+dy/s),-84,84) : clamp(lat+dy/s/rad,-89.9,89.9);
    fitted=false;manualZoom=true;paint();
  }
  function hit(e){
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    const dist=p=>Math.hypot(x-p.x,y-p.y);
    return pins.find(({rect:b})=>b&&x>b[0]&&x<b[0]+b[2]&&y>b[1]&&y<b[1]+b[3])
      || pins.filter(p=>dist(p)<14).sort((a,b)=>dist(a)-dist(b))[0];
  }
  mapGestures(canvas,{zoomAt,pan,minimum,maximum,scaleNow,hit,onPin,
    inside:pt=>flat||Math.hypot(pt.x-cx,pt.y-cy)<=scaleNow(),
    hover(name){
      if(name===hovered)return;
      hovered=name;canvas.style.cursor=name?'pointer':'grab';canvas.title=name;paint();
    }
  });
  canvas.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const direction={ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36]}[e.key];
    if(direction)pan(...direction);
    else if(e.key==='Home'){explore();reset();}
    else if(['+','=','-'].includes(e.key))magnify(e.key==='-'?1/1.6:1.6);
    else return;
    e.preventDefault();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  return {
    set(items,event,move=true) {
      const wasTrace=!!trace;
      trace=null; events=items; selected=event;hovered='';
      if(wasTrace||!move)reset();else {fitted=false;fly(event.place);}
    },
    map(isFlat,nearby=false,pair=null) {
      if(manualZoom && flat!==isFlat && !trace && !nearby && !pair){
        // Preserve the local scale near the centre when changing projection.
        const c=Math.max(.1,Math.cos(lat*rad));
        const equivalent=scaleNow()*(isFlat?c:1/c);
        flat=isFlat;
        if(flat)lat=clamp(lat,-84,84);
        cancelAnimationFrame(animation);
        setScale(equivalent);
        return;
      }
      flat=isFlat; trace=pair; reset();
      if(nearby) {
        const p=point(selected.place);
        const nearest=names().sort((a,b)=>geo.distance(p,point(a))-geo.distance(p,point(b))).slice(0,6);
        fit(nearest); setScale(Math.min(mapScale,24000));
      }
    },
    magnify,reset,setZoom,focusPlace
  };
}
