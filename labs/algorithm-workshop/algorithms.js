/* ============================================================
   The Algorithm Workshop — Algorithm Simulator & Flowchart engine
   ------------------------------------------------------------
   Each algorithm provides:
     - title, sub, desc
     - flowchart: { nodes:[{id,type,text,x,y,w,h}], edges:[{from,to,label?}] }
         types: terminal | io | process | decision
         each step references a node id to highlight
     - pseudo: array of code lines (HTML allowed for .kw/.cm spans)
     - defaultInput + parseInput()  -> produces the working data
     - run(data): returns an array of steps. Each step:
         { node, line, status, render(stageEl, state) , vars? }
       The engine stores a snapshot by calling render() fresh each time
       using the step's captured state (closures capture their own copy).
   A shared player drives play / step / back / reset / speed.
   ============================================================ */

(function(){
'use strict';

/* ---------------- small DOM helpers ---------------- */
const $ = (id)=>document.getElementById(id);
function el(tag, cls, html){ const e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; }
function svgEl(tag, attrs){ const e=document.createElementNS('http://www.w3.org/2000/svg',tag); for(const k in attrs) e.setAttribute(k,attrs[k]); return e; }

/* ---------------- flowchart renderer ---------------- */
function renderFlowchart(spec){
  // compute bounds (include any loop-back bus corridors and a left margin)
  let minX=0, maxX=0, maxY=0;
  spec.nodes.forEach(n=>{ maxX=Math.max(maxX,n.x+n.w); maxY=Math.max(maxY,n.y+n.h); minX=Math.min(minX,n.x); });
  (spec.edges||[]).forEach(e=>{ if(e.bus!=null){ maxX=Math.max(maxX,e.bus+10); minX=Math.min(minX,e.bus-10); } });
  const pad=24;
  const offX = minX<0 ? -minX+pad : pad;     // shift everything right if a bus goes negative
  const W=maxX+offX+pad, H=maxY+pad*1.4;
  const svg=svgEl('svg',{viewBox:`0 0 ${W} ${H}`, class:'flow-svg', width:W, preserveAspectRatio:'xMidYMin meet'});
  // arrow marker
  const defs=svgEl('defs');
  const marker=svgEl('marker',{id:'arrow',viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'7',markerHeight:'7',orient:'auto-start-reverse'});
  marker.appendChild(svgEl('path',{d:'M0,0 L10,5 L0,10 z', fill:'#0c1b2a'}));
  defs.appendChild(marker); svg.appendChild(defs);

  // everything drawn inside this group, shifted by the computed offset
  const root=svgEl('g',{transform:`translate(${offX},${pad})`});
  svg.appendChild(root);

  const nodeById={}; spec.nodes.forEach(n=>nodeById[n.id]=n);
  // port helpers: get an attachment point on a given side of a node
  function port(n, side){
    const cx=n.x+n.w/2, cy=n.y+n.h/2;
    if(side==='top')    return {x:cx,      y:n.y};
    if(side==='bottom') return {x:cx,      y:n.y+n.h};
    if(side==='left')   return {x:n.x,     y:cy};
    if(side==='right')  return {x:n.x+n.w, y:cy};
    return {x:cx,y:cy};
  }
  // edges first (behind nodes). Each edge may specify fromSide/toSide and an
  // optional `bus` x/y for the corridor used by loop-backs.
  spec.edges.forEach(e=>{
    const a=nodeById[e.from], b=nodeById[e.to];
    const fs=e.fromSide || 'bottom';
    const ts=e.toSide   || 'top';
    const p1=port(a,fs), p2=port(b,ts);
    let d, labelPos;

    if(e.bus!=null && (fs==='left'||fs==='right')){
      // loop-back / side corridor: go out the side to a vertical bus line, then to target side
      const busX=e.bus;
      d=`M ${p1.x} ${p1.y} H ${busX} V ${p2.y} H ${p2.x}`;
      labelPos={x:busX+6, y:(p1.y+p2.y)/2};
    } else if(e.bus!=null && (fs==='bottom'||fs==='top')){
      // horizontal corridor at height = bus
      const busY=e.bus;
      d=`M ${p1.x} ${p1.y} V ${busY} H ${p2.x} V ${p2.y}`;
      labelPos={x:(p1.x+p2.x)/2, y:busY-5};
    } else if(fs==='right' || fs==='left'){
      // leave horizontally, simple L into target top, or straight across
      if(Math.abs(p1.y-p2.y)<2){ d=`M ${p1.x} ${p1.y} H ${p2.x}`; labelPos={x:(p1.x+p2.x)/2,y:p1.y-5}; }
      else { d=`M ${p1.x} ${p1.y} H ${(p1.x+p2.x)/2} V ${p2.y} H ${p2.x}`; labelPos={x:p1.x+(p2.x-p1.x)*0.25,y:p1.y-5}; }
    } else {
      // vertical: straight down, or step if x differs
      if(Math.abs(p1.x-p2.x)<2){ d=`M ${p1.x} ${p1.y} V ${p2.y}`; labelPos={x:p1.x+8,y:(p1.y+p2.y)/2}; }
      else { const midY=(p1.y+p2.y)/2; d=`M ${p1.x} ${p1.y} V ${midY} H ${p2.x} V ${p2.y}`; labelPos={x:(p1.x+p2.x)/2+8,y:midY-4}; }
    }
    root.appendChild(svgEl('path',{d, class:'flow-edge'}));
    if(e.label){
      const lp=e.labelPos || labelPos;
      const t=svgEl('text',{x:lp.x, y:lp.y, class:'flow-edge-label'}); t.textContent=e.label;
      root.appendChild(t);
    }
  });
  // nodes
  spec.nodes.forEach(n=>{
    const g=svgEl('g',{class:`flow-node flow-${n.type}`, 'data-node':n.id});
    let shape;
    if(n.type==='decision'){
      const cx=n.x+n.w/2, cy=n.y+n.h/2;
      shape=svgEl('polygon',{class:'fn-shape', points:`${cx},${n.y} ${n.x+n.w},${cy} ${cx},${n.y+n.h} ${n.x},${cy}`});
    } else if(n.type==='terminal'){
      shape=svgEl('rect',{class:'fn-shape', x:n.x, y:n.y, width:n.w, height:n.h, rx:n.h/2, ry:n.h/2});
    } else if(n.type==='io'){
      const sk=10;
      shape=svgEl('polygon',{class:'fn-shape', points:`${n.x+sk},${n.y} ${n.x+n.w},${n.y} ${n.x+n.w-sk},${n.y+n.h} ${n.x},${n.y+n.h}`});
    } else {
      shape=svgEl('rect',{class:'fn-shape', x:n.x, y:n.y, width:n.w, height:n.h, rx:4});
    }
    g.appendChild(shape);
    // wrapped text
    const lines=String(n.text).split('\n');
    const lh=13, startY=n.y+n.h/2 - (lines.length-1)*lh/2 + 4;
    lines.forEach((ln,i)=>{
      const t=svgEl('text',{x:n.x+n.w/2, y:startY+i*lh, 'text-anchor':'middle'}); t.textContent=ln;
      g.appendChild(t);
    });
    root.appendChild(g);
  });
  return svg;
}
function litNode(svg, id){
  svg.querySelectorAll('.flow-node').forEach(n=>n.classList.remove('lit'));
  if(id){ const n=svg.querySelector(`[data-node="${id}"]`); if(n) n.classList.add('lit'); }
}

/* ---------------- pseudocode renderer ---------------- */
function renderPseudo(lines){
  const wrap=el('div','pseudo');
  lines.forEach((ln,i)=>{ const d=el('div','pl'); d.dataset.line=i; d.innerHTML=ln===''?' ':ln; wrap.appendChild(d); });
  return wrap;
}
function litLine(pre, idx){
  pre.querySelectorAll('.pl').forEach(p=>p.classList.remove('on'));
  if(idx!=null){ const p=pre.querySelector(`.pl[data-line="${idx}"]`); if(p) p.classList.add('on'); }
}

/* ---------------- viz builders (reused) ---------------- */
function vizArray(stage, arr, marks){
  marks = marks||{};
  stage.innerHTML='';
  const wrap=el('div','viz-array');
  const max=Math.max(...arr,1);
  arr.forEach((v,i)=>{
    const bar=el('div','viz-bar');
    bar.style.height=(28+ v/max*90)+'px';
    if(marks.compare && marks.compare.includes(i)) bar.classList.add('compare');
    if(marks.swap && marks.swap.includes(i)) bar.classList.add('swap');
    if(marks.sorted && marks.sorted.includes(i)) bar.classList.add('sorted');
    if(marks.min===i) bar.classList.add('min');
    if(marks.mid===i) bar.classList.add('mid');
    if(marks.found===i) bar.classList.add('found');
    if(marks.range && (i<marks.range[0]||i>marks.range[1])) bar.classList.add('out');
    if(marks.lohi && marks.lohi.includes(i)) bar.classList.add('lo-hi');
    bar.appendChild(el('span',null,v));
    wrap.appendChild(bar);
  });
  stage.appendChild(wrap);
  if(marks.caption){ stage.appendChild(el('div','array-caption',marks.caption)); }
}
function vizVars(stage, vars, prepend){
  const row=el('div','viz-vars');
  vars.forEach(v=>{
    const b=el('div','viz-var'+(v.hot?' hot':''));
    b.appendChild(el('div','vv-k',v.k));
    b.appendChild(el('div','vv-v',v.v));
    row.appendChild(b);
  });
  if(prepend && stage.firstChild) stage.insertBefore(row, stage.firstChild);
  else stage.appendChild(row);
}

/* ============================================================
   ALGORITHM DEFINITIONS
   ============================================================ */
const ALGOS = {};

/* helper to clone arrays for snapshots */
const cp = a => a.slice();

/* ---- 1. FIND SMALLEST ---- */
ALGOS.smallest = {
  title:'Finding the Smallest Number',
  sub:'Linear scan · O(n)',
  desc:'Walk through the list once, remembering the smallest value seen so far. Each new number is compared against the current champion; if it is smaller, it becomes the new smallest.',
  defaultInput:'7, 3, 9, 2, 8, 5',
  inputLabel:'Numbers (comma separated):',
  pseudo:[
    '<span class="kw">int</span> findSmallest(<span class="kw">int</span> list[], <span class="kw">int</span> n) {',
    '  int smallest = list[0];',
    '  <span class="kw">for</span> (int i = 1; i &lt; n; i++)',
    '    <span class="kw">if</span> (list[i] &lt; smallest)',
    '      smallest = list[i];',
    '  <span class="kw">return</span> smallest;',
    '}',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:120,y:0,w:120,h:38},
      {id:'read',type:'io',text:'Read list',x:110,y:64,w:140,h:42},
      {id:'init',type:'process',text:'smallest = list[0]\ni = 1',x:100,y:132,w:160,h:48},
      {id:'cond',type:'decision',text:'i < n ?',x:110,y:206,w:140,h:64},
      {id:'cmp',type:'decision',text:'list[i] <\nsmallest?',x:110,y:300,w:140,h:70},
      {id:'upd',type:'process',text:'smallest = list[i]',x:90,y:396,w:180,h:42},
      {id:'inc',type:'process',text:'i = i + 1',x:110,y:462,w:140,h:42},
      {id:'out',type:'io',text:'Output smallest',x:360,y:212,w:160,h:48},
      {id:'end',type:'terminal',text:'End',x:385,y:296,w:110,h:38},
    ],
    edges:[
      {from:'start',to:'read'},{from:'read',to:'init'},{from:'init',to:'cond'},
      {from:'cond',to:'cmp',label:'yes'},
      {from:'cond',to:'out',fromSide:'right',toSide:'left',label:'no'},
      {from:'cmp',to:'upd',label:'yes'},
      {from:'cmp',to:'inc',fromSide:'right',toSide:'right',bus:300,label:'no'},
      {from:'upd',to:'inc'},
      {from:'inc',to:'cond',fromSide:'left',toSide:'left',bus:60,label:'loop'},
      {from:'out',to:'end'},
    ],
  },
  parseInput(s){ return s.split(',').map(x=>parseInt(x.trim())).filter(x=>!isNaN(x)); },
  run(arr){
    const steps=[]; if(!arr.length) return steps;
    let smallest=arr[0];
    steps.push({node:'init',line:1,status:`Start: assume the first number ${arr[0]} is the smallest.`,
      draw:(st)=>vizArray(st,arr,{min:0,caption:'orange = current smallest'})});
    for(let i=1;i<arr.length;i++){
      const minIdx = arr.indexOf(smallest);
      steps.push({node:'cmp',line:3,status:`Compare ${arr[i]} with current smallest ${smallest}.`,
        draw:(st)=>vizArray(st,arr,{min:minIdx,compare:[i],caption:`comparing index ${i}`})});
      if(arr[i]<smallest){
        smallest=arr[i];
        steps.push({node:'upd',line:4,status:`${arr[i]} is smaller → it becomes the new smallest.`,
          draw:(st)=>vizArray(st,arr,{min:i,caption:'new smallest found'})});
      } else {
        steps.push({node:'inc',line:2,status:`${arr[i]} is not smaller. Keep ${smallest}.`,
          draw:(st)=>vizArray(st,arr,{min:minIdx,caption:'no change'})});
      }
    }
    const fIdx=arr.indexOf(smallest);
    steps.push({node:'out',line:5,status:`Done. The smallest number is ${smallest}.`,
      draw:(st)=>vizArray(st,arr,{found:fIdx,caption:'✓ smallest'})});
    return steps;
  }
};

