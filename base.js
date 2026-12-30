"use strict";
/* ==========================================================================
   REBULIÇO · base.js
   Personagens, sons, efeitos, transições, cenários e componentes comuns.
   ========================================================================== */
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK='#231512';

/* ============ PERSONAGENS ============
   boneco(jogador, estado) devolve um SVG montado por partes. Troque o estado com humor(svg, estado).
   Estados: parado, falando, feliz, nervoso, assustado, triste, comemorando, chamuscado */
const ESTADOS=['parado','falando','feliz','nervoso','assustado','triste','comemorando','chamuscado'];
const CORES=[['Tomate','#E5432D','#A82A1C'],['Mostarda','#F5B324','#B97A0C'],['Garrafa','#1F7A5C','#12503C'],['Petróleo','#23748F','#144C60'],['Rosa','#F0719B','#B04169'],['Creme','#F6E3BE','#BFA273'],['Ameixa','#7C3558','#521F39'],['Grafite','#4B5358','#2E3438']];
const EXTRAS=['Nada','Óculos de estrela','Coroa de lata','Laço','Chapéu de festa','Cachecol','Boné de hélice'];

const S=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const E_=(x,y,a,b,f,c='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${c}/>`;
const ln=(d,w=4,c=INK)=>`<path class="l" d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const sb=d=>`<path class="sb" d="${d}" fill="${INK}" fill-opacity=".2" stroke="none"/>`;
const lz=d=>`<path class="lz" d="${d}" fill="none" stroke-width="4.5"/>`;
/* membro com contorno: um traço escuro por baixo e um colorido por cima */
const membro=(d,c,w)=>`<path class="l" d="${d}" fill="none" stroke="${INK}" stroke-width="${w+9}"/><path class="lm" d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const espinhos=(cx,cy,r1,r2,n,a0,a1)=>{let d='';for(let i=0;i<=n*2;i++){const a=(a0+(a1-a0)*i/(n*2))*Math.PI/180,r=i%2?r1*(1+.14*Math.sin(i*2.3)):r2;d+=(i?'L':'M')+(cx+Math.cos(a)*r).toFixed(1)+' '+(cy+Math.sin(a)*r).toFixed(1)}return d+'Z'};

/* ---------- iPhone: som mesmo no modo silencioso, e nada de voltar a página sem querer ---------- */
{const nz={passive:false,capture:true};
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 /* aparelhos antigos não têm audioSession: um áudio mudo em repetição põe a página no canal de mídia, que ignora a chavinha de silêncio */
 if(!navigator.audioSession&&/iP(hone|ad|od)/.test(navigator.userAgent)){let a=null;const liga=()=>{if(!a){const n=4000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.setAttribute('playsinline','')}if(a.paused)a.play().catch(()=>{})};
   for(const n of['touchend','click'])addEventListener(n,liga,true);document.addEventListener('visibilitychange',()=>{if(a&&document.visibilityState!=='visible')a.pause()})}
 /* arrastar a partir da borda é o gesto de voltar do iPhone: o toque que começa ali é segurado aqui e, se foi só um toque, vira clique */
 let b=null;const borda=x=>x<26||x>innerWidth-26;
 document.addEventListener('touchstart',e=>{const t=e.touches[0];b=null;if(e.touches.length!==1||!borda(t.clientX)||!e.cancelable||e.target.closest?.('input'))return;e.preventDefault();b={x:t.clientX,y:t.clientY,alvo:e.target,ult:t.clientY,rola:null};let n=e.target;while(n&&n.nodeType===1){if(n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)){b.rola=n;break}n=n.parentNode}},nz);
 document.addEventListener('touchmove',e=>{if(!b)return;const t=e.touches[0];if(b.rola)b.rola.scrollTop-=t.clientY-b.ult;b.ult=t.clientY},nz);
 document.addEventListener('touchend',e=>{if(!b)return;const t=e.changedTouches[0],q=b;b=null;if(e.cancelable)e.preventDefault();e.stopImmediatePropagation();if(Math.hypot(t.clientX-q.x,t.clientY-q.y)<12)q.alvo.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:t.clientX,clientY:t.clientY}))},nz)}

