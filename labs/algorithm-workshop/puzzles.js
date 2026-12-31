/* ============================================================
   The Algorithm Workshop — puzzle logic
   Vanilla JS, no dependencies. Progress saved to localStorage.
   ============================================================ */

const SOLVED = new Set();
const STORE_KEY = 'algoworkshop_solved_v1';

function loadProgress(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(raw) JSON.parse(raw).forEach(id => SOLVED.add(id));
  }catch(e){ /* ignore (private mode etc.) */ }
}
function saveProgress(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify([...SOLVED])); }catch(e){}
}
function markSolved(id){
  if(SOLVED.has(id)) { updateProgress(); return; }
  SOLVED.add(id);
  saveProgress();
  const card = document.getElementById('p'+id);
  if(card) card.classList.add('is-solved');
  updateProgress();
}
function updateProgress(){
  const n = SOLVED.size;
  document.getElementById('prog-label').textContent = `${n} / 10 solved`;
  document.getElementById('prog-fill').style.width = (n/10*100)+'%';
  document.getElementById('complete').classList.toggle('show', n>=10);
}
function fb(el, ok, msg){
  el.textContent = msg;
  el.className = 'feedback ' + (ok ? 'ok' : 'no');
}

/* ---------- PUZZLE 1: Sequencing ---------- */
(function(){
  const correct = ['Get bread','Open the jar','Spread peanut butter','Close the sandwich'];
  const scrambled = ['Spread peanut butter','Close the sandwich','Get bread','Open the jar'];
  const tokenWrap = document.getElementById('p1-tokens');
  const slotWrap = document.getElementById('p1-slots');
  const fbEl = document.getElementById('p1-fb');
  let picked = [];

  function render(){
    tokenWrap.innerHTML=''; slotWrap.innerHTML='';
    scrambled.forEach(step=>{
      const used = picked.includes(step);
      const t = document.createElement('div');
      t.className = 'token' + (used?' picked':'');
      t.textContent = step;
      if(!used) t.addEventListener('click', ()=>{ picked.push(step); render(); });
      tokenWrap.appendChild(t);
    });
    picked.forEach((step,i)=>{
      const t = document.createElement('div');
      t.className='token';
      t.textContent = (i+1)+'. '+step;
      t.addEventListener('click', ()=>{ picked.splice(i,1); render(); });
      slotWrap.appendChild(t);
    });
  }
  document.getElementById('p1-check').addEventListener('click', ()=>{
    if(picked.length<4){ fb(fbEl,false,'Add all 4 steps first.'); return; }
    const ok = picked.every((s,i)=> s===correct[i]);
    if(ok){ fb(fbEl,true,'Perfect recipe! 🥪'); markSolved('1'); }
    else fb(fbEl,false,'A machine got confused — check the order.');
  });
  document.getElementById('p1-clear').addEventListener('click', ()=>{ picked=[]; render(); fbEl.textContent=''; });
  render();
})();

/* ---------- PUZZLE 2: Loops ---------- */
(function(){
  const ROWS=4, COLS=6, TOTAL=ROWS*COLS;
  const grid = document.getElementById('p2-grid');
  const input = document.getElementById('p2-input');
  const fbEl = document.getElementById('p2-fb');
  function show(n){
    n = Math.max(0, Math.min(TOTAL, n));
    let s='';
    for(let i=0;i<TOTAL;i++){ s += (i<n?'★':'·'); if((i+1)%COLS===0) s+='<br>'; }
    grid.innerHTML = s;
  }
  show(0);
  input.addEventListener('input', ()=> show(parseInt(input.value)||0));
  document.getElementById('p2-check').addEventListener('click', ()=>{
    const v = parseInt(input.value);
    if(v===TOTAL){ fb(fbEl,true,`Yes! ${TOTAL} stars, one loop.`); markSolved('2'); }
    else fb(fbEl,false, isNaN(v)?'Type a number.':'Not quite — count the grid (rows × columns).');
  });
})();

