// Builds index.html, labs.html, glossary.html and chapters/*.html from src/content. Run: node src/build-site.js
const fs=require('fs'),path=require('path'),svg=require('./svg.js');
const root=path.join(__dirname,'..');
const C=fs.readdirSync(__dirname+'/content').sort().map(f=>require('./content/'+f));
const nn=n=>String(n).padStart(2,'0');
const e=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const hi=(code,lang)=>{const kw=lang==='py'?/\b(def|return|for|in|while|if|elif|else|and|or|not|True|False|with|as|match|case|import|print|input|range|len)\b/
 :lang==='sql'?/\b(SELECT|FROM|WHERE|ORDER|BY|AND|OR|ASC|DESC|SUM|COUNT|TRUE|FALSE)\b/
 :/\b(DECLARE|CONSTANT|INPUT|OUTPUT|IF|THEN|ELSE|ENDIF|CASE|OF|OTHERWISE|ENDCASE|FOR|TO|STEP|NEXT|WHILE|DO|ENDWHILE|REPEAT|UNTIL|PROCEDURE|ENDPROCEDURE|FUNCTION|RETURNS|RETURN|ENDFUNCTION|CALL|OPENFILE|READFILE|WRITEFILE|CLOSEFILE|READ|WRITE|ARRAY|INTEGER|REAL|CHAR|STRING|BOOLEAN|AND|OR|NOT|TRUE|FALSE)\b/;
 const re=new RegExp(`(//[^\\n]*)|("[^"\\n]*"|'[^'\\n]*')|${kw.source}|(\\b\\d+(?:\\.\\d+)?\\b)`,'g');
 let out='',last=0,m;while((m=re.exec(code))){out+=e(code.slice(last,m.index));const c=m[1]?'c':m[2]?'s':m[3]?'k':'n';out+=`<span class="${c}">${e(m[0])}</span>`;last=re.lastIndex}return out+e(code.slice(last))};
