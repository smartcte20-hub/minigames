"use strict";
/* ==========================================================================
   REBULIÇO · rede.js
   Sincronização copiada do Dublê: várias centrais MQTT públicas ao mesmo tempo,
   mensagens cifradas com a chave da sala, regras só no celular do anfitrião.
   Mudaram apenas os prefixos e as chaves salvas no aparelho.
   ========================================================================== */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)],shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=R(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
const store=(w,k,v)=>{try{const st=window[w];if(v===undefined)return JSON.parse(st.getItem('rebulico:'+k));if(v===null)st.removeItem('rebulico:'+k);else st.setItem('rebulico:'+k,JSON.stringify(v))}catch(e){return null}};
const LS={g:k=>store('localStorage',k),s:(k,v)=>store('localStorage',k,v)},SS={g:k=>store('sessionStorage',k),s:(k,v)=>store('sessionStorage',k,v)};

/* Os minigames se registram aqui: JOGOS.nitro = {info, criar, acao, tique, visao, tela} */
const JOGOS={};
/* Ordem dos andares, de baixo para cima */
const ANDARES=[null,
 {k:'tribunal',nome:'Tribunal do Absurdo',min:3,max:12,minutos:8},
 {k:'falsario',nome:'O Falsário',min:3,max:8,minutos:15},
 {k:'nitro',nome:'Nitroglicerina',min:1,max:12,minutos:8},
 {k:'nave',nome:'Pane na Nave',min:2,max:12,minutos:6}];
/* Um andar pode receber o jogo de dois jeitos:
   1) nitro.js, no encaixe JOGOS.nitro = {info, criar, acao, tique, visao, tela}
   2) nitro.html, uma página completa e independente, que abre dentro do prédio (veja ENCAIXE.md)
   Se o jogo estiver publicado em outro endereço, escreva o link completo aqui: */
const LINKS={tribunal:'',falsario:'',nitro:'',nave:''};
async function procuraPaginas(){const uma=async k=>{if(JOGOS[k])return;if(LINKS[k]){JOGOS[k]={info:{},pagina:LINKS[k]};return}
    if(!/^https?:$/.test(location.protocol))return;try{const r=await fetch(k+'.html',{method:'HEAD',cache:'no-cache'});if(r.ok&&/html/.test(r.headers.get('content-type')||'')&&new URL(r.url).pathname.includes(k)&&!JOGOS[k])JOGOS[k]={info:{},pagina:k+'.html'}}catch(e){}};
  await Promise.race([Promise.all(ANDARES.slice(1).map(a=>uma(a.k))),new Promise(r=>setTimeout(r,3500))])}
const infoAndar=n=>({...ANDARES[n],...(JOGOS[ANDARES[n].k]?.info||{}),andar:n,k:ANDARES[n].k});
const MAX_MORADORES=12;

/* ============ REDE ============ */
const CENTRAIS=(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).get('b')?.split(',').map(u=>[u]))||[['wss://broker.emqx.io:8084/mqtt'],['wss://broker.hivemq.com:8884/mqtt'],['wss://test.mosquitto.org:8081/mqtt'],['wss://public.cloud.shiftr.io','public','public']];
const TE=new TextEncoder(),TD=new TextDecoder();
const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const mstr=s=>{const b=TE.encode(s);return cat([b.length>>8,b.length&255],b)};
const pkt=(t,...b)=>{const d=cat(...b),l=[];let n=d.length;do{let x=n%128;n=n>>7;if(n)x|=128;l.push(x)}while(n);return cat([t],l,d)};
class Net{
  constructor(room,subs,onmsg,onst){Object.assign(this,{room,subs,onmsg,onst,ws:[],seen:new Set(),dead:false,n:0})}
  async open(){const base=await crypto.subtle.importKey('raw',TE.encode('rebulico-v1-'+this.room),'PBKDF2',false,['deriveBits']);
    const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:TE.encode('rebulico.sala'),iterations:60000,hash:'SHA-256'},base,384));
    this.key=await crypto.subtle.importKey('raw',bits.slice(0,32),'AES-GCM',false,['encrypt','decrypt']);this.top='rebulico1/'+Array.from(bits.slice(32),b=>b.toString(16).padStart(2,'0')).join('')+'/';
    if(this.dead)return;CENTRAIS.forEach((_,i)=>this.link(i));
    this.wake=()=>{if(document.visibilityState==='visible')CENTRAIS.forEach((_,i)=>{const w=this.ws[i];if(!w||w.readyState>1)this.link(i)})};document.addEventListener('visibilitychange',this.wake);addEventListener('online',this.wake)}
  link(i){if(this.dead)return;const old=this.ws[i];if(old&&old.readyState<2)return;clearTimeout(old?.rt);let w;const[u,us,pw]=CENTRAIS[i];try{w=new WebSocket(u,'mqtt')}catch(e){return}
    this.ws[i]=w;w.binaryType='arraybuffer';let buf=new Uint8Array(0);
    w.onopen=()=>w.send(pkt(0x10,mstr('MQTT'),[4,us?0xC2:2,0,40],mstr('rb'+uid()),us?mstr(us):[],us?mstr(pw):[]));
    w.onmessage=e=>{w.last=Date.now();buf=cat(buf,new Uint8Array(e.data));for(;;){if(buf.length<2)return;let n=0,m=1,p=1,b;do{if(p>=buf.length)return;b=buf[p++];n+=(b&127)*m;m*=128}while(b&128);if(buf.length<p+n)return;const t=buf[0]>>4,d=buf.slice(p,p+n);buf=buf.slice(p+n);
        if(t===2){if(d[1]!==0){w.close();return}w.send(pkt(0x82,[0,1],...this.subs.flatMap(s=>[mstr(this.top+s),[0]])))}
        else if(t===9){w.ok=true;w.pi=setInterval(()=>{if(Date.now()-w.last>50000)w.close();else if(w.readyState===1)w.send(pkt(0xC0))},18000);this.st()}
        else if(t===3){const l=d[0]*256+d[1];this.recv(d.slice(2+l))}}};
    w.onclose=()=>{clearInterval(w.pi);w.ok=false;this.st();if(!this.dead&&this.ws[i]===w)w.rt=setTimeout(()=>this.link(i),2500+R(2500))}}
  st(){this.onst(this.ws.filter(w=>w&&w.ok).length)}
  get up(){return this.ws.some(w=>w&&w.ok)}
  async recv(b){try{const m=JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},this.key,b.slice(12))));if(this.dead||!m.i||this.seen.has(m.i))return;this.seen.add(m.i);if(this.seen.size>3000)this.seen=new Set([...this.seen].slice(-1500));this.onmsg(m)}catch(e){}}
  async send(to,m){if(!this.key)return;const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,TE.encode(JSON.stringify({i:uid(),...m}))));const p=pkt(0x30,mstr(this.top+to),iv,ct);for(const w of this.ws)if(w&&w.ok&&w.readyState===1)w.send(p)}
  close(){this.dead=true;document.removeEventListener('visibilitychange',this.wake);removeEventListener('online',this.wake);for(const w of this.ws){clearTimeout(w?.rt);try{w?.close()}catch(e){}}}
}