const PERS={
 faisca:{nome:'Dona Faísca',oficio:'Eletricista',frase:'Esse fio aqui eu mesma enrolei.',pele:'#DB9B68',olhos:[[84,126,11],[116,126,11]],boca:[100,149,.95],topo:[100,84,1],pesc:[100,168,34],busto:[24,44,152,152],om:[68,178],
  bd:membro('M134 178Q154 188 158 204','var(--c)',12)+E_(159,206,10,10,'#F5B324'),be:membro('M66 178Q46 188 42 204','var(--c)',12)+E_(41,206,10,10,'#F5B324'),
  corpo:S('M74 204L72 226H96L97 204Z','#3A4A3E')+S('M126 204L128 226H104L103 204Z','#3A4A3E')+S('M66 172Q100 158 134 172L142 208Q100 220 58 208Z','var(--c)')+S('M80 168H120V188Q100 196 80 188Z','#F6E3BE')+S('M82 180H118V206Q100 212 82 206Z','var(--c)')+sb('M118 168L134 172L142 208Q130 212 118 213Z')+S('M60 196Q100 210 140 196L141 206Q100 219 59 206Z','#8A5A33')+S('M104 186l-9 11h7l-3 9 11-12h-7l4-8z','#F5B324','stroke-width="3"'),
  tras:S(espinhos(100,116,72,44,11,150,390),'#F4EADB')+lz('M44 92L56 100M70 58L76 72'),
  cab:S('M56 130Q56 94 100 94Q144 94 144 130Q144 164 100 166Q56 164 56 130Z','var(--p)')+sb('M126 98Q144 108 144 130Q144 160 108 166Q132 152 132 126Q132 108 126 98Z')+S(espinhos(100,112,34,18,5,205,335),'#F4EADB')+S('M58 104Q100 90 142 104L141 114Q100 101 59 114Z','#5A3A28')+E_(82,103,14,10,'#A9DDE0')+E_(118,103,14,10,'#A9DDE0')+ln('M76 101l6-4M112 101l6-4',3,'#fff')+ln('M62 134l-0 0M66 142q4 3 8 2M134 142q-4 3-8 2',3),
  nariz:E_(100,138,9,7,'#C97B4B')},
 nestor:{nome:'Nestor',oficio:'Porteiro',frase:'Documento e bom humor, por favor.',pele:'#F0C49A',olhos:[[90,50,8],[110,50,8]],boca:[100,88,.62],topo:[100,14,.8],pesc:[100,98,24],busto:[48,-2,104,104],om:[78,108],
  bd:membro('M122 108Q138 134 136 166','var(--c)',11)+E_(136,170,8,9,'#fff'),be:membro('M78 108Q62 134 64 166','var(--c)',11)+E_(64,170,8,9,'#fff'),
  corpo:S('M82 164L80 222H64V228H97L100 178L103 228H136V222H120L118 164Z','#2E3438')+S('M78 100Q100 90 122 100L126 174Q100 180 74 174Z','var(--c)')+sb('M112 95L122 100L126 174L114 177Z')+S('M92 95L100 112L108 95L100 91Z','#fff','stroke-width="3.5"')+ln('M100 114V176',3)+[122,138,154].map(y=>E_(92,y,3.6,3.6,'#F5B324','stroke-width="3"')+E_(108,y,3.6,3.6,'#F5B324','stroke-width="3"')).join('')+S('M68 100H88V107H68Z','#F5B324','stroke-width="3.5"')+S('M112 100H132V107H112Z','#F5B324','stroke-width="3.5"'),
  cab:S('M76 46Q76 28 100 28Q124 28 124 46V72Q122 98 100 98Q78 98 76 72Z','var(--p)')+sb('M116 32Q124 36 124 46V72Q122 96 104 98Q115 88 115 68Z')+E_(74,58,5,8,'var(--p)')+E_(126,58,5,8,'var(--p)')+S('M72 38L77 10Q100 0 123 10L128 38Q100 28 72 38Z','var(--c)')+S('M70 38Q100 26 130 38Q132 44 126 45Q100 35 74 45Q68 44 70 38Z','#2E3438')+S('M100 12l3 6 7 1-5 4 1 7-6-3-6 3 1-7-5-4 7-1z','#F5B324','stroke-width="2.5"'),
  nariz:S('M96 50Q88 72 100 72Q110 72 105 58','#E3A878','stroke-width="4"')+`<g class="big">${S('M100 74Q88 64 74 71Q58 80 46 68Q46 90 68 92Q88 93 100 82Q112 93 132 92Q154 90 154 68Q142 80 126 71Q112 64 100 74Z','#6B3F22')}${ln('M62 82Q76 84 90 77M138 82Q124 84 110 77',3)}</g>`},
 pururuca:{nome:'Pururuca',oficio:'Motoqueira aposentada',frase:'Estacionei na vaga do síndico.',pele:'#F4A3A0',olhos:[[78,82,11],[122,82,11]],boca:[100,125,.95],topo:[100,48,1.05],pesc:[100,140,46],busto:[30,24,140,140],om:[52,152],
  bd:membro('M146 152Q168 166 168 190','var(--c)',17)+S('M158 188h21l-2 14q-9 5-18 0z','#7A4A3E'),be:membro('M54 152Q32 166 32 190','var(--c)',17)+S('M21 188h21l-1 14q-9 5-18 0z','#7A4A3E'),
  tras:membro('M150 190Q176 184 172 168Q164 158 160 172Q162 186 182 176','#F4A3A0',4),
  corpo:S('M66 208L64 227H92L94 208Z','#7A4A3E')+S('M134 208L136 227H108L106 208Z','#7A4A3E')+S('M52 146Q100 116 148 146Q168 206 142 216Q100 224 58 216Q32 206 52 146Z','#F4A3A0')+S('M52 146Q72 130 88 130L92 216Q70 218 58 216Q32 206 52 146Z','var(--c)')+S('M148 146Q128 130 112 130L108 216Q130 218 142 216Q168 206 148 146Z','var(--c)')+sb('M148 146Q168 206 142 216Q130 218 122 217Q146 190 134 137Z')+S('M88 130L72 146L84 156L78 164L93 178L92 146Z','var(--c2)')+S('M112 130L128 146L116 156L122 164L107 178L108 146Z','var(--c2)')+ln('M56 196L76 190M144 196L124 190',3.5)+[62,70].map(x=>E_(x,166,2.6,2.6,'#F6E3BE','stroke-width="2"')).join(''),
  cab:S('M58 64Q44 34 50 26Q72 30 84 50Z','var(--p)')+S('M142 64Q156 34 150 26Q128 30 116 50Z','var(--p)')+S('M60 56Q54 40 56 36Q66 40 74 50Z','#D9716F','stroke="none"')+S('M140 56Q146 40 144 36Q134 40 126 50Z','#D9716F','stroke="none"')+S('M46 92Q46 48 100 48Q154 48 154 92Q154 138 100 138Q46 138 46 92Z','var(--p)')+sb('M136 58Q154 70 154 92Q154 136 108 138Q142 124 142 88Q142 70 136 58Z')+S('M84 52Q88 30 104 26Q100 36 114 34Q108 42 116 50Q100 44 84 52Z','#7A4A3E')+E_(60,108,8,5,'#E87F80','stroke="none"')+E_(140,108,8,5,'#E87F80','stroke="none"'),
  nariz:E_(100,102,21,14,'#E98886')+E_(92,102,3.6,5.5,INK,'stroke="none"')+E_(108,102,3.6,5.5,INK,'stroke="none"')},
 gelo:{nome:'Doutor Gelo',oficio:'Pesquisador',frase:'Não estou rindo. É a minha cara.',pele:'#FFF7EA',olhos:[[83,76,10],[117,76,10]],boca:[100,102,.9],bico:1,topo:[100,34,1],pesc:[100,122,42],busto:[34,16,132,132],om:[56,134],serio:1,
  bd:membro('M144 134Q162 156 158 186','#FFF7EA',15)+S('M148 186Q162 178 168 188Q166 204 154 206Z','#2C3A4C'),be:membro('M56 134Q38 156 42 186','#FFF7EA',15)+S('M52 186Q38 178 32 188Q34 204 46 206Z','#2C3A4C'),
  corpo:S('M70 214Q54 214 54 227H94L92 214Z','#F08A2C')+S('M130 214Q146 214 146 227H106L108 214Z','#F08A2C')+S('M56 126Q100 104 144 126Q160 180 146 212Q100 228 54 212Q40 180 56 126Z','#FFF7EA')+S('M80 118H120L112 214Q100 217 88 214Z','#DDEBEA')+S('M94 122H106L110 132L106 164L100 172L94 164L90 132Z','var(--c)')+S('M56 126Q70 116 84 116L92 150L86 217Q66 216 54 212Q40 180 56 126Z','#fff')+S('M144 126Q130 116 116 116L108 150L114 217Q134 216 146 212Q160 180 144 126Z','#fff')+sb('M144 126Q160 180 146 212Q134 216 126 216Q146 180 134 119Z')+S('M122 160H140V174H122Z','var(--c)','stroke-width="3.5"')+ln('M127 160v-9M133 160v-7',3,'#E5432D')+ln('M66 188h12',3.5),
  cab:S('M52 82Q52 32 100 32Q148 32 148 82Q148 126 100 128Q52 126 52 82Z','#2C3A4C')+S('M100 58Q86 46 72 54Q58 64 62 90Q68 118 100 118Q132 118 138 90Q142 64 128 54Q114 46 100 58Z','var(--p)')+sb('M130 42Q148 56 148 82Q148 124 106 128Q138 114 138 82Q138 56 130 42Z')+S('M53 56Q100 34 147 56L149 66Q100 45 51 66Z','var(--c)')+E_(100,45,12,12,'#DDEBEA')+E_(100,45,4,4,INK,'stroke="none"'),
  nariz:`<g class="ocl">${ln('M70 76a13 13 0 1 0 26 0a13 13 0 1 0-26 0M104 76a13 13 0 1 0 26 0a13 13 0 1 0-26 0M96 74q4-4 8 0',4)}</g>`},
 tita:{nome:'Tita',oficio:'Astronauta de caixa',frase:'Capacete aprovado pela minha mãe.',pele:'#8E5A3A',olhos:[[84,86,9.5],[116,86,9.5]],boca:[100,105,.78],topo:[100,34,1],pesc:[100,136,28],busto:[28,14,144,144],om:[80,150],
  bd:membro('M118 150Q134 160 138 176','#8E5A3A',9)+E_(139,179,7,7,'#8E5A3A'),be:membro('M82 150Q66 160 62 176','#8E5A3A',9)+E_(61,179,7,7,'#8E5A3A'),
  tras:`<g class="capa">${S('M78 140Q50 176 44 208Q64 200 74 210Q86 200 100 210Q114 200 126 210Q136 200 156 208Q150 176 122 140Z','var(--c2)')}</g>`,
  corpo:membro('M90 192V212','#F6E3BE',11)+membro('M110 192V212','#F6E3BE',11)+ln('M85 198h10M85 206h10M105 198h10M105 206h10',4,'#E5432D')+S('M74 227Q74 212 90 213H97V227Z','#F5B324')+S('M126 227Q126 212 110 213H103V227Z','#F5B324')+S('M82 138H118L132 192Q100 202 68 192Z','var(--c)')+sb('M110 138H118L132 192Q124 195 116 196Z')+S('M100 154l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1z','#F5B324','stroke-width="3"'),
  cab:ln('M58 40Q46 22 52 12M142 38Q156 24 150 12',7,INK)+ln('M58 40Q46 22 52 12M142 38Q156 24 150 12',3,'#E5432D')+E_(52,11,6,6,'#F5B324')+E_(150,11,6,6,'#23748F')+S('M50 38L38 26L74 30L80 38Z','#B07C41')+S('M150 36L164 28L126 29L120 37Z','#B07C41')+S('M46 38L154 34L160 134L40 138Z','#D29C5B')+sb('M140 34.500L154 34L160 134L142 134.700Z')+S('M64 62Q64 54 72 54L128 53Q136 53 136 61L138 110Q138 118 130 118H70Q62 118 62 110Z','var(--p)')+S('M64 70Q64 54 74 54L128 53Q136 54 137 70Q118 60 106 68Q88 58 64 70Z','#3A2119')+S('M44 122L62 121L61 131L43 132Z','#F6E3BE','stroke-width="3"')+ln('M144 60v18M151 60v18',3,'#8A5A33')+ln('M50 48l8 6-9 5 8 5',3,'#E5432D'),
  nariz:ln('M98 94q3 3 6 0',3.5)},
 bafo:{nome:'Bafo',oficio:'Aquecedor do prédio',frase:'Foi só um soluço. Juro.',pele:'#5DB07F',olhos:[[80,82,12.5],[120,82,12.5]],boca:[100,125,.95],topo:[100,48,1],pesc:[100,142,38],busto:[30,24,140,140],om:[64,162],
  bd:membro('M134 162Q152 172 152 188','#5DB07F',12)+E_(152,190,8,8,'#5DB07F'),be:membro('M66 162Q48 172 48 188','#5DB07F',12)+E_(48,190,8,8,'#5DB07F'),
  tras:`<g class="rabo">${S('M128 200Q170 218 182 178L194 172L184 160L170 170L178 178Q168 196 134 180Z','#5DB07F')}</g><g class="asa">${S('M66 156Q34 128 24 140Q30 146 26 154Q36 154 36 164Q48 160 66 172Z','#F6A33B')}${S('M134 156Q166 128 176 140Q170 146 174 154Q164 154 164 164Q152 160 134 172Z','#F6A33B')}</g>`,
  corpo:S('M70 206Q60 226 72 227H96V208Z','#5DB07F')+S('M130 206Q140 226 128 227H104V208Z','#5DB07F')+S('M62 158Q100 134 138 158Q152 204 130 214Q100 222 70 214Q48 204 62 158Z','var(--c)')+S('M55 182Q100 196 145 182L145 196Q100 210 55 196Z','#F6E3BE','stroke-width="3.5"')+sb('M138 158Q152 204 130 214Q124 216 116 217Q134 190 126 150Z')+ln('M64 209Q100 220 136 209',3.5),
  cab:S('M66 58Q54 38 60 22Q76 34 84 52Z','#F6E3BE')+S('M134 58Q146 38 140 22Q124 34 116 52Z','#F6E3BE')+S('M90 52L100 32L110 52Z','#F6A33B')+S('M52 88Q54 48 100 48Q146 48 148 88Q160 104 152 122Q134 142 100 142Q66 142 48 122Q40 104 52 88Z','var(--p)')+sb('M134 56Q148 68 148 88Q160 104 152 122Q136 140 110 142Q146 124 138 92Q138 70 134 56Z')+S('M56 112Q100 94 144 112Q152 124 136 132Q100 142 64 132Q48 124 56 112Z','#A9DDA9','stroke="none"'),
  nariz:E_(88,106,4.5,3.5,INK,'stroke="none"')+E_(112,106,4.5,3.5,INK,'stroke="none"')},
 cacto:{nome:'Madame Cacto',oficio:'Diva do segundo andar',frase:'Abraços, só por escrito.',pele:'#6FA653',olhos:[[86,88,10],[114,88,10]],boca:[100,112,.8],topo:[100,28,.9],pesc:[100,134,32],busto:[34,14,132,132],om:[70,152],m:.22,
  bd:membro('M130 146H146Q156 146 156 136V112','#6FA653',15)+ln('M156 130v-12',3,'#4B7B37')+ln('M166 118l7-3M146 124l-6-3',3),be:membro('M70 158H52Q42 158 42 148V128','#6FA653',15)+ln('M42 146v-12',3,'#4B7B37')+ln('M32 134l-7-3M52 138l6-3',3),
  corpo:S('M70 192V120H130V192Z','#6FA653')+ln('M86 146V186M100 150V188M114 146V186',3.5,'#4B7B37')+sb('M118 120H130V192H118Z')+S('M72 198H128L122 227H78Z','#C8623B')+S('M66 186H134V200H66Z','#C8623B')+sb('M114 200H128L122 227H110Z')+S('M75 208H125.500L124 216H76.500Z','var(--c)','stroke-width="3.5"'),
  cab:S('M70 126V84Q70 50 100 50Q130 50 130 84V126Z','#6FA653','class="sc"')+sb('M120 58Q130 66 130 84V126H118V84Q119 68 120 58Z')+[-26,-13,0,13,26].map((a,i)=>E_(100+a*1.05,126+Math.cos(a/18)*7,6,6,'#FFF7EA','stroke-width="3.5"')).join('')+S('M70 48Q70 16 100 14Q130 16 130 48Z','var(--c)')+S('M32 52Q46 40 100 40Q154 40 168 52Q160 64 100 62Q40 64 32 52Z','var(--c)')+S('M70 40Q100 33 130 40V46Q100 40 70 46Z','var(--c2)','stroke-width="3"')+S('M128 40q-8-10 2-14q2-10 10-4q10-2 8 7q6 8-3 11q-4 8-11 3z','#F0719B','stroke-width="3.5"')+E_(138,33,4,4,'#F5B324','stroke-width="2.5"'),
  nariz:ln('M76 80l-7-5M77 86l-8-1M124 80l7-5M123 86l8-1',3.5)},
 ze:{nome:'Zé Antena',oficio:'Utilidades domésticas',frase:'Eu era três panelas e um sonho.',pele:'#BCC5C4',olhos:[[82,84,14],[119,86,9.5]],boca:[101,107,.8],topo:[100,42,.9],pesc:[100,126,36],busto:[28,8,144,144],om:[58,150],
  bd:membro('M142 150Q162 154 164 172','#8D9998',9)+ln('M164 176V192',9,INK)+ln('M164 176V192',4,'#D29C5B')+ln('M164 190q-13 14 0 26q13-12 0-26M164 190v26',4),be:membro('M58 150Q38 154 36 172','#8D9998',9)+ln('M36 176V196',9,INK)+ln('M36 176V196',4,'#D29C5B')+S('M22 196H50Q48 214 36 214Q24 214 22 196Z','#8D9998'),
  corpo:ln('M80 196L70 202L88 208L70 214L84 220',9)+ln('M80 196L70 202L88 208L70 214L84 220',3.5,'#BCC5C4')+ln('M120 196L130 202L112 208L130 214L116 220',9)+ln('M120 196L130 202L112 208L130 214L116 220',3.5,'#BCC5C4')+S('M62 220H94V228H62Z','#4B5358')+S('M106 220H138V228H106Z','#4B5358')+S('M58 138Q58 128 68 128H132Q142 128 142 138V188Q142 198 132 198H68Q58 198 58 188Z','var(--c)')+sb('M128 128H132Q142 128 142 138V188Q142 198 132 198H124Q130 190 130 180Z')+E_(80,164,13,13,'#FFF7EA')+`<g class="pont">${ln('M80 164L87 155',3.5,'#E5432D')}</g>`+S('M102 152H130V160H102Z','#4B5358','stroke-width="3"')+E_(108,176,5,5,'#F5B324','stroke-width="3"')+E_(124,176,5,5,'#A9DDE0','stroke-width="3"')+ln('M66 136h.1M134 190h.1M66 190h.1',5),
  cab:`<g class="ant">${ln('M100 44Q100 26 114 22Q122 16 118 6',8)}${ln('M100 44Q100 26 114 22Q122 16 118 6',3,'#BCC5C4')}${E_(118,5,7,7,'#E5432D')}</g>`+membro('M60 82H48V98H60','#4B5358',5)+membro('M140 82H152V98H140','#4B5358',5)+S('M60 64H140V108Q140 124 124 124H76Q60 124 60 108Z','var(--p)')+sb('M126 64H140V108Q140 124 124 124H112Q128 118 128 104Z')+S('M54 66Q58 44 100 42Q142 44 146 66Q100 74 54 66Z','#9DA9A8')+S('M66 112L82 115L80 124H74Q67 121 66 112Z','#D29C5B','stroke-width="3"')+ln('M126 72h8v10',3),
  nariz:''},
 vovo:{nome:'Vó Turbina',oficio:'Patinadora',frase:'Freio é coisa de gente nova.',pele:'#C98A5E',olhos:[[84,82,10],[116,82,10]],boca:[100,110,.85],topo:[100,30,.85],pesc:[100,130,30],busto:[30,6,140,140],om:[74,146],
  bd:membro('M126 146Q146 158 150 178','var(--c)',12)+E_(151,181,8,8,'#C98A5E'),be:membro('M74 146Q54 158 50 178','var(--c)',12)+E_(49,181,8,8,'#C98A5E'),
  corpo:membro('M86 184V206','#F6E3BE',11)+membro('M114 184V206','#F6E3BE',11)+S('M72 216V204H96V212Q98 216 96 218H72Z','#F0719B')+S('M128 216V204H104V212Q102 216 104 218H128Z','#F0719B')+[77,91,109,123].map(x=>E_(x,222,5,5,'#F5B324','stroke-width="3.5"')).join('')+S('M78 134Q100 126 122 134L138 190Q100 202 62 190Z','var(--c)')+sb('M112 130L122 134L138 190Q128 193 118 195Z')+S('M64 180Q100 192 136 180L138 190Q100 202 62 190Z','#fff')+S('M88 131Q100 144 112 131L108 126H92Z','#fff')+E_(100,156,4,4,'#F5B324','stroke-width="3"')+E_(100,172,4,4,'#F5B324','stroke-width="3"'),
  tras:S('M50 84Q48 38 100 36Q152 38 150 84Q154 112 138 122H62Q46 112 50 84Z','#B9A7D6'),
  cab:E_(100,26,21,17,'#B9A7D6')+ln('M88 24q12-10 23 2M92 32q9-6 16 0',3,'#8D79B0')+S('M60 84Q60 46 100 46Q140 46 140 84Q140 128 100 130Q60 128 60 84Z','var(--p)')+sb('M126 54Q140 66 140 84Q140 126 106 130Q130 114 130 84Q130 64 126 54Z')+S('M58 72Q62 36 100 36Q138 36 142 72Q122 58 100 58Q78 58 58 72Z','#B9A7D6')+S('M58 64Q100 38 142 64L141 74Q100 50 59 74Z','var(--c)')+E_(70,102,8,5,'#E08A74','stroke="none"')+E_(130,102,8,5,'#E08A74','stroke="none"'),
  nariz:E_(100,95,7,6,'#B87547')+`<g class="ocl">${ln('M68 83a16 15 0 1 0 32 0a16 15 0 1 0-32 0M100 83a16 15 0 1 0 32 0a16 15 0 1 0-32 0',3.5,'#F5B324')}</g>`},
 abajur:{nome:'Seu Abajur',oficio:'Luz da sala',frase:'Se eu apagar, ninguém me acha.',pele:'#F9E3A2',olhos:[[82,72,10.5],[118,72,10.5]],boca:[100,99,.9],topo:[100,24,.85],pesc:[100,126,17],busto:[28,2,144,144],om:[92,154],
  bd:membro('M108 154Q134 156 142 178','#D9A441',8)+E_(143,181,7,7,'#D9A441'),be:membro('M92 154Q66 156 58 178','#D9A441',8)+E_(57,181,7,7,'#D9A441'),
  tras:`<path d="M60 116L36 176H164L140 116Z" fill="#FFF3B8" fill-opacity=".5" stroke="none"/>`,
  corpo:S('M92 118H108V204H92Z','#D9A441')+S('M84 138Q100 130 116 138Q124 154 114 168Q100 174 86 168Q76 154 84 138Z','var(--c)')+sb('M110 135L116 138Q124 154 114 168L107 171Q116 152 110 135Z')+E_(100,182,13,7,'#D9A441')+S('M58 226Q58 206 100 204Q142 206 142 226Z','var(--c)')+sb('M118 206Q142 210 142 226H126Q128 212 118 206Z')+ln('M66 218Q100 212 134 218',3.5,'#F6E3BE'),
  cab:S('M72 32H128L150 118Q100 134 50 118Z','var(--p)')+sb('M118 32H128L150 118Q138 122 128 124Q134 78 118 32Z')+S('M72 32H128L131 44Q100 50 69 44Z','var(--c)')+S('M54 104L50 118Q100 134 150 118L146 104Q100 120 54 104Z','var(--c)')+[62,76,92,108,124,138].map((x,i)=>ln(`M${x} ${[123,126,128,128,126,123][i]}v7`,4,'#E5432D')).join('')+`<g class="ant">${ln('M136 120V146',3)}${E_(136,149,5,6,'#E5432D','stroke-width="3.5"')}</g>`+E_(100,29,7,6,'#D9A441')+E_(66,90,7,4.5,'#F2B25C','stroke="none"')+E_(134,90,7,4.5,'#F2B25C','stroke="none"'),
  nariz:ln('M96 84q4 4 8 0',4)},
 polvo:{nome:'Polvina',oficio:'Faz oito coisas por vez',frase:'Oito braços e nenhum pente.',pele:'#B57BD0',olhos:[[80,86,12.5],[120,86,12.5]],boca:[100,116,.9],topo:[100,30,.95],pesc:[100,142,36],busto:[28,8,144,144],om:[66,158],
  bd:membro('M134 158Q158 160 160 182Q160 194 150 192','#B57BD0',12),be:membro('M66 158Q42 160 40 182Q40 194 50 192','#B57BD0',12),
  tras:membro('M76 194Q40 196 34 216Q32 226 44 224','#9A5FB8',11)+membro('M124 194Q160 196 166 216Q168 226 156 224','#9A5FB8',11),
  corpo:membro('M84 196Q76 212 62 220','#B57BD0',13)+membro('M116 196Q124 212 138 220','#B57BD0',13)+membro('M94 198Q94 214 86 222','#B57BD0',13)+membro('M106 198Q106 214 114 222','#B57BD0',13)+S('M66 150Q100 136 134 150L140 198Q100 210 60 198Z','var(--c)')+sb('M122 145L134 150L140 198Q130 201 120 203Q130 172 122 145Z')+S('M80 146Q100 162 120 146L116 140H84Z','#F6E3BE')+ln('M62 184Q100 196 138 184',4,'#F6E3BE'),
  cab:S('M48 92Q44 28 100 28Q156 28 152 92Q152 142 100 144Q48 142 48 92Z','var(--p)')+sb('M134 42Q152 60 152 92Q152 140 108 144Q142 126 142 88Q142 60 134 42Z')+E_(74,48,7,5,'#CFA3E2','stroke="none"')+E_(90,40,4.5,3.5,'#CFA3E2','stroke="none"')+E_(126,52,6,4.5,'#9A5FB8','stroke="none"')+E_(62,110,8,5,'#E58BC0','stroke="none"')+E_(138,110,8,5,'#E58BC0','stroke="none"'),
  nariz:''},
 nuvem:{nome:'Neide Nuvem',oficio:'Previsão do tempo',frase:'Hoje tem chance de eu chover.',pele:'#DDEAF4',olhos:[[84,82,11],[116,82,11]],boca:[100,107,.9],topo:[100,32,.95],pesc:[100,134,28],busto:[26,8,148,148],om:[74,150],
  bd:membro('M126 150Q148 160 150 182','var(--c)',12)+E_(151,186,8,8,'#DDEAF4'),be:membro('M74 150Q52 160 50 182','var(--c)',12)+E_(49,186,8,8,'#DDEAF4'),
  corpo:membro('M88 194V210','#DDEAF4',10)+membro('M112 194V210','#DDEAF4',10)+S('M72 227Q72 214 80 212V202H97V227Z','#F5B324')+S('M128 227Q128 214 120 212V202H103V227Z','#F5B324')+S('M78 138Q100 130 122 138L136 200Q100 210 64 200Z','var(--c)')+sb('M112 134L122 138L136 200Q128 203 118 204Z')+ln('M100 138V205',3)+E_(92,158,3.6,3.6,'#F6E3BE','stroke-width="3"')+E_(92,178,3.6,3.6,'#F6E3BE','stroke-width="3"')+S('M80 134Q100 148 120 134L117 128H83Z','var(--c2)'),
  tras:'',
  cab:S('M52 124Q28 122 32 98Q28 78 50 74Q50 46 78 46Q92 28 114 38Q138 34 144 60Q168 62 168 86Q174 116 148 124Q128 138 100 134Q74 138 52 124Z','var(--p)')+sb('M144 60Q168 62 168 86Q174 116 148 124Q134 134 114 134Q152 120 152 88Q154 74 144 60Z')+S('M72 58Q80 48 92 50M46 90Q44 82 52 80','none')+E_(66,104,8,5,'#F2A9B8','stroke="none"')+E_(134,104,8,5,'#F2A9B8','stroke="none"')+S('M150 40l-10 15h9l-5 14 17-19h-9l6-10z','#F5B324','stroke-width="3.5"'),
  nariz:''}
};
const IDS=Object.keys(PERS);
const fixaVisual=f=>({pers:PERS[f?.pers]?f.pers:'faisca',cor:Math.abs(f?.cor|0)%CORES.length,acc:Math.abs(f?.acc|0)%EXTRAS.length});

