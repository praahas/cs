// Original diagrams, used on the website (inline SVG) and in the decks (converted to PNG).
const G='#0B3D2E',M='#1F7A5C',L='#E3F1EA',C='#B8621B',CL='#FBEBDD',Y='#E0A526',YL='#FBF1D3',K='#10241C',W='#FFFFFF';
const F="font-family=\"Barlow, Carlito, Calibri, Arial, sans-serif\"";
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const T=(x,y,s,o={})=>`<text x="${x}" y="${y}" font-size="${o.z||18}" font-weight="${o.b?700:500}" fill="${o.c||K}" text-anchor="${o.a||'middle'}"${o.m?' font-family="IBM Plex Mono, Liberation Mono, Courier New, monospace"':''}>${esc(s)}</text>`;
const lines=(x,y,s,o={})=>{const a=String(s).split('|'),z=o.z||18,h=z*1.18,y0=y-(a.length-1)*h/2+z*.35;return a.map((t,i)=>T(x,y0+i*h,t,o)).join('')};
const R=(x,y,w,h,s,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r==null?8:o.r}" fill="${o.f||L}" stroke="${o.s||M}" stroke-width="${o.w||2}"${o.d?` stroke-dasharray="${o.d}"`:''}/>`+(s?lines(x+w/2,y+h/2,s,o):'');
const P=(d,o={})=>`<path d="${d}" fill="${o.f||'none'}" stroke="${o.s||G}" stroke-width="${o.w||2.5}" stroke-linejoin="round" stroke-linecap="round"${o.d?` stroke-dasharray="${o.d}"`:''}${o.ar?` marker-end="url(#${o.s===C?'ac':'ag'})"`:''}${o.as?` marker-start="url(#${o.s===C?'ac':'ag'})"`:''}/>`;
const A=(x1,y1,x2,y2,o={})=>P(`M${x1} ${y1}L${x2} ${y2}`,{...o,ar:1});
const S=(w,h,label,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" ${F}><defs>${[['ag',G],['ac',C]].map(([i,c])=>`<marker id="${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="15" markerHeight="15" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs>${b}</svg>`;
const dot=(x,y,r=5,c=G)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

const D={};
D.pixels=()=>{const p=['01111110','10000001','10100101','10000001','10100101','10011001','10000001','01111110'];let b='';
 p.forEach((r,y)=>[...r].forEach((v,x)=>{b+=`<rect x="${20+x*42}" y="${30+y*42}" width="42" height="42" fill="${v==='1'?G:YL}" stroke="${W}" stroke-width="2"/>`}));
 p.forEach((r,y)=>b+=T(385,58+y*42,r,{m:1,z:24,a:'start'}));
 b+=T(188,20,'8 pixels wide',{z:16})+T(444,20,'What is stored',{z:16})+T(330,396,'8 × 8 pixels × 1 bit = 64 bits = 8 bytes',{z:19,b:1});return S(560,410,'A smiley made of 8 by 8 pixels beside the 64 bits that store it',b)};
D.sound=()=>{const f=x=>210-(80*Math.sin(x/62)+38*Math.sin(x/27+1));let d='',b='';for(let x=0;x<=520;x+=4)d+=(x?'L':'M')+(70+x)+' '+f(x).toFixed(1);
 for(let i=0;i<=7;i++)b+=P(`M70 ${85+i*36}H590`,{s:'#C9DDD3',w:1.2})+T(56,91+i*36,7-i,{z:15});
 b+=P('M70 70V345H600',{w:2.5});
 for(let x=0;x<=520;x+=40){const y=f(x),q=85+Math.round((y-85)/36)*36;b+=P(`M${70+x} 337V${q}`,{s:C,w:3});b+=`<circle cx="${70+x}" cy="${q}" r="7" fill="${Y}" stroke="${C}" stroke-width="2"/>`}
 b+=P(d,{s:M,w:4})+T(330,378,'Time: one sample at each copper line',{z:17})+T(74,52,'Amplitude, stored with 3 bits (0 to 7)',{z:17,a:'start'});return S(620,395,'A sound wave with samples taken at regular times',b)};
D.packet=()=>S(620,330,'A packet with a header, a payload and a trailer',R(20,50,190,90,'Header',{f:G,c:W,b:1,z:24,s:G})+R(218,50,250,90,'Payload',{f:YL,s:Y,b:1,z:24})+R(476,50,124,90,'Trailer',{f:C,s:C,c:W,b:1,z:24})
 +P('M115 140V175')+P('M343 140V175')+P('M538 140V175')+lines(115,225,'Destination address|Packet number|Originator’s address',{z:18})+lines(343,215,'The data itself,|for example part of a photo',{z:18})+lines(538,215,'Error|detection|method',{z:18})+T(310,305,'Packets are small, often around 64 KiB at most',{z:16}));
D.network=()=>{const n={A:[180,90],B:[330,60],C:[250,210],D:[420,190],E:[330,320]},ln=(a,b,o)=>P(`M${n[a][0]} ${n[a][1]}L${n[b][0]} ${n[b][1]}`,o);
 let b=P('M70 200L180 90')+P('M70 200L250 210')+['AB','AC','BD','CD','CE','ED','BC'].map(e=>ln(e[0],e[1],{s:'#8FB3A3'})).join('')+P('M420 190L560 200')+P('M330 60L560 200',{s:'#8FB3A3'});
 b+=P('M70 188L180 78L330 48L556 186',{s:C,w:4,d:'2 10',ar:1})+P('M70 214L250 224L420 204L552 212',{s:G,w:4,d:'2 10',ar:1});
 for(const k in n)b+=`<circle cx="${n[k][0]}" cy="${n[k][1]}" r="25" fill="${W}" stroke="${M}" stroke-width="3"/>`+T(n[k][0],n[k][1]+7,k,{b:1,z:20});
 b+=R(16,170,72,60,'Sender',{f:G,c:W,z:17,b:1})+R(545,170,84,60,'Receiver',{f:G,c:W,z:17,b:1});
 b+=T(500,92,'packets 1 and 3',{z:16,c:C,b:1})+T(470,250,'packet 2',{z:16,b:1})+T(330,372,'Circles are routers',{z:16});return S(645,385,'Packets taking different routes through routers from sender to receiver',b)};
D.cpu=()=>{let b=R(20,20,390,385,'',{f:'#F3FAF6',s:G,w:3})+T(215,50,'CPU',{b:1,z:22});
 b+=R(45,70,160,62,'Control unit (CU)',{f:G,c:W,b:1})+R(225,70,160,62,'Arithmetic logic|unit (ALU)',{f:G,c:W,b:1,z:17});
 const r=[['PC','next address'],['MAR','address in use'],['MDR','data or instruction'],['CIR','current instruction'],['ACC','ALU result']];
 r.forEach((x,i)=>{b+=R(45,150+i*49,340,40,'',{f:W,s:Y,r:5})+T(60,177+i*49,x[0],{b:1,a:'start',z:19})+T(372,177+i*49,x[1],{a:'end',z:16})});
 b+=R(530,20,100,385,'',{f:CL,s:C,w:3})+T(580,50,'RAM',{b:1,z:22});for(let i=0;i<7;i++)b+=R(545,70+i*46,70,36,'',{f:W,s:C,r:3,w:1.5})+T(580,94+i*46,100+i,{m:1,z:17});
 b+=P('M414 125H524',{ar:1,w:6})+T(470,108,'address bus',{z:15})+P('M424 215H516',{as:1,ar:1,s:C,w:5})+T(470,198,'data bus',{z:15})+P('M424 305H516',{as:1,ar:1,w:3})+T(470,288,'control bus',{z:15});return S(650,425,'CPU containing the CU, ALU and five registers, joined to RAM by three buses',b)};
D.vmem=()=>{let b=T(120,30,'RAM',{b:1,z:22})+T(480,30,'Hard drive or SSD',{b:1,z:22})+R(30,45,180,300,'',{f:L,s:G,w:3})+R(360,45,240,300,'',{f:'#F4F4EF',s:'#8A948F',w:3})+R(385,175,190,155,'',{f:CL,s:C,d:'7 5'})+T(480,200,'Virtual memory',{b:1,c:C});
 ['Browser page 1','Browser page 2','Game page 1','Game page 2'].forEach((t,i)=>b+=R(48,62+i*68,144,54,t,{f:W,s:M,z:16}));
 b+=R(400,212,160,44,'Music page 1',{f:W,s:C,z:16})+R(400,268,160,44,'Email page 1',{f:W,s:C,z:16})+T(480,110,'Files and programs',{z:17});
 b+=A(215,230,378,230,{s:C,w:4})+lines(296,205,'page out',{z:16})+A(380,285,217,285,{w:4})+T(296,308,'page in',{z:16});return S(620,365,'Pages moving between RAM and virtual memory on the drive',b)};
D.stack=()=>S(560,370,'Layers from top: applications, operating system, firmware and bootloader, hardware',[['Applications','browser, word processor, game',YL,Y,K],['Operating system','manages memory, files and devices',L,M,K],['Firmware and bootloader','starts the computer',CL,C,K],['Hardware','CPU, RAM, storage, keyboard, screen',G,G,W]].map((r,i)=>R(30+i*0,20+i*85,500,72,'',{f:r[2],s:r[3]})+T(280,50+i*85,r[0],{b:1,z:22,c:r[4]})+T(280,76+i*85,r[1],{z:17,c:r[4]})).join(''));
D.url=()=>S(640,250,'A URL split into protocol, domain name and page',[['https://',20,150,'Protocol',C,CL],['www.example.org',175,265,'Domain name',M,L],['/science.html',445,180,'Web page',Y,YL]].map(([t,x,w,l,s,f])=>R(x,60,w,64,t,{f,s,m:1,z:21,b:1})+P(`M${x+w/2} 124V165`,{s})+T(x+w/2,192,l,{b:1,z:21})).join(''));
D.loop=()=>S(620,380,'A loop: sensor, ADC, microprocessor, actuator, environment and back to sensor',R(20,40,150,70,'Sensor|measures',{f:L})+R(235,40,150,70,'ADC changes|it to digital',{f:L})+R(450,40,150,70,'Microprocessor|compares',{f:G,c:W,b:1})+R(450,230,150,70,'Actuator|acts',{f:CL,s:C})+R(130,220,220,90,'The real world|temperature, light, moisture',{f:YL,s:Y,z:17})
 +A(172,75,231,75)+A(387,75,446,75)+A(525,112,525,226,{s:C})+A(446,265,354,265,{s:C})+P('M126 265H95V114',{ar:1})+lines(405,165,'action needed?|send a signal',{z:16})+T(310,355,'Repeats until the system is switched off',{b:1,z:18}));
D.expert=()=>S(620,370,'Expert system: user, interface, inference engine, rule base and knowledge base',R(20,140,90,70,'User',{f:YL,s:Y,b:1})+R(170,140,120,70,'Interface',{f:L})+R(360,135,230,80,'Inference engine|applies the rules',{f:G,c:W,b:1})+R(350,20,120,70,'Rule base|IF … THEN',{f:CL,s:C,z:17})+R(480,20,125,70,'Knowledge|base: facts',{f:CL,s:C,z:17})+P('M114 175H166',{as:1,ar:1})+P('M294 175H356',{as:1,ar:1})+A(410,92,430,131,{s:C})+A(540,92,520,131,{s:C})+R(330,270,280,70,'Result, with a probability|and an explanation if asked',{f:W,s:G,z:17})+A(475,217,475,266));
D.structure=()=>{const n=(x,y,w,t,o={})=>R(x,y,w,56,t,{z:16,...o});return S(640,360,'Structure diagram for a library app with three levels',P('M320 72V110M100 145V110H540V145M320 110V145')+P('M100 200V235M45 265V235H155V265M320 200V235M265 265V235H375V265M540 200V235M485 265V235H595V265')
 +n(220,16,200,'Library app',{f:G,c:W,b:1,z:20})+n(30,145,140,'Find a book',{f:L,b:1})+n(250,145,140,'Borrow a book',{f:L,b:1})+n(470,145,140,'Return a book',{f:L,b:1})+n(-0+4,265,92,'Search|by title',{f:YL,s:Y})+n(110,265,92,'Search|by author',{f:YL,s:Y})+n(218,265,95,'Check|member',{f:YL,s:Y})+n(327,265,95,'Record|the loan',{f:YL,s:Y})+n(436,265,95,'Update|the stock',{f:YL,s:Y})+n(545,265,91,'Work out|the fine',{f:YL,s:Y}))};
const para=(x,y,w,h,s,o={})=>P(`M${x+18} ${y}H${x+w}L${x+w-18} ${y+h}H${x}Z`,{f:o.f||YL,s:o.s||Y,w:2.5})+lines(x+w/2,y+h/2,s,o);
const dia=(x,y,w,h,s,o={})=>P(`M${x+w/2} ${y}L${x+w} ${y+h/2}L${x+w/2} ${y+h}L${x} ${y+h/2}Z`,{f:o.f||CL,s:o.s||C,w:2.5})+lines(x+w/2,y+h/2,s,o);
D.symbols=()=>S(620,350,'Flowchart symbols',R(30,30,220,62,'Start or Stop',{r:31,f:L})+T(140,118,'Terminator',{z:17,b:1})+para(340,30,240,62,'INPUT Mark')+T(460,118,'Input or output',{z:17,b:1})+R(30,165,220,62,'Total ← Total + 1',{r:0,f:L})+T(140,253,'Process',{z:17,b:1})+dia(350,150,220,95,'Mark > 50?')+T(460,270,'Decision',{z:17,b:1})+A(60,310,220,310)+T(300,316,'Flow line',{z:17,b:1}));
D.flowchart=()=>S(520,560,'Flowchart: input a password, check that its length is at least 8, loop back if not',R(170,15,160,50,'Start',{r:25,f:L})+A(250,65,250,96)+para(125,100,250,56,'INPUT Password')+A(250,156,250,190)+dia(110,194,280,110,'Length at least 8?')+A(250,304,250,352)+T(270,334,'Yes',{a:'start',b:1})+para(115,356,270,56,'OUTPUT “Accepted”')+A(250,412,250,452)+R(170,456,160,50,'Stop',{r:25,f:L})+P('M390 249H465V128H372',{ar:1})+T(405,240,'No',{a:'start',b:1}));
// logic gates. Each draws at x,y (top left of an 80 x 60 body) and returns svg; inputs at y+16,y+44 output at x+W,y+30
const gate=(k,x,y,s=1)=>{const o={f:L,s:G,w:3/s};let b='';const inv=/NAND|NOR|NOT/.test(k);
 if(k==='NOT')b=P('M14 4L66 30L14 56Z',o);
 else if(/AND/.test(k))b=P('M10 2H38A28 28 0 0 1 38 58H10Z',o);
 else{b=P('M8 2H26Q54 4 70 30Q54 56 26 58H8Q22 30 8 2Z',o);if(k==='XOR')b=P('M-1 2Q13 30 -1 58',o).replace(L,'none')+b}
 const ex=k==='NOT'?66:/AND/.test(k)?66:70;if(inv)b+=`<circle cx="${ex+6}" cy="30" r="6" fill="${W}" stroke="${G}" stroke-width="${3/s}"/>`;
 return`<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`};
const gx={NOT:78,AND:66,NAND:78,OR:70,NOR:82,XOR:70};
D.gates=()=>{let b='';['NOT','AND','OR','NAND','NOR','XOR'].forEach((k,i)=>{const x=80+(i%3)*200,y=30+Math.floor(i/3)*165,s=1.25,w=gx[k]*s;
 if(k==='NOT')b+=P(`M${x-32} ${y+37.5}H${x+17}`);else b+=P(`M${x-32} ${y+20}H${x+(/AND/.test(k)?12:16)}M${x-32} ${y+55}H${x+(/AND/.test(k)?12:16)}`);
 b+=P(`M${x+w} ${y+37.5}H${x+w+26}`)+gate(k,x,y,s)+T(x+45,y+108,k,{b:1,z:22})});return S(620,315,'The six logic gate symbols: NOT, AND, OR, NAND, NOR and XOR',b)};
D.circuit=()=>{let b=P('M60 76H150M60 104H150M206 90H330V171H384M60 270H145M204 270H330V199H384M442 185H540')+gate('AND',140,60)+gate('NOT',130,240)+gate('OR',372,155);
 b+=T(42,82,'A',{b:1,z:24})+T(42,112,'B',{b:1,z:24})+T(42,278,'C',{b:1,z:24})+T(560,193,'X',{b:1,z:24})+T(275,78,'A AND B',{z:17,c:C,b:1})+T(272,298,'NOT C',{z:17,c:C,b:1});return S(600,330,'Circuit: A and B into AND, C into NOT, both into OR, output X',b)};
D.circuit2=()=>{let b=P('M60 76H266M60 150H105M168 150H225V104H266M322 90H395V135H436M60 250H395V163H436M494 149H560')+gate('NOT',90,120)+gate('AND',256,60)+gate('OR',424,119);
 b+=T(42,83,'H',{b:1,z:24})+T(42,158,'R',{b:1,z:24})+T(42,258,'M',{b:1,z:24})+T(582,157,'W',{b:1,z:24});return S(610,290,'Circuit: H and NOT R into AND, then OR with M, output W',b)};
D._gate=gate;D._gx=gx;
module.exports=D;
if(require.main===module){const fs=require('fs');const names=Object.keys(D).filter(k=>k[0]!=='_');require('fs').mkdirSync('/tmp/d',{recursive:true});
 (async()=>{const sharp=require('sharp');const tiles=[];for(let i=0;i<names.length;i++){const buf=await sharp(Buffer.from(D[names[i]]()),{density:110}).resize({width:460,height:340,fit:'contain',background:'#fff'}).png().toBuffer();tiles.push({input:buf,left:(i%4)*470,top:Math.floor(i/4)*350})}
 await sharp({create:{width:1880,height:350*Math.ceil(names.length/4),channels:3,background:'#ddd'}}).composite(tiles).png().toFile('/tmp/d/sheet.png')})()}
