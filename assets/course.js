/* Navigation, progress, quizzes, reveals and code samples. */
(function(){'use strict';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var KEY='igcse-cs',db={};try{db=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}}
var j=$('#jump');if(j)j.addEventListener('change',function(){if(j.value)location.href=j.value});
$$('[data-led]').forEach(function(l){var c=db[l.dataset.led]||{};if(c.best>=.8){l.className='led on';l.title='Quiz passed'}else if(c.best!==undefined||c.tries){l.className='led half';l.title='Quiz started'}});
// glossary
var gs=$('#gs');if(gs)gs.addEventListener('input',function(){var q=gs.value.trim().toLowerCase(),n=0;$$('#gt tbody tr').forEach(function(r){var ok=r.textContent.toLowerCase().indexOf(q)>=0;r.hidden=!ok;n+=ok});$('#gn').hidden=n>0});
// reveal buttons
document.addEventListener('click',function(ev){var b=ev.target.closest('.reveal');if(!b)return;var a=b.nextElementSibling,s=a.hidden;a.hidden=!s;b.setAttribute('aria-expanded',s);b.textContent=s?b.dataset.l.replace('Show','Hide'):b.dataset.l});
$$('.fc').forEach(function(f){f.addEventListener('click',function(){var s=$('span',f),b=$('b',f);s.hidden=!s.hidden;b.style.fontSize=s.hidden?'':'1.02rem';f.setAttribute('aria-pressed',!s.hidden)})});
// worked examples open one step at a time
$$('.stepper').forEach(function(w){var it=$$('li',w).concat($('.ans',w)),n=0;it.forEach(function(x){x.hidden=true});var b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent='Show step 1';w.appendChild(b);
 b.addEventListener('click',function(){if(n>=it.length){it.forEach(function(x){x.hidden=true});n=0}else it[n++].hidden=false;b.textContent=n>=it.length?'Start again':n===it.length-1?'Show the answer':'Show step '+(n+1)})});
// code samples
$$('.tabs').forEach(function(t){t.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;var p=$$('pre',t.parentNode);$$('button',t).forEach(function(x,i){x.setAttribute('aria-pressed',x===b);p[i].hidden=x!==b});var g=$('.runout',t.parentNode);if(g)g.hidden=b.dataset.tab==='1'})});
$$('.go').forEach(function(b){b.addEventListener('click',function(){var pre=$('pre',b.closest('.cd')),o=$('.out',b.parentNode);if(!o){o=document.createElement('div');o.className='out';o.style.marginTop='9px';o.setAttribute('aria-live','polite');b.parentNode.appendChild(o)}
 try{if(pre.dataset.run==='sql'){o.textContent=pre.textContent.split(';').filter(function(x){return x.trim()}).map(function(q){var r=MiniSQL.run(q,MiniSQL.TABLES);return[r.fields.join('\t')].concat(r.rows.map(function(x){return x.map(Pseudo.fmt).join('\t')})).join('\n')}).join('\n\n')}
 else o.textContent=Pseudo.runAll(pre.textContent,JSON.parse(pre.dataset.in||'[]')).join('\n')}catch(x){o.textContent='Line '+x.line+': '+x.message}})});
var main=$('main.ch');if(!main)return;
var ch=main.dataset.ch,me=db[ch]=db[ch]||{};me.obj=me.obj||{};me.ex=me.ex||{};
$$('[data-obj]').forEach(function(c){c.checked=!!me.obj[c.dataset.obj];c.addEventListener('change',function(){me.obj[c.dataset.obj]=c.checked;save()})});
$$('[data-ex]').forEach(function(t){t.value=me.ex[t.dataset.ex]||'';t.addEventListener('input',function(){me.ex[t.dataset.ex]=t.value;save()})});
// quiz
var qs=$$('.qz'),done=0,right=0;
qs.forEach(function(f){f.addEventListener('click',function(ev){var b=ev.target.closest('.o');if(!b||f.dataset.done)return;f.dataset.done=1;done++;me.tries=1;var ok=b.dataset.i===f.dataset.a;if(ok)right++;
 $$('.o',f).forEach(function(o){o.disabled=true;if(o.dataset.i===f.dataset.a)o.classList.add('r')});if(!ok)b.classList.add('x');var p=$('.say',f);p.textContent=(ok?'Correct. ':'Not this time. ')+p.dataset.why;p.className='say '+(ok?'good':'bad');
 if(done===qs.length){var s=right/qs.length;me.best=Math.max(me.best||0,s);$('#score').textContent=right+' out of '+qs.length+(s===1?'. Perfect.':s>=.8?'. Well done.':'. Read the notes on the ones you missed, then try again.');$('#again').hidden=false}save()})});
$('#again').addEventListener('click',function(){done=right=0;qs.forEach(function(f){delete f.dataset.done;$$('.o',f).forEach(function(o){o.disabled=false;o.className='o'});var p=$('.say',f);p.textContent='';p.className='say'});$('#score').textContent='';this.hidden=true;$('#quiz').scrollIntoView()});
// contents list highlight
var links={};$$('.toc a').forEach(function(a){links[a.getAttribute('href').slice(1)]=a});
if('IntersectionObserver'in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){Object.keys(links).forEach(function(k){links[k].classList.toggle('here',k===x.target.id)})}})},{rootMargin:'-15% 0px -75% 0px'});Object.keys(links).forEach(function(k){var s=document.getElementById(k);if(s)io.observe(s)})}
})();