function extra(P,n){const[x,y,s]=P.topo,[a,b,w]=P.pesc,o=P.olhos,T=t=>`<g class="ext" transform="translate(${x} ${y}) scale(${s})">${t}</g>`;
  if(n===1){const m=(cx,cy)=>{const r=Math.max(15,o[0][2]*1.65);let d='';for(let i=0;i<10;i++){const g=-Math.PI/2+i*Math.PI/5,q=i%2?r*.58:r*1.12;d+=(i?'L':'M')+(cx+Math.cos(g)*q).toFixed(1)+' '+(cy+Math.sin(g)*q).toFixed(1)}return S(d+'Z','#F0719B','fill-opacity=".72" stroke-width="4"')};return`<g class="ext">${ln(`M${o[0][0]+8} ${o[0][1]}H${o[1][0]-8}`,4)}${m(...o[0])}${m(...o[1])}</g>`}
  if(n===2)return T(S('M-24 6L-30-20L-14-8L0-28L14-8L30-20L24 6Q0 12-24 6Z','#F5B324')+E_(0,-3,4,4,'#E5432D','stroke-width="3"')+sb('M12 9L18-12L30-20L24 6Z'));
  if(n===3)return T(S('M0-4Q-26-26-30-8Q-30 12 0 0Z','#E5432D')+S('M0-4Q26-26 30-8Q30 12 0 0Z','#E5432D')+E_(0,-3,8,8,'#A82A1C'));
  if(n===4)return T(S('M-20 6L0-46L20 6Q0 12-20 6Z','#23748F')+ln('M-13-8L9-20M-17 2L15-8',4.5,'#F5B324')+E_(0,-46,7,7,'#E5432D'));
  if(n===5)return`<g class="ext">${S(`M${a-w} ${b-6}Q${a} ${b+8} ${a+w} ${b-6}L${a+w} ${b+8}Q${a} ${b+22} ${a-w} ${b+8}Z`,'#F5B324')}${S(`M${a+w*.35} ${b+10}l16-3 6 36-17 4z`,'#F5B324')}${ln(`M${a+w*.35+4} ${b+30}l16-4M${a-w*.6} ${b}l2 12M${a-w*.1} ${b+3}v12`,4,'#E5432D')}</g>`;
  if(n===6)return T(S('M-26 8Q-24-18 0-18Q24-18 26 8Q0 2-26 8Z','#E5432D')+S('M0-18Q24-18 26 8Q14 4 0 4Z','#F5B324')+ln('M0-18V-30',5)+`<g class="helice">${S('M0-30Q-26-40-28-30Q-26-22 0-30Q26-40 28-30Q26-22 0-30Z','#23748F','stroke-width="4"')}</g>`);
  return''}
