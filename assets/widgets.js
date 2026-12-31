/* Shared parts for the activities: element helper, sorting game, pseudocode workbench. */
(function(){'use strict';
var reg={};
function h(tag,a){var e=document.createElement(tag),i;for(var k in a||{}){var v=a[k];if(v===null||v===undefined||v===false)continue;if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);else if(k==='text')e.textContent=v;else if(k==='html')e.innerHTML=v;else if(k==='value')e.value=v;else if(k==='class')e.className=v;else e.setAttribute(k,v===true?'':v)}
 for(i=2;i<arguments.length;i++){var c=arguments[i];(Array.isArray(c)?c:[c]).forEach(function(x){if(x!==null&&x!==undefined&&x!==false)e.appendChild(typeof x==='object'?x:document.createTextNode(x))})}return e}
function btn(t,f,alt){return h('button',{type:'button',class:'btn'+(alt?' alt':''),onclick:f},t)}
function row(){return h('div',{class:'row'},[].slice.call(arguments))}
function say(){return h('p',{class:'say','aria-live':'polite'})}
function tell(p,t,ok){p.textContent=t;p.className='say'+(ok===true?' good':ok===false?' bad':'')}
function clear(e){while(e.firstChild)e.removeChild(e.firstChild);return e}
function rnd(n){return Math.floor(Math.random()*n)}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function table(head,rows,cls){return h('div',{class:'tw'+(cls?' '+cls:'')},h('table',null,h('thead',null,h('tr',null,head.map(function(x){return h('th',{scope:'col'},x)}))),h('tbody',null,rows.map(function(r){return h('tr',null,r.map(function(c){return c&&c.nodeName==='TD'?c:h('td',null,c)}))}))))}
function field(label,input){var id='f'+(++field.n);input.id=id;return h('span',null,h('label',{for:id},label+' '),input)}field.n=0;
function range(label,min,max,val,step,fn,show){var o=h('span',{class:'mono'}),i=h('input',{type:'range',min:min,max:max,step:step,value:val});i.value=val;function f(){o.textContent=' '+(show?show(+i.value):i.value);fn&&fn(+i.value)}i.addEventListener('input',f);o.textContent=' '+(show?show(val):val);var r=field(label,i);r.appendChild(o);r.input=i;return r}
function select(opts,fn){var s=h('select',{onchange:function(){fn(s.value)}},opts.map(function(o){return h('option',{value:o[0]},o[1])}));return s}
function svgEl(tag,a,kids){var e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(var k in a)e.setAttribute(k,a[k]);(kids||[]).forEach(function(c){e.appendChild(typeof c==='object'?c:document.createTextNode(c))});return e}
/* Sorting game: d={opts:[...],items:[[text,optIndex,why]]} */
function match(el,d){var items,i,score,missed;
 function start(only){items=shuffle(only||d.items);i=score=0;missed=[];next()}
 function next(){clear(el);
  if(i>=items.length){el.appendChild(h('p',{class:'big'},score+' out of '+items.length));el.appendChild(h('p',null,missed.length?'Look at these again:':'Every one correct.'));if(missed.length){el.appendChild(h('ul',{class:'pts'},missed.map(function(m){return h('li',null,h('b',null,m[0]+' '),d.opts[m[1]]+'. '+m[2])})))}
   el.appendChild(h('div',{class:'row',style:'margin-top:14px'},missed.length?btn('Retry the missed ones',function(){start(missed)}):null,btn('Play again',function(){start()},true)));return}
  var it=items[i],p=say(),answered=false,bs=d.opts.map(function(o,k){return h('button',{type:'button',class:'btn alt',onclick:function(){if(answered)return;answered=true;var ok=k===it[1];if(ok)score++;else missed.push(it);bs.forEach(function(b,x){b.disabled=x!==it[1]&&x!==k;if(x===it[1])b.setAttribute('aria-pressed','true')});tell(p,(ok?'Correct. ':'It is '+d.opts[it[1]]+'. ')+it[2],ok);el.appendChild(n);n.focus()}},o)});
  var n=btn(i+1<items.length?'Next':'See the result',function(){i++;next()});
  el.appendChild(h('p',null,(i+1)+' of '+items.length));el.appendChild(h('p',{class:'q',style:'font-size:1.2rem;margin:0 0 4px'},it[0]));el.appendChild(h('div',{class:'opts'},bs));el.appendChild(p)}
 start()}
/* Pseudocode workbench: d={examples:[[name,code,inputs,question]], h:height} */
function runner(el,d){
 var ex=select(d.examples.map(function(e,i){return[i,e[0]]}),function(v){load(+v)}),
  ta=h('textarea',{class:'code',spellcheck:'false',autocapitalize:'off',autocomplete:'off','aria-label':'Pseudocode'}),ln=h('div',{class:'ln','aria-hidden':'true'}),
  out=h('div',{class:'out','aria-live':'polite'}),task=h('p',{style:'margin:0 0 12px'}),tr=h('div'),inI=h('input',{type:'text',autocomplete:'off'}),inRow=h('form',{class:'row',hidden:true,style:'margin-top:10px'},field('Input',inI),h('button',{class:'btn',type:'submit'},'Enter')),
  gen=null,pending=null,mode='',rows=[],cols=[],last={},auto=[],curL=0;
 if(d.h)ta.style.height=d.h+'px';
 function nums(){var n=ta.value.split('\n').length;clear(ln);for(var i=1;i<=n;i++){ln.appendChild(i===curL?h('b',null,i):document.createTextNode(i));if(i<n)ln.appendChild(document.createTextNode('\n'))}ln.scrollTop=ta.scrollTop}
 ta.addEventListener('input',function(){if(ta.value.indexOf('<-')>=0){var p=ta.selectionStart,b=ta.value.slice(0,p),k=(b.match(/<-/g)||[]).length;ta.value=ta.value.replace(/<-/g,'←');ta.selectionStart=ta.selectionEnd=p-k}stop();nums()});
 ta.addEventListener('scroll',function(){ln.scrollTop=ta.scrollTop});
 function load(i){var e=d.examples[i];ta.value=e[1];ta.scrollTop=0;auto=(e[2]||[]).slice();clear(task);if(e[3])task.textContent=e[3];ti.value=auto.join(', ');stop();clear(out);clear(tr);out.textContent='Press Run, or Step to go line by line.'}
 function stop(){gen=null;pending=null;mode='';curL=0;inRow.hidden=true;nums()}
 function put(t,c){out.appendChild(h('div',c?{class:c}:null,t));out.scrollTop=1e6}
 function note(e){if(!e.vars)return;var ch={},any=false,k;for(k in e.vars){if(last[k]!==e.vars[k]){ch[k]=1;any=true;if(cols.indexOf(k)<0)cols.push(k)}}if(any){rows.push([prevL,e.vars,ch,'']);last=e.vars}prevL=e.line}
 var prevL=0,queue=[];
 function begin(m){clear(out);clear(tr);rows=[];cols=[];last={};prevL=0;queue=ti.value.trim()?ti.value.split(',').map(function(s){return s.trim()}):[];mode=m;gen=Pseudo.run(ta.value,{trace:true});}
 function advance(val){try{var r=gen.next(val),c=0;while(true){
   if(r.done||r.value.type==='end'){if(!r.done)note({vars:r.value.vars,line:0});curL=0;nums();draw();put('Program finished.','in');gen=null;mode='';return}
   var e=r.value;
   if(e.type==='out'){put(e.text);rows.push([e.line,last,{},e.text])}
   else if(e.type==='in'){if(queue.length){var q=queue.shift();put(e.name+' ← '+q,'in');r=gen.next(q);continue}pending=e;inRow.hidden=false;inRow.querySelector('label').textContent='Value for '+e.name+' ';inI.value='';curL=e.line;nums();draw();inI.focus({preventScroll:true});return}
   else{note(e);if(mode==='step'){curL=e.line;nums();draw();return}if(++c%2000===0&&rows.length>3000)rows.splice(300,rows.length-600)}
   r=gen.next()}}catch(x){if(!(x instanceof Pseudo.PErr))throw x;curL=x.line||0;nums();draw();put((x.line?'Line '+x.line+': ':'')+x.message,'er');gen=null;mode='';inRow.hidden=true}}
 function draw(){clear(tr);if(!rows.length)return;var cs=cols.slice(0,12),hasOut=rows.some(function(r){return r[3]!==''}),rs=rows.slice(-120);
  tr.appendChild(h('h4',{style:'margin:18px 0 6px;font-size:1.15rem'},'Trace table'));
  tr.appendChild(table(['Line'].concat(cs,hasOut?['OUTPUT']:[]),rs.map(function(r){return[String(r[0]||'')].concat(cs.map(function(c){return h('td',r[2][c]?{class:'ch'}:null,r[2][c]?r[1][c]:'')}),hasOut?[r[3]]:[])}),'trace'));var t=tr.lastChild;t.scrollTop=1e6}
 inRow.addEventListener('submit',function(ev){ev.preventDefault();if(!pending)return;var v=inI.value;put(pending.name+' ← '+v,'in');pending=null;inRow.hidden=true;advance(v)});
 var ti=h('input',{type:'text',placeholder:'leave empty to type as you go',size:'24',autocomplete:'off'});
 el.appendChild(row(field('Example',ex)));el.appendChild(task);
 var sym=row();['←','<>','<=','>='].forEach(function(s){sym.appendChild(h('button',{type:'button',class:'tok','aria-label':'Insert '+s,onclick:function(){var a=ta.selectionStart;ta.setRangeText(s+' ',a,ta.selectionEnd,'end');ta.focus();stop()}},s))});sym.insertBefore(h('span',null,'Insert (or type <- for the arrow)'),sym.firstChild);
 el.appendChild(sym);
 el.appendChild(h('div',{class:'two'},h('div',null,h('div',{class:'ed'},ln,ta)),h('div',null,row(btn('Run',function(){stop();try{begin('run')}catch(x){return bad(x)}advance()}),btn('Step',function(){if(pending){inI.focus();return}if(!gen){try{begin('step')}catch(x){return bad(x)}}mode='step';advance()},true),btn('Stop',function(){stop();put('Stopped.','in')},true)),row(field('Inputs, separated by commas',ti)),out,inRow,tr)));
 function bad(x){gen=null;clear(out);curL=x.line||0;nums();put('Line '+x.line+': '+x.message,'er')}
 load(0);return{load:load,ta:ta}}
window.W={reg:function(id,f){reg[id]=f},match:function(id,d){reg[id]=function(el){match(el,d)}},runner:runner,h:h,btn:btn,row:row,say:say,tell:tell,clear:clear,rnd:rnd,shuffle:shuffle,table:table,field:field,range:range,select:select,svg:svgEl,
 start:function(){[].forEach.call(document.querySelectorAll('[data-w]'),function(el){var f=reg[el.dataset.w];if(!f){console.error('No activity '+el.dataset.w);return}clear(el);f(el)})
  // the page grows once activities load, so go to the linked place again
  if(location.hash){var t=document.getElementById(location.hash.slice(1));if(t)t.scrollIntoView()}}};
})();