/* ============ ANFITRIÃO: as regras rodam só no aparelho de quem criou a sala ============ */
const TEMPO={viagem:3.6,barrado:4.6,tutorial:20};
const limpaNome=t=>String(t||'').replace(/\s+/g,' ').trim().slice(0,12);
class Host{
  constructor(room,push,hb){
    this.push=push;this.hb=hb;this.n=0;
    this.s={room,ver:1,ph:'predio',cena:0,andar:0,destino:0,falta:0,votos:{},players:[],host:null,jogo:null,ganhos:null,pronto:{},usados:LS.g('usados')||{},ks:[],dl:0,tot:0,partidas:0};
    this.tm=setInterval(()=>this.tick(),250)}
  p(id){return this.s.players.find(p=>p.id===id)}
  on(p){return p.id===this.s.host||Date.now()-(p.seen||0)<13000}
  ocupados(){return this.s.players.map(p=>p.pers)}
  bump(){this.s.ver++;this.save();this.push()}
  save(){if(!this.solo)LS.s('anfitriao',{...this.s,at:Date.now(),left:this.left()})}
  left(){return this.s.dl?Math.max(0,this.s.dl-Date.now()):null}
  prazo(seg){this.s.tot=seg?seg*1000:0;this.s.dl=seg?Date.now()+seg*1000:0}
  set(ph,seg){this.s.ph=ph;this.s.cena++;this.s.pronto={};this.prazo(seg);this.bump()}
  uniq(nome,eu){let n=nome,k=2;while(this.s.players.some(q=>q!==eu&&q.nome.toLowerCase()===n.toLowerCase()))n=nome.slice(0,10)+' '+k++;return n}
  /* devolve o jogador, 'cheia' ou 'ocupado' */
  add(id,f){const s=this.s,a=this.p(id);if(a){a.seen=Date.now();return a}
    if(s.players.length>=MAX_MORADORES)return'cheia';const v=fixaVisual(f);if(this.ocupados().includes(v.pers))return'ocupado';
    const p={id,...v,nome:this.uniq(limpaNome(f.nome)||'Sem nome'),pts:0,seen:Date.now()};s.players.push(p);this.bump();return p}
  /* ---- ações que chegam dos celulares ---- */
  act(id,a){const s=this.s,p=this.p(id);if(!p||!a)return;p.seen=Date.now();const H=id===s.host;
    if(a.t==='jogo'){this.jogar(id,a.a);return}
    if(a.t==='gesto'){if(Date.now()-(p.gs||0)>450){p.gs=Date.now();this.hb({t:'gesto',p:id,e:ESTADOS.includes(a.e)?a.e:'feliz'})}return}
    if(a.t==='voto'&&s.ph==='predio'){const n=a.n|0;if(!ANDARES[n])return;if(s.votos[id]===n)delete s.votos[id];else s.votos[id]=n;return this.bump()}
    if(a.t==='pronto'&&s.ph==='tutorial'){s.pronto[id]=1;const o=s.players.filter(q=>this.on(q)&&s.jogo.ids.includes(q.id));if(o.every(q=>s.pronto[q.id]))return this.comecar();return this.bump()}
    if(a.t==='eu'){const v=fixaVisual(a.f);if(s.players.some(q=>q!==p&&q.pers===v.pers))return this.hb({t:'aviso',p:id,m:'Esse morador já tem dono.'});Object.assign(p,v);p.nome=this.uniq(limpaNome(a.f.nome)||p.nome,p);return this.bump()}
    if(a.t==='tchau'&&!H){delete s.votos[id];if(s.jogo)p.seen=0;else s.players=s.players.filter(q=>q!==p);return this.bump()}
    if(!H)return;
    if(a.t==='subir'&&s.ph==='predio')this.subir(a.n|0);
    else if(a.t==='pular'&&s.ph==='tutorial')this.comecar();
    else if(a.t==='mais'&&s.dl){s.dl=Math.max(Date.now(),s.dl)+30000;s.tot+=30000;this.bump()}
    else if(a.t==='continuar'&&s.ph==='jogo')this.jogar(id,{tipo:'continuar'});
    else if(a.t==='fimPagina'&&s.ph==='jogo'&&JOGOS[s.jogo.k]?.pagina)this.fim(this.porNome(a.pontos));
    else if(a.t==='predio'&&s.ph!=='viagem'){s.jogo=null;s.ganhos=null;s.votos={};this.set('predio')}
    else if(a.t==='podio'&&(s.ph==='predio'||s.ph==='resultado')){s.jogo=null;s.votos={};this.set('podio')}
    else if(a.t==='zerar'){s.players=s.players.filter(q=>this.on(q));s.players.forEach(q=>q.pts=0);s.jogo=null;s.ganhos=null;s.votos={};s.andar=0;s.partidas=0;this.set('predio')}
    else if(a.t==='remover'&&a.p!==id&&!s.jogo){s.players=s.players.filter(q=>q.id!==a.p);delete s.votos[a.p];this.bump()}}
  /* uma página pode devolver os pontos pelo id ou pelo nome do jogador */
  porNome(g){const o={},N=x=>limpaNome(x).toLowerCase();for(const p of this.s.players)for(const[k,n]of Object.entries(g||{}))if(k===p.id||N(k)===N(p.nome))o[p.id]=n;return o}
  subir(n){const s=this.s;if(!ANDARES[n])return;const f=infoAndar(n),on=s.players.filter(p=>this.on(p)).length;s.destino=n;
    s.falta=JOGOS[f.k]?(on<f.min?f.min-on:on>f.max?f.max-on:0):0;this.set(s.falta?'barrado':'viagem',s.falta?TEMPO.barrado:TEMPO.viagem)}
  chegou(){const s=this.s,f=infoAndar(s.destino);s.andar=s.destino;s.votos={};
    if(!JOGOS[f.k])return this.set('obra');
    s.jogo={k:f.k,ids:s.players.filter(p=>this.on(p)).map(p=>p.id),e:null};if(JOGOS[f.k].pagina)return this.comecar();this.set('tutorial',TEMPO.tutorial)}
  comecar(){const s=this.s,J=JOGOS[s.jogo?.k];if(!J)return this.act(s.host,{t:'predio'});s.dl=s.tot=0;
    if(J.pagina)s.jogo.e={};else try{s.jogo.e=J.criar(s.players.filter(p=>s.jogo.ids.includes(p.id)).map(p=>({id:p.id,nome:p.nome,pers:p.pers,cor:p.cor,acc:p.acc})),this.api())||{}}catch(e){console.error(e);return this.act(s.host,{t:'predio'})}
    s.ph='jogo';s.cena++;s.partidas++;s.pronto={};this.bump()}
  jogar(id,a){const s=this.s,J=JOGOS[s.jogo?.k];if(s.ph!=='jogo'||!J||J.pagina||!s.jogo.ids.includes(id)||!a)return;let r;try{r=J.acao(s.jogo.e,id,a,this.api())}catch(e){console.error(e);return}if(r!==false&&s.ph==='jogo')this.bump()}
  /* ---- o que cada minigame pode usar no anfitrião ---- */
  api(){const H=this,s=H.s;return this._api||={
    mudou:()=>{if(s.ph==='jogo')H.bump()},              // avisa que o estado mudou (depois de acao() já é automático)
    prazo:seg=>H.prazo(seg),                            // liga o cronômetro da fase; 0 desliga
    restante:()=>H.left(),                              // milissegundos que faltam, ou null sem cronômetro
    acabou:()=>!!s.dl&&Date.now()>=s.dl,                // o tempo da fase terminou?
    online:id=>{const p=H.p(id);return!!p&&H.on(p)},    // este jogador está conectado agora?
    ativos:()=>s.players.filter(p=>s.jogo?.ids.includes(p.id)&&H.on(p)).map(p=>p.id),
    anfitriao:()=>s.host,
    nome:id=>H.p(id)?.nome||'Alguém',
    evento:(nome,dados)=>H.hb({t:'evento',nome,dados}), // efeito instantâneo em todos os celulares (não guarda no estado)
    sortear:(banco,lista,n=1)=>H.sortear(banco,lista,n),// tira itens sem repetir entre partidas até o banco acabar
    fim:pontos=>H.fim(pontos||{})}}                     // termina o jogo: {idJogador: pontos}
  sortear(b,lista,n){const s=this.s,u=s.usados[b]||=[],K=x=>typeof x==='string'?x:x.id||x.nome||x.titulo||x.texto||JSON.stringify(x);let f=lista.filter(x=>!u.includes(K(x)));
    while(f.length<n&&u.length){u.splice(0,Math.ceil(u.length/3));f=lista.filter(x=>!u.includes(K(x)))}const o=shuf(f).slice(0,n);u.push(...o.map(K));LS.s('usados',s.usados);return o}
  fim(g){const s=this.s;if(s.ph!=='jogo')return;s.ganhos={};for(const p of s.players){const n=Math.max(-99,Math.min(99,Math.round(+g[p.id]||0)));s.ganhos[p.id]=n;p.pts+=n}s.jogo=null;this.set('resultado')}
  tick(){const s=this.s;this.n++;
    if(s.ph==='jogo'){const J=JOGOS[s.jogo.k];if(!J)return this.act(s.host,{t:'predio'});try{if(J.tique&&J.tique(s.jogo.e,this.api())===true&&s.ph==='jogo')this.bump()}catch(e){if(this.n%40===0)console.error(e)}}
    else if(s.dl&&Date.now()>=s.dl){s.dl=0;if(s.ph==='viagem')this.chegou();else if(s.ph==='barrado')this.set('predio');else if(s.ph==='tutorial')this.comecar()}
    if(this.n%8===0)this.hb()}
  off(){return this.s.players.filter(p=>!this.on(p)).map(p=>p.id)}
  beat(){return{t:'hb',ver:this.s.ver,left:this.left(),off:this.off(),oc:this.ocupados()}}
  view(id){const s=this.s,v={t:'view',ver:s.ver,ph:s.ph,cena:s.cena,andar:s.andar,destino:s.destino,falta:s.falta,votos:s.votos,left:this.left(),tot:s.tot,host:s.host,room:s.room,ganhos:s.ganhos,pronto:Object.keys(s.pronto),partidas:s.partidas,off:this.off(),
      players:s.players.map(p=>({id:p.id,nome:p.nome,pers:p.pers,cor:p.cor,acc:p.acc,pts:p.pts}))};
    if(s.jogo){v.jogo={k:s.jogo.k,ids:s.jogo.ids};if(s.ph==='jogo'&&!JOGOS[s.jogo.k]?.pagina&&s.jogo.ids.includes(id))try{v.jogo.v=JOGOS[s.jogo.k].visao(s.jogo.e,id)}catch(e){console.error(e)}}
    return v}
  stop(){clearInterval(this.tm)}
}