function rosto(P){const pele=P===PERS.gelo?'#F3E4CC':'var(--p)';
  const olho=([x,y,r],i)=>`<g class="olho o${i}" style="transform-origin:${x}px ${y}px"><g class="ab">${E_(x,y,r,r*1.15,'#fff','class="br_"')}<g class="pu">${E_(x+(i?-1:1),y+1,r*.48,r*.54,INK,'stroke="none"')}${E_(x+(i?-1:1)+r*.18,y-r*.2,r*.17,r*.17,'#fff','stroke="none"')}</g></g><ellipse class="pal" cx="${x}" cy="${y}" rx="${r}" ry="${r*1.15}" fill="${pele}" style="transform-origin:${x}px ${y-r*1.15}px"/>${ln(`M${x-r} ${y+r*.35}Q${x} ${y-r*1.1} ${x+r} ${y+r*.35}`,5).replace('"l"','"l ri"')}</g>`;
  const sob=([x,y,r],i)=>`<g class="sob s${i}" style="transform-origin:${x}px ${y-r*1.7}px">${ln(`M${x-r*.9} ${y-r*1.55}Q${x} ${y-r*2.05} ${x+r*.9} ${y-r*1.55}`,5)}</g>`;
  const[x,y,s]=P.boca,B=(c,t)=>`<g class="bc ${c}">${t}</g>`,lin='#E5706A';
  const bocas=P.bico?B('b0',S('M-16-4Q0-16 16-4Q8 10 0 10Q-8 10-16-4Z','#F08A2C'))+B('b1',S('M-13-1Q0 20 13-1Z','#C9601A')+S('M-16-4Q0-18 16-4Q8 3 0 3Q-8 3-16-4Z','#F08A2C'))+B('b2',S('M-14-1Q0 24 14-1Z','#C9601A')+S('M-18-5Q0-19 18-5Q9 3 0 3Q-9 3-18-5Z','#F08A2C'))+B('b3',S('M-16-4Q0-16 16-4Q8 10 0 10Q-8 10-16-4Z','#F08A2C')+ln('M-12 0l6 3 6-4 6 4 6-3',3))+B('b4',S('M-12-2Q0 30 12-2Z','#C9601A')+S('M-15-6Q0-20 15-6Q8 1 0 1Q-8 1-15-6Z','#F08A2C'))+B('b5',S('M-15 0Q0-14 15 0Q8 6 0 5Q-8 6-15 0Z','#F08A2C'))
   :B('b0',ln('M-13-2Q0 9 13-2'))+B('b1',S('M-11-5Q0-9 11-5Q12 12 0 12Q-12 12-11-5Z','#6E1C22')+S('M-7 6Q0 1 7 6Q4 11 0 11Q-4 11-7 6Z',lin,'stroke="none"'))+B('b2',S('M-20-7Q0-2 20-7Q17 17 0 17Q-17 17-20-7Z','#6E1C22')+S('M-17-5Q0 0 17-5L15 2Q0 6-15 2Z','#fff','stroke="none"')+S('M-9 11Q0 4 9 11Q5 16 0 16Q-5 16-9 11Z',lin,'stroke="none"'))+B('b3',S('M-17-5Q0-9 17-5Q19 8 14 8Q0 5-14 8Q-19 8-17-5Z','#fff')+ln('M-16 1Q0-3 16 1M-8-6V7M0-7V6M8-6V7',3))+B('b4',S('M0-10Q12-10 11 4Q10 17 0 17Q-10 17-11 4Q-12-10 0-10Z','#6E1C22')+S('M-6 11Q0 5 6 11Q3 15 0 15Q-3 15-6 11Z',lin,'stroke="none"'))+B('b5',ln('M-13 7Q0-7 13 7'));
  return P.olhos.map(olho).join('')+P.olhos.map(sob).join('')+`<g transform="translate(${x} ${y}) scale(${s})"><g class="bocas">${bocas}</g></g>`}

function boneco(j,estado='parado',{busto=false,cls=''}={}){const f=fixaVisual(j),P=PERS[f.pers],C=CORES[f.cor],[ox,oy]=P.om,vb=busto?P.busto.join(' '):'0 0 200 236',nb=busto?'':E_(100,228,52,7,INK,'fill-opacity=".28" stroke="none" class="somb"');
  const cache=f.pers==='nestor'||f.pers==='pururuca'||f.pers==='gelo',[bx,by]=P.boca;
  return`<svg class="bon ${cls}" data-p="${f.pers}" data-e="${estado}" ${P.serio?'data-serio=""':''} viewBox="${vb}" style="--c:${C[1]};--c2:${C[2]};--p:${P.pele};--m:${P.m||1};--d:-${(Math.random()*4).toFixed(2)}s" role="img" aria-label="${P.nome}"><g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${nb}<g class="tudo"><g class="treme"><g class="tras">${P.tras||''}</g><g class="corpo">${P.corpo}</g><g class="br be" style="transform-origin:${ox}px ${oy}px"><g class="mx" style="transform-origin:${ox}px ${oy}px">${P.be}</g></g><g class="br bd" style="transform-origin:${200-ox}px ${oy}px"><g class="mx" style="transform-origin:${200-ox}px ${oy}px">${P.bd}</g></g>${f.acc===5?extra(P,5):''}<g class="cab" style="transform-origin:100px ${P.pesc[1]}px"><g class="cab2" style="transform-origin:100px ${P.pesc[1]}px">${P.cab}${rosto(P)}${P.nariz}${f.acc&&f.acc!==5?extra(P,f.acc):''}</g></g>
  <g class="suor">${[[P.busto[0]+16,P.olhos[0][1]-14],[P.busto[0]+P.busto[2]-16,P.olhos[0][1]-6]].map(([x,y],i)=>`<path class="gota g${i}" d="M${x} ${y}q8 12 0 17q-8-5 0-17z" fill="#8FD3E8" stroke-width="3.5"/>`).join('')}</g><g class="lagr"><path class="gota g2" d="M${P.olhos[0][0]-4} ${P.olhos[0][1]+P.olhos[0][2]}q7 10 0 15q-7-5 0-15z" fill="#8FD3E8" stroke-width="3.5"/></g>
  <g class="fuma">${[0,1,2].map(i=>`<circle class="fm f${i}" cx="${f.pers==='bafo'?[86,114,100][i]:[84,116,100][i]}" cy="${f.pers==='bafo'?100:P.olhos[0][1]-P.olhos[0][2]*2.6}" r="${[8,7,9][i]}" fill="#EFE6DA" stroke-width="3.5"/>`).join('')}</g></g></g></g></svg>`}
const humor=(el,e)=>{const s=el?.matches?.('.bon')?el:el?.querySelector?.('.bon');if(s&&ESTADOS.includes(e))s.dataset.e=e;return s};
/* reação própria de cada morador ao ser escolhido */
const reage=el=>{const s=el?.matches?.('.bon')?el:el?.querySelector?.('.bon');if(!s)return;s.classList.remove('reage');void s.getBoundingClientRect();s.classList.add('reage');clearTimeout(s._r);s._r=setTimeout(()=>s.classList.remove('reage'),1500)};

