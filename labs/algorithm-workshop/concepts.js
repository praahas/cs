/* ============================================================
   The Algorithm Workshop — concept page activities
   Each concept page includes <body data-concept="..."> and the
   matching activity initialises itself. Vanilla JS.
   ============================================================ */

function cfb(el, ok, msg){
  el.textContent = msg;
  el.className = 'feedback ' + (ok ? 'ok' : 'no');
}

/* ============================================================
   1. DECOMPOSITION — break a big task into sub-tasks
   Student lists sub-steps; we check coverage of key pieces.
   ============================================================ */
function initDecomposition(){
  const KEY = [
    {label:'plan / decide what to make', words:['plan','menu','decide','choose','recipe','what to']},
    {label:'gather ingredients',          words:['ingredient','gather','buy','shop','get the','collect']},
    {label:'prepare / cook',              words:['cook','prepare','bake','mix','make the','boil','fry','heat']},
    {label:'set the table',               words:['table','plate','set','serve','arrange']},
    {label:'clean up',                    words:['clean','wash','tidy','clear','dishes']},
  ];
  const input = document.getElementById('dc-input');
  const addBtn = document.getElementById('dc-add');
  const list = document.getElementById('dc-list');
  const checkWrap = document.getElementById('dc-check');
  const fbEl = document.getElementById('dc-fb');
  let subs = [];

  function renderChecklist(){
    checkWrap.innerHTML='';
    KEY.forEach(k=>{
      const hit = subs.some(s => k.words.some(w => s.toLowerCase().includes(w)));
      const li=document.createElement('li');
      li.className = hit ? 'hit':'';
      li.textContent = k.label;
      checkWrap.appendChild(li);
    });
    const covered = KEY.filter(k => subs.some(s=>k.words.some(w=>s.toLowerCase().includes(w)))).length;
    if(covered>=4){
      cfb(fbEl,true,`Great decomposition — ${covered}/5 key pieces covered!`);
    } else if(subs.length){
      cfb(fbEl,false,`${covered}/5 key pieces so far. What else does the job need?`);
    } else fbEl.textContent='';
  }
  function renderList(){
    list.innerHTML='';
    subs.forEach((s,i)=>{
      const li=document.createElement('li');
      li.innerHTML=`<span class="grip">≡</span><span>${i+1}. ${s.replace(/</g,'&lt;')}</span>`;
      const del=document.createElement('button'); del.textContent='remove';
      del.addEventListener('click',()=>{ subs.splice(i,1); renderList(); renderChecklist(); });
      li.appendChild(del); list.appendChild(li);
    });
    renderChecklist();
  }
  function add(){
    const v=input.value.trim();
    if(!v) return;
    subs.push(v); input.value=''; input.focus(); renderList();
  }
  addBtn.addEventListener('click', add);
  input.addEventListener('keydown', e=>{ if(e.key==='Enter') add(); });
  document.getElementById('dc-clear').addEventListener('click', ()=>{ subs=[]; renderList(); fbEl.textContent=''; });
  document.getElementById('dc-example').addEventListener('click', ()=>{
    subs=['Plan the menu','Buy the ingredients','Cook the food','Set the table','Wash the dishes'];
    renderList();
  });
  renderList();
}

/* ============================================================
   2. PATTERN MATCHING — complete the visual sequence
   ============================================================ */