/* ============ CLIENTE ============ */
const G={me:null,host:null,net:null,v:null,q:[],dl:0};
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ',cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z]/g,'').slice(0,5);
const link=()=>location.origin+location.pathname+'#'+G.room;
const urlSet=u=>{try{history.replaceState(history.state,'',u)}catch(e){}};
const webOK=/^https?:$/.test(location.protocol)&&!!crypto.subtle;
const jog=id=>G.v?.players.find(p=>p.id===id);

/* manda uma ação ao anfitrião; é reenviada até ele confirmar */
function act(a){if(G.host)return G.host.act(G.me,a);const m={t:'act',p:G.me,a,k:uid(),n:0};if(a.t!=='gesto')G.q.push(m);G.net?.send('h',m)}
function reset(){G.host?.stop();G.net?.close();clearInterval(G.lp);Object.assign(G,{host:null,net:null,v:null,q:[],dl:0,room:null,key:null,porta:null,pedido:null})}
function myId(room){let i=SS.g('id:'+room);if(!i){const l=LS.g('id:'+room);i=l&&Date.now()-l.t>9000?l.i:uid()}SS.s('id:'+room,i);LS.s('id:'+room,{i,t:Date.now()});return i}

function create(solo,old){reset();G.room=old?old.room:solo?'VOLTA':Array.from({length:5},()=>pick(ABC)).join('');G.me=old?old.host:solo?uid():myId(G.room);
  const H=G.host=new Host(G.room,()=>{onView(H.view(G.me));if(G.net)for(const p of H.s.players)if(p.id!==G.me)G.net.send('c/'+p.id,H.view(p.id))},x=>{const m=x||H.beat();onMsg(m);G.net?.send('all',m)});
  H.solo=solo;G.t0=Date.now();
  if(old){const l=old.left;Object.assign(H.s,old);if(H.s.dl)H.s.dl=Date.now()+Math.max(l||0,H.s.ph==='jogo'||H.s.ph==='tutorial'?12000:1500);H.s.players.forEach(p=>p.seen=Date.now());if(H.s.jogo&&!JOGOS[H.s.jogo.k]){H.s.jogo=null;H.s.ph='predio'}H.bump()}
  else{H.s.host=G.me;H.add(G.me,{...perfil,nome:perfil.nome||'Você'})}
  if(!solo){urlSet('#'+G.room);SS.s('host',G.room);LS.s('vivo',Date.now());
    G.net=new Net(G.room,['h'],m=>{const p=H.p(m.p),porta=()=>({t:'porta',oc:H.ocupados(),cheia:H.s.players.length>=MAX_MORADORES,quem:H.p(H.s.host)?.nome});
      if(m.t==='bater'){if(p){p.seen=Date.now();G.net.send('c/'+m.p,H.view(m.p))}else G.net.send('c/'+m.p,porta())}
      else if(m.t==='join'){const r=H.add(m.p,m.f||{});G.net.send('c/'+m.p,typeof r==='string'?{...porta(),erro:r}:H.view(m.p))}
      else if(m.t==='sync'){if(p){p.seen=Date.now();G.net.send('c/'+m.p,H.view(m.p))}else G.net.send('c/'+m.p,{t:'fora'})}
      else if(m.t==='act'){G.net.send('c/'+m.p,{t:'ack',k:m.k});const ks=H.s.ks;if(!ks.includes(m.k)){ks.push(m.k);if(ks.length>300)ks.splice(0,100);H.act(m.p,m.a)}}
      else if(m.t==='recado'&&G.recado)G.net.send('c/'+m.p,{t:'pagina',cena:H.s.cena,d:G.recado});
      else if(m.t==='pg'&&p){const v=H.on(p);p.seen=Date.now();if(!v)H.hb()}},netSt);G.net.open()}
  loop();wake()}