/* ============ SOM: tudo gerado na hora com Web Audio ============ */
const Som=(()=>{let c,sai,mus,on=LS.g('efeitos')!==false,mu=LS.g('musica')!==false,modo='',passo=0,prox=0,calado=false;
  const init=()=>{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;c=new A();const k=c.createDynamicsCompressor();k.connect(c.destination);sai=c.createGain();sai.gain.value=.55;sai.connect(k);mus=c.createGain();mus.gain.value=.26;mus.connect(k);setInterval(toca,60)}if(c.state!=='running')c.resume()};
  const tom=(f,t=0,d=.15,ty='triangle',g=.3,ate=0,o=sai)=>{const T=c.currentTime+t,x=c.createOscillator(),v=c.createGain();x.type=ty;x.frequency.setValueAtTime(f,T);if(ate)x.frequency.exponentialRampToValueAtTime(ate,T+d);v.gain.setValueAtTime(.0001,T);v.gain.linearRampToValueAtTime(g,T+.008);v.gain.exponentialRampToValueAtTime(.0001,T+d);x.connect(v).connect(o);x.start(T);x.stop(T+d+.03)};
  let nb;const chiado=(t=0,d=.1,g=.3,f=2000,ty='bandpass',o=sai,ate=0)=>{if(!nb){nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const T=c.currentTime+t,s=c.createBufferSource(),q=c.createBiquadFilter(),v=c.createGain();s.buffer=nb;q.type=ty;q.frequency.setValueAtTime(f,T);if(ate)q.frequency.exponentialRampToValueAtTime(ate,T+d);v.gain.setValueAtTime(g,T);v.gain.exponentialRampToValueAtTime(.0001,T+d);s.connect(q).connect(v).connect(o);s.start(T,Math.random()*.4,d+.05)};
  const FX={
    toque(){tom(300,0,.07,'triangle',.35,190);chiado(0,.03,.2,1500)},
    escolhe(){tom(420,0,.09,'sine',.4,820)},
    entra(){[392,523,659].forEach((f,i)=>tom(f,i*.07,.16,'triangle',.3))},
    sai(){[523,392,294].forEach((f,i)=>tom(f,i*.08,.16,'triangle',.25))},
    tique(){tom(1100,0,.04,'square',.08)},
    porta(){chiado(0,.3,.28,500,'lowpass',sai,1400);tom(70,.24,.18,'sine',.8,42);chiado(.25,.07,.5,300)},
    abre(){chiado(0,.36,.22,1400,'lowpass',sai,350);tom(60,0,.1,'sine',.4,50)},
    sino(){tom(1319,0,.9,'sine',.34);tom(2637,0,.5,'sine',.1);tom(1047,.24,1.1,'sine',.34);tom(2093,.24,.6,'sine',.1)},
    motor(){tom(62,0,2.2,'sawtooth',.13,96);chiado(0,2.2,.1,240,'lowpass');for(let i=0;i<9;i++)tom(170,i*.24,.03,'square',.07)},
    barrado(){tom(150,0,.22,'sawtooth',.22,120);tom(142,.27,.42,'sawtooth',.22,96);chiado(0,.12,.3,400)},
    whoosh(){chiado(0,.32,.28,500,'bandpass',sai,2600)},
    batida(){tom(130,0,.24,'sine',.9,42);chiado(0,.1,.6,700)},
    carimbo(){tom(110,0,.18,'sine',.9,46);chiado(0,.06,.7,1100)},
    martelo(){tom(900,0,.05,'square',.12,500);chiado(0,.04,.5,2600);tom(210,0,.09,'triangle',.5,110)},
    moeda(){tom(988,0,.08,'square',.12);tom(1319,.08,.3,'square',.12)},
    sobe(){tom(220,0,.5,'triangle',.22,660)},
    tambor(){for(let i=0;i<46;i++)chiado(i*.052,.07,.12+.3*i/46,320+i*4)},
    pratos(){chiado(0,.9,.3,7000,'highpass');[523,659,784,1047].forEach((f,i)=>{tom(f,.02+i*.02,.7,'sawtooth',.09);tom(f/2,0,.6,'triangle',.12)})},
    vitoria(){[523,523,523,698,880,784,698,880,1047].forEach((f,i)=>{const t=[0,.14,.28,.42,.62,.82,.96,1.1,1.3][i];tom(f,t,i===8?1:.18,'sawtooth',.12);tom(f/2,t,.2,'triangle',.2)});chiado(1.3,1.2,.3,7000,'highpass')},
    errado(){[311,294,277,247].forEach((f,i)=>tom(f,i*.2,i===3?.7:.18,'sawtooth',.15,i===3?215:f*.98))},
    explosao(){tom(90,0,1.3,'sine',1,24);chiado(0,1.6,1,1800,'lowpass',sai,90);chiado(.05,.5,.5,4200)},
    choque(){for(let i=0;i<9;i++)chiado(i*.055,.04,.4,2500+R(3000));tom(120,0,.5,'sawtooth',.12)},
    mola(){tom(160,0,.42,'sine',.5,540)},pancada(){tom(420,0,.4,'sine',.14,170);tom(75,.62,.32,'sine',1,34);chiado(.62,.16,.6,500)},
    gelo(){tom(1568,0,.5,'sine',.14,1480);chiado(0,.6,.12,5200)},giro(){[523,659,784,988].forEach((f,i)=>tom(f,i*.1,.12,'square',.08))},
    espirro(){chiado(0,.34,.12,900,'bandpass',sai,2400);chiado(.4,.22,.8,2200)},mesura(){[294,370,440].forEach((f,i)=>tom(f,i*.13,.22,'triangle',.3))},vaso(){[0,.3,.62].forEach((t,i)=>{tom(240-i*20,t+.12,.12,'triangle',.45,120);chiado(t+.12,.04,.3,900)})}};
  FX.faisca=FX.choque;FX.nestor=FX.mesura;FX.pururuca=FX.pancada;FX.tita=FX.giro;FX.bafo=FX.espirro;FX.cacto=FX.vaso;FX.ze=FX.mola;FX.vovo=FX.giro;FX.abajur=FX.choque;FX.polvo=FX.pancada;FX.nuvem=FX.gelo;
  /* tema do prédio: a mesma melodia de 32 passos, vestida de um jeito em cada andar */
  const MEL=[0,0,4,0,7,0,4,9, 0,7,0,4,2,0,0,0, 0,0,5,0,9,0,5,12, 0,11,0,7,4,0,0,0],TEM=[1,0,1,0,1,0,1,1, 0,1,0,1,1,0,0,0, 1,0,1,0,1,0,1,1, 0,1,0,1,1,0,0,0];
  const BAI=[0,0,0,0,5,0,0,0, 0,0,0,7,7,0,0,0, 5,0,0,0,2,0,0,0, 7,0,0,0,7,0,5,0],BT=[1,0,0,1,1,0,0,0, 1,0,0,1,1,0,0,0, 1,0,0,1,1,0,0,0, 1,0,0,1,1,0,1,0];
  const menor=n=>({4:3,9:8,11:10}[n]??n);
  const V={predio:{b:.17,sw:.06,r:262,o:'triangle',g:.34,p:'estalo'},terraco:{b:.15,sw:.03,r:294,o:'square',g:.12,p:'festa',ac:1},
    tribunal:{b:.23,sw:0,r:196,o:'sawtooth',g:.13,m:1,ac:1,p:'marcha'},falsario:{b:.2,sw:.09,r:220,o:'sine',g:.4,m:1,p:'jazz'},
    nitro:{b:.19,sw:0,r:165,o:'square',g:.09,m:1,p:'relogio',ralo:1},nave:{b:.125,sw:0,r:247,o:'square',g:.12,p:'corre',ac:1},obra:{b:.21,sw:.05,r:233,o:'triangle',g:.28,p:'obra'}};
  function toca(){if(!c||c.state!=='running'||!modo||!mu||calado)return prox=0;const v=V[modo]||V.predio;if(prox<c.currentTime)prox=c.currentTime+.05;
    while(prox<c.currentTime+.2){const t=prox-c.currentTime,i=passo%32,volta=(passo/32|0)%4,N=n=>v.r*2**((v.m?menor(n):n)/12);
      if(BT[i])tom(N(BAI[i])/2,t,v.b*1.5,'triangle',.7,0,mus);
      if(TEM[i]&&volta!==3&&!(v.ralo&&volta%2)){tom(N(MEL[i]),t,v.b*1.7,v.o,v.g,0,mus);if(v.ac&&i%4===0)[4,7].forEach(n=>tom(N(n),t,v.b*2,v.o,v.g*.45,0,mus))}
      const P=v.p;if(P==='estalo'){if(i%8===4)chiado(t,.06,.4,2400,'bandpass',mus);if(i%2===0)chiado(t,.02,.07,9000,'highpass',mus)}
      else if(P==='festa'||P==='corre'){if(i%4===0)tom(120,t,.12,'sine',.9,45,mus);if(i%8===4)chiado(t,.1,.45,1800,'bandpass',mus);if(i%2)chiado(t,.03,.12,9000,'highpass',mus)}
      else if(P==='marcha'){if(i%8===0)tom(82,t,.4,'sine',.9,40,mus);if(i%8>5)chiado(t,.05,.2,500,'bandpass',mus)}
      else if(P==='jazz'){if(i%8===4)chiado(t,.05,.5,2100,'bandpass',mus);if(i%4===0||i%8===3)chiado(t,.09,.08,8000,'highpass',mus)}
      else if(P==='relogio'){if(i%2===0)tom(i%4?1500:1900,t,.025,'square',.09,0,mus);if(i%16===0)tom(58,t,.6,'sine',.9,0,mus)}
      else if(P==='obra'){if(i%8===0||i%8===3){chiado(t,.04,.4,2700,'bandpass',mus);tom(760,t,.05,'square',.06,500,mus)}}
      prox+=v.b+(i%2?-v.sw/2:v.sw/2);passo++}}
  const o={init,toca(n){if(on&&c&&c.state==='running')try{FX[n]?.()}catch(e){}},musica(m){if(m!==modo){modo=m;passo=0}},calar(v){calado=v},
    get on(){return on},get mu(){return mu},liga(k){if(k==='e')LS.s('efeitos',on=!on);else LS.s('musica',mu=!mu)},tom:(...a)=>{if(on&&c?.state==='running')tom(...a)},chiado:(...a)=>{if(on&&c?.state==='running')chiado(...a)}};
  addEventListener('pointerdown',init,true);addEventListener('keydown',init,true);return o})();
const vibra=p=>{try{navigator.vibrate?.(p)}catch(e){}};