/* ---------- PUZZLE 3: Conditionals ---------- */
(function(){
  const guests = [
    {name:'Maya',  age:15, ticket:true},
    {name:'Leo',   age:11, ticket:true},
    {name:'Sara',  age:17, ticket:false},
    {name:'Ravi',  age:14, ticket:true},
  ];
  const stage = document.getElementById('p3-stage');
  const fbEl = document.getElementById('p3-fb');
  const picks = {};
  stage.innerHTML='';
  guests.forEach((g,i)=>{
    const row = document.createElement('div');
    row.style.cssText='display:flex;align-items:center;gap:12px;margin:8px 0;flex-wrap:wrap;';
    row.innerHTML = `<span style="font-family:var(--font-mono);min-width:190px;">
      <strong>${g.name}</strong> — age ${g.age}, ticket: ${g.ticket?'yes':'no'}</span>`;
    ['Let in','Turn away'].forEach(opt=>{
      const b=document.createElement('button');
      b.className='btn btn-mono btn-mono-alt'; b.textContent=opt;
      b.addEventListener('click',()=>{
        picks[i]=opt;
        row.querySelectorAll('button').forEach(x=>x.classList.add('btn-mono-alt'));
        b.classList.remove('btn-mono-alt');
      });
      row.appendChild(b);
    });
    stage.appendChild(row);
  });
  document.getElementById('p3-check').addEventListener('click', ()=>{
    if(Object.keys(picks).length<guests.length){ fb(fbEl,false,'Decide for every guest.'); return; }
    const ok = guests.every((g,i)=>{
      const correct = (g.age>=13 && g.ticket) ? 'Let in':'Turn away';
      return picks[i]===correct;
    });
    if(ok){ fb(fbEl,true,'All correct — you ran the rule perfectly!'); markSolved('3'); }
    else fb(fbEl,false,'A decision is wrong. Remember: needs age ≥ 13 AND a ticket.');
  });
})();

/* ---------- PUZZLE 4: Pattern ---------- */
(function(){
  const patterns = [
    {seq:[2,4,6,8,10], next:12, clue:'(adding the same amount each time)'},
    {seq:[1,2,4,8,16], next:32, clue:'(each number doubles)'},
    {seq:[1,4,9,16,25], next:36, clue:'(1×1, 2×2, 3×3 …)'},
    {seq:[3,6,12,24], next:48, clue:'(each number doubles)'},
    {seq:[1,1,2,3,5,8], next:13, clue:'(add the two before it — Fibonacci!)'},
    {seq:[100,90,80,70], next:60, clue:'(counting down by tens)'},
  ];
  let cur;
  const seqEl=document.getElementById('p4-seq');
  const clueEl=document.getElementById('p4-clue');
  const input=document.getElementById('p4-input');
  const fbEl=document.getElementById('p4-fb');
  function load(){
    cur = patterns[Math.floor(Math.random()*patterns.length)];
    seqEl.textContent = cur.seq.join('  ,  ') + '  ,  ?';
    clueEl.textContent = 'Hint: '+cur.clue;
    input.value=''; fbEl.textContent='';
  }
  document.getElementById('p4-check').addEventListener('click', ()=>{
    if(parseInt(input.value)===cur.next){ fb(fbEl,true,'You cracked the rule! 🔍'); markSolved('4'); }
    else fb(fbEl,false,'Not the next number — re-read the hint.');
  });
  document.getElementById('p4-new').addEventListener('click', load);
  load();
})();