/* bate na porta da sala: se o anfitrião já conhece este celular, a pessoa volta direto para o lugar dela */
function join(code){reset();G.room=code;G.me=myId(code);urlSet('#'+code);SS.s('host',null);telaPorta();
  G.net=new Net(code,['all','c/'+G.me],onMsg,netSt);G.net.open();G.t0=G.hb=Date.now();loop();wake()}
function pedeEntrada(){G.pedido=true;G.net?.send('h',{t:'join',p:G.me,f:perfil})}
function bate(){if(G.v||!G.net||G.host)return;G.net.send('h',G.pedido?{t:'join',p:G.me,f:perfil}:{t:'bater',p:G.me})}
function netSt(n){if(!G.net)return;if(n)bate();badge();avisaRede()}
function badge(){const b=$('#net');if(!G.net)return b.hidden=true;const t=!G.net.up?(Date.now()-G.t0>5000?'Reconectando…':''):!G.host&&G.v&&Date.now()-G.hb>9000?'Esperando o anfitrião voltar…':'';b.hidden=!t;b.textContent=t}
function loop(){clearInterval(G.lp);let n=0;G.lp=setInterval(()=>{n++;const now=Date.now();
    if(G.net){if(n%12===0){LS.s('id:'+G.room,{i:G.me,t:now});if(G.host)LS.s('vivo',now)}badge();
      if(!G.host){if(!G.v){if(n%8===0)bate();if(now-G.t0>14000&&!G.porta)portaMuda()}
        else{if(n%16===0)G.net.send('h',{t:'pg',p:G.me});for(const m of G.q)if(++m.n%7===0)G.net.send('h',m);G.q=G.q.filter(m=>m.n<200)}}}
    relogio()},250)}