/* ---- 2. SELECTION SORT ---- */
ALGOS.selection = {
  title:'Selection Sort',
  sub:'In-place sort · O(n²)',
  desc:'Repeatedly find the smallest value in the unsorted part of the list and swap it into the next sorted position. The sorted region grows from the left, one element each pass.',
  defaultInput:'5, 2, 8, 1, 4',
  inputLabel:'Numbers to sort:',
  pseudo:[
    '<span class="kw">for</span> (int i = 0; i &lt; n - 1; i++) {',
    '  int min = i;',
    '  <span class="kw">for</span> (int j = i + 1; j &lt; n; j++)',
    '    <span class="kw">if</span> (list[j] &lt; list[min]) min = j;',
    '  std::swap(list[i], list[min]);',
    '}',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:130,y:0,w:120,h:38},
      {id:'outer',type:'decision',text:'i < n ?',x:120,y:64,w:140,h:64},
      {id:'setmin',type:'process',text:'min = i\nj = i + 1',x:110,y:164,w:160,h:48},
      {id:'inner',type:'decision',text:'j < n ?',x:120,y:238,w:140,h:64},
      {id:'cmp',type:'decision',text:'list[j] <\nlist[min]?',x:120,y:334,w:140,h:70},
      {id:'newmin',type:'process',text:'min = j',x:110,y:430,w:160,h:42},
      {id:'jinc',type:'process',text:'j = j + 1',x:120,y:498,w:140,h:42},
      {id:'swap',type:'process',text:'swap list[i], list[min]\ni = i + 1',x:380,y:230,w:190,h:50},
      {id:'end',type:'terminal',text:'End',x:400,y:70,w:110,h:38},
    ],
    edges:[
      {from:'start',to:'outer'},
      {from:'outer',to:'setmin',label:'yes'},
      {from:'outer',to:'end',fromSide:'right',toSide:'left',label:'no'},
      {from:'setmin',to:'inner'},
      {from:'inner',to:'cmp',label:'yes'},
      {from:'inner',to:'swap',fromSide:'right',toSide:'left',label:'no'},
      {from:'cmp',to:'newmin',label:'yes'},
      {from:'cmp',to:'jinc',fromSide:'right',toSide:'right',bus:330,label:'no'},
      {from:'newmin',to:'jinc'},
      {from:'jinc',to:'inner',fromSide:'left',toSide:'left',bus:70,label:'loop j'},
      {from:'swap',to:'outer',fromSide:'top',toSide:'right',bus:600,label:'loop i'},
    ],
  },
  parseInput(s){ return s.split(',').map(x=>parseInt(x.trim())).filter(x=>!isNaN(x)); },
  run(a){
    const arr=cp(a); const steps=[]; const n=arr.length;
    for(let i=0;i<n;i++){
      let min=i;
      const sortedNow=Array.from({length:i},(_,k)=>k);
      steps.push({node:'setmin',line:1,status:`Pass ${i+1}: looking for the smallest in the unsorted part. Assume index ${i} is smallest.`,
        draw:(st)=>vizArray(st,cp(arr),{sorted:sortedNow,min:i,caption:'green = sorted · orange = current min'})});
      for(let j=i+1;j<n;j++){
        steps.push({node:'cmp',line:3,status:`Compare ${arr[j]} with current min ${arr[min]}.`,
          draw:(st)=>vizArray(st,cp(arr),{sorted:sortedNow,min:min,compare:[j],caption:`scanning unsorted region`})});
        if(arr[j]<arr[min]){ min=j;
          steps.push({node:'newmin',line:3,status:`${arr[j]} is smaller → new min at index ${j}.`,
            draw:(st)=>vizArray(st,cp(arr),{sorted:sortedNow,min:j,caption:'new minimum'})});
        }
      }
      if(min!==i){ [arr[i],arr[min]]=[arr[min],arr[i]];
        steps.push({node:'swap',line:4,status:`Swap smallest (${arr[i]}) into position ${i}.`,
          draw:(st)=>vizArray(st,cp(arr),{sorted:sortedNow,swap:[i],caption:'swapped into place'})});
      } else {
        steps.push({node:'swap',line:4,status:`${arr[i]} is already the smallest — no swap needed.`,
          draw:(st)=>vizArray(st,cp(arr),{sorted:sortedNow,caption:'already in place'})});
      }
    }
    steps.push({node:'end',line:4,status:'List fully sorted!',
      draw:(st)=>vizArray(st,cp(arr),{sorted:arr.map((_,k)=>k),caption:'✓ sorted'})});
    return steps;
  }
};

