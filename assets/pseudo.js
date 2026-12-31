/* Pseudocode interpreter for Cambridge IGCSE 0478 style code, and a small SQL engine.
   Works in the browser (window.Pseudo, window.MiniSQL) and in Node (module.exports). */
(function(root){
'use strict';
var KW='DECLARE CONSTANT INPUT OUTPUT IF THEN ELSE ENDIF CASE OF OTHERWISE ENDCASE FOR TO STEP NEXT WHILE DO ENDWHILE REPEAT UNTIL PROCEDURE ENDPROCEDURE FUNCTION RETURNS RETURN ENDFUNCTION CALL OPENFILE READFILE WRITEFILE CLOSEFILE READ WRITE ARRAY INTEGER REAL CHAR STRING BOOLEAN AND OR NOT TRUE FALSE MOD DIV'.split(' ');
var KWS={};KW.forEach(function(k){KWS[k]=1});
var TYPES={INTEGER:1,REAL:1,CHAR:1,STRING:1,BOOLEAN:1};
function PErr(msg,line){this.message=msg;this.line=line;}
PErr.prototype=Object.create(Error.prototype);PErr.prototype.name='PErr';

function lex(src){
  var out=[],lines=src.replace(/\r/g,'').split('\n');
  lines.forEach(function(s,li){
    var i=0,L=li+1,any=false;
    while(i<s.length){
      var c=s[i],m;
      if(/\s/.test(c)){i++;continue}
      if(c==='/'&&s[i+1]==='/')break;
      any=true;
      if((m=/^\d+(\.\d+)?/.exec(s.slice(i)))){out.push({t:'num',v:parseFloat(m[0]),l:L,real:m[0].indexOf('.')>0});i+=m[0].length;continue}
      if((m=/^[A-Za-z_][A-Za-z0-9_]*/.exec(s.slice(i)))){
        var w=m[0];
        if(KWS[w])out.push({t:'kw',v:w,l:L});
        else{ if(KWS[w.toUpperCase()]&&w===w.toLowerCase()&&/^(if|then|else|endif|for|next|while|endwhile|repeat|until|output|input|declare|do|to)$/.test(w))throw new PErr('Write keywords in capital letters: '+w.toUpperCase(),L);
          out.push({t:'id',v:w,l:L});}
        i+=w.length;continue}
      if(c==='"'||c==="'"||c==='“'||c==='‘'){
        var q=c==='“'?'”':c==='‘'?'’':c,j=s.indexOf(q,i+1);
        if(j<0)throw new PErr('This text is missing its closing quotation mark',L);
        out.push({t:'str',v:s.slice(i+1,j),l:L,ch:c==="'"||c==='‘'});i=j+1;continue}
      var two=s.substr(i,2);
      if(two==='<-'){ // assignment arrow typed on a keyboard
        out.push({t:'op',v:'←',l:L});i+=2;continue}
      if(two==='<='||two==='>='||two==='<>'){out.push({t:'op',v:two,l:L});i+=2;continue}
      if('≤≥≠−×÷'.indexOf(c)>=0){out.push({t:'op',v:{'≤':'<=','≥':'>=','≠':'<>','−':'-','×':'*','÷':'/'}[c],l:L});i++;continue}
      if('←+-*/^=<>()[],:&'.indexOf(c)>=0){out.push({t:'op',v:c,l:L});i++;continue}
      throw new PErr('Unexpected symbol '+c,L);
    }
    if(any)out.push({t:'nl',v:'end of line',l:L});
  });
  out.push({t:'eof',v:'end of program',l:lines.length});
  return out;
}

function parse(src){
  var T=lex(src),p=0,subs={};
  function pk(){return T[p]}
  function is(v){var t=T[p];return(t.t==='kw'||t.t==='op')&&t.v===v}
  function err(m,t){throw new PErr(m,(t||T[p]).l)}
  function eat(v,why){if(is(v)){return T[p++]}err('Expected '+v+(why?' '+why:'')+' but found '+(T[p].t==='str'?'"'+T[p].v+'"':T[p].v))}
  function opt(v){if(is(v)){p++;return true}return false}
  function nls(){while(T[p].t==='nl')p++}
  function id(why){if(T[p].t==='id')return T[p++].v;if(T[p].t==='kw')err(T[p].v+' is a keyword, so it cannot be used as a name here');err('Expected '+(why||'a name')+' but found '+T[p].v)}
  function eol(){if(T[p].t==='nl'){p++;return}if(T[p].t==='eof')return;err('Did not expect '+T[p].v+' here')}
  // expressions
  function expr(){return orE()}
  function orE(){var a=andE();while(is('OR')){p++;a={k:'bin',o:'OR',a:a,b:andE()}}return a}
  function andE(){var a=notE();while(is('AND')){p++;a={k:'bin',o:'AND',a:a,b:notE()}}return a}
  function notE(){if(is('NOT')){p++;return{k:'not',a:notE()}}return cmp()}
  function cmp(){var a=add();var t=T[p];if(t.t==='op'&&/^(=|<>|<|<=|>|>=)$/.test(t.v)){p++;a={k:'bin',o:t.v,a:a,b:add(),l:t.l};
    if(T[p].t==='op'&&/^(=|<>|<|<=|>|>=)$/.test(T[p].v))err('Only one comparison at a time. Join two with AND')}return a}
  function add(){var a=mul();while(is('+')||is('-')||is('&')){var t=T[p++];a={k:'bin',o:t.v,a:a,b:mul(),l:t.l}}return a}
  function mul(){var a=pow();while(is('*')||is('/')||is('MOD')||is('DIV')){var t=T[p++];a={k:'bin',o:t.v,a:a,b:pow(),l:t.l}}return a}
  function pow(){var a=un();if(is('^')){var t=T[p++];a={k:'bin',o:'^',a:a,b:pow(),l:t.l}}return a}
  function un(){if(is('-')){p++;return{k:'neg',a:un()}}if(is('+')){p++;return un()}return prim()}
  function args(){var a=[];eat('(');if(!is(')')){do{a.push(expr())}while(opt(','))}eat(')');return a}
  function prim(){
    var t=T[p];
    if(t.t==='num'){p++;return{k:'lit',v:t.v}}
    if(t.t==='str'){p++;return{k:'lit',v:t.v}}
    if(is('TRUE')){p++;return{k:'lit',v:true}}
    if(is('FALSE')){p++;return{k:'lit',v:false}}
    if(is('MOD')||is('DIV')){p++;return{k:'call',n:t.v,a:args(),l:t.l}}
    if(is('(')){p++;var e=expr();eat(')');return e}
    if(is('[')){p++;var it=[];if(!is(']')){do{it.push(expr())}while(opt(','))}eat(']');return{k:'arr',it:it}}
    if(t.t==='id'){p++;
      if(is('('))return{k:'call',n:t.v,a:args(),l:t.l};
      if(is('[')){p++;var ix=[expr()];while(opt(','))ix.push(expr());eat(']');return{k:'idx',n:t.v,i:ix,l:t.l}}
      return{k:'var',n:t.v,l:t.l}}
    err(t.t==='nl'||t.t==='eof'?'This line ends too early':'Did not expect '+t.v+' here');
  }
  function lval(){var t=T[p],n=id('a variable');if(is('[')){p++;var ix=[expr()];while(opt(','))ix.push(expr());eat(']');return{k:'idx',n:n,i:ix,l:t.l}}return{k:'var',n:n,l:t.l}}
  function type(){
    if(opt('ARRAY')){eat('[');var d=[];do{var lo=expr();eat(':');d.push([lo,expr()])}while(opt(','));eat(']');eat('OF');return{arr:d,of:type().n}}
    var t=T[p];if(t.t==='kw'&&TYPES[t.v]){p++;return{n:t.v}}err('Expected a data type: INTEGER, REAL, CHAR, STRING or BOOLEAN')}
  function params(){var a=[];if(opt('(')){if(!is(')')){do{var n=id('a parameter name'),ty=null;if(opt(':'))ty=type();a.push({n:n,ty:ty})}while(opt(','))}eat(')')}return a}
  function block(ends,opener,l){
    var b=[];nls();
    while(true){
      var t=T[p];
      if(t.t==='eof')err(opener?'The '+opener+' on line '+l+' needs '+ends[ends.length-1]:'',{l:l||t.l});
      if(t.t==='kw'&&ends.indexOf(t.v)>=0)return b;
      b.push(stmt());nls();
    }
  }
  function stmt(){
    var t=T[p],l=t.l,s;
    if(t.t==='kw')switch(t.v){
      case'DECLARE':p++;var ns=[id('a variable name')];while(opt(','))ns.push(id());eat(':','and a data type');s={s:'decl',n:ns,ty:type(),l:l};eol();return s;
      case'CONSTANT':p++;var cn=id('a constant name');if(!opt('←'))eat('=','or ←');s={s:'const',n:cn,e:expr(),l:l};eol();return s;
      case'INPUT':p++;if(T[p].t==='str'){s={s:'out',e:[{k:'lit',v:T[p++].v}],l:l};opt(',');var s2={s:'in',v:lval(),l:l};eol();return{s:'seq',b:[s,s2],l:l}}s={s:'in',v:[lval()],l:l};while(opt(','))s.v.push(lval());eol();return{s:'seq',l:l,b:s.v.map(function(v){return{s:'in',v:v,l:l}})};
      case'OUTPUT':p++;var es=[expr()];while(opt(','))es.push(expr());eol();return{s:'out',e:es,l:l};
      case'IF':p++;var c=expr();nls();eat('THEN','after the condition');var a=block(['ELSE','ENDIF'],'IF',l),e=[];if(opt('ELSE'))e=block(['ENDIF'],'IF',l);eat('ENDIF');eol();return{s:'if',c:c,a:a,e:e,l:l};
      case'CASE':p++;eat('OF');var x=lval();eol();nls();var cs=[],ot=null;
        while(!is('ENDCASE')){
          if(T[p].t==='eof')err('The CASE on line '+l+' needs ENDCASE',{l:l});
          if(opt('OTHERWISE')){opt(':');nls();ot=[stmt()];nls();while(!is('ENDCASE')&&T[p].t!=='eof'){ot.push(stmt());nls()}}
          else{var cl=T[p].l,v=add(),v2=null;if(opt('TO'))v2=add();eat(':','after the value');nls();var bd=[stmt()];nls();
            while(!is('ENDCASE')&&!is('OTHERWISE')&&T[p].t!=='eof'&&!caseLabel()){bd.push(stmt());nls()}
            cs.push({v:v,v2:v2,b:bd,l:cl})}
          nls()}
        eat('ENDCASE');eol();return{s:'case',x:x,cs:cs,ot:ot,l:l};
      case'FOR':p++;var fv=id('a loop variable');eat('←');var f=expr();eat('TO');var to=expr(),st=null;if(opt('STEP'))st=expr();eol();var fb=block(['NEXT'],'FOR',l);var nl=T[p].l;eat('NEXT');if(T[p].t==='id'){if(T[p].v!==fv)err('NEXT '+T[p].v+' does not match FOR '+fv+' on line '+l);p++}eol();return{s:'for',v:fv,f:f,to:to,st:st,b:fb,l:l,nl:nl};
      case'WHILE':p++;var wc=expr();opt('DO');eol();var wb=block(['ENDWHILE'],'WHILE',l);eat('ENDWHILE');eol();return{s:'while',c:wc,b:wb,l:l};
      case'REPEAT':p++;eol();var rb=block(['UNTIL'],'REPEAT',l),ul=T[p].l;eat('UNTIL');var uc=expr();eol();return{s:'repeat',c:uc,b:rb,l:l,ul:ul};
      case'PROCEDURE':case'FUNCTION':p++;var nm=id('a name'),ps=params(),rt=null;if(t.v==='FUNCTION'){eat('RETURNS','and a data type');rt=type()}eol();var en='END'+t.v,pb=block([en],t.v,l);eat(en);eol();subs[nm]={n:nm,p:ps,b:pb,fn:t.v==='FUNCTION',rt:rt,l:l};return{s:'nop',l:l};
      case'CALL':p++;var pn=id('a procedure name');s={s:'call',n:pn,a:is('(')?args():[],l:l};eol();return s;
      case'RETURN':p++;s={s:'ret',e:expr(),l:l};eol();return s;
      case'OPENFILE':p++;var fe=expr();eat('FOR');var md=is('READ')?'READ':'WRITE';p++;eol();return{s:'open',f:fe,m:md,l:l};
      case'READFILE':p++;s={s:'read',f:expr(),l:l};eat(',');s.v=lval();eol();return s;
      case'WRITEFILE':p++;s={s:'write',f:expr(),l:l};eat(',');s.e=expr();eol();return s;
      case'CLOSEFILE':p++;s={s:'close',f:expr(),l:l};eol();return s;
      default:err(t.v+' has no matching start, or is in the wrong place');
    }
    if(t.t==='id'){var lv=lval();if(is('='))err('Use ← to store a value. The = sign only compares');eat('←','to store a value');s={s:'set',v:lv,e:expr(),l:l};eol();return s}
    err('A line cannot start with '+t.v);
  }
  function caseLabel(){ // value [TO value] :
    var q=p,t=T[q];if(t.t==='op'&&t.v==='-')t=T[++q];if(t.t!=='num'&&t.t!=='str'&&!(t.t==='kw'&&/TRUE|FALSE/.test(t.v)))return false;q++;
    if(T[q].v==='TO')q+=2;return T[q].t==='op'&&T[q].v===':'}
  var prog=[];nls();while(T[p].t!=='eof'){prog.push(stmt());nls()}
  return{b:prog,subs:subs};
}

function fmt(v){if(v===true)return'TRUE';if(v===false)return'FALSE';if(typeof v==='number'){return String(parseFloat(v.toPrecision(12)))}if(v&&v.arr)return'(array)';return String(v)}
function kind(v){return typeof v==='number'?'number':typeof v==='boolean'?'Boolean':'text'}

/* run(src,opts) returns a generator. It yields {type:'step'|'in'|'out'} events.
   Answer an 'in' event with gen.next(textTypedByUser). */
function* run(src,o){
  o=o||{};var P=parse(src),files=o.files||{},open={},steps=0,max=o.max||200000,depth=0;
  var glob={v:Object.create(null),c:{},ty:{}};
  function E(m,l){throw new PErr(m,l)}
  function find(sc,n){return n in sc.v?sc:(n in glob.v?glob:null)}
  function get(sc,n,l){var s=find(sc,n);if(!s||s.v[n]===undefined)E(n+' has no value yet',l);return s.v[n]}
  function coerce(ty,v,n,l){
    if(!ty||ty.arr)return v;
    var t=ty.n;
    if(t==='INTEGER'){if(typeof v!=='number'||v%1!==0)E(n+' is an INTEGER, so it cannot store '+show(v),l)}
    else if(t==='REAL'){if(typeof v!=='number')E(n+' is a REAL, so it cannot store '+show(v),l)}
    else if(t==='BOOLEAN'){if(typeof v!=='boolean')E(n+' is a BOOLEAN, so it cannot store '+show(v),l)}
    else if(t==='CHAR'){if(typeof v!=='string'||v.length!==1)E(n+' is a CHAR, so it can store only one character',l)}
    else if(typeof v!=='string')E(n+' is a STRING, so it cannot store '+show(v)+'. Put text in quotation marks',l);
    return v}
  function show(v){return typeof v==='string'?'"'+v+'"':fmt(v)}
  function fromInput(ty,s,n,l){
    s=String(s);var t=ty&&(ty.arr?ty.of:ty.n);
    if(t==='STRING'||t==='CHAR')return s;
    if(t==='INTEGER'||t==='REAL'){if(!/^\s*-?\d+(\.\d+)?\s*$/.test(s))E('"'+s+'" is not a number, but '+n+' is '+(t==='INTEGER'?'an INTEGER':'a REAL'),l);return parseFloat(s)}
    if(t==='BOOLEAN'||/^(TRUE|FALSE)$/i.test(s.trim()))return/^true$/i.test(s.trim());
    if(/^\s*-?\d+(\.\d+)?\s*$/.test(s))return parseFloat(s);
    return s}
  function typeOf(sc,n){var s=n in sc.v?sc:glob;return s.ty[n]}
  function* key(sc,a,ix,n,l){
    var k=[];for(var i=0;i<ix.length;i++){var v=yield* ev(sc,ix[i]);if(typeof v!=='number'||v%1)E('The index of '+n+' must be a whole number',l);
      if(a.d){if(a.d.length!==ix.length)E(n+' needs '+a.d.length+(a.d.length>1?' indexes':' index'),l);if(v<a.d[i][0]||v>a.d[i][1])E('Index '+v+' is outside '+n+'['+a.d.map(function(x){return x.join(':')}).join(', ')+']',l)}
      k.push(v)}return k.join(',')}
  function* store(sc,lv,v,l){
    if(lv.k==='var'){
      var s=(lv.n in sc.v)?sc:(lv.n in glob.v?glob:sc);
      if(s.c[lv.n])E(lv.n+' is a constant, so its value cannot change',l);
      coerce(s.ty[lv.n],v,lv.n,l);
      s.v[lv.n]=v;return}
    var h=find(sc,lv.n),a;
    if(!h){a={arr:1,m:{}};sc.v[lv.n]=a}else{a=h.v[lv.n];if(!a||!a.arr)E(lv.n+' is not an array',l)}
    var k=yield* key(sc,a,lv.i,lv.n,l);
    if(a.of)coerce({n:a.of},v,lv.n+'['+k+']',l);
    a.m[k]=v}
  function num(v,o,l){if(typeof v!=='number')E(o+' needs numbers, but it was given '+show(v),l);return v}
  function* ev(sc,e){
    switch(e.k){
      case'lit':return e.v;
      case'var':return get(sc,e.n,e.l);
      case'neg':return-num(yield* ev(sc,e.a),'-');
      case'not':var nv=yield* ev(sc,e.a);if(typeof nv!=='boolean')E('NOT needs TRUE or FALSE',e.l);return!nv;
      case'arr':var A={arr:1,m:{},d:[[1,e.it.length]]};for(var i=0;i<e.it.length;i++){var x=yield* ev(sc,e.it[i]);if(x&&x.arr){A.d=[[1,e.it.length],[1,x.d[0][1]]];for(var q in x.m)A.m[(i+1)+','+q]=x.m[q]}else A.m[i+1]=x}return A;
      case'idx':var h=find(sc,e.n);if(!h||!h.v[e.n]||!h.v[e.n].arr)E(e.n+' is not an array',e.l);var a=h.v[e.n],k=yield* key(sc,a,e.i,e.n,e.l);if(a.m[k]===undefined)E(e.n+'['+k+'] has no value yet',e.l);return a.m[k];
      case'call':return yield* fcall(sc,e);
      case'bin':
        var L=yield* ev(sc,e.a);
        if(e.o==='AND'||e.o==='OR'){if(typeof L!=='boolean')E('Write a full condition on each side of '+e.o,e.l||curLine);if(e.o==='AND'&&!L)return false;if(e.o==='OR'&&L)return true;var R0=yield* ev(sc,e.b);if(typeof R0!=='boolean')E('Write a full condition on each side of '+e.o,e.l||curLine);return R0}
        var R=yield* ev(sc,e.b);
        switch(e.o){
          case'+':if(typeof L==='string'&&typeof R==='string')return L+R;return num(L,'+',e.l)+num(R,'+',e.l);
          case'&':return fmt(L)+fmt(R);
          case'-':return num(L,'-',e.l)-num(R,'-',e.l);
          case'*':return num(L,'*',e.l)*num(R,'*',e.l);
          case'/':if(num(R,'/',e.l)===0)E('Cannot divide by zero',e.l);return num(L,'/',e.l)/R;
          case'^':return Math.pow(num(L,'^',e.l),num(R,'^',e.l));
          case'MOD':case'DIV':return md(e.o,L,R,e.l);
        }
        if(e.o==='=')return L===R;if(e.o==='<>')return L!==R;
        if(typeof L!==typeof R)E('Cannot compare a '+kind(L)+' with a '+kind(R)+' value',e.l);
        return e.o==='<'?L<R:e.o==='<='?L<=R:e.o==='>'?L>R:L>=R;
    }}
  function md(o,a,b,l){num(a,o,l);if(num(b,o,l)===0)E('Cannot divide by zero',l);var d=Math.floor(a/b);return o==='DIV'?d:a-b*d}
  function* fcall(sc,e){
    var a=[];for(var i=0;i<e.a.length;i++)a.push(yield* ev(sc,e.a[i]));
    function need(n){if(a.length!==n)E(e.n+' needs '+n+(n===1?' value':' values')+' in the brackets',e.l)}
    function str(){if(typeof a[0]!=='string')E(e.n+' needs a string',e.l)}
    switch(e.n.toUpperCase()){
      case'MOD':case'DIV':need(2);return md(e.n,a[0],a[1],e.l);
      case'LENGTH':need(1);str();return a[0].length;
      case'UCASE':need(1);str();return a[0].toUpperCase();
      case'LCASE':need(1);str();return a[0].toLowerCase();
      case'SUBSTRING':need(3);str();if(a[1]<1||a[1]+a[2]-1>a[0].length)E('SUBSTRING goes past the end of "'+a[0]+'"',e.l);return a[0].substr(a[1]-1,a[2]);
      case'ROUND':need(2);var f=Math.pow(10,a[1]);return Math.round((num(a[0],'ROUND',e.l)+Number.EPSILON*Math.sign(a[0]))*f)/f;
      case'RANDOM':if(a.length)E('RANDOM() has no values in its brackets. Multiply the result instead',e.l);return(o.random||Math.random)();
    }
    var s=P.subs[e.n];if(!s)E('There is no function called '+e.n,e.l);
    if(!s.fn)E(e.n+' is a procedure. Run it with CALL',e.l);
    var r=yield* sub(s,a,e.l);if(r===undefined)E('Function '+e.n+' ended without RETURN',s.l);return r}
  function* sub(s,a,l){
    if(a.length!==s.p.length)E(s.n+' needs '+s.p.length+' value'+(s.p.length===1?'':'s')+' but got '+a.length,l);
    if(++depth>200)E('Too many subroutine calls inside each other',l);
    var sc={v:Object.create(null),c:{},ty:{}};
    s.p.forEach(function(p,i){sc.v[p.n]=coerce(p.ty,a[i],p.n,l);sc.ty[p.n]=p.ty});
    var r=yield* blk(sc,s.b);depth--;
    if(r&&s.fn&&s.rt)coerce(s.rt,r.v,'The value returned by '+s.n,l);
    return r?r.v:undefined}
  var curLine=0;
  function snap(sc){var r={};[glob,sc].forEach(function(s){for(var n in s.v){var v=s.v[n];if(v===undefined)continue;if(v.arr)for(var k in v.m)r[n+'['+k+']']=fmt(v.m[k]);else r[n]=fmt(v)}});return r}
  function* step(sc,l){curLine=l;if(++steps>max)E('Stopped after '+max+' steps. Is there a loop that never ends?',l);yield{type:'step',line:l,vars:o.trace?snap(sc):null}}
  function* cond(sc,c,l){curLine=l;var v=yield* ev(sc,c);if(typeof v!=='boolean')E('A condition must be TRUE or FALSE',l);return v}
  function* blk(sc,b){for(var i=0;i<b.length;i++){var r=yield* ex(sc,b[i]);if(r)return r}}
  function* ex(sc,s){
    if(s.s==='nop')return;
    if(s.s==='seq')return yield* blk(sc,s.b);
    yield* step(sc,s.l);
    var r,v,k;
    switch(s.s){
      case'decl':
        for(var i=0;i<s.n.length;i++){sc.ty[s.n[i]]=s.ty;
          if(s.ty.arr){var d=[];for(var j=0;j<s.ty.arr.length;j++)d.push([yield* ev(sc,s.ty.arr[j][0]),yield* ev(sc,s.ty.arr[j][1])]);sc.v[s.n[i]]={arr:1,m:{},d:d,of:s.ty.of}}
          else sc.v[s.n[i]]=undefined}return;
      case'const':if(s.n in sc.v)E(s.n+' already exists',s.l);sc.v[s.n]=yield* ev(sc,s.e);sc.c[s.n]=1;return;
      case'out':var t='';for(k=0;k<s.e.length;k++){v=yield* ev(sc,s.e[k]);if(v&&v.arr)E('Output one element at a time, for example '+s.e[k].n+'[1]',s.l);t+=fmt(v)}yield{type:'out',text:t,line:s.l};return;
      case'in':var ty=typeOf(sc,s.v.n),nm=s.v.n;var ans=yield{type:'in',name:nm,line:s.l};yield* store(sc,s.v,fromInput(ty,ans,nm,s.l),s.l);return;
      case'set':v=yield* ev(sc,s.e);yield* store(sc,s.v,v,s.l);return;
      case'if':return yield* blk(sc,(yield* cond(sc,s.c,s.l))?s.a:s.e);
      case'case':v=yield* ev(sc,s.x);for(k=0;k<s.cs.length;k++){var c=s.cs[k],m=yield* ev(sc,c.v),ok=c.v2?(v>=m&&v<=(yield* ev(sc,c.v2))):v===m;if(ok)return yield* blk(sc,c.b)}if(s.ot)return yield* blk(sc,s.ot);return;
      case'for':var a=num(yield* ev(sc,s.f),'FOR',s.l),z=num(yield* ev(sc,s.to),'FOR',s.l),st=s.st?num(yield* ev(sc,s.st),'STEP',s.l):1;if(st===0)E('STEP cannot be 0',s.l);
        for(var n=a;st>0?n<=z:n>=z;n+=st){yield* store(sc,{k:'var',n:s.v},n,s.l);r=yield* blk(sc,s.b);if(r)return r;yield* step(sc,s.nl)}return;
      case'while':while(yield* cond(sc,s.c,s.l)){r=yield* blk(sc,s.b);if(r)return r;yield* step(sc,s.l)}return;
      case'repeat':do{r=yield* blk(sc,s.b);if(r)return r;yield* step(sc,s.ul)}while(!(yield* cond(sc,s.c,s.ul)));return;
      case'call':var sb=P.subs[s.n];if(!sb)E('There is no procedure called '+s.n,s.l);if(sb.fn)E(s.n+' is a function. Use it in an expression, not with CALL',s.l);var ar=[];for(k=0;k<s.a.length;k++)ar.push(yield* ev(sc,s.a[k]));yield* sub(sb,ar,s.l);return;
      case'ret':return{v:yield* ev(sc,s.e)};
      case'open':v=yield* ev(sc,s.f);if(s.m==='WRITE')files[v]=[];else if(!files[v])E('There is no file called '+v,s.l);open[v]={m:s.m,i:0};return;
      case'write':v=yield* ev(sc,s.f);if(!open[v]||open[v].m!=='WRITE')E('Open '+v+' FOR WRITE first',s.l);files[v].push(fmt(yield* ev(sc,s.e)));return;
      case'read':v=yield* ev(sc,s.f);if(!open[v]||open[v].m!=='READ')E('Open '+v+' FOR READ first',s.l);if(open[v].i>=files[v].length)E('There is nothing left to read in '+v,s.l);yield* store(sc,s.v,fromInput(typeOf(sc,s.v.n),files[v][open[v].i++],s.v.n,s.l),s.l);return;
      case'close':v=yield* ev(sc,s.f);if(!open[v])E(v+' is not open',s.l);delete open[v];return;
    }}
  yield* blk(glob,P.b);
  yield{type:'end',vars:o.trace?snap(glob):null};
}
function runAll(src,inputs,o){
  var out=[],g=run(src,o),r=g.next(),i=0;
  while(!r.done){var e=r.value;if(e.type==='out')out.push(e.text);
    if(e.type==='in'){if(i>=inputs.length)throw new PErr('The program needs more input',e.line);r=g.next(inputs[i++])}else r=g.next()}
  return out}

/* ---------- SQL ---------- */
function sql(q,tables){
  function E(m){throw new PErr(m)}
  var s=q.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").trim().replace(/;\s*$/,'');
  if(s.indexOf(';')>=0)E('Run one statement at a time');
  var T=[],re=/\s*(?:'([^']*)'|"([^"]*)"|(-?\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<=|>=|<>|!=|[=<>(),*]))/y,m,i=0;
  while(i<s.length&&/\S/.test(s.slice(i))){re.lastIndex=i;m=re.exec(s);if(!m)E('Cannot read this part: '+s.slice(i,i+15));i=re.lastIndex;
    if(m[1]!==undefined||m[2]!==undefined)T.push({t:'s',v:m[1]!==undefined?m[1]:m[2]});else if(m[3]!==undefined)T.push({t:'n',v:+m[3]});else if(m[4])T.push({t:'w',v:m[4],u:m[4].toUpperCase()});else T.push({t:'o',v:m[5],u:m[5]})}
  var p=0;function is(u){return T[p]&&T[p].u===u}
  function eat(u,h){if(!is(u))E('Expected '+u+(T[p]?' but found '+T[p].v:' at the end')+(h?'. '+h:''));p++}
  var RES=/^(SELECT|FROM|WHERE|ORDER|BY|AND|OR|ASC|DESC|ASCENDING|DESCENDING)$/;
  function word(w){if(!T[p]||T[p].t!=='w'||RES.test(T[p].u))E('Expected '+w+(T[p]?' but found '+T[p].v:' at the end'));return T[p++].v}
  eat('SELECT','A query starts with SELECT');
  var sel=[],agg=false,star=false;
  if(is('*')){p++;star=true}else do{if(is(',')&&0)p++;
    if((is('SUM')||is('COUNT'))&&T[p+1]&&T[p+1].v==='('){var fn=T[p].u;p+=2;var f=is('*')&&fn==='COUNT'?(p++,'*'):word('a field name');eat(')');sel.push({fn:fn,f:f});agg=true}
    else sel.push({f:word('a field name')});
    if(T[p]&&T[p].t==='w'&&!RES.test(T[p].u))E('Put a comma between '+T[p-1].v+' and '+T[p].v);
  }while(is(',')&&++p);
  eat('FROM','Say which table to use');
  var tn=word('a table name'),key=Object.keys(tables).filter(function(k){return k.toUpperCase()===tn.toUpperCase()})[0];
  if(!key)E('There is no table called '+tn+'. Try '+Object.keys(tables).join(' or '));
  var tb=tables[key];
  function fi(n){var k=tb.fields.map(function(f){return f.toUpperCase()}).indexOf(n.toUpperCase());if(k<0)E(key+' has no field called '+n+'. The fields are '+tb.fields.join(', '));return k}
  function value(c,f){var t=T[p];if(!t)E('The condition needs a value');p++;if(t.t==='w'){if(/^(TRUE|FALSE)$/.test(t.u))return t.u==='TRUE';E('Put text in quotation marks: \''+t.v+'\'')}if(t.t==='o')E('Expected a value but found '+t.v);
    var smp=tb.rows[0][c];if(typeof smp==='number'&&t.t==='s')E(f+' is a number, so do not use quotation marks');if(typeof smp==='string'&&t.t==='n')E(f+' is text, so use quotation marks');if(typeof smp==='boolean')E(f+' is Boolean, so use TRUE or FALSE');return t.v}
  function orC(){var a=andC();while(is('OR')){p++;a=(function(x,y){return function(r){return x(r)||y(r)}})(a,andC())}return a}
  function andC(){var a=one();while(is('AND')){p++;a=(function(x,y){return function(r){return x(r)&&y(r)}})(a,one())}return a}
  function one(){if(is('NOT')){p++;var n=one();return function(r){return!n(r)}}if(is('(')){p++;var c=orC();eat(')');return c}
    if(T[p]&&T[p].t!=='w')E('Each condition starts with a field name, for example Species = \'Dog\'');
    var f=word('a field name'),k=fi(f),o=T[p]&&T[p].v;if(!/^(=|<>|!=|<|<=|>|>=)$/.test(o||''))E('Expected a comparison such as = or > after '+f);p++;var v=value(k,f);
    return function(r){var x=r[k];return o==='='?x===v:o==='<>'||o==='!='?x!==v:o==='<'?x<v:o==='<='?x<=v:o==='>'?x>v:x>=v}}
  var w=null,ord=null;
  if(is('WHERE')){p++;w=orC()}
  if(is('ORDER')){p++;eat('BY');ord=[];do{var of=fi(word('a field to sort by')),d=1;if(is('ASC')||is('ASCENDING'))p++;else if(is('DESC')||is('DESCENDING')){p++;d=-1}ord.push([of,d])}while(is(',')&&++p)}
  if(is('WHERE'))E('WHERE must come before ORDER BY');
  if(p<T.length)E('Did not expect '+T[p].v+' here');
  sel.forEach(function(x){if(x.f!=='*'){var k=fi(x.f);if(x.fn==='SUM'&&typeof tb.rows[0][k]!=='number')E('SUM needs a number field, but '+x.f+' is not one')}});
  var rows=tb.rows.filter(function(r){return!w||w(r)});
  if(ord)rows=rows.slice().sort(function(a,b){for(var j=0;j<ord.length;j++){var x=a[ord[j][0]],y=b[ord[j][0]];if(x<y)return-ord[j][1];if(x>y)return ord[j][1]}return 0});
  if(agg){if(sel.some(function(x){return!x.fn}))E('Do not mix SUM or COUNT with other fields here');
    return{fields:sel.map(function(x){return x.fn+'('+x.f+')'}),rows:[sel.map(function(x){return x.fn==='COUNT'?rows.length:+rows.reduce(function(t,r){return t+r[fi(x.f)]},0).toFixed(6)})]}}
  if(star)return{fields:tb.fields.slice(),rows:rows};
  var ks=sel.map(function(x){return fi(x.f)});
  return{fields:ks.map(function(k){return tb.fields[k]}),rows:rows.map(function(r){return ks.map(function(k){return r[k]})})};
}
var TABLES={
 Pets:{fields:['PetID','Name','Species','Age','Weight','Vaccinated'],rows:[['P01','Bruno','Dog',4,18.5,true],['P02','Mitzi','Cat',2,3.9,false],['P03','Coco','Parrot',11,0.4,true],['P04','Rex','Dog',9,31,true],['P05','Luna','Cat',7,4.6,true],['P06','Pip','Rabbit',1,1.8,false]]},
 Films:{fields:['FilmID','Title','Genre','Minutes','Rating','InColour'],rows:[['F1','Paper Boats','Drama',104,7.8,true],['F2','The Last Circuit','Science fiction',131,8.4,true],['F3','Monsoon Express','Comedy',96,6.9,true],['F4','Silent Harbour','Drama',88,8.1,false],['F5','Robot Tiffin','Comedy',92,7.5,true],['F6','Orbit Nine','Science fiction',118,6.2,true],['F7','Grandmother’s Radio','Drama',79,8.8,false],['F8','Penalty Shootout','Sport',110,7.1,true]]}
};
root.Pseudo={run:run,runAll:runAll,parse:parse,fmt:fmt,PErr:PErr};
root.MiniSQL={run:sql,TABLES:TABLES};
if(typeof module!=='undefined'&&module.exports)module.exports={Pseudo:root.Pseudo,MiniSQL:root.MiniSQL};
})(typeof window!=='undefined'?window:globalThis);
