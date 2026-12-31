// Runs every code sample in the content files and compares it with the expected output. Also checks the structure.
const fs=require('fs'),path=require('path'),{Pseudo,MiniSQL}=require('../assets/pseudo.js');
let ok=0,bad=0;const fail=(...m)=>{bad++;console.log('FAIL',...m)};
for(const f of fs.readdirSync(__dirname+'/content').sort()){const c=require('./content/'+f);
  c.quiz.forEach((q,i)=>{if(q.length!==4||q[1].length<3||q[1].length>4||!q[1][q[2]])fail(f,'quiz',i)});
  c.exam.forEach((e,i)=>{if(!e.q||!e.m||!e.ms.length)fail(f,'exam',i)});
  for(const s of c.sections)for(const b of s.blocks){
    if(b.t==='bits')b.rows.forEach(r=>{const n=+r[0];if(!isNaN(n)&&r[1].length===8&&parseInt(r[1],2)!==n)console.log('CHECK',f,b.title,r)});
    if(b.t!=='code'||!b.run)continue;
    try{
      if(b.sql){const qs=b.code.split(';').filter(x=>x.trim()),want=[b.run.rows,b.run.rows2].filter(Boolean);
        qs.forEach((q,i)=>{const got=JSON.stringify(MiniSQL.run(q,MiniSQL.TABLES).rows);got===JSON.stringify(want[i])?ok++:fail(f,b.title,got)})}
      else{const got=JSON.stringify(Pseudo.runAll(b.code,b.run.in));got===JSON.stringify(b.run.out)?ok++:fail(f,b.title,got,JSON.stringify(b.run.out))}
    }catch(e){fail(f,b.title,'line',e.line,e.message)}}
}
console.log(ok,'code samples match,',bad,'failures');process.exit(bad?1:0);