/* ---- 3. PERFECT SQUARE & SQUARE ROOT ---- */
ALGOS.perfectsq = {
  title:'Perfect Square & Square Root',
  sub:'Trial multiplication · O(√n)',
  desc:'Test whether a number is a perfect square by trying 1×1, 2×2, 3×3 … until the product reaches or passes the number. If a product lands exactly on it, that multiplier is the square root.',
  defaultInput:'49',
  inputLabel:'Number to test:',
  pseudo:[
    '<span class="kw">bool</span> isPerfectSquare(<span class="kw">int</span> n, <span class="kw">int</span> &amp;root) {',
    '  int i = 1;',
    '  <span class="kw">while</span> (i * i &lt; n) i++;',
    '  <span class="kw">if</span> (i * i == n) {',
    '    root = i; <span class="kw">return</span> true;',
    '  }',
    '  <span class="kw">return</span> false;',
    '}',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:110,y:0,w:120,h:38},
      {id:'read',type:'io',text:'Read n',x:110,y:64,w:120,h:42},
      {id:'init',type:'process',text:'i = 1',x:120,y:128,w:100,h:42},
      {id:'cond',type:'decision',text:'i × i < n ?',x:100,y:192,w:140,h:64},
      {id:'inc',type:'process',text:'i = i + 1',x:110,y:292,w:120,h:42},
      {id:'eq',type:'decision',text:'i × i = n ?',x:340,y:192,w:140,h:64},
      {id:'yes',type:'io',text:'Perfect square!\nroot = i',x:320,y:300,w:180,h:50},
      {id:'no',type:'io',text:'Not a\nperfect square',x:560,y:198,w:150,h:52},
      {id:'end',type:'terminal',text:'End',x:345,y:392,w:130,h:38},
    ],
    edges:[
      {from:'start',to:'read'},{from:'read',to:'init'},{from:'init',to:'cond'},
      {from:'cond',to:'inc',label:'yes'},
      {from:'inc',to:'cond',fromSide:'left',toSide:'left',bus:60,label:'loop'},
      {from:'cond',to:'eq',fromSide:'right',toSide:'left',label:'no'},
      {from:'eq',to:'yes',label:'yes'},
      {from:'eq',to:'no',fromSide:'right',toSide:'left',label:'no'},
      {from:'yes',to:'end'},
      {from:'no',to:'end',fromSide:'bottom',toSide:'right',bus:635},
    ],
  },
  parseInput(s){ const n=parseInt(s.trim()); return isNaN(n)?0:Math.max(0,n); },
  run(n){
    const steps=[];
    const drawDots=(i,state)=>(st)=>{
      st.innerHTML='';
      vizVars(st,[{k:'n',v:n},{k:'i',v:i,hot:true},{k:'i × i',v:i*i,hot:true}]);
      // show i×i as a square grid of dots when small enough
      if(i<=20){
        const grid=el('div','sq-dots'); grid.style.gridTemplateColumns=`repeat(${i},14px)`;
        for(let k=0;k<i*i;k++) grid.appendChild(el('div','sq-dot'));
        const wrap=el('div',null); wrap.style.textAlign='center';
        wrap.appendChild(grid);
        wrap.appendChild(el('div','array-caption',`${i} × ${i} = ${i*i} dots`));
        st.appendChild(wrap);
      }
    };
    let i=1;
    steps.push({node:'init',line:1,status:`Testing if ${n} is a perfect square. Start with i = 1.`,draw:drawDots(1)});
    while(i*i<n){
      steps.push({node:'cond',line:2,status:`${i}×${i} = ${i*i}, still less than ${n}. Try next.`,draw:drawDots(i)});
      i++;
    }
    steps.push({node:'eq',line:3,status:`${i}×${i} = ${i*i}. Compare with ${n}.`,draw:drawDots(i)});
    if(i*i===n){
      steps.push({node:'yes',line:4,status:`${i}×${i} = ${n} exactly ✓ — ${n} is a perfect square, and √${n} = ${i}.`,draw:drawDots(i)});
    } else {
      steps.push({node:'no',line:6,status:`No whole number squared gives ${n}. It is NOT a perfect square (it lies between ${i-1}² and ${i}²).`,draw:drawDots(i)});
    }
    return steps;
  }
};