/* ============ EFEITOS NO CANVAS: confete, fumaça, faíscas, poeira e cacos ============ */
const Fx=(()=>{let L=[],vivo=false,C,x,W,H,D;
  const mede=()=>{C=$('#fx');D=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;C.width=W*D;C.height=H*D;x=C.getContext('2d')};
  const TIP={confete:()=>({vx:Math.random()*14-7,vy:-Math.random()*13-3,g:.32,s:6+Math.random()*9,v:240,c:pick(['#F5B324','#E5432D','#1F7A5C','#FFF1D6','#F0719B','#23748F'])}),
    fumaca:()=>({vx:Math.random()*3-1.5,vy:-Math.random()*2.4-.6,g:-.02,s:10+Math.random()*16,v:55,c:'#EFE6DA'}),poeira:()=>({vx:Math.random()*8-4,vy:-Math.random()*2,g:.03,s:7+Math.random()*10,v:34,c:'#E2C799'}),
    faisca:()=>({vx:Math.random()*14-7,vy:Math.random()*-10-1,g:.45,s:2.5+Math.random()*2.5,v:34,c:pick(['#FFE27A','#F5B324','#fff'])}),caco:()=>({vx:Math.random()*20-10,vy:Math.random()*-14-2,g:.6,s:8+Math.random()*14,v:80,c:pick(['#CDEBE6','#A9DDE0','#fff'])}),
    lasca:()=>({vx:Math.random()*12-6,vy:Math.random()*-10-2,g:.5,s:7+Math.random()*9,v:60,c:pick(['#C98F4E','#A56D33','#E2B374'])})};
  function quadro(){x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);L=L.filter(p=>p.n++<p.v&&p.y<H+40);x.lineWidth=2.5;x.strokeStyle=INK;x.lineJoin='round';
    for(const p of L){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.982;p.r+=p.w;const k=p.n/p.v;x.save();x.translate(p.x,p.y);
      if(p.t==='fumaca'||p.t==='poeira'){const s=p.s*(.5+k)*(k>.7?(1-k)/.3:1);x.fillStyle=p.c;x.beginPath();x.arc(0,0,Math.max(0,s),0,7);x.fill();if(p.t==='fumaca')x.stroke()}
      else if(p.t==='faisca'){x.rotate(Math.atan2(p.vy,p.vx));x.fillStyle=p.c;x.fillRect(-p.s*3*(1-k),-p.s/2,p.s*6*(1-k),p.s)}
      else if(p.t==='caco'){x.rotate(p.r);x.fillStyle=p.c;x.beginPath();x.moveTo(-p.s*.6,-p.s*.4);x.lineTo(p.s*.7,-p.s*.1);x.lineTo(-p.s*.1,p.s*.7);x.closePath();x.fill();x.stroke()}
      else{x.rotate(p.r);const q=p.t==='confete'?Math.abs(Math.cos(p.r*1.7)):.4;x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3*q,p.s,p.s*.66*q+1)}x.restore()}
    if(L.length)requestAnimationFrame(quadro);else{vivo=false;x.clearRect(0,0,W,H)}}
  return{solta(t,X,Y,n=20){if(calmo)n=Math.ceil(n/6);if(!C||W!==innerWidth||H!==innerHeight)mede();for(let i=0;i<n&&L.length<420;i++)L.push({t,x:X+Math.random()*16-8,y:Y+Math.random()*16-8,n:0,r:Math.random()*6,w:Math.random()*.3-.15,...TIP[t]()});if(!vivo){vivo=true;requestAnimationFrame(quadro)}},
    em(t,el,n){const b=el?.getBoundingClientRect?.();if(b)this.solta(t,b.left+b.width/2,b.top+b.height/2,n)}}})();
/* pausa de impacto de 80 ms, depois tremor, som e vibração juntos */
function impacto(forca=1,som='batida'){const a=$('#app');Som.toca(som);vibra(forca>1?[60,30,90]:35);if(calmo)return;a.classList.add('pausa');setTimeout(()=>{a.classList.remove('pausa','tremor','tremorzao');void a.offsetWidth;a.classList.add(forca>1?'tremorzao':'tremor');setTimeout(()=>a.classList.remove('tremor','tremorzao'),620)},80)}
const espera=ms=>new Promise(r=>setTimeout(r,ms));

/* ============ ÍCONES ============ */
const IC={nota:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',nota0:'<path d="M9 18V5l11-2v13M3 3l18 18"/><circle cx="6" cy="18" r="3"/>',som:'<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.500a5 5 0 010 7M19 6a9 9 0 010 12"/>',som0:'<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  taca:'<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H3c0 4 2 5 4.5 5M17 6h4c0 4-2 5-4.5 5M12 14v4M8 21h8l-1-3H9z"/>',gente:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6.5 6.5-6.500s6.5 2.5 6.5 6.500M16 5a3.5 3.5 0 010 6.500M18 14c2.5 1 3.5 3 3.5 6"/>',relogio:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',convite:'<path d="M12 5v14M5 12h14"/>',chapeu:'<path d="M4 17c0-6 3-10 8-10s8 4 8 10M2 17h20"/>',seta:'<path d="M15 5l-7 7 7 7"/>',zap:'<path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-3.8-1zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1-.5-2-1.5-2-2l1-1-1-2z"/>',copia:'<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>',dado:'<path d="M4 4h16v16H4z"/><path d="M8.5 8.500h.1M15.5 15.500h.1M12 12h.1M15.5 8.500h.1M8.5 15.500h.1" stroke-width="3"/>'};
const ico=n=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;

/* ============ COMPONENTES COMUNS ============ */
let toastT;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3400)};
const botao=(txt,id,cls='')=>`<button class="bt ${cls}" id="${id}"><span>${txt}</span></button>`;
const balao=(txt,cls='')=>`<div class="balao ${cls}"><p>${txt}</p></div>`;
const retrato=(p,e='parado',cls='')=>`<span class="ret ${cls}">${boneco(p,e,{busto:true})}</span>`;
const clica=(s,f,som='toque')=>{const e=typeof s==='string'?$(s):s;if(e)e.onclick=ev=>{Som.toca(som);f(ev)};return e};
function folha(html,cls=''){const d=$('#folha');d.className=cls;d.onclose=()=>{if(!d.open)d.innerHTML=''};d.innerHTML=`<div class="fo"><button class="fecha" data-x aria-label="Fechar">${ico('x')}</button>${html}</div>`;if(!d.open)d.showModal();d.scrollTop=0;d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]')){Som.toca('toque');d.classList.add('vai');setTimeout(()=>{if(d.classList.contains('vai'))d.close()},170)}};return d}
/* cronômetro: some sozinho quando a fase não tem tempo */
let ultS=-1;function relogio(){const t=$('#crono'),v=G.v,liga=v&&v.ph==='jogo'&&G.dl&&!JOGOS[v.jogo?.k]?.pagina;t.hidden=!liga;if(!liga)return;const f=Math.max(0,G.dl-Date.now()),s=Math.ceil(f/1000);$('b',t).textContent=s>59?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):s;$('.arco',t).style.strokeDashoffset=100-100*Math.min(1,f/(v.tot||60000));t.classList.toggle('fim',s<=10);if(s!==ultS){if(s<=10&&s>0)Som.toca('tique');ultS=s}}
/* botões de tempo do anfitrião: ponha api.controles() em toda fase de conversa */
const controles=(txt='Continuar')=>G.host?`<div class="ctrl"><button class="bt claro" data-mais><span>+30 segundos</span></button><button class="bt" data-continuar><span>${txt}</span></button></div>`:'';
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mais],[data-continuar]');if(!b)return;Som.toca('toque');act({t:b.matches('[data-mais]')?'mais':'continuar'})});

/* ============ PORTAS DO ELEVADOR: a transição entre todas as telas ============ */
let abrindo=null;async function portas(troca,n){const P=$('#portas');if(abrindo){abrindo=troca;return}abrindo=troca;$('#visor').textContent=n===0?'T':n===5?'★':n??'';
  P.className='fecha';Som.toca('porta');await espera(calmo?60:330);if(!calmo){P.classList.add('bate')}await espera(calmo?30:210);const f=abrindo;abrindo=null;try{f()}catch(e){console.error(e)}await espera(calmo?20:110);P.className='abre';Som.toca('abre');await espera(calmo?60:430);if(P.className==='abre')P.className=''}

/* ============ CENÁRIOS: cada andar tem fundo (c1), meio (c2) e frente (c3) ============
   cena('nitro') devolve o desenho; palco('nitro') é a versão de tela cheia para os minigames. */
