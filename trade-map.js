'use strict';
// Regional equirectangular chart. The local standard parallel keeps each itinerary in proportion.
function tradeMap(canvas, labels) {
  const ctx=canvas.getContext('2d');
  const land=coastline.map(ring=>{
    let x=0,y=0;
    const points=[];
    for(let i=0;i<ring.length;i+=2) points.push([(x+=ring[i])/1000,(y+=ring[i+1])/1000]);
    return points;
  });
  let w,h,stops,regions,active,mid,ratio,scale,zoom=1,dx=0,dy=0;
  const point=([lon,lat])=>[w/2+dx+(lon-mid[0])*scale*zoom*ratio,h/2+dy-(lat-mid[1])*scale*zoom];
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

  function fit(){
    if(!stops||!canvas.clientWidth)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    const dpi=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
    ctx.setTransform(dpi,0,0,dpi,0,0);
    const path=stops.flatMap(s=>[...(s.via||[]),s.at]);
    const bounds=axis=>{
      const values=path.map(p=>p[axis]);
      return [Math.min(...values),Math.max(...values)];
    };
    const [west,east]=bounds(0), [south,north]=bounds(1);
    mid=[(west+east)/2,(north+south)/2];
    ratio=Math.cos(mid[1]*Math.PI/180);
    scale=Math.min((w-106)/((east-west)*ratio),(h-106)/(north-south));
    dx=dy=0;zoom=1;
    draw();
  }
  function line(points){
    ctx.beginPath();
    points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));
    ctx.stroke();
  }
  function draw(){
    if(!w || !stops)return;
    ctx.fillStyle='#174657';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ddc99c';ctx.strokeStyle='#a89268';ctx.lineWidth=1;
    ctx.beginPath();
    for(const ring of land){
      ring.forEach((p,i)=>i?ctx.lineTo(...point(p)):ctx.moveTo(...point(p)));
      ctx.closePath();
    }
    ctx.fill();ctx.stroke();
    ctx.strokeStyle='#081e2824';
    const unit=Math.pow(2,Math.round(Math.log2(80/(scale*zoom))));
    const [x,y]=point([0,0]);
    for(let i=x%(unit*scale*zoom*ratio);i<w;i+=unit*scale*zoom*ratio)line([[i,0],[i,h]]);
    for(let j=y%(unit*scale*zoom);j<h;j+=unit*scale*zoom)line([[0,j],[w,j]]);
    ctx.lineJoin='round';
    stops.slice(1).forEach((s,i)=>{
      const path=[stops[i].at,...(s.via||[]),s.at].map(point);
      ctx.setLineDash(s.inferred?[6,5]:[]);
      ctx.strokeStyle='#381c19';ctx.lineWidth=4;line(path);
      ctx.strokeStyle=i<active?'#ffc35d':'#f5f0dc';ctx.lineWidth=2;line(path);
    });
    ctx.setLineDash([]);
    // Nearby ports and mines can be a few pixels apart at voyage scale.
    const taken=[];
    stops.forEach((s,i)=>{
      const b=labels.children[i], [x,y]=point(s.at);
      b.hidden=x<0||y<0||x>w||y>h;
      if(b.hidden)return;
      const a=b.offsetWidth/2, c=b.offsetHeight/2;
      let rect;
      for(const [mx,my] of [[0,1],[0,-1],[1,0],[-1,0],[-1,-1],[1,1],[0,2],[0,-2]]){
        const u=clamp(x+mx*(a+19),a+4,w-a-4), v=clamp(y+my*(c+20),c+4,h-c-4);
        rect={u,v,a,c};
        if(!taken.some(t=>Math.abs(t.u-u)<t.a+a+5&&Math.abs(t.v-v)<t.c+c+5)
          && !stops.some(p=>{const [px,py]=point(p.at);return Math.abs(px-u)<a+6&&Math.abs(py-v)<c+6;}))break;
      }
      taken.push(rect);
      b.style.left=rect.u+'px';b.style.top=rect.v+'px';
      ctx.strokeStyle='#092735';ctx.lineWidth=1.5;line([[x,y],[rect.u,rect.v]]);
    });
    // A few regional names retain context without projecting modern state borders.
    ctx.save();
    ctx.textAlign='center';
    for(const [text,lon,lat,water] of regions){
      const [u,v]=point([lon,lat]);
      ctx.font=(water?'italic ':'')+(w<480?'12':'16')+'px Georgia,serif';
      const a=ctx.measureText(text).width/2;
      if(!taken.some(t=>Math.abs(t.u-u)<t.a+a+7&&Math.abs(t.v-v+4)<t.c+12) && u>a+8 && u<w-a-8 && v>20 && v<h-10){
        ctx.fillStyle=water?'#cde6e4':'#6a4c2e';
        ctx.fillText(text,u,v);
      }
    }
    ctx.translate(25,34);
    ctx.fillStyle='#0a2633';ctx.strokeStyle='#f5dda9';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(7,10);ctx.lineTo(0,6);ctx.lineTo(-7,10);ctx.closePath();
    ctx.fill();ctx.stroke();
    ctx.font='bold 12px Georgia,serif';ctx.strokeStyle='#0a2633';ctx.lineWidth=2;ctx.strokeText('N',0,-17);
    ctx.fillStyle='#f5dda9';ctx.fillText('N',0,-17);
    ctx.restore();
    for(const i of [...stops.keys(),active]){
      const [x,y]=point(stops[i].at);
      ctx.beginPath();ctx.arc(x,y,i===active?7:4,0,Math.PI*2);
      ctx.lineWidth=2;ctx.strokeStyle='#092735';ctx.fillStyle=i===active?'#ffb437':'#fff1d3';ctx.fill();ctx.stroke();
    }
  }
  function pan(x,y){
    dx=clamp(dx+x,-w*zoom/2,w*zoom/2);dy=clamp(dy+y,-h*zoom/2,h*zoom/2);draw();
  }
  function zoomAt(k,p={x:w/2,y:h/2},after=p){
    const target=clamp(zoom*k,1,128);
    k=target/zoom;zoom=target;
    if(zoom===1)return fit();
    pan((p.x-w/2-dx)*(1-k)+after.x-p.x,(p.y-h/2-dy)*(1-k)+after.y-p.y);
  }
  mapGestures(canvas,{pan,zoomAt,minimum:()=>1,maximum:()=>128,scaleNow:()=>zoom});
  canvas.onkeydown=e=>{
    const action={ArrowLeft:()=>pan(40,0),ArrowRight:()=>pan(-40,0),ArrowUp:()=>pan(0,40),ArrowDown:()=>pan(0,-40),
      '+':()=>zoomAt(1.6),'=':()=>zoomAt(1.6),'-':()=>zoomAt(.625),Home:fit}[e.key];
    if(action){e.preventDefault();action();}
  };
  new ResizeObserver(fit).observe(canvas);
  return {fit,zoomAt,show(list,i,places){
    regions=places;
    const changed=stops!==list;
    stops=list;active=i;
    if(changed||!w)return fit();
    if(zoom>1||dx||dy){const [x,y]=point(stops[i].at);pan(w/2-x,h/2-y);}
    else draw();
  }};
}