/* ---- 4. BEST FIT (memory allocation) ---- */
ALGOS.bestfit = {
  title:'Best-Fit Algorithm',
  sub:'Memory allocation strategy',
  desc:'Given memory blocks of various sizes and a process needing some memory, Best-Fit scans every block and picks the smallest one that is still big enough. This wastes the least leftover space compared to first-fit.',
  defaultInput:'100, 500, 200, 300, 600',
  inputLabel:'Block sizes (KB):',
  extraInput:{label:'Process needs (KB):', id:'sim-extra', def:'212'},
  pseudo:[
    '<span class="kw">int</span> bestFit(<span class="kw">int</span> block[], <span class="kw">int</span> count, <span class="kw">int</span> need) {',
    '  int best = -1;',
    '  <span class="kw">for</span> (int i = 0; i &lt; count; i++)',
    '    <span class="kw">if</span> (block[i] &gt;= need &amp;&amp;',
    '        (best == -1 || block[i] &lt; block[best]))',
    '      best = i;',
    '  <span class="kw">return</span> best;',
    '}',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:130,y:0,w:120,h:38},
      {id:'read',type:'io',text:'Read blocks, need',x:110,y:64,w:170,h:42},
      {id:'init',type:'process',text:'best = none\ni = 0',x:120,y:130,w:150,h:48},
      {id:'cond',type:'decision',text:'i < count ?',x:120,y:204,w:150,h:64},
      {id:'fits',type:'decision',text:'block[i] >= need\nAND smaller\nthan best?',x:105,y:300,w:180,h:84},
      {id:'set',type:'process',text:'best = block[i]',x:110,y:412,w:170,h:42},
      {id:'inc',type:'process',text:'i = i + 1',x:120,y:478,w:150,h:42},
      {id:'out',type:'io',text:'Allocate best\n(or report fail)',x:400,y:210,w:170,h:52},
      {id:'end',type:'terminal',text:'End',x:425,y:300,w:120,h:38},
    ],
    edges:[
      {from:'start',to:'read'},{from:'read',to:'init'},{from:'init',to:'cond'},
      {from:'cond',to:'fits',label:'yes'},
      {from:'cond',to:'out',fromSide:'right',toSide:'left',label:'no'},
      {from:'fits',to:'set',label:'yes'},
      {from:'fits',to:'inc',fromSide:'right',toSide:'right',bus:340,label:'no'},
      {from:'set',to:'inc'},
      {from:'inc',to:'cond',fromSide:'left',toSide:'left',bus:70,label:'loop'},
      {from:'out',to:'end'},
    ],
  },
  parseInput(s){ return s.split(',').map(x=>parseInt(x.trim())).filter(x=>!isNaN(x)); },
  run(blocks, extra){
    const need=parseInt(extra)||0;
    const steps=[]; let best=-1;
    const maxB=Math.max(...blocks,1);
    const draw=(i,bestIdx,note)=>(st)=>{
      st.innerHTML='';
      vizVars(st,[{k:'need',v:need+' KB',hot:true},{k:'best so far',v:bestIdx<0?'—':blocks[bestIdx]+' KB'}]);
      const mem=el('div','viz-memory');
      blocks.forEach((b,k)=>{
        const block=el('div','mem-block'+(k===bestIdx?' chosen':(k===i?' candidate':'')));
        block.style.width=(40+ b/maxB*60)+'%';
        const fill=el('div','mb-fill'); fill.style.width=Math.min(100,need/b*100)+'%';
        block.appendChild(fill);
        block.appendChild(el('span',null,`Block ${k+1}: ${b} KB${b>=need?'':' (too small)'}`));
        mem.appendChild(block);
      });
      st.appendChild(mem);
      if(note) st.appendChild(el('div','array-caption',note));
    };
    steps.push({node:'init',line:1,status:`Process needs ${need} KB. Scan every block for the smallest that fits.`,draw:draw(-1,-1,'shaded = how full the block would be')});
    for(let i=0;i<blocks.length;i++){
      const fits=blocks[i]>=need;
      const better=fits && (best<0 || blocks[i]<blocks[best]);
      steps.push({node:'fits',line:3,status:`Block ${i+1} = ${blocks[i]} KB. ${fits?(better?'Fits and is the smallest so far → new best.':'Fits, but not smaller than current best.'):'Too small, skip.'}`,
        draw:draw(i,best, fits?'':'this block cannot hold the process')});
      if(better){ best=i;
        steps.push({node:'set',line:5,status:`Best is now Block ${i+1} (${blocks[i]} KB).`,draw:draw(i,best)});
      }
    }
    if(best>=0){
      steps.push({node:'out',line:6,status:`Best-Fit chooses Block ${best+1} (${blocks[best]} KB) — wastes only ${blocks[best]-need} KB.`,draw:draw(-1,best,'✓ allocated')});
    } else {
      steps.push({node:'out',line:6,status:`No block is large enough for ${need} KB. Allocation fails.`,draw:draw(-1,-1,'✗ no fit')});
    }
    return steps;
  }
};