const Q=(x,y,w,a,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${a}" fill="${f}" ${e}/>`;
const O=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const nada='stroke="none"',rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const TEMA={terreo:{chao:'#A8472F',chao2:'#8E3724',par:'#2B8579',luz:'#FFD98A'},tribunal:{chao:'#5B2E1C',chao2:'#472213',par:'#7A2036',luz:'#F2B93B'},falsario:{chao:'#C3CFCD',chao2:'#AEBCBA',par:'#EAF0EE',luz:'#FF5A5F'},nitro:{chao:'#3F4743',chao2:'#333A37',par:'#2C3330',luz:'#B7E83E'},nave:{chao:'#33406A',chao2:'#293458',par:'#17234D',luz:'#FF5BB0'},terraco:{chao:'#A8472F',chao2:'#8E3724',par:'#17234D',luz:'#FFD98A'}};
const publico=(cor,n)=>rep(n,i=>{const x=6+i*(300/n),y=238+(i%2)*7,t=i%4;return`<g class="cab-pub" style="animation-delay:${-(i*.37)}s">${t===1?S(`M${x-9} ${y-12}L${x-4} ${y-26}L${x+3} ${y-13}Z`,cor):t===2?Q(x-9,y-27,24,12,cor):t===3?S(`M${x-12} ${y-14}l6-10 5 8 5-10 5 10 6-7 2 12z`,cor):''}${E_(x+3,y,16,17,cor)}${S(`M${x-20} 268Q${x-18} ${y+13} ${x+3} ${y+13}Q${x+24} ${y+13} ${x+26} 268Z`,cor)}</g>`});
const CENAS={
 tribunal:()=>`<g class="c1">${Q(-20,-20,340,300,'#7A2036',nada)}${rep(9,i=>S(`M${-14+i*40} -20h18v240h-18z`,'#6C1B30',nada))}
   ${S('M96 34Q150-6 204 34V150H96Z','#4E1223')}${S('M106 40Q150 6 194 40V150H106Z','#F2C667')}${S('M150 13V150M106 80H194','none')}${S('M106 40Q150 6 194 40V60Q150 26 106 60Z','#E08F3C',nada)}
   ${[[26,4],[240,-4]].map(([x,r])=>`<g transform="rotate(${r} ${x+17} 200)">${S(`M${x} 60h34l-4 142h-26z`,'#EBD9B2')}${S(`M${x+22} 60h12l-4 142h-10z`,'#CDB37F',nada)}${ln(`M${x+9} 66l1 130M${x+17} 66v130`,3)}${S(`M${x-7} 46h48v14h-48z`,'#E3A92F')}${S(`M${x-5} 200h44v12h-44z`,'#E3A92F')}</g>`).join('')}</g>
  <g class="c2"><g class="estatua">${S('M128 150V108Q126 92 140 88H160Q174 92 172 108V150Z','#DCE3DC')}${S('M158 89Q174 92 172 108V150H160Z','#B2BDB4',nada)}${O(150,72,16,'#DCE3DC')}${S('M133 66Q150 60 167 66V75Q150 70 133 75Z','#E5432D')}${S('M134 60Q138 48 150 50Q164 48 166 60Q150 54 134 60Z','#B2BDB4')}<g class="espia">${E_(143,79,4.5,3.5,'#fff','stroke-width="2.5"')}${O(144.5,79,1.7,INK,nada)}${E_(157,79,4.5,3.5,'#fff','stroke-width="2.5"')}${O(158.5,79,1.7,INK,nada)}</g><g class="balanca">${ln('M172 96L200 84',7)}${ln('M172 96L200 84',3,'#DCE3DC')}${ln('M184 78H222M184 78l-7 18M184 78l7 18M222 78l-7 18M222 78l7 18',2.5)}${S('M174 96h20q-3 9-10 9t-10-9z','#E3A92F')}${S('M212 96h20q-3 9-10 9t-10-9z','#E3A92F')}</g></g>
   ${S('M66 150H234L242 226H58Z','#8A4A2A')}${S('M200 150H234L242 226H206Z','#6D3820',nada)}${S('M56 140H244V156H56Z','#B5683B')}${S('M84 168h40v44H82zM138 168h26v44h-26zM178 168h38l2 44h-40z','#6D3820')}${S('M151 174l5 9 10 1-7 7 2 10-10-5-9 5 2-10-8-7 10-1z','#E3A92F','stroke-width="3"')}${Q(74,134,26,7,'#5B2E1C')}<g class="martelo">${ln('M88 128L118 116',8)}${ln('M88 128L118 116',4,'#B5683B')}${S('M76 114l16-6 8 20-16 6z','#8A4A2A')}</g></g>
  <g class="c3">${S('M-20-20H54Q50 60 22 92Q34 130 12 170L-20 176Z','#A62439')}${S('M-20-20H20Q26 50 8 94Q18 130 0 172L-20 176Z','#7F1829',nada)}${S('M320-20H246Q250 60 278 92Q266 130 288 170L320 176Z','#A62439')}${S('M320-20H284Q276 50 294 94Q284 130 302 172L320 176Z','#7F1829',nada)}${S('M4 90h22v9H4zM274 90h22v9h-22z','#E3A92F')}${S('M-20-20H320V12Q296 34 272 12Q248 34 224 12Q200 34 176 12Q152 34 128 12Q104 34 80 12Q56 34 32 12Q8 34-20 12Z','#A62439')}${ln('M-20 12Q8 34 32 12Q56 34 80 12Q104 34 128 12Q152 34 176 12Q200 34 224 12Q248 34 272 12Q296 34 320 12',5,'#E3A92F')}${publico('#35101B',9)}</g>`,
 falsario:()=>{const quadro=(x,y,w,a,t)=>`${Q(x-6,y-6,w+12,a+12,'#D9A441')}${Q(x,y,w,a,'#fff')}${t}${sb(`M${x} ${y+a+6}h${w+6}v8h${-w}z`)}`;return`<g class="c1">${Q(-20,-20,340,300,'#EAF0EE',nada)}${Q(-20,150,340,130,'#D3DDDB',nada)}${S('M-20 148H320V158H-20Z','#D92B34')}
   ${quadro(26,50,56,68,Q(26,50,56,68,'#F5B324',nada)+S('M26 118V92L46 74L62 90L82 78V118Z','#23748F','stroke-width="3"')+O(66,66,7,'#E5432D','stroke-width="3"'))}
   ${quadro(222,38,46,46,Q(222,38,46,46,'#1F7A5C',nada)+S('M238 80q-8-16 3-22q-2-8 1-12h6q3 4 1 12q11 6 3 22z','#F6E3BE','stroke-width="3"')+ln('M236 68h18',3,'#E5432D'))}</g>
  <g class="c2"><g class="camera" style="transform-origin:150px 8px">${Q(145,-10,10,22,'#4B5358')}${S('M126 12h44v22h-44z','#fff')}${S('M170 15l14-4v24l-14-4z','#4B5358')}${O(135,23,4,'#E5432D','stroke-width="2.5" class="led"')}</g>
   ${ln('M118 206L132 92M182 206L168 92M150 206V170',8)}${ln('M118 206L132 92M182 206L168 92M150 206V170',4,'#B5683B')}${S('M106 84Q150 74 194 84L200 168Q184 158 172 172Q158 160 146 172Q132 160 122 172Q110 160 100 168Z','#D92B34')}${S('M176 80L194 84L200 168Q190 162 182 166Z','#A31B25',nada)}${ln('M126 90Q120 130 124 160M150 88V160',3,'#A31B25')}${O(150,78,6,'#F5B324')}
   <g class="guarda">${S('M224 176h48v8h-48zM230 184l-4 36M266 184l4 36','#8A4A2A')}${S('M228 178Q226 138 248 136Q270 138 268 178Z','#23415C')}${S('M258 139Q270 144 268 178H258Z','#172E44',nada)}${S('M232 176h16v40h-20v-7h6zM250 176h16l4 33v7h-18z','#172E44')}<g class="ronca">${O(248,120,17,'#E9B48A')}${S('M229 116Q232 98 248 98Q264 98 267 116Z','#23415C')}${S('M224 114q24-8 48 0v6q-24-7-48 0z','#172E44')}${ln('M238 124q4 3 7 0M251 124q4 3 7 0M244 132q4 4 9 0',3)}</g>${rep(3,i=>`<text class="zz" style="animation-delay:${i*.9}s" x="${270+i*3}" y="100" font-family="Bowlby One" font-size="${13+i*3}" fill="#D92B34" stroke="none">z</text>`)}</g></g>
  <g class="c3"><g class="laser l1">${ln('M-20 60L330 178',7,'#FF5A5F').replace('/>',' opacity=".35"/>')}${ln('M-20 60L330 178',2.5,'#D92B34')}</g><g class="laser l2">${ln('M-20 196L330 84',7,'#FF5A5F').replace('/>',' opacity=".35"/>')}${ln('M-20 196L330 84',2.5,'#D92B34')}</g><g class="laser l3">${ln('M-20 128L330 142',7,'#FF5A5F').replace('/>',' opacity=".35"/>')}${ln('M-20 128L330 142',2.5,'#D92B34')}</g>
   ${[20,82].map(x=>`${S(`M${x-5} 262l3-50h8l3 50z`,'#D9A441')}${O(x+2,208,7,'#D9A441')}`).join('')}${ln('M22 214Q53 244 84 214',10)}${ln('M22 214Q53 244 84 214',5,'#D92B34')}</g>`},
 nitro:()=>`<g class="c1">${Q(-20,-20,340,300,'#2C3330',nada)}${rep(7,j=>rep(8,i=>(i+j)%3?'':Q(-16+i*44+(j%2)*20,-8+j*32,36,22,'#353D39',nada)))}
   ${ln('M-20 28H96Q110 28 110 42V74M320 22H214Q200 22 200 36V60',17)}${ln('M-20 28H96Q110 28 110 42V74M320 22H214Q200 22 200 36V60',9,'#7D8A84')}${S('M46 18h10v20H46zM250 12h10v20h-10zM101 60h18v10h-18z','#F5B324')}
   ${S('M8 62H92V130H8Z','#1D4A3C')}${ln('M18 78h22M46 78l10-6v14zM18 92l10 8 8-10 12 9M62 76q14 2 6 14t10 10M18 114h34M60 116l6-6 6 6',3,'#D8EBDD')}${Q(4,128,92,6,'#B5683B')}
   ${Q(206,82,92,7,'#B5683B')}${S('M216 82V60h12v22zM234 82q-3-20 8-22h2q11 2 8 22zM262 82l6-24h8l6 24z','#A9DDE0')}${S('M216 82V70h12v12zM235 82q-1-12 0-14h16q1 4 0 14zM263 82l3-10h12l3 10z','#E5432D','stroke-width="2.5"')}</g>
  <g class="c2"><g class="lampada">${ln('M150-20V20',4)}${S('M132 32Q136 16 150 16Q164 16 168 32Z','#F5B324')}${S('M142 32h16q0 9-8 9t-8-9z','#FFF6C9')}</g>
   ${S('M-20 178H320V192H-20Z','#8D9998')}${S('M-20 192H320V262H-20Z','#454E4A')}${S('M20 200h52v44H20zM228 200h52v44h-52z','#59635E')}${ln('M38 214h16M246 214h16',4)}
   ${ln('M206 178V146Q206 134 194 134H176',8)}${ln('M206 178V146Q206 134 194 134H176',4,'#A9DDE0')}
   <g class="frasco">${S('M134 84V110L104 158Q96 178 118 178H182Q204 178 196 158L166 110V84Z','#D9F1EC','fill-opacity=".92"')}<g class="liq">${S('M117 146Q133 138 150 146T183 146L192 160Q197 173 180 173H120Q103 173 108 160Z','#A8DB32','stroke-width="2.5"')}</g>${rep(6,i=>`<circle class="bolha" style="animation-delay:${-i*.5}s" cx="${122+i*11}" cy="166" r="${3+i%3*1.5}" fill="#E4FF9A" stroke-width="2"/>`)}${S('M172 122L186 146','none')}${ln('M119 156l12-20',5,'#fff')}${S('M128 76h44v12h-44z','#8D9998')}${S('M136 60h28l-3 17h-22z','#C98F4E')}${S('M126 152l34 4-2 15-33-3z','#FFF1D6','stroke-width="2.5"')}<text x="129" y="165" transform="rotate(6 140 164)" font-family="Bowlby One" font-size="9.5" fill="#E5432D" stroke="none">NÃO!</text></g>
   ${rep(3,i=>`<circle class="vapor" style="animation-delay:${-i*.9}s" cx="${142+i*9}" cy="54" r="7" fill="#C9E98A" stroke-width="2.5"/>`)}
   ${S('M60 178v-9h26v9zM68 169v-20h10v20z','#59635E')}<g class="chama">${S('M73 148q-13-10 0-30q13 20 0 30z','#F08A2C')}${S('M73 148q-6-5 0-15q6 10 0 15z','#FFE27A',nada)}</g></g>
  <g class="c3">${S('M228 262V206Q228 200 234 200H290Q296 200 296 206V262Z','#A8DB32')}${S('M276 200H290Q296 200 296 206V262H276Z','#7DA91F',nada)}${ln('M228 218H296M228 246H296',4)}${S('M262 222l12 18h-24z','#F5B324','stroke-width="3"')}${ln('M262 228v5M262 236.500v.1',3)}</g>`,
 nave:()=>`<g class="c1"><rect x="-20" y="-60" width="340" height="400" fill="#17234D" stroke="none"/>${rep(26,i=>{const x=(i*83)%310-4,y=(i*47)%200-30;return`<path class="estr" style="animation-delay:${-(i*.31)}s" d="M${x} ${y-4}l1.5 3 3 1-3 1-1.5 3-1.5-3-3-1 3-1z" fill="#FFF1D6" stroke="none"/>`})}${O(246,16,25,'#FFF1D6')}${O(238,10,5,'#DDCBA0',nada)}${O(253,24,7,'#DDCBA0',nada)}${S('M232 34Q256 42 270 20Q268 40 246 41Q238 40 232 34Z','#DDCBA0',nada)}
   ${S('M-20 250V150H12V118H46V160H66V136H96V172H206V128H236V104H262V150H284V130H320V250Z','#22325F',nada)}${rep(14,i=>Q(-6+((i*37)%310),158+(i*13)%46,6,8,i%3?'#F5B324':'#2D4075',nada))}</g>
  <g class="c2">${rep(5,i=>`<circle class="fumo" style="animation-delay:${-i*.62}s;--x:${(i%2?1:-1)*(18+i*9)}px" cx="150" cy="236" r="14" fill="#EFE6DA" stroke-width="3"/>`)}
   <g class="foguete">${S('M112 168L78 206V238L116 222Z','#E2368F')}${S('M188 168L222 206V238L184 222Z','#E2368F')}${S('M188 168L222 206V238L208 232V200Z','#A91C66',nada)}${S('M116 222H184L190 240H110Z','#59635E')}${S('M112 224V104Q112 46 150 14Q188 46 188 104V224Z','#D7DED9')}${S('M164 28Q188 56 188 104V224H170V104Q170 60 156 20Z','#A9B5B0',nada)}${S('M118 72Q124 40 150 14Q176 40 182 72Q150 60 118 72Z','#E2368F')}${O(150,104,22,'#F5B324')}${O(150,104,14,'#7FC7DA')}${ln('M142 100q3-6 9-6',3.5,'#fff')}
    ${S('M112 142h30v24h-30z','#C98F4E')}${ln('M118 148h.1M136 148h.1M118 160h.1M136 160h.1',4)}${S('M154 160l34-8v26l-32 6z','#1F7A5C')}${ln('M160 168l20-5M162 176l20-5',3,'#fff')}${ln('M112 190H188M112 206H188',3.5)}${S('M136 190h28v34h-28z','#8A4A2A')}${O(157,208,2.5,'#F5B324','stroke-width="2"')}${ln('M150 14V-2',5)}${`<g class="led">${O(150,-5,5,'#E5432D')}</g>`}</g>
   ${ln('M36 242V176M22 184l28-10M20 196l32-10M24 206l26-8',4)}${S('M54 246V214H86V246Z','#8A4A2A')}${S('M50 206h40v9H50z','#59635E')}</g>
  <g class="c3">${S('M-20 238H320V350H-20Z','#33406A')}${S('M-20 238H320V250H-20Z','#4A5A8C')}${rep(9,i=>S(`M${-16+i*38} 262h30v10h-30z`,'#293458',nada))}${S('M250 262V218Q250 210 262 210H284Q296 210 296 218V262Z','#8D9998')}<g class="exaust">${O(273,234,13,'#454E4A')}${ln('M273 222V246M262 228L284 240M284 228L262 240',4,'#BCC5C4')}</g></g>`,
 terreo:()=>`<g class="c1">${Q(-20,-20,340,300,'#2B8579',nada)}${rep(8,i=>S(`M${2+i*42} 40l9 13-9 13-9-13z`,'#33978A',nada)+S(`M${23+i*42} 84l9 13-9 13-9-13z`,'#33978A',nada))}${Q(-20,150,340,130,'#F6E3BE',nada)}${S('M-20 146H320V157H-20Z','#B5683B')}
   ${S('M196 52h88v66h-88z','#8A4A2A')}${rep(8,i=>Q(202+(i%4)*20,58+(i/4|0)*29,16,24,'#D9A441','stroke-width="2.5"')+ln(`M${206+(i%4)*20} ${66+(i/4|0)*29}h8`,2.5))}${S('M224 60l12-9 4 6-10 9z','#fff','stroke-width="2.5"')}</g>
  <g class="c2"><g class="relog">${O(166,56,18,'#FFF1D6')}${ln('M166 56V45M166 56l8 5',3.5)}</g>
   ${S('M196 168H292V236H196Z','#8A4A2A')}${S('M188 158H300V170H188Z','#B5683B')}${S('M206 180h34v46h-34zM248 180h34v46h-34z','#A85D33')}${S('M206 158q0-13 13-13t13 13z','#F5B324')}${O(219,143,3.5,'#F5B324')}${S('M256 134h30v24h-30z','#4B5358')}${S('M261 139h20v10h-20z','#A8DB32','stroke-width="2.5"')}${ln('M271 134l8-14',3.5)}</g>
  <g class="c3">${S('M12 236l6-44h30l6 44z','#C8623B')}<g class="planta">${S('M33 194Q4 176-2 140Q28 150 34 178Q30 130 40 112Q58 138 42 180Q58 150 80 150Q72 182 40 194Z','#1F7A5C')}${ln('M34 192Q28 162 8 150M38 190Q40 150 41 126M42 190Q56 164 72 156',3,'#12503C')}</g></g>`
};
CENAS.terraco=()=>`<g class="c1"><rect x="-20" y="-60" width="340" height="400" fill="#17234D" stroke="none"/>${rep(30,i=>{const x=(i*71)%310-4,y=(i*53)%190-30;return`<path class="estr" style="animation-delay:${-(i*.27)}s" d="M${x} ${y-4}l1.5 3 3 1-3 1-1.5 3-1.5-3-3-1 3-1z" fill="#FFF1D6" stroke="none"/>`})}${S('M-20 280V170H18V134H54V178H78V150H104V190H196V142H228V116H258V166H284V146H320V280Z','#22325F',nada)}${rep(18,i=>Q(-6+((i*37)%310),172+(i*13)%50,6,8,i%3?'#F5B324':'#2D4075',nada))}</g><g class="c2">${ln('M-20 20Q60 70 150 34Q240 70 320 20',3.5)}${rep(11,i=>{const t=i/10,x=-10+t*320,y=20+Math.abs(Math.sin(t*Math.PI*2))*24;return`<g class="lamp" style="animation-delay:${-i*.3}s">${E_(x,y+9,6,8,['#F5B324','#E5432D','#7FC7DA','#F0719B'][i%4],'stroke-width="2.5"')}</g>`})}</g><g class="c3">${Q(-20,244,340,40,'#A8472F')}${rep(12,i=>Q(-16+i*28,214,13,32,'#F6E3BE'))}${Q(-20,204,340,13,'#F6E3BE')}</g>`;
/* andar em obras: tapumes, fita, placa e cone */
const tapumes=(y,a,placa,dx=0)=>`<g class="obras">${rep(8,i=>{const x=-12+i*41,t=y+[0,9,3,12,5,1,10,4][i];return S(`M${x} ${t+3}l37-4 1 ${a+20}h-38z`,['#D29C5B','#C68D4B','#DDAA6C'][i%3])+S(`M${x+27} ${t}l10-1 1 ${a+20}h-10z`,'#A9743A',nada)+ln(`M${x+8} ${t+14}h.1M${x+8} ${y+a-20}h.1`,5)+(i%3===1?ln(`M${x+14} ${t+30}q4 14 0 26`,2.5,'#A9743A'):'')})}
  <g class="olhinhos">${E_(37,y+42,15,9,INK,nada)}${O(32,y+42,4,'#fff',nada)}${O(43,y+42,4,'#fff',nada)}${O(33,y+42,1.8,INK,nada)}${O(44,y+42,1.8,INK,nada)}</g>
  <g class="fita">${S(`M-20 ${y+14}L320 ${y+2}V${y+17}L-20 ${y+29}Z`,'#F5B324')}${rep(17,i=>S(`M${-16+i*21} ${y+28.6-i*.74}l9-15 9-.3-9 15z`,INK,nada))}</g>
  <g class="placa" style="transform-origin:150px ${y+10}px">${ln(`M150 ${y+12}L104 ${y+32}M150 ${y+12}L196 ${y+32}`,3)}${S(`M90 ${y+32}h120l4 40H86z`,'#FFF1D6')}<text x="150" y="${y+60}" text-anchor="middle" font-family="Bowlby One" font-size="${placa.length>8?17:20}" fill="#E5432D" stroke="none">${placa}</text></g>
  <g transform="translate(${dx} 0)"><g class="cone">${S(`M240 ${y+a-6}h48v10h-48z`,'#C2461F')}${S(`M248 ${y+a-6}L260 ${y+a-52}h8L280 ${y+a-6}z`,'#F0672C')}${S(`M253 ${y+a-24}l4-14h14l4 14z`,'#fff','stroke-width="3"')}</g></g></g>`;
const cena=(k,{obra=false}={})=>{const fora=k==='nave'||k==='terraco';return`<svg class="cena" viewBox="${fora?`0 ${k==='nave'?-32:0} 300 ${k==='nave'?292:260}`:'0 0 300 250'}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${CENAS[k]()}${obra?tapumes(k==='nave'?186:158,k==='nave'?74:88,obra===true?'EM BREVE':obra,obra===true?0:-22):''}</g></svg>`};
/* tela cheia de um andar: cenário em cima, chão embaixo e o conteúdo por cima */
const palco=(k,html,{obra=false,cls=''}={})=>`<section class="palco t-${k} ${cls}"><div class="ceninha">${cena(k,{obra})}</div><div class="chao"></div>${html}</section>`;
const temaDe=n=>n===0?'terreo':n===5?'terraco':ANDARES[n].k;

/* ============ O QUE CADA MINIGAME RECEBE NA FUNÇÃO tela(visao, api) ============ */
const API={el:null,mem:{},novo:true,_sai:[],
  get eu(){return G.me},get souAnfitriao(){return!!G.host},get sala(){return G.room},
  jogador:id=>jog(id),jogadores:()=>(G.v?.jogo?.ids||[]).map(jog).filter(Boolean),online:id=>!G.v?.off.includes(id),
  agir:a=>act({t:'jogo',a}),                        // manda uma ação; chega em acao() no anfitrião
  restante:()=>G.dl?Math.max(0,G.dl-Date.now()):null,
  boneco:(id,estado,op)=>boneco(jog(id),estado,op), // desenho do personagem do jogador
  humor,reage,retrato:(id,e)=>retrato(jog(id),e),balao,botao,controles,palco,cena,folha,toast,ico,
  som:n=>Som.toca(n),musica:n=>Som.musica(n),tom:(...a)=>Som.tom(...a),chiado:(...a)=>Som.chiado(...a),vibra,impacto,efeito:(t,x,y,n)=>Fx.solta(t,x,y,n),efeitoEm:(t,el,n)=>Fx.em(t,el,n),
  aoEvento(f){this._ev=f},                          // recebe o que o anfitrião mandou com api.evento(nome, dados)
  aoSair(f){this._sai.push(f)}};                    // limpeza ao fim do jogo (sensores, animações, microfone)
function fechaJogo(){for(const f of API._sai)try{f()}catch(e){}API._sai=[];API._ev=null;API.mem={};API.el=null;API.novo=true}

/* ============ PLACAR: cada morador sobe no próprio elevador ============ */
function placar(v,{ganhos=null}={}){const P=[...v.players].sort((a,b)=>b.pts-a.pts),M=Math.max(1,...P.map(p=>p.pts)),altura=n=>12+Math.max(0,n)/M*42;
  return`<div class="placar ${P.length>6?'dupla':''}" style="--n:${P.length>6?Math.ceil(P.length/2):P.length}">${P.map((p,i)=>{const g=ganhos?.[p.id]||0,de=ganhos?altura(p.pts-g):12;return`<div class="col" style="--de:${de}%;--ate:${altura(p.pts)}%;--i:${i};--c:${CORES[p.cor][1]}" data-id="${p.id}"><div class="pist"><div class="quem">${boneco(p,ganhos?(g>0?'comemorando':g<0?'triste':'parado'):i===0&&p.pts?'feliz':'parado')}</div>${ganhos&&g?`<b class="ganho">${g>0?'+':''}${g}</b>`:''}<i></i></div><strong>${p.pts}</strong><span>${h(p.nome)}</span></div>`}).join('')}</div>`}