function initPattern(){
  const sets = [
    {seq:['🔴','🔵','🔴','🔵','🔴','?'], answer:'🔵', choices:['🔵','🔴','🟡'], rule:'colours alternate red, blue, red, blue…'},
    {seq:['🔺','🔺','🔻','🔺','🔺','?'], answer:'🔻', choices:['🔺','🔻','⬛'], rule:'two ups then one down, repeating'},
    {seq:['🌑','🌒','🌓','🌔','?'],     answer:'🌕', choices:['🌑','🌕','🌗'], rule:'the moon fills up one step at a time'},
    {seq:['1️⃣','2️⃣','4️⃣','8️⃣','?'],   answer:'🔢', choices:['🔢','3️⃣','9️⃣'], rule:'each number doubles (16) — pick the number tile', numeric:true},
    {seq:['⬆️','➡️','⬇️','⬅️','⬆️','?'],answer:'➡️', choices:['⬆️','➡️','⬇️'], rule:'the arrow rotates clockwise'},
  ];
  let cur;
  const strip=document.getElementById('pm-strip');
  const choices=document.getElementById('pm-choices');
  const ruleEl=document.getElementById('pm-rule');
  const fbEl=document.getElementById('pm-fb');
  let score=0;
  const scoreEl=document.getElementById('pm-score');

  function load(){
    cur = sets[Math.floor(Math.random()*sets.length)];
    ruleEl.textContent='';
    strip.innerHTML='';
    cur.seq.forEach(s=>{
      const t=document.createElement('div');
      t.className='pat-tile'+(s==='?'?' q':'');
      t.textContent = s==='?'?'?':s;
      strip.appendChild(t);
    });
    choices.innerHTML='';
    cur.choices.forEach(c=>{
      const b=document.createElement('div');
      b.className='pat-choice'; b.textContent=c;
      b.addEventListener('click',()=>pick(c,b));
      choices.appendChild(b);
    });
    fbEl.textContent='';
  }
  function pick(c,b){
    const right = cur.numeric ? c==='🔢' : c===cur.answer;
    if(right){
      score++; scoreEl.textContent=score;
      ruleEl.textContent='Rule: '+cur.rule;
      cfb(fbEl,true,'Correct! You spotted the rule. Next →');
      setTimeout(load, 1100);
    } else {
      cfb(fbEl,false,'Not quite — look at how the items change step by step.');
    }
  }
  document.getElementById('pm-skip').addEventListener('click', load);
  load();
}

/* ============================================================
   3. ABSTRACTION — keep what matters, hide the noise
   A "map" with layers; student must show only essentials.
   ============================================================ */
function initAbstraction(){
  // layers: essential ones SHOULD stay on, noise SHOULD be off
  const layers = [
    {id:'roads',   label:'Roads',          essential:true,  on:true},
    {id:'stops',   label:'Bus stops',      essential:true,  on:true},
    {id:'route',   label:'Your route',     essential:true,  on:true},
    {id:'trees',   label:'Every tree',     essential:false, on:true},
    {id:'bricks',  label:'Building bricks',essential:false, on:true},
    {id:'clouds',  label:'Cloud shapes',   essential:false, on:true},
  ];
  const toggleWrap=document.getElementById('ab-toggles');
  const mapEl=document.getElementById('ab-map');
  const fbEl=document.getElementById('ab-fb');

  function paint(){
    // simple SVG-ish representation; noise layers add visual clutter
    const showRoads=layers.find(l=>l.id==='roads').on;
    const showStops=layers.find(l=>l.id==='stops').on;
    const showRoute=layers.find(l=>l.id==='route').on;
    const noise = layers.filter(l=>!l.essential && l.on).length;
    let bg = `<svg viewBox="0 0 300 200" width="100%" height="100%" preserveAspectRatio="none">`;
    bg += `<rect width="300" height="200" fill="#0a1a26"/>`;
    if(showRoads){
      bg += `<line x1="20" y1="100" x2="280" y2="100" stroke="#3a5a6a" stroke-width="6"/>`;
      bg += `<line x1="150" y1="20" x2="150" y2="180" stroke="#3a5a6a" stroke-width="6"/>`;
    }
    if(showRoute){
      bg += `<polyline points="40,100 150,100 150,40" fill="none" stroke="#ff5a36" stroke-width="4" stroke-dasharray="6 4"/>`;
    }
    if(showStops){
      bg += `<circle cx="40" cy="100" r="7" fill="#2fb6a8"/><circle cx="150" cy="40" r="7" fill="#f2b705"/>`;
    }
    // noise scribbles
    for(let i=0;i<noise*14;i++){
      const x=Math.random()*300,y=Math.random()*200;
      bg += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(Math.random()*3+1).toFixed(1)}" fill="rgba(255,255,255,.18)"/>`;
    }
    bg += `</svg>`;
    mapEl.innerHTML = bg;
  }
  function check(){
    const good = layers.every(l => l.on === l.essential);
    if(good) cfb(fbEl,true,'Perfect abstraction — only the useful details remain!');
    else {
      const extraNoise = layers.some(l=>!l.essential && l.on);
      const missing = layers.some(l=>l.essential && !l.on);
      if(missing) cfb(fbEl,false,'You hid something you need to find your way.');
      else if(extraNoise) cfb(fbEl,false,'Still cluttered — hide the details that don\'t help.');
    }
  }
  function render(){
    toggleWrap.innerHTML='';
    layers.forEach(l=>{
      const b=document.createElement('button');
      b.className='abs-toggle '+(l.essential?'essential':'noise')+(l.on?'':' off');
      b.textContent=(l.on?'👁 ':'🚫 ')+l.label;
      b.addEventListener('click',()=>{ l.on=!l.on; render(); });
      toggleWrap.appendChild(b);
    });
    paint();
  }
  document.getElementById('ab-check').addEventListener('click', check);
  document.getElementById('ab-reset').addEventListener('click', ()=>{
    layers.forEach(l=>l.on=true); render(); fbEl.textContent='';
  });
  render();
}