/* ---------- PUZZLE 5: Binary search ---------- */
(function(){
  let secret, lo, hi, count;
  const fbBig=document.getElementById('p5-feedback');
  const rangeEl=document.getElementById('p5-range');
  const countEl=document.getElementById('p5-count');
  const input=document.getElementById('p5-input');
  const fbEl=document.getElementById('p5-fb');
  function reset(){
    secret=1+Math.floor(Math.random()*100); lo=1; hi=100; count=0;
    fbBig.textContent='Make your first guess!';
    rangeEl.textContent='1 – 100'; countEl.textContent='0';
    input.value=''; input.disabled=false; fbEl.textContent='';
  }
  document.getElementById('p5-guess').addEventListener('click', ()=>{
    const g=parseInt(input.value);
    if(isNaN(g)||g<1||g>100){ fb(fbEl,false,'Enter 1–100.'); return; }
    count++; countEl.textContent=count;
    if(g===secret){
      fbBig.textContent=`🎯 Found it in ${count} guess${count>1?'es':''}!`;
      input.disabled=true;
      if(count<=7){ fb(fbEl,true,'Efficient — that\'s binary search!'); markSolved('5'); }
      else fb(fbEl,false,'Found it, but try the middle each time to beat 7 guesses.');
    } else if(g<secret){
      lo=Math.max(lo,g+1); fbBig.textContent='⬆ Higher!';
      rangeEl.textContent=`${lo} – ${hi}`;
    } else {
      hi=Math.min(hi,g-1); fbBig.textContent='⬇ Lower!';
      rangeEl.textContent=`${lo} – ${hi}`;
    }
  });
  input.addEventListener('keydown',e=>{ if(e.key==='Enter') document.getElementById('p5-guess').click(); });
  document.getElementById('p5-new').addEventListener('click', reset);
  reset();
})();

/* ---------- PUZZLE 6: Bubble sort by hand ---------- */
(function(){
  let arr, sel, swaps;
  const row=document.getElementById('p6-row');
  const swapsEl=document.getElementById('p6-swaps');
  const fbEl=document.getElementById('p6-fb');
  function shuffle(){
    arr=[5,2,8,1,9,3,7];
    for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
    if(isSorted()) [arr[0],arr[1]]=[arr[1],arr[0]];
    sel=null; swaps=0; swapsEl.textContent='0'; fbEl.textContent=''; render();
  }
  function isSorted(){ return arr.every((v,i)=> i===0 || arr[i-1]<=v); }
  function render(){
    row.innerHTML='';
    arr.forEach((v,i)=>{
      const c=document.createElement('div');
      c.className='chip'+(sel===i?' sel':'');
      c.textContent=v;
      c.addEventListener('click',()=>handle(i));
      row.appendChild(c);
    });
  }
  function handle(i){
    if(sel===null){ sel=i; render(); return; }
    if(sel===i){ sel=null; render(); return; }
    if(Math.abs(sel-i)===1){
      [arr[sel],arr[i]]=[arr[i],arr[sel]];
      swaps++; swapsEl.textContent=swaps; sel=null; render();
      if(isSorted()){
        fb(fbEl,true,`Sorted in ${swaps} swaps! 🎉`); markSolved('6');
      }
    } else {
      fb(fbEl,false,'You can only swap neighbours.'); sel=i; render();
    }
  }
  document.getElementById('p6-new').addEventListener('click', shuffle);
  shuffle();
})();

/* ---------- PUZZLE 7: Binary numbers ---------- */
(function(){
  const BITS=[64,32,16,8,4,2,1];   // 7 bits, up to 127
  let bits, target;
  const wrap=document.getElementById('p7-bulbs');
  const valEl=document.getElementById('p7-val');
  const targetEl=document.getElementById('p7-target');
  const fbEl=document.getElementById('p7-fb');
  function val(){ return bits.reduce((s,b,i)=> s + (b?BITS[i]:0), 0); }
  function render(){
    wrap.innerHTML='';
    BITS.forEach((pv,i)=>{
      const col=document.createElement('div'); col.className='bulb-col';
      const b=document.createElement('div');
      b.className='bulb'+(bits[i]?' on':'');
      b.textContent=bits[i]?'1':'0';
      b.addEventListener('click',()=>{ bits[i]=!bits[i]; update(); });
      const lab=document.createElement('div'); lab.className='bulb-val'; lab.textContent=pv;
      col.appendChild(b); col.appendChild(lab); wrap.appendChild(col);
    });
    update();
  }
  function update(){
    valEl.textContent=val();
    document.querySelectorAll('#p7-bulbs .bulb').forEach((b,i)=>{
      b.classList.toggle('on',bits[i]); b.textContent=bits[i]?'1':'0';
    });
    if(val()===target){ fb(fbEl,true,'Exact match! You can read binary. 💡'); markSolved('7'); }
    else fbEl.textContent='';
  }
  function reset(){
    bits=BITS.map(()=>false);
    target=5+Math.floor(Math.random()*120);
    targetEl.textContent=target; render();
  }
  document.getElementById('p7-new').addEventListener('click', reset);
  reset();
})();