/* ---- 5. COUNTING COMBINATIONS (nCr) ---- */
ALGOS.combos = {
  title:'Counting Combinations (nCr)',
  sub:'Pascal-style multiplicative formula',
  desc:'How many ways can you choose r items from n, ignoring order? The formula is n! / (r!·(n−r)!). To avoid huge factorials, we build the answer by multiplying and dividing step by step.',
  defaultInput:'5',
  inputLabel:'n (total items):',
  extraInput:{label:'r (items to choose):', id:'sim-extra', def:'2'},
  pseudo:[
    '<span class="kw">long</span> nCr(<span class="kw">int</span> n, <span class="kw">int</span> r) {',
    '  <span class="kw">if</span> (r &gt; n - r) r = n - r;   <span class="cm">// symmetry</span>',
    '  long result = 1;',
    '  <span class="kw">for</span> (int i = 1; i &lt;= r; i++)',
    '    result = result * (n - r + i) / i;',
    '  <span class="kw">return</span> result;',
    '}',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:120,y:0,w:120,h:38},
      {id:'read',type:'io',text:'Read n, r',x:115,y:64,w:130,h:42},
      {id:'sym',type:'process',text:'if r > n-r:\n  r = n - r',x:105,y:130,w:150,h:48},
      {id:'init',type:'process',text:'result = 1\ni = 1',x:105,y:204,w:150,h:48},
      {id:'cond',type:'decision',text:'i <= r ?',x:110,y:278,w:140,h:64},
      {id:'mul',type:'process',text:'result =\nresult×(n-r+i)/i\ni = i + 1',x:95,y:374,w:170,h:60},
      {id:'out',type:'io',text:'Output result',x:380,y:284,w:150,h:46},
      {id:'end',type:'terminal',text:'End',x:400,y:368,w:110,h:38},
    ],
    edges:[
      {from:'start',to:'read'},{from:'read',to:'sym'},{from:'sym',to:'init'},{from:'init',to:'cond'},
      {from:'cond',to:'mul',label:'yes'},
      {from:'mul',to:'cond',fromSide:'left',toSide:'left',bus:65,label:'loop'},
      {from:'cond',to:'out',fromSide:'right',toSide:'left',label:'no'},
      {from:'out',to:'end'},
    ],
  },
  parseInput(s){ const n=parseInt(s.trim()); return isNaN(n)?0:Math.max(0,n); },
  run(n, extra){
    let r=parseInt(extra); if(isNaN(r))r=0;
    const steps=[];
    const origR=r;
    if(r>n){ steps.push({node:'out',line:5,status:`r (${r}) cannot exceed n (${n}). There are 0 ways.`,draw:(st)=>{st.innerHTML='';vizVars(st,[{k:'n',v:n},{k:'r',v:origR},{k:'nCr',v:0,hot:true}]);}}); return steps; }
    const draw=(i,result,note)=>(st)=>{ st.innerHTML=''; vizVars(st,[{k:'n',v:n},{k:'r',v:r},{k:'step i',v:i,hot:true},{k:'result',v:result,hot:true}]); if(note)st.appendChild(el('div','array-caption',note)); };
    if(r>n-r){ r=n-r;
      steps.push({node:'sym',line:1,status:`Choosing ${origR} from ${n} is the same as choosing ${r} (symmetry) — fewer multiplications.`,draw:draw(0,1)});
    }
    let result=1;
    steps.push({node:'init',line:2,status:`Start result = 1. We will multiply ${r} time(s).`,draw:draw(0,1)});
    for(let i=1;i<=r;i++){
      result = result*(n-r+i)/i;
      steps.push({node:'mul',line:4,status:`i=${i}: result × (${n-r+i}) ÷ ${i} = ${result}.`,draw:draw(i,result)});
    }
    steps.push({node:'out',line:5,status:`There are ${result} ways to choose ${origR} from ${n}.`,draw:draw(r,result,'✓ answer')});
    return steps;
  }
};

/* ---- 6. BUBBLE SORT ---- */
ALGOS.bubble = {
  title:'Bubble Sort',
  sub:'In-place sort · O(n²)',
  desc:'Repeatedly walk through the list comparing each pair of neighbours and swapping them if they are out of order. After each full pass the largest remaining value "bubbles" to the end.',
  defaultInput:'5, 1, 4, 2, 8',
  inputLabel:'Numbers to sort:',
  pseudo:[
    '<span class="kw">do</span> { swapped = false;',
    '  <span class="kw">for</span> (int j = 0; j &lt; n - 1; j++)',
    '    <span class="kw">if</span> (list[j] &gt; list[j + 1]) {',
    '      std::swap(list[j], list[j + 1]);',
    '      swapped = true;',
    '    }',
    '} <span class="kw">while</span> (swapped);',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:140,y:0,w:120,h:38},
      {id:'init',type:'process',text:'swapped = true',x:120,y:64,w:160,h:42},
      {id:'outer',type:'decision',text:'swapped ?',x:130,y:128,w:140,h:64},
      {id:'reset',type:'process',text:'swapped = false\nj = 0',x:120,y:222,w:160,h:48},
      {id:'inner',type:'decision',text:'j < n-1 ?',x:130,y:296,w:140,h:64},
      {id:'cmp',type:'decision',text:'list[j] >\nlist[j+1]?',x:130,y:392,w:140,h:70},
      {id:'swap',type:'process',text:'swap them\nswapped = true',x:110,y:488,w:180,h:48},
      {id:'jinc',type:'process',text:'j = j + 1',x:400,y:392,w:120,h:42},
      {id:'end',type:'terminal',text:'End',x:400,y:135,w:110,h:38},
    ],
    edges:[
      {from:'start',to:'init'},{from:'init',to:'outer'},
      {from:'outer',to:'reset',label:'yes'},
      {from:'outer',to:'end',fromSide:'right',toSide:'left',label:'no'},
      {from:'reset',to:'inner'},
      {from:'inner',to:'cmp',label:'yes'},
      {from:'inner',to:'outer',fromSide:'left',toSide:'left',bus:75,label:'pass done',labelPos:{x:18,y:300}},
      {from:'cmp',to:'swap',label:'yes'},
      {from:'cmp',to:'jinc',fromSide:'right',toSide:'top',label:'no'},
      {from:'swap',to:'jinc',fromSide:'right',toSide:'bottom',bus:350},
      {from:'jinc',to:'inner',fromSide:'right',toSide:'right',bus:560,label:'loop j'},
    ],
  },
  parseInput(s){ return s.split(',').map(x=>parseInt(x.trim())).filter(x=>!isNaN(x)); },
  run(a){
    const arr=cp(a); const steps=[]; const n=arr.length; let swapped=true; let pass=0;
    while(swapped){ swapped=false; pass++;
      const tail=Array.from({length:pass-1},(_,k)=>n-1-k);
      for(let j=0;j<n-1-(pass-1);j++){
        steps.push({node:'cmp',line:2,status:`Pass ${pass}: compare ${arr[j]} and ${arr[j+1]}.`,
          draw:(st)=>vizArray(st,cp(arr),{compare:[j,j+1],sorted:tail,caption:'green = already in final place'})});
        if(arr[j]>arr[j+1]){ [arr[j],arr[j+1]]=[arr[j+1],arr[j]]; swapped=true;
          steps.push({node:'swap',line:3,status:`Out of order → swap.`,
            draw:(st)=>vizArray(st,cp(arr),{swap:[j,j+1],sorted:tail,caption:'swapped'})});
        }
      }
      if(!swapped){
        steps.push({node:'end',line:0,status:`A full pass with no swaps → the list is sorted.`,
          draw:(st)=>vizArray(st,cp(arr),{sorted:arr.map((_,k)=>k),caption:'✓ sorted'})});
      }
    }
    return steps;
  }
};