function onMsg(m){if(m.t==='view')return onView(m);if(m.t==='ack'){G.q=G.q.filter(x=>x.k!==m.k);return}
  if(m.t==='hb'){G.hb=Date.now();if(!G.v){if(G.porta){G.porta.oc=m.oc;portaAberta(G.porta)}return}
    if(m.ver>G.v.ver&&!G.host)G.net.send('h',{t:'sync',p:G.me});if(m.ver===G.v.ver){if(m.left!=null)G.dl=Date.now()+m.left;if(String(G.v.off)!==String(m.off)){G.v.off=m.off;aoMudarPresenca()}}}
  else if(m.t==='porta'){if(G.v)return;if(m.erro)G.pedido=false;G.porta=m;portaAberta(m)}
  else if(m.t==='gesto')aoGesto(m);else if(m.t==='evento')aoEvento(m);else if(m.t==='pagina')aoPagina(m);else if(m.t==='aviso'){if(m.p===G.me)toast(m.m)}
  else if(m.t==='fora'){if(G.v){toast('Você saiu da sala');home()}}}
function onView(v){if(G.v&&v.ver<G.v.ver)return;const old=G.v;G.v=v;G.hb=Date.now();G.dl=v.left!=null?Date.now()+v.left:0;
  if(!v.players.some(p=>p.id===G.me)){toast('Você saiu da sala');return home()}desenha(v,old)}