/* ---------- PUZZLE 8: Maze pathfinding ---------- */
(function(){
  // 0 open, 1 wall, S start, E end
  const MAZE=[
    ['S',0,1,0,0,0],
    [1,0,1,0,1,0],
    [0,0,0,0,1,0],
    [0,1,1,0,0,0],
    [0,0,0,1,0,1],
    [0,1,0,0,0,'E'],
  ];
  const R=MAZE.length, C=MAZE[0].length;
  let pos, moves;
  const grid=document.getElementById('p8-grid');
  const movesEl=document.getElementById('p8-moves');
  const fbEl=document.getElementById('p8-fb');
  function findStart(){ for(let r=0;r<R;r++)for(let c=0;c<C;c++) if(MAZE[r][c]==='S') return {r,c}; }
  function render(){
    grid.style.gridTemplateColumns=`repeat(${C},34px)`;
    grid.innerHTML='';
    for(let r=0;r<R;r++)for(let c=0;c<C;c++){
      const cell=document.createElement('div'); cell.className='cell';
      const v=MAZE[r][c];
      if(v===1) cell.classList.add('wall');
      if(v==='E'){ cell.classList.add('end'); cell.textContent='✦'; }
      if(pos.r===r&&pos.c===c){ cell.classList.add('start'); cell.textContent='◉'; }
      grid.appendChild(cell);
    }
  }
  function move(dir){
    const d={up:[-1,0],down:[1,0],left:[0,-1],right:[0,1]}[dir];
    const nr=pos.r+d[0], nc=pos.c+d[1];
    if(nr<0||nr>=R||nc<0||nc>=C){ fb(fbEl,false,'Edge of the maze.'); return; }
    if(MAZE[nr][nc]===1){ fb(fbEl,false,'Wall — try another way.'); return; }
    pos={r:nr,c:nc}; moves++; movesEl.textContent=moves; fbEl.textContent=''; render();
    if(MAZE[nr][nc]==='E'){ fb(fbEl,true,`Escaped in ${moves} moves! 🤖`); markSolved('8'); }
  }
  function reset(){ pos=findStart(); moves=0; movesEl.textContent='0'; fbEl.textContent=''; render(); }
  document.querySelectorAll('#p8 [data-dir]').forEach(b=> b.addEventListener('click',()=>move(b.dataset.dir)));
  document.getElementById('p8-reset').addEventListener('click', reset);
  // keyboard arrows when puzzle is near
  document.addEventListener('keydown', e=>{
    const rect=document.getElementById('p8').getBoundingClientRect();
    const visible = rect.top<window.innerHeight*0.6 && rect.bottom>window.innerHeight*0.2;
    if(!visible) return;
    const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
    if(map[e.key]){ e.preventDefault(); move(map[e.key]); }
  });
  reset();
})();