/* ---- 7. BINARY SEARCH ---- */
ALGOS.binary = {
  title:'Binary Search',
  sub:'Search on sorted data · O(log n)',
  desc:'On a sorted list, jump to the middle. If it matches, done. If the target is smaller, throw away the right half; if larger, throw away the left half. Each step halves the search space.',
  defaultInput:'2, 5, 8, 12, 16, 23, 38, 56, 72, 91',
  inputLabel:'Sorted list:',
  extraInput:{label:'Target to find:', id:'sim-extra', def:'23'},
  pseudo:[
    'int lo = 0, hi = n - 1;',
    '<span class="kw">while</span> (lo &lt;= hi) {',
    '  int mid = (lo + hi) / 2;',
    '  <span class="kw">if</span> (list[mid] == target) <span class="kw">return</span> mid;',
    '  <span class="kw">if</span> (list[mid] &lt; target) lo = mid + 1;',
    '  <span class="kw">else</span> hi = mid - 1;',
    '}',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:150,y:0,w:120,h:38},
      {id:'init',type:'process',text:'lo = 0\nhi = n - 1',x:140,y:64,w:140,h:48},
      {id:'cond',type:'decision',text:'lo <= hi ?',x:140,y:138,w:140,h:64},
      {id:'mid',type:'process',text:'mid = (lo + hi) / 2',x:120,y:226,w:180,h:42},
      {id:'eq',type:'decision',text:'list[mid]\n== target?',x:140,y:292,w:140,h:70},
      {id:'less',type:'decision',text:'list[mid]\n< target?',x:140,y:392,w:140,h:70},
      {id:'right',type:'process',text:'lo = mid + 1',x:60,y:492,w:150,h:42},
      {id:'left',type:'process',text:'hi = mid - 1',x:270,y:492,w:150,h:42},
      {id:'found',type:'io',text:'Found at mid',x:390,y:298,w:150,h:46},
      {id:'nf',type:'io',text:'Not found',x:400,y:144,w:140,h:46},
      {id:'end',type:'terminal',text:'End',x:570,y:300,w:110,h:38},
    ],
    edges:[
      {from:'start',to:'init'},{from:'init',to:'cond'},
      {from:'cond',to:'mid',label:'yes'},
      {from:'cond',to:'nf',fromSide:'right',toSide:'left',label:'no'},
      {from:'mid',to:'eq'},
      {from:'eq',to:'found',fromSide:'right',toSide:'left',label:'yes'},
      {from:'eq',to:'less',label:'no'},
      {from:'less',to:'right',label:'yes'},
      {from:'less',to:'left',fromSide:'right',toSide:'top',label:'no'},
      {from:'right',to:'cond',fromSide:'left',toSide:'left',bus:40,label:'loop'},
      {from:'left',to:'cond',fromSide:'right',toSide:'right',bus:445,label:'loop'},
      {from:'found',to:'end'},
      {from:'nf',to:'end',fromSide:'bottom',toSide:'top',bus:470},
    ],
  },
  parseInput(s){ return s.split(',').map(x=>parseInt(x.trim())).filter(x=>!isNaN(x)).sort((a,b)=>a-b); },
  run(arr, extra){
    const target=parseInt(extra); const steps=[]; let lo=0, hi=arr.length-1;
    const draw=(mid,note)=>(st)=>{ st.innerHTML=''; vizArray(st,arr,{range:[lo,hi],lohi:[lo,hi],mid:mid<0?null:mid,caption:note||'dashed = lo/hi bounds · orange = mid'}); vizVars(st,[{k:'target',v:isNaN(target)?'—':target,hot:true},{k:'lo',v:lo},{k:'hi',v:hi},{k:'mid',v:mid<0?'—':mid}], true); };
    steps.push({node:'init',line:0,status:`Search for ${target} in the sorted list. lo=0, hi=${hi}.`,draw:draw(-1,'full range active')});
    let found=-1;
    while(lo<=hi){
      const mid=Math.floor((lo+hi)/2);
      steps.push({node:'mid',line:2,status:`Middle is index ${mid} (value ${arr[mid]}).`,draw:draw(mid)});
      if(arr[mid]===target){ found=mid;
        steps.push({node:'found',line:3,status:`${arr[mid]} == ${target} ✓ Found at index ${mid}!`,draw:(st)=>{st.innerHTML='';vizArray(st,arr,{found:mid,caption:'✓ found'});vizVars(st,[{k:'target',v:target,hot:true},{k:'found at',v:mid,hot:true}], true);}});
        break;
      } else if(arr[mid]<target){
        steps.push({node:'right',line:4,status:`${arr[mid]} < ${target} → discard left half. lo = ${mid+1}.`,draw:draw(mid,'keeping right half')});
        lo=mid+1;
      } else {
        steps.push({node:'left',line:5,status:`${arr[mid]} > ${target} → discard right half. hi = ${mid-1}.`,draw:draw(mid,'keeping left half')});
        hi=mid-1;
      }
    }
    if(found<0){ steps.push({node:'nf',line:1,status:`lo passed hi — ${target} is not in the list.`,draw:(st)=>{st.innerHTML='';vizArray(st,arr,{caption:'✗ not present'});vizVars(st,[{k:'target',v:target,hot:true},{k:'result',v:'not found'}], true);}}); }
    return steps;
  }
};