function sair(){if(G.host){LS.s('anfitriao',null);SS.s('host',null)}else act({t:'tchau'});SS.s('id:'+G.room,null);urlSet(location.pathname+location.search);setTimeout(home,150)}

addEventListener('pagehide',()=>{if(G.room&&G.net){LS.s('id:'+G.room,{i:G.me,t:0});LS.s('vivo',0);if(G.host)G.host.save()}});
addEventListener('pageshow',e=>{if(e.persisted&&G.room)location.reload()});
/* o gesto de voltar cai nesta mesma tela: a sala continua aberta */
const guardaVolta=()=>{if(G.room&&!history.state?.rb)try{history.pushState({rb:1},'',location.href)}catch(e){}};
addEventListener('pointerup',guardaVolta,true);
addEventListener('popstate',()=>{if(G.room){guardaVolta();toast('Para sair da sala, use o X')}});
let wl;const wake=async()=>{try{if(navigator.wakeLock&&G.room)wl=await navigator.wakeLock.request('screen')}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&G.room){wake();if(G.net&&!G.host&&G.v)G.net.send('h',{t:'sync',p:G.me})}});
/* sala que este aparelho criou e ainda pode retomar */
const salaGuardada=()=>{const o=LS.g('anfitriao');return o&&o.host&&Date.now()-o.at<108e5?o:null};
function boot(){const c=cleanCode(location.hash.slice(1)),o=salaGuardada();if(c.length===5&&webOK){
    if(o&&o.room===c&&(SS.g('host')===c||Date.now()-(LS.g('vivo')||0)>9000))return create(false,o);return join(c)}home()}
addEventListener('hashchange',()=>{const c=cleanCode(location.hash.slice(1));if(c.length===5&&c!==G.room)boot()});