/* ============================================================
   4. ALGORITHM — build a step list to drive a robot to the goal
   ============================================================ */
function initAlgorithm(){
  // 5x5 grid. bot starts top-left, goal bottom-right, with one wall.
  const SIZE=5;
  const START={r:0,c:0}, GOAL={r:4,c:4};
  const WALLS=new Set(['1,1','2,3','3,1']);
  const gridEl=document.getElementById('al-grid');
  const progEl=document.getElementById('al-program');
  const fbEl=document.getElementById('al-fb');
  let program=[];

  function drawGrid(bot, crash){
    gridEl.style.gridTemplateColumns=`repeat(${SIZE},40px)`;
    gridEl.innerHTML='';
    for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
      const cell=document.createElement('div'); cell.className='algo-cell';
      if(WALLS.has(r+','+c)){ cell.style.background='#1d2630'; cell.textContent='▦'; }
      if(r===GOAL.r&&c===GOAL.c){ cell.classList.add('goal'); cell.textContent='★'; }
      if(bot&&bot.r===r&&bot.c===c){
        cell.classList.add(crash?'crash':'bot'); cell.textContent=crash?'✗':'◉';
      }
      gridEl.appendChild(cell);
    }
  }
  function renderProgram(){
    progEl.innerHTML='';
    if(!program.length){ progEl.innerHTML='<li style="background:none;border:none;opacity:.6;">Add steps to build your algorithm…</li>'; }
    program.forEach((p,i)=>{
      const li=document.createElement('li');
      li.innerHTML=`<span class="step-n">${i+1}</span><span>${p}</span>`;
      const del=document.createElement('button'); del.textContent='✕';
      del.addEventListener('click',()=>{ program.splice(i,1); renderProgram(); });
      li.appendChild(del); progEl.appendChild(li);
    });
  }
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  async function run(){
    if(!program.length){ cfb(fbEl,false,'Build a program first.'); return; }
    let bot={...START};
    drawGrid(bot,false);
    const D={'Up':[-1,0],'Down':[1,0],'Left':[0,-1],'Right':[0,1]};
    for(const step of program){
      await sleep(320);
      const d=D[step];
      const nr=bot.r+d[0], nc=bot.c+d[1];
      if(nr<0||nr>=SIZE||nc<0||nc>=SIZE||WALLS.has(nr+','+nc)){
        drawGrid(bot,true);
        cfb(fbEl,false,`Crashed at step ${program.indexOf(step)+1} (${step}). Adjust your algorithm.`);
        return;
      }
      bot={r:nr,c:nc}; drawGrid(bot,false);
    }
    if(bot.r===GOAL.r&&bot.c===GOAL.c){
      cfb(fbEl,true,`Reached the star in ${program.length} steps! 🤖 That's a working algorithm.`);
    } else {
      cfb(fbEl,false,'Ran out of steps before the star. Add more moves.');
    }
  }
  ['Up','Down','Left','Right'].forEach(dir=>{
    const b=document.getElementById('al-'+dir.toLowerCase());
    if(b) b.addEventListener('click',()=>{ program.push(dir); renderProgram(); });
  });
  document.getElementById('al-run').addEventListener('click', run);
  document.getElementById('al-clear').addEventListener('click', ()=>{ program=[]; renderProgram(); drawGrid(START,false); fbEl.textContent=''; });
  drawGrid(START,false); renderProgram();
}