/* ---- 8. LCM & GCD ---- */
ALGOS.gcdlcm = {
  title:'GCD and LCM',
  sub:'Euclid’s algorithm · O(log n)',
  desc:'The Greatest Common Divisor is found by repeatedly replacing the larger number with the remainder of dividing the two — until one becomes zero. The Least Common Multiple then follows from a×b ÷ GCD.',
  defaultInput:'48',
  inputLabel:'First number (a):',
  extraInput:{label:'Second number (b):', id:'sim-extra', def:'36'},
  pseudo:[
    '<span class="kw">int</span> gcd(<span class="kw">int</span> a, <span class="kw">int</span> b) {',
    '  <span class="kw">while</span> (b != 0) {',
    '    int temp = b;',
    '    b = a % b;',
    '    a = temp;',
    '  }',
    '  <span class="kw">return</span> a;   <span class="cm">// gcd</span>',
    '}',
    '<span class="kw">int</span> lcm = (A * B) / gcd(A, B);',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:130,y:0,w:120,h:38},
      {id:'read',type:'io',text:'Read a, b',x:120,y:64,w:140,h:42},
      {id:'cond',type:'decision',text:'b != 0 ?',x:120,y:130,w:140,h:64},
      {id:'mod',type:'process',text:'temp = b\nb = a mod b\na = temp',x:105,y:226,w:170,h:58},
      {id:'gcd',type:'io',text:'GCD = a',x:380,y:136,w:140,h:44},
      {id:'lcm',type:'process',text:'LCM =\nA × B / GCD',x:380,y:210,w:160,h:50},
      {id:'end',type:'terminal',text:'End',x:400,y:292,w:120,h:38},
    ],
    edges:[
      {from:'start',to:'read'},{from:'read',to:'cond'},
      {from:'cond',to:'mod',label:'yes'},
      {from:'mod',to:'cond',fromSide:'left',toSide:'left',bus:65,label:'loop'},
      {from:'cond',to:'gcd',fromSide:'right',toSide:'left',label:'no'},
      {from:'gcd',to:'lcm'},
      {from:'lcm',to:'end'},
    ],
  },
  parseInput(s){ const n=parseInt(s.trim()); return isNaN(n)?0:Math.abs(n); },
  run(a0, extra){
    const A=a0, B=Math.abs(parseInt(extra))||0; const steps=[];
    let a=A,b=B;
    const draw=(note)=>(st)=>{ st.innerHTML=''; vizVars(st,[{k:'a',v:a,hot:true},{k:'b',v:b,hot:true}]); if(note)st.appendChild(el('div','array-caption',note)); };
    steps.push({node:'read',line:0,status:`Find GCD of ${A} and ${B} using Euclid’s method.`,draw:draw('repeatedly take remainders')});
    if(b===0 && a===0){ steps.push({node:'gcd',line:5,status:'Both zero — GCD undefined.',draw:draw()}); return steps; }
    while(b!==0){
      const r=a%b;
      steps.push({node:'mod',line:3,status:`${a} mod ${b} = ${r}. Now a=${b}, b=${r}.`,draw:(st)=>{st.innerHTML='';vizVars(st,[{k:'a',v:a},{k:'b',v:b},{k:'a mod b',v:r,hot:true}]);}});
      a=b; b=r;
    }
    const g=a; const lcm = g? (A*B)/g : 0;
    steps.push({node:'gcd',line:6,status:`b reached 0 → GCD = ${g}.`,draw:(st)=>{st.innerHTML='';vizVars(st,[{k:'GCD',v:g,hot:true}]);}});
    steps.push({node:'lcm',line:6,status:`LCM = ${A}×${B} ÷ ${g} = ${lcm}.`,draw:(st)=>{st.innerHTML='';vizVars(st,[{k:'GCD',v:g},{k:'LCM',v:lcm,hot:true}]);st.appendChild(el('div','array-caption','✓ done'));}});
    return steps;
  }
};

/* ---- 9. SIEVE OF ERATOSTHENES ---- */
ALGOS.sieve = {
  title:'Sieve of Eratosthenes',
  sub:'Find all primes up to N · O(n log log n)',
  desc:'List every number up to N. Starting at 2, mark all multiples of each prime as composite. Whatever stays unmarked is prime. An ancient, beautifully efficient method.',
  defaultInput:'30',
  inputLabel:'Find primes up to N:',
  pseudo:[
    'std::vector&lt;<span class="kw">bool</span>&gt; prime(N + 1, true);',
    '<span class="kw">for</span> (int p = 2; p * p &lt;= N; p++)',
    '  <span class="kw">if</span> (prime[p])',
    '    <span class="kw">for</span> (int m = p*p; m &lt;= N; m += p)',
    '      prime[m] = false;',
    '<span class="cm">// every i with prime[i]==true is prime</span>',
  ],
  flowchart:{
    nodes:[
      {id:'start',type:'terminal',text:'Start',x:140,y:0,w:120,h:38},
      {id:'init',type:'process',text:'mark 2..N prime\np = 2',x:120,y:64,w:170,h:48},
      {id:'cond',type:'decision',text:'p × p <= N ?',x:120,y:138,w:170,h:64},
      {id:'isp',type:'decision',text:'p still\nprime?',x:130,y:234,w:150,h:70},
      {id:'mark',type:'process',text:'mark p², p²+p,\np²+2p … composite',x:100,y:332,w:210,h:50},
      {id:'pinc',type:'process',text:'p = p + 1',x:130,y:404,w:150,h:42},
      {id:'out',type:'io',text:'Unmarked = primes',x:410,y:146,w:180,h:46},
      {id:'end',type:'terminal',text:'End',x:440,y:228,w:120,h:38},
    ],
    edges:[
      {from:'start',to:'init'},{from:'init',to:'cond'},
      {from:'cond',to:'isp',label:'yes'},
      {from:'cond',to:'out',fromSide:'right',toSide:'left',label:'no'},
      {from:'isp',to:'mark',label:'yes'},
      {from:'isp',to:'pinc',fromSide:'right',toSide:'right',bus:340,label:'no'},
      {from:'mark',to:'pinc'},
      {from:'pinc',to:'cond',fromSide:'left',toSide:'left',bus:75,label:'loop'},
      {from:'out',to:'end'},
    ],
  },
  parseInput(s){ let n=parseInt(s.trim()); if(isNaN(n))n=2; return Math.max(2,Math.min(120,n)); },
  run(N){
    const steps=[];
    const isPrime=new Array(N+1).fill(true); isPrime[0]=isPrime[1]=false;
    const cols=Math.min(10,N);
    const draw=(active,marking)=>(st)=>{
      st.innerHTML='';
      const grid=el('div','viz-numgrid'); grid.style.gridTemplateColumns=`repeat(${cols},38px)`;
      for(let k=2;k<=N;k++){
        const c=el('div','viz-cellnum',k);
        if(!isPrime[k]) c.classList.add('composite');
        else c.classList.add('prime');
        if(marking && marking.includes(k)) { c.className='viz-cellnum mark'; c.textContent=k; }
        if(k===active){ c.classList.remove('composite','prime'); c.classList.add('active'); }
        grid.appendChild(c);
      }
      st.appendChild(grid);
      st.appendChild(el('div','array-caption','green = prime · faded = composite · orange = current p · red = being marked'));
    };
    steps.push({node:'init',line:0,status:`Assume every number from 2 to ${N} is prime. Start with p = 2.`,draw:draw(2,[])});
    for(let p=2;p*p<=N;p++){
      if(isPrime[p]){
        const multiples=[];
        for(let m=p*p;m<=N;m+=p) multiples.push(m);
        steps.push({node:'isp',line:2,status:`${p} is prime. Mark its multiples (starting at ${p}²=${p*p}) as composite.`,draw:draw(p,multiples)});
        for(let m=p*p;m<=N;m+=p) isPrime[m]=false;
        steps.push({node:'mark',line:4,status:`Marked ${multiples.join(', ')} as composite.`,draw:draw(p,[])});
      } else {
        steps.push({node:'isp',line:2,status:`${p} is already marked composite — skip it.`,draw:draw(p,[])});
      }
    }
    const primes=[]; for(let k=2;k<=N;k++) if(isPrime[k]) primes.push(k);
    steps.push({node:'out',line:5,status:`Done! Primes up to ${N}: ${primes.join(', ')}.`,draw:draw(-1,[])});
    return steps;
  }
};