const ul=a=>`<ul class="pts">${a.map(x=>`<li>${e(x)}</li>`).join('')}</ul>`;
const rev=(label,body)=>`<button class="reveal" type="button" aria-expanded="false" data-l="${label}">${label}</button><div class="ans" hidden>${body}</div>`;
const B={
 links:b=>`<ul class="lablist">${b.items.map(([p,t,d])=>`<li><a href="../labs/${p}"><strong>${e(t)}</strong>${e(d)}</a></li>`).join('')}</ul>`,
 cards:b=>`<dl class="facts${b.items.length%3?'':' n3'}">${b.items.map(([h,t])=>`<div><dt>${e(h)}</dt><dd>${e(t)}</dd></div>`).join('')}</dl>`,
 flow:b=>`<ol class="flow">${b.items.map(([h,t])=>`<li><div><b>${e(h)}</b>${e(t)}</div></li>`).join('')}</ol>`,
 table:b=>`<div class="tw"><table><thead><tr>${b.head.map(h=>`<th scope="col">${e(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map(c=>`<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
 vs:b=>`<div class="vs">${[b.a,b.b].map(([h,p])=>`<div><h4>${e(h)}</h4>${ul(p)}</div>`).join('')}</div>`,
 worked:b=>`<p class="q">${e(b.q)}</p><div class="stepper"><ol class="steps">${b.steps.map(s=>`<li>${e(s)}</li>`).join('')}</ol><div class="ans">${e(b.ans)}</div></div>`,
 try:b=>`<ol class="try">${b.qs.map(([q,a])=>`<li><span>${e(q)}</span>${rev('Show answer',e(a))}</li>`).join('')}</ol>`,
 pic:b=>`<div class="pic"><div>${svg[b.svg]()}</div>${ul(b.points)}</div>`,
 bits:b=>{const n=b.rows[0][1].length;const pv=[...Array(n)].map((_,i)=>2**(n-1-i));
  return`<div class="codeblk"><div class="tw"><table class="bitst"><thead><tr><th scope="col">Value</th>${pv.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${b.rows.map(([l,x])=>`<tr><th scope="row">${e(l)}</th>${[...x].map(d=>`<td${d==='1'?' class="one"':''}>${d}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${ul(b.points)}</div>`},
 code:b=>{const lang=b.sql?'sql':'pc';let l='';
  if(b.py)l=`<div class="tabs"><button type="button" aria-pressed="true" data-tab="0">Pseudocode</button><button type="button" aria-pressed="false" data-tab="1">Python</button></div>`;
  const inp=b.run&&b.run.in&&b.run.in.length?` data-in="${e(JSON.stringify(b.run.in))}"`:'';
  return`<div class="codeblk"><div class="cd">${l}<pre tabindex="0"${b.run?` data-run="${b.sql?'sql':'pc'}"${inp}`:''}>${hi(b.code,lang)}</pre>${b.py?`<pre tabindex="0" hidden>${hi(b.py,'py')}</pre>`:''}${b.run?`<div class="runout"><button class="btn alt go" type="button">Run it${inp?` with input ${e(b.run.in.join(', '))}`:''}</button></div>`:''}</div>${ul(b.points||[])}</div>`}
};
const page=(title,desc,up,body,scripts='')=>`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(desc)}">
<link rel="icon" href="${up}assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${up}assets/style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><a class="home" href="${up}index.html">IGCSE Computer Science</a>
<nav aria-label="Main"><select id="jump" aria-label="Go to a chapter"><option value="">Chapters</option>${C.map(c=>`<option value="${up}chapters/${nn(c.n)}-${c.slug}.html">${c.n}. ${e(c.title)}</option>`).join('')}</select><a href="${up}labs.html">Labs</a><a href="${up}glossary.html">Glossary</a></nav></header>
${body}
<footer><div>Made for Grade 9 classes following Cambridge IGCSE Computer Science 0478. Explanations, examples and questions are original. Not endorsed by Cambridge. Your progress is saved only in this browser.</div></footer>
<script src="${up}assets/course.js"></script>
${scripts}</body>
</html>
`;
const usesW=(c,a)=>c.sections.some(s=>(s.w||[]).length);
const LABS=[['algorithm-workshop/index.html','Algorithm Workshop','Decomposition, pattern matching, abstraction, nine algorithms to watch and ten puzzles.',[7,11]],['complexities/index.html','Time and space complexity','How much work and memory does an algorithm need? Loops, sorting races and searching.',[7,8,1]],['bebras/index.html','Beaver Logic','50 computational thinking puzzles with worked solutions.',[7]],['cryptonauts/index.html','Cryptonauts','Caesar, Vigenère, Rail Fence, Enigma and Morse code missions.',[2,5]],['logic/index.html','Boolean Logic Studio','Gates, Boolean algebra and a circuit simulator. The levels need your teacher’s password.',[10]],['sequential-logic/index.html','Sequential Logic Bench','Extension: latches and flip-flops, the gates that remember.',[10,3]]];
fs.mkdirSync(root+'/chapters',{recursive:true});
for(const c of C){
 const sid=s=>'s'+s.id.replace(/[^\d]+/g,'-'),toc=[...c.sections.map(s=>[sid(s),(s.ext?'Extension: ':'')+s.title]),['terms','Key terms'],['quiz','Quick quiz'],['exam','Exam practice'],...(c.labs?[['labs','More labs']]:[])];
 const prev=C[c.n-2],next=C[c.n];const lk=(x,t)=>x?`<a class="btn alt" href="${nn(x.n)}-${x.slug}.html">${t} ${x.n}. ${e(x.title)}</a>`:'<span></span>';
 const body=`<div class="chead"><div class="in"><div class="num" aria-hidden="true">${c.n}</div><div class="txt"><h1>${e(c.title)}</h1><p>${e(c.tag)}</p><a class="btn" href="../slides/${nn(c.n)}-${c.slug}.pptx" download>Download the slides</a></div></div></div>
<div class="page"><nav class="toc" aria-label="In this chapter"><ol>${toc.map(([i,t])=>`<li><a href="#${i}">${e(t)}</a></li>`).join('')}</ol></nav>
<main class="ch" id="main" data-ch="${c.n}">
<section class="hook"><h2>${e(c.hook[0])}</h2><p>${e(c.hook[1])}</p><h3 style="margin-bottom:8px">Tick what you can already do</h3><ul class="obj">${c.obj.map((o,i)=>`<li><label><input type="checkbox" data-obj="${i}"> <span>${e(o)}</span></label></li>`).join('')}</ul></section>
${c.sections.map(s=>`<section id="${sid(s)}"><div class="shead"><span>${e(s.id)}</span><h2>${e(s.title)}</h2></div>${s.ext?`<p class="extn">${e(s.ext)}</p>`:''}
${s.blocks.map(b=>`<div class="blk"><h3>${e(b.t==='try'?'Check yourself':b.title)}</h3>${B[b.t](b)}</div>`).join('\n')}
${(s.w||[]).map(([id,t,d])=>`<div class="w" id="w-${id}"><header><h3>${e(t)}</h3><p>${e(d)}</p></header><div class="wb" data-w="${id}"><noscript>This activity needs JavaScript.</noscript></div></div>`).join('\n')}</section>`).join('\n')}
<section id="terms"><div class="shead"><h2>Key terms</h2></div><p>Say the meaning first, then turn the card.</p><div class="cards">${c.key.map(([t,d])=>`<button type="button" class="fc" aria-pressed="false"><b>${e(t)}</b><span hidden>${e(d)}</span></button>`).join('')}</div></section>
<section id="quiz"><div class="shead"><h2>Quick quiz</h2></div><div data-quiz>${c.quiz.map(([q,o,a,w],i)=>`<fieldset class="qz" data-a="${a}"><legend>${i+1}. ${e(q)}</legend>${o.map((x,j)=>`<button type="button" class="o" data-i="${j}">${e(x)}</button>`).join('')}<p class="say" aria-live="polite" data-why="${e(w)}"></p></fieldset>`).join('')}<p class="big" id="score" aria-live="polite"></p><button type="button" class="btn alt" id="again" hidden>Try the quiz again</button></div></section>
<section id="exam"><div class="shead"><h2>Exam practice</h2></div><p>Write your answer first, then compare it with the mark points.</p>${c.exam.map((x,i)=>`<div class="ex"><p>${i+1}. ${e(x.q)} <span class="m">[${x.m}]</span></p><textarea aria-label="Your answer to question ${i+1}" data-ex="${i}"></textarea>${rev('Show mark points',ul(x.ms))}</div>`).join('')}</section>
${c.labs?`<section id="labs"><div class="shead"><h2>More labs</h2></div><ul class="lablist">${c.labs.map(([p,t,d])=>`<li><a href="../labs/${p}"><strong>${e(t)}</strong>${e(d)}</a></li>`).join('')}</ul></section>`:''}
<div class="pn">${lk(prev,'Back to')}${lk(next,'Next:')}</div>
</main></div>`;
 fs.writeFileSync(`${root}/chapters/${nn(c.n)}-${c.slug}.html`,page(`${c.n}. ${c.title}: IGCSE Computer Science`,c.tag,'../',body,`<script src="../assets/pseudo.js"></script>\n<script src="../assets/widgets.js"></script>\n<script src="../assets/${c.n<7?'widgets-theory':'widgets-coding'}.js"></script>\n<script>W.start()</script>\n`));
}
const chips=(a,b)=>`<ol class="chips">${C.filter(c=>c.n>=a&&c.n<=b).map(c=>`<li><a class="chip" href="chapters/${nn(c.n)}-${c.slug}.html"><b>${c.n}</b><strong>${e(c.title)}</strong><small>${e(c.sections.reduce((n,s)=>n+(s.w||[]).length,0))} activities, ${c.quiz.length} quiz questions</small><span class="led" data-led="${c.n}"></span></a></li>`).join('')}</ol>`;
fs.writeFileSync(root+'/index.html',page('IGCSE Computer Science: interactive course','Interactive lessons, activities and slides for Cambridge IGCSE Computer Science 0478.','',`<div class="board"><div class="in" id="main"><h1>IGCSE Computer Science</h1><p class="lead">Eleven chapters. In each one you read a little, try something, then test yourself. The light on a chip turns gold when you start its quiz and green when you score 80% or more.</p>
<div class="papers"><section><h2>Computer systems<span>Paper 1, topics 1 to 6</span></h2>${chips(1,6)}</section><section><h2>Algorithms, programming and logic<span>Paper 2, topics 7 to 10, with scenario practice in chapter 11</span></h2>${chips(7,11)}</section></div></div></div>
<div class="wrap"><h2>Start with something you can play with</h2><div class="cols">
${[['chapters/08-programming.html#w-runner8','Pseudocode playground','Write exam-style pseudocode and run it. Step through it and watch the trace table fill in.'],['chapters/09-databases.html#w-sql','SQL playground','Ask questions of a small database and solve eight challenges.'],['chapters/03-hardware.html#w-fde','Be the CPU','Step through the fetch, decode and execute stages of a tiny program.'],['chapters/01-data-representation.html#w-pixels','Pixel editor','Draw a picture and watch its file size change.'],['chapters/02-data-transmission.html#w-packets','Packet switching simulator','Break a link and see packets find another way.'],['chapters/10-boolean-logic.html#w-truth','Truth table builder','Turn any logic expression into a truth table.']].map(([h,t,d])=>`<div><h3><a href="${h}">${t}</a></h3><p>${d}</p></div>`).join('')}</div></div>`));
fs.writeFileSync(root+'/labs.html',page('Labs: IGCSE Computer Science','Longer interactive activities from earlier classes.','',`<main class="wrap" id="main"><h2>Labs</h2><p style="max-width:62ch">These longer activities come from earlier Computational Thinking classes. Each one is linked from the chapters it supports.</p><ul class="lablist">${LABS.map(([p,t,d,ch])=>`<li><a href="labs/${p}"><strong>${e(t)}</strong>${e(d)}<br><small>Supports chapter${ch.length>1?'s':''} ${ch.join(', ').replace(/, (\d+)$/,' and $1')}</small></a></li>`).join('')}</ul></main>`));
const terms=C.flatMap(c=>c.key.map(k=>[...k,c])).sort((a,b)=>a[0].localeCompare(b[0]));
fs.writeFileSync(root+'/glossary.html',page('Glossary: IGCSE Computer Science','Key terms from every chapter.','',`<main class="wrap" id="main"><h2>Glossary</h2><label for="gs" style="font-weight:600;display:block;margin-bottom:6px">Find one of ${terms.length} terms</label><input class="gsearch" id="gs" type="search" autocomplete="off"><div class="tw"><table id="gt"><thead><tr><th scope="col">Term</th><th scope="col">Meaning</th><th scope="col">Chapter</th></tr></thead><tbody>${terms.map(([t,d,c])=>`<tr><th scope="row">${e(t)}</th><td>${e(d)}</td><td><a href="chapters/${nn(c.n)}-${c.slug}.html">${c.n}</a></td></tr>`).join('')}</tbody></table></div><p id="gn" hidden>No term matches. Try a shorter word.</p></main>`));
fs.writeFileSync(root+'/assets/icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M9 2v28M16 2v28M23 2v28M2 9h28M2 16h28M2 23h28" stroke="#E0A526" stroke-width="2.5"/><rect x="6" y="6" width="20" height="20" rx="3" fill="#0B3D2E"/><text x="16" y="21" font-family="sans-serif" font-size="12" font-weight="700" text-anchor="middle" fill="#fff">CS</text></svg>');
fs.writeFileSync(root+'/.nojekyll','');
// labs: copies of the earlier pages with a link back to the course
const src='/home/user/praahas/';
if(fs.existsSync(src)){const map={'algorithm-workshop':'algorithm-workshop',complexities:'complexities',logic:'logic',bebras:'bebras-puzzles',cryptonauts:'cryptonauts','sequential-logic':'sequential-logic'};
 for(const k in map){const to=`${root}/labs/${k}`;fs.rmSync(to,{recursive:true,force:true});fs.mkdirSync(to,{recursive:true});
  for(const f of fs.readdirSync(src+map[k])){if(f==='.git'||f==='README.md'||f==='index.html.html')continue;fs.cpSync(src+map[k]+'/'+f,to+'/'+f,{recursive:true});
   if(/\.html$/.test(f)){let h=fs.readFileSync(to+'/'+f,'utf8');const link='<a href="../../labs.html" style="position:fixed;left:12px;bottom:12px;z-index:99999;background:#0b3d2e;color:#fff;padding:9px 14px;border-radius:7px;font:600 15px/1.2 sans-serif;text-decoration:none;border:2px solid #e0a526">Back to the course</a>\n';const i=h.lastIndexOf('</body>');h=i<0?h+link:h.slice(0,i)+link+h.slice(i);fs.writeFileSync(to+'/'+f,h)}}}}
console.log('Built',C.length,'chapters');
