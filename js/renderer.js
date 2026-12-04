// Static UML SVG renderer. Coordinates are node centers.
const NS = 'http://www.w3.org/2000/svg';
export function renderDiagram(diagram, svg) {
  svg.replaceChildren();
  const el = (tag, attrs={}, parent=svg, text) => {
    const e=document.createElementNS(NS,tag);
    for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
    if(text!==undefined)e.textContent=text;
    parent.append(e); return e;
  };
  const nodes=diagram.nodes.map(n=>({...n}));
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const lanes=diagram.lanes||[];
  const lines=n=>String(n.label||'').match(/.{1,22}(?:\s|$)|.{1,22}/gu)||[''];
  for(const n of nodes){
    const small=['initial','final','activityFinal','flowFinal'].includes(n.type);
    const diamond=['decision','merge'].includes(n.type);
    const bar=['fork','join'].includes(n.type);
    n.w=n.width??(small?26:diamond?40:bar?140:Math.max(140,...lines(n).map(t=>t.length*8+24)));
    n.h=n.height??(small?26:diamond?40:bar?8:Math.max(48,lines(n).length*18+20));
  }
  // Swimlane coordinates are a simple display fallback, not optimized layout.
  const laneWidth=Math.max(240,...nodes.map(n=>n.w+40));
  if(lanes.length)for(const n of nodes)if(lanes.includes(n.lane))n.x=80+laneWidth*(lanes.indexOf(n.lane)+0.5);
  const minX=Math.min(0,...nodes.map(n=>n.x-n.w/2-45));
  const minY=Math.min(0,...nodes.map(n=>n.y-n.h/2-45));
  const maxX=Math.max(400,80+laneWidth*lanes.length,...nodes.map(n=>n.x+n.w/2+65));
  const maxY=Math.max(150,...nodes.map(n=>n.y+n.h/2+45));
  svg.setAttribute('viewBox',`${minX} ${minY} ${maxX-minX} ${maxY-minY}`);
  svg.setAttribute('height',maxY-minY); svg.setAttribute('role','img');
  el('title',{},svg,'UML Activity Diagram');
  el('rect',{x:minX,y:minY,width:maxX-minX,height:maxY-minY,fill:'white'});
  const defs=el('defs'); const marker=el('marker',{id:'ad-arrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'},defs);
  el('path',{d:'M1 1 L9 5 L1 9',fill:'none',stroke:'black','stroke-width':1.3},marker);
  const g=el('g',{'font-family':'Arial, sans-serif','font-size':14,stroke:'black','stroke-width':1.5,fill:'white'});
  const label=(x,y,t,p=g,attrs={})=>el('text',{x,y,fill:'black',stroke:'none','text-anchor':'middle',...attrs},p,t);
  lanes.forEach((lane,i)=>{const x=80+i*laneWidth;el('rect',{x,y:minY+4,width:laneWidth,height:maxY-minY-8,fill:'none'},g);el('path',{d:`M${x} ${minY+34}h${laneWidth}`},g);label(x+laneWidth/2,minY+24,lane);});
  for(const r of diagram.regions||[]){el('rect',{x:r.x,y:r.y,width:r.width,height:r.height,rx:12,fill:'none','stroke-dasharray':'7 5'},g);label(r.x+12,r.y+18,r.label||'',g,{'text-anchor':'start'});}
  function anchor(n,dx,dy){
    if(!dx&&!dy)return [n.x,n.y+n.h/2];
    let k;
    if(['initial','final','activityFinal','flowFinal'].includes(n.type))k=n.w/2/Math.hypot(dx,dy);
    else if(['decision','merge'].includes(n.type))k=1/(Math.abs(dx)/(n.w/2)+Math.abs(dy)/(n.h/2));
    else k=1/Math.max(Math.abs(dx)/(n.w/2),Math.abs(dy)/(n.h/2));
    return [n.x+dx*k,n.y+dy*k];
  }
  for(const e of diagram.edges){const a=byId.get(e.from),b=byId.get(e.to);if(!a||!b)throw Error('Unknown edge endpoint');
    let pts=e.points?.length?[anchor(a,e.points[0].x-a.x,e.points[0].y-a.y),...e.points.map(p=>[p.x,p.y]),anchor(b,e.points.at(-1).x-b.x,e.points.at(-1).y-b.y)]:[anchor(a,b.x-a.x,b.y-a.y),anchor(b,a.x-b.x,a.y-b.y)];
    if(a===b)pts=[[a.x+a.w/2,a.y],[a.x+a.w/2+30,a.y],[a.x+a.w/2+30,a.y-40],[a.x,a.y-40],[a.x,a.y-a.h/2]];
    el('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none','marker-end':'url(#ad-arrow)'},g);
    if(e.label){const p=pts[0],q=pts[1];label((p[0]+q[0])/2+10,(p[1]+q[1])/2-7,`[${String(e.label).replace(/^\[|\]$/g,'')}]`,g,{'paint-order':'stroke',stroke:'white','stroke-width':5});}
  }
  for(const n of nodes){const {x,y,w,h,type}=n;const p=el('g',{'data-node-id':n.id},g);const rect=(attrs={})=>el('rect',{x:x-w/2,y:y-h/2,width:w,height:h,...attrs},p);
    const circle=(r,fill='white')=>el('circle',{cx:x,cy:y,r,fill},p);
    if(type==='initial')circle(w/2,'black');
    else if(['final','activityFinal','flowFinal'].includes(type)){circle(w/2);if(type==='flowFinal')el('path',{d:`M${x-8} ${y-8}l16 16m0 -16l-16 16`},p);else circle(w/2-5,'black');}
    else if(['decision','merge'].includes(type))el('polygon',{points:`${x},${y-h/2} ${x+w/2},${y} ${x},${y+h/2} ${x-w/2},${y}`},p);
    else if(['fork','join'].includes(type)){rect({fill:'black'});if(n.condition)label(x,y-12,`{joinSpec = ${n.condition}}`,p);}
    else {if(type==='accept')el('polygon',{points:`${x-w/2},${y-h/2} ${x+w/2},${y-h/2} ${x+w/2},${y+h/2} ${x-w/2},${y+h/2} ${x-w/2+15},${y}`},p);else if(type==='sendSignal')el('polygon',{points:`${x-w/2},${y-h/2} ${x+w/2-15},${y-h/2} ${x+w/2},${y} ${x+w/2-15},${y+h/2} ${x-w/2},${y+h/2}`},p);else rect({rx:['object','buffer','dataStore'].includes(type)?0:12});
      const ls=lines(n);ls.forEach((t,i)=>label(x,y+5+(i-(ls.length-1)/2)*18,t.trim(),p));
      for(const pin of n.pins||[]){const px=pin.x??x,py=pin.y??(y+(pin.direction==='out'?h/2:-h/2));el('rect',{x:px-5,y:py-5,width:10,height:10},p);if(pin.label)label(px+9,py-8,pin.label,p,{'text-anchor':'start','font-size':11});}
    }
  }
  return svg;
}