/* ---------- PUZZLE 9: Towers of Hanoi (3 discs) ---------- */
(function(){
  let pegs, moves, held;
  const board=document.getElementById('p9-board');
  const movesEl=document.getElementById('p9-moves');
  const fbEl=document.getElementById('p9-fb');
  const COLORS={3:'var(--accent)',2:'var(--gold)',1:'var(--accent-2)'};
  function reset(){ pegs=[[3,2,1],[],[]]; moves=0; held=null; movesEl.textContent='0'; fbEl.textContent=''; render(); }
  function render(){
    board.innerHTML='';
    pegs.forEach((peg,pi)=>{
      const col=document.createElement('div');
      col.style.cssText='flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;cursor:pointer;border-bottom:4px solid var(--paper);margin:0 6px;position:relative;';
      // peg rod
      const rod=document.createElement('div');
      rod.style.cssText='position:absolute;bottom:0;width:6px;height:90%;background:#244;border-radius:3px;';
      col.appendChild(rod);
      // render from the bottom of the stack (array index 0 = largest) upward,
      // so the largest disc sits at the visual base and the smallest on top
      peg.slice().reverse().forEach(d=>{
        const disc=document.createElement('div');
        disc.style.cssText=`z-index:1;height:24px;width:${20+d*26}px;background:${COLORS[d]};border:2px solid var(--ink);border-radius:4px;margin-bottom:3px;`;
        col.appendChild(disc);
      });
      if(held===pi){ col.style.outline='3px solid var(--gold)'; }
      col.addEventListener('click',()=>click(pi));
      board.appendChild(col);
    });
  }
  function click(pi){
    if(held===null){
      if(pegs[pi].length===0){ fb(fbEl,false,'That peg is empty.'); return; }
      held=pi; fbEl.textContent=''; render();
    } else {
      if(held===pi){ held=null; render(); return; }
      const disc=pegs[held][pegs[held].length-1];
      const top=pegs[pi][pegs[pi].length-1];
      if(top && top<disc){ fb(fbEl,false,'Can\'t put a bigger disc on a smaller one.'); return; }
      pegs[held].pop(); pegs[pi].push(disc);
      moves++; movesEl.textContent=moves; held=null; render();
      if(pegs[2].length===3){
        if(moves<=7){ fb(fbEl,true,`Solved in ${moves} moves! 🗼`); }
        else fb(fbEl,true,`Solved in ${moves} moves (7 is the minimum).`);
        markSolved('9');
      }
    }
  }
  document.getElementById('p9-reset').addEventListener('click', reset);
  reset();
})();

/* ---------- PUZZLE 10: Debugging ---------- */
(function(){
  // Bug: line 2 increases instead of decreases -> infinite/ wrong countdown
  const lines = [
    'set count = 5',
    'repeat while count > 0:',
    '    say count',
    '    count = count + 1',   // BUG (should be - 1)
    'say "Liftoff!"',
  ];
  const BUG=3;
  const codeEl=document.getElementById('p10-code');
  const outEl=document.getElementById('p10-output');
  const fbEl=document.getElementById('p10-fb');
  let chosen=null;
  function render(){
    codeEl.innerHTML='';
    lines.forEach((ln,i)=>{
      const d=document.createElement('div');
      d.textContent=(i+1)+'   '+ln;
      d.style.cssText='padding:2px 8px;border-radius:3px;cursor:pointer;';
      if(chosen===i){ d.style.background= i===BUG ? 'rgba(47,182,168,.35)':'rgba(255,90,54,.35)'; }
      d.addEventListener('click',()=>{ chosen=i; render(); check(); });
      codeEl.appendChild(d);
    });
  }
  function check(){
    if(chosen===BUG){
      outEl.textContent='Fixed! Now it counts 5,4,3,2,1 → Liftoff! 🚀';
      fb(fbEl,true,'Correct — that line counts up forever instead of down.');
      markSolved('10');
    } else {
      outEl.textContent='Still broken: 5,6,7,8… it never stops counting up!';
      fb(fbEl,false,'That line is fine. Which line stops the countdown from ever reaching 0?');
    }
  }
  document.getElementById('p10-run').addEventListener('click', ()=>{
    if(chosen===null){ outEl.textContent='5,6,7,8,9… (runs forever — find the bad line)'; }
    else check();
  });
  render();
})();

/* ---------- init progress + restore solved cards ---------- */
loadProgress();
SOLVED.forEach(id=>{ const c=document.getElementById('p'+id); if(c) c.classList.add('is-solved'); });
updateProgress();
document.getElementById('reset-progress').addEventListener('click', ()=>{
  SOLVED.clear(); saveProgress();
  document.querySelectorAll('.puzzle').forEach(c=>c.classList.remove('is-solved'));
  updateProgress();
});