/* ============================================================
   5. GAUSS PAIRING — add 1..N fast by pairing ends together
   Interactive: slider chooses N, viz shows the pairs and the
   formula N*(N+1)/2, plus a brute-force vs smart step counter.
   ============================================================ */
function initGauss(){
  const slider   = document.getElementById('gs-slider');
  const nLabel   = document.getElementById('gs-n');
  const nums     = document.getElementById('gs-numbers');
  const eqEl     = document.getElementById('gs-eq');
  const sumEl    = document.getElementById('gs-sum');
  const pairCount= document.getElementById('gs-paircount');
  const numPairs = document.getElementById('gs-numpairs');
  const formula  = document.getElementById('gs-formula');
  const bigAns   = document.getElementById('gs-bigans');
  const bruteEl  = document.getElementById('gs-brute');
  const smartEl  = document.getElementById('gs-smart');

  // step through lighting up pairs one at a time
  function render(N){
    nLabel.textContent = N;
    // build number chips (cap visible chips for big N to keep it tidy)
    nums.innerHTML='';
    const showAll = N <= 30;
    const list = showAll ? Array.from({length:N},(_,i)=>i+1) : null;
    if(showAll){
      list.forEach(v=>{
        const d=document.createElement('div');
        d.className='pair-num'; d.dataset.v=v; d.textContent=v;
        nums.appendChild(d);
      });
      // light the outermost still-unlit pair (lo + hi)
      const lo = nums.querySelector('.pair-num[data-v="1"]');
      const hi = nums.querySelector('.pair-num[data-v="'+N+'"]');
      if(lo) lo.classList.add('lit-lo');
      if(hi) hi.classList.add('lit-hi');
    } else {
      nums.innerHTML = '<span class="race-label">1, 2, 3, … , '+(N-1)+', '+N+'  (too many to show — the trick still works!)</span>';
    }

    const pairSum = N + 1;
    const pairs   = N / 2;            // may be fractional when N is odd
    const total   = N * (N + 1) / 2;

    pairCount.textContent= pairSum;
    numPairs.textContent = (N % 2 === 0) ? pairs : (N + '÷2 = ' + pairs);
    eqEl.innerHTML = `Pair the ends: <b>1 + ${N}</b> = ${pairSum}, &nbsp; <b>2 + ${N-1}</b> = ${pairSum}, &nbsp; …`;
    sumEl.textContent = `Every pair adds to ${pairSum}`;

    formula.innerHTML = `${N} × ${pairSum} ÷ 2  =  ${N}×${pairSum} ÷ 2  =  ${N*pairSum} ÷ 2`;
    bigAns.textContent = total.toLocaleString();

    // brute force = N additions; smart = 3 operations (multiply, add, divide)
    bruteEl.textContent = (N-1).toLocaleString();
    smartEl.textContent = '3';
  }

  slider.addEventListener('input', ()=> render(parseInt(slider.value)));
  // jump-to-200 button
  const btn200 = document.getElementById('gs-200');
  if(btn200) btn200.addEventListener('click', ()=>{ slider.value=200; render(200); });
  render(parseInt(slider.value));
}

/* ---------- auto-init based on body data attribute ---------- */
document.addEventListener('DOMContentLoaded', ()=>{
  const c = document.body.dataset.concept;
  if(c==='decomposition') initDecomposition();
  if(c==='pattern')       initPattern();
  if(c==='abstraction')   initAbstraction();
  if(c==='algorithm')     initAlgorithm();
  if(c==='gauss')         initGauss();
});