/* ============================================================
   PLAYER / CONTROLLER
   ============================================================ */
const ORDER=['smallest','selection','perfectsq','bestfit','combos','bubble','binary','gcdlcm','sieve'];
let current=null, steps=[], idx=-1, playing=false, timer=null, flowSvg=null, pseudoPre=null, speed=850;

function buildMenu(){
  const menu=$('algo-menu-list');
  ORDER.forEach((key,i)=>{
    const a=ALGOS[key];
    const b=el('button'); b.dataset.key=key;
    b.innerHTML=`<span class="am-n">${i+1}</span>${a.title}`;
    b.addEventListener('click',()=>select(key));
    menu.appendChild(b);
  });
}

function select(key){
  current=key; const a=ALGOS[key];
  // menu active state
  document.querySelectorAll('#algo-menu-list button').forEach(b=>b.classList.toggle('active',b.dataset.key===key));
  $('ap-title').textContent=a.title;
  $('ap-sub').textContent=a.sub;
  $('ap-desc').textContent=a.desc;
  // flowchart
  flowSvg=renderFlowchart(a.flowchart);
  const fw=$('flow-host'); fw.innerHTML=''; fw.appendChild(flowSvg);
  // pseudo
  pseudoPre=renderPseudo(a.pseudo);
  const ph=$('pseudo-host'); ph.innerHTML=''; ph.appendChild(pseudoPre);
  // inputs
  $('sim-input').value=a.defaultInput;
  $('sim-input-label').textContent=a.inputLabel;
  const extraWrap=$('sim-extra-wrap');
  if(a.extraInput){ extraWrap.style.display='flex'; $('sim-extra-label').textContent=a.extraInput.label; $('sim-extra').value=a.extraInput.def; }
  else extraWrap.style.display='none';
  buildSteps();
  // default to flowchart tab
  switchTab('flow');
}

function buildSteps(){
  const a=ALGOS[current];
  const data=a.parseInput($('sim-input').value);
  const extra = a.extraInput ? $('sim-extra').value : undefined;
  try{ steps = a.run(data, extra) || []; }
  catch(e){ steps=[]; console.error(e); }
  idx=-1; stopPlay(); updateView(); 
  $('sim-status').textContent = steps.length? 'Press Play or Step to run the simulation.' : 'Enter valid input to run.';
}

function updateView(){
  // progress
  $('sim-progress').textContent = steps.length? `step ${Math.max(0,idx+1)} / ${steps.length}` : '';
  const st=$('sim-stage');
  if(idx<0){ 
    // show initial input rendering: run first step's draw at -1 not available; just clear
    const a=ALGOS[current];
    const data=a.parseInput($('sim-input').value);
    st.innerHTML='';
    if(['smallest','selection','bubble','binary'].includes(current)) vizArray(st,data,{caption:'input data'});
    else st.appendChild(el('div','array-caption','Press Step to begin.'));
    litNode(flowSvg,a.flowchart.nodes[0].id);
    litLine(pseudoPre,null);
    return;
  }
  const step=steps[idx];
  if(step.draw) step.draw(st);
  litNode(flowSvg, step.node);
  litLine(pseudoPre, step.line);
  $('sim-status').textContent = step.status||'';
}

function next(){ if(idx<steps.length-1){ idx++; updateView(); return true;} return false; }
function prev(){ if(idx>0){ idx--; updateView(); } else { idx=-1; updateView(); } }
function playLoop(){ if(!next()){ stopPlay(); return; } timer=setTimeout(playLoop, speed); }
function startPlay(){ if(playing||!steps.length) return; if(idx>=steps.length-1) idx=-1; playing=true; $('sim-play').textContent='⏸ Pause'; playLoop(); }
function stopPlay(){ playing=false; clearTimeout(timer); const p=$('sim-play'); if(p)p.textContent='▶ Play'; }
function togglePlay(){ playing?stopPlay():startPlay(); }

function switchTab(which){
  document.querySelectorAll('.algo-tab').forEach(t=>t.classList.toggle('active',t.dataset.tab===which));
  document.querySelectorAll('.algo-tabpane').forEach(p=>p.classList.toggle('active',p.dataset.pane===which));
}

document.addEventListener('DOMContentLoaded', ()=>{
  if(!$('algo-menu-list')) return; // not on this page
  buildMenu();
  // tab clicks
  document.querySelectorAll('.algo-tab').forEach(t=> t.addEventListener('click',()=>switchTab(t.dataset.tab)));
  // controls
  $('sim-play').addEventListener('click', togglePlay);
  $('sim-step').addEventListener('click', ()=>{ stopPlay(); next(); });
  $('sim-back').addEventListener('click', ()=>{ stopPlay(); prev(); });
  $('sim-reset').addEventListener('click', ()=>{ stopPlay(); idx=-1; updateView(); $('sim-status').textContent='Reset. Press Play or Step.'; });
  $('sim-run').addEventListener('click', buildSteps);
  $('sim-speed').addEventListener('input', e=>{ speed = 1700 - parseInt(e.target.value); });
  // initial
  select('smallest');
});

})();
