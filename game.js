/* 영어 낚시터 — 낚시 화면 (저장·소리·입력·그리기·판 진행) */
(function(){
'use strict';
const QG=window.QG, FE=window.FE, A=window.ART, C=window.ENG_CONTENT;
const $=s=>document.querySelector(s);
const WF = window.WF = {fails:{}, $:$};
window.onerror = (m,s,l) => { (window.__err=window.__err||[]).push(m+' @'+(s||'').split('/').pop()+':'+l); };
const rnd=n=>Math.floor(Math.random()*n);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- 저장 ---------- */
const K='word-fishing:';
const store={ get(k,d){ try{ const v=localStorage.getItem(K+k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(K+k,JSON.stringify(v)); }catch(e){} } };
WF.store=store;
const prog={g4:store.get('prog4',{}), g6:store.get('prog6',{})};
const saveProg=g=>store.set('prog'+g, prog['g'+g]);
function up(g,u){ const P=prog['g'+g]; const o=P[u]||(P[u]={stars:[],mast:{},zs:[0,0,0,0,0],endless:0,storm:0}); while(o.stars.length<20) o.stars.push(0); if(!o.zs) o.zs=[0,0,0,0,0]; while(o.zs.length<5) o.zs.push(0); return o; }
const mastCount=(g,u)=>Object.keys(up(g,u).mast).length;
const clearedCount=(g,u)=>up(g,u).stars.filter(x=>x>0).length;
const starSum=(g,u)=>up(g,u).stars.reduce((a,b)=>a+b,0);
const unitDone=(g,u)=>clearedCount(g,u)>=20;
function medal(g,u){ const c=clearedCount(g,u), s=starSum(g,u); if(c>=20&&s>=50) return 3; if(c>=15) return 2; if(c>=5) return 1; return 0; }
Object.assign(WF,{up,mastCount,clearedCount,starSum,unitDone,medal});

const wal = Object.assign({coins:0, baits:{glow:0,treasure:0}, rods:[1,0,0,0], rodSel:0, float:0, bucket:0}, store.get('wallet',{}));
const saveWal=()=>store.set('wallet',wal);
WF.wallet=()=>wal; WF.saveWallet=saveWal;
const ROD=[
  {n:'대나무 낚싯대',d:'기본이에요',reel:.80,str:1.0,cost:0},
  {n:'튼튼한 낚싯대',d:'줄이 잘 안 끊겨요',reel:.76,str:.70,cost:60},
  {n:'빠른 낚싯대',d:'빨리 감겨요 · 줄이 약해요',reel:1.2,str:1.1,cost:120},
  {n:'황금 낚싯대',d:'빠르고 튼튼해요',reel:1.1,str:.78,cost:240}
];
WF.ROD=ROD;
const BAITS={worm:{n:'지렁이',d:'기본 미끼',cost:0},glow:{n:'반짝 미끼',d:'입질이 넓어요',cost:5},treasure:{n:'보물 미끼',d:'코인 2배 · 큰 놈이 자주 와요',cost:9}};
WF.BAITS=BAITS;
const aq = Object.assign({g4:[],g6:[]}, store.get('aq',{}));
const decorOwn = Object.assign({g4:{},g6:{}}, store.get('decor',{}));
const book = Object.assign({g4:{},g6:{}}, store.get('book',{}));
const saveAq=()=>{ store.set('aq',aq); store.set('decor',decorOwn); store.set('book',book); };
WF.aq=aq; WF.decorOwn=decorOwn; WF.book=book; WF.saveAq=saveAq;
function addBook(g,key,size){ const b=book['g'+g]; const o=b[key]||(b[key]={n:0,max:0}); const isNew=o.n===0; o.n++; o.max=Math.max(o.max,size||0); return isNew; }
function addAq(g,e){
  const L=aq['g'+g]; L.push(e);
  while(L.length>40){ let i=L.findIndex(x=>!x.rare&&!x.boss&&!x.big&&!x.gold); if(i<0) i=0; L.splice(i,1); }
}

/* ---------- 소리 ---------- */
let sndOn=store.get('snd',true), ac=null;
function actx(){ if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } try{ if(ac&&ac.state==='suspended') ac.resume(); }catch(e){} return ac; }
function tone(f,d,type,vol,to,delay){
  if(!sndOn || (G&&G.auto)) return; const a=actx(); if(!a) return;
  try{ const t=a.currentTime+(delay||0), o=a.createOscillator(), g=a.createGain(); o.type=type||'sine'; o.frequency.setValueAtTime(f,t); if(to) o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(vol||.1,t); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+d+.02); }catch(e){}
}
const SFX={
  tap(){ tone(660,.06,'triangle',.07); }, cast(){ tone(420,.16,'sine',.07,160); }, splash(){ tone(300,.12,'triangle',.06,120); },
  bite(){ tone(880,.07,'square',.05); tone(1100,.08,'square',.05,0,.08); }, warn(){ tone(520,.09,'sawtooth',.06,360); },
  good(n){ const m=Math.pow(2,Math.min(n|0,12)/12); tone(523*m,.08,'triangle',.09); tone(784*m,.12,'triangle',.09,0,.07); }, bad(){ tone(200,.26,'sawtooth',.09,90); },
  coin(){ tone(1175,.06,'square',.035); tone(1568,.09,'square',.035,0,.05); }, snap(){ tone(900,.1,'sawtooth',.07,200); },
  gold(){ [880,1175,1568,2093].forEach((f,i)=>tone(f,.12,'triangle',.08,0,i*.07)); }, big(){ tone(110,.35,'sawtooth',.08,70); tone(165,.3,'sawtooth',.06,90,.1); },
  win(){ [523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.1,0,i*.11)); }, lose(){ [392,330,262].forEach((f,i)=>tone(f,.26,'sawtooth',.07,0,i*.15)); }, buy(){ tone(784,.1,'triangle',.09); tone(1175,.14,'triangle',.09,0,.08); },
  gull(){ tone(1400,.1,'square',.04,900); tone(1200,.1,'square',.04,800,.14); }
};
WF.SFX=SFX;
let enVoice=null, ttsState='unknown', ttsDead=false, ttsHeard=false;
function pickVoice(){ if(!window.speechSynthesis){ ttsState='none'; return; } const v=speechSynthesis.getVoices(); if(!v.length) return; const en=v.filter(x=>/^en[-_]/i.test(x.lang)); if(!en.length){ ttsState='none'; return; }
  enVoice = en.find(x=>/en[-_]US/i.test(x.lang)&&/(Google|Samantha|Aria|Jenny|Zira|Natural)/i.test(x.name)) || en.find(x=>/en[-_]US/i.test(x.lang)) || en[0]; ttsState='ok'; }
if(window.speechSynthesis){ pickVoice(); speechSynthesis.onvoiceschanged=pickVoice; setTimeout(pickVoice,1200); } else ttsState='none';
function say(text){
  if(!text || !sndOn || ttsState==='none' || G.auto) return;
  try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text.replace(/\bTV\b/g,'T V')); u.lang='en-US'; if(enVoice) u.voice=enVoice; u.rate=G.grade===6?.92:.8; u.pitch=1.05;
    u.onstart=()=>{ ttsHeard=true; if(ttsDead){ ttsDead=false; refreshPrompt(); } };
    clearTimeout(say.t); say.t=setTimeout(()=>{ if(!ttsHeard && !ttsDead && G.screen==='game' && !G.over && !G.paused){ ttsDead=true; refreshPrompt(); } },2600);
    speechSynthesis.speak(u); }catch(e){}
}
WF.say=say;
WF.listenText=()=> !sndOn || ttsState==='none' || ttsDead || !!store.get('lt',false);
WF.sndOn=()=>sndOn; WF.setSnd=(v,once)=>{ sndOn=v; if(!once) store.set('snd',v); if(!v){ try{speechSynthesis.cancel();}catch(e){} } if(WF.refreshPrompt) WF.refreshPrompt(); };

/* ---------- 상태 ---------- */
const G = WF.G = {screen:'title', grade:4, unit:1, ri:0, S:null, over:true, paused:false, auto:null, sim:false, started:false, endless:false, fast:1, aim:{x:500,y:350,on:false}, kb:false};
const cv=$('#cv'), c2=cv.getContext('2d'); let DPR=1, SC=1;
function dims(){ const W=window.innerWidth, H=window.innerHeight; const WL = W<H*0.9 ? 650 : 1000; return {W,H,WL, k:W/WL, HL:H/(W/WL)}; }
function resize(){
  const d=dims(); DPR=Math.min(2,window.devicePixelRatio||1); SC=d.k;
  cv.width=Math.round(d.W*DPR); cv.height=Math.round(d.H*DPR); cv.style.width=d.W+'px'; cv.style.height=d.H+'px';
  if(G.S) FE.setGeo(G.S,d.WL,d.HL);
  const hh=$('#hud'); if(hh && G.S) hh.style.setProperty('--wy',(G.S.wy*SC)+'px');
}
window.addEventListener('resize',resize); WF.resize=resize;
const zoneOf=(g,ri,storm)=>{ if(G.endless) return g===4?(storm?'moonlake':'dawn'):(storm?'deep':'sea'); return QG.ZONES[g][Math.min(4,Math.floor(ri/4))].id; };
function toast(t){ const b=$('#toast'); if(!b) return; b.textContent=t; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
WF.toast=toast;
function banner(a,b,ms){ const el=$('#banner'); if(!el) return; el.innerHTML='<div class="b1"></div><div class="b2"></div>'; el.children[0].textContent=a; el.children[1].textContent=b||''; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(banner.t); banner.t=setTimeout(()=>el.classList.remove('show'),ms||2000); }

/* ---------- 효과(물방울·글자) ---------- */
let FX=[];
function splash(x,y,n,col){ for(let i=0;i<n;i++) FX.push({k:'d',x,y,vx:(Math.random()-.5)*160,vy:-60-Math.random()*160,t:0,l:.7,c:col||'#fff'}); }
let SHK={a:0,until:0,dur:1};
function shake(a,sec){ SHK={a:a,until:performance.now()+sec*1000,dur:sec*1000}; }
function pop(x,y,txt,col,big){
  /* 위쪽 단추줄·문제 칸 뒤로 숨지 않게 안전 높이(190)로 내리고, 가까운 글자가 있으면 아래로 쌓는다 */
  y=Math.max(y,190); let n=0; FX.forEach(p=>{ if(p.k==='t' && p.t<.8 && Math.abs(p.x-x)<150 && Math.abs(p.y-y-n*30)<26) n++; });
  FX.push({k:'t',x:Math.max(90,Math.min(x,(G.S?G.S.W:1000)-90)),y:y+n*30,t:0,l:1.1,txt,c:col||'#fff',big}); }

/* ---------- 판 시작 ---------- */
function startRound(g,u,ri,opts){
  opts=opts||{};
  G.grade=g; G.unit=u; G.ri=ri; G.endless=!!opts.endless; G.storm=!!opts.storm; G.over=false; G.paused=false; G.started=true; G.reported=false; G.redo=0; G.missLog=[]; FX=[];
  const fk=g+'-'+u+'-'+(G.endless?'e':ri), fl=(WF.fails[fk]||0);
  const assist = (G.endless||G.sim||G.auto) ? 0 : (fl>=3?2:fl>=2?1:0);
  const bait = (opts.bait&&opts.bait!=='worm'&&(G.auto||wal.baits[opts.bait]>0)) ? opts.bait : 'worm';
  if(bait!=='worm' && !G.auto && !G.sim){ wal.baits[bait]--; saveWal(); }
  const sel = wal.rods[wal.rodSel] ? wal.rodSel : 0, rd=ROD[sel];
  const S = FE.newRound(g,u,ri,{auto:G.auto||G.inBot||null, cps:opts.cps, pick:/[?&]pick/.test(location.search), endless:G.endless, storm:G.storm, assist, gear:{rod:0,bucket:wal.bucket,float:wal.float,bait}});
  S.rod={n:rd.n,reel:rd.reel,str:rd.str};
  S.zone=zoneOf(g,ri,G.storm); S.onGear=bait; S.on=onEv;
  if(G.endless && G.storm){ S.wx='rain'; S.spd0*=1.25; S.spd=S.spd0; }
  G.S=S; G.zone=S.zone; resize(); S.pend=.5;
  G.aim={x:S.W*.5,y:(S.wy+S.by)/2,on:false}; G.shownBaits=-1; G.lastQ=null; G.tutHint=false;
  if(!G.sim && !G.auto){ try{ window.CL && CL.begin(); }catch(e){} }
  buildHud();
  const spec=S.spec;
  let h2 = spec.hint;
  if(!G.endless && G.auto===null && !store.get('tut2',0)){ store.set('tut2',1); h2='물고기를 눌러 줄을 던져요!'; G.tutHint=true; }
  if(G.endless) banner(G.storm?'폭풍 낚시':'끝없는 낚시','미끼가 다 없어질 때까지!'); else banner(spec.name,h2,2300);
  if(S.lan && !G.auto){ G.hint='화면을 눌러 불빛을 옮겨요 · 글자가 보이면 눌러서 낚아요'; G.hintT=6; }
  if(!G.sim) refreshPrompt();
}
WF.startRound=startRound;

/* ---------- 이벤트 ---------- */
function onEv(k,o){
  const S=G.S; if(!S) return;
  if(k==='wave'){ G.lastQ=o.q; refreshPrompt(); if(o.q.say && (o.wi===0 || o.q.kind==='spell')) { if(o.wi===0) say(o.q.say); } }
  else if(k==='cast'){ SFX.cast(); }
  else if(k==='pick'){ showPick(o.opts); }
  else if(k==='picked'){ hidePick(); SFX.buy&&SFX.buy(); toast(o.o.t+' '+o.o.d); G.shownBaits=-1; }
  else if(k==='aimmiss'){ toast('물고기를 눌러요'); }
  else if(k==='bite'){ SFX.bite(); splash(o.f.x,o.f.y,10); if(o.f.type==='opt' && o.f.ok && !G.tutDone){ G.tutDone=true; } }
  else if(k==='fight'){ if(!store.get('tut3',0) && !G.auto){ store.set('tut3',1); G.hint='꾹 눌러서 당겨요 · 느낌표(!)가 보이면 손을 떼요!'; G.hintT=5; } }
  else if(k==='warn'){ SFX.warn(); }
  else if(k==='thrash'){ SFX.warn(); shake(4,.3); }
  else if(k==='wrong'){ missAdd(S.q); SFX.bad(); pop(o.f.x,o.f.y-30,S.spec.bonus?'앗! 10초 줄었어요':'앗! 미끼를 뺏겼어요','#ff6b6b'); }
  else if(k==='bait'){ G.shownBaits=-1; flashHud(o.why==='time'?'#timeTxt':'#baits'); if(o.why==='thief'){ SFX.gull(); toast('갈매기가 미끼를 가져갔어요!'); } }
  else if(k==='thief'){ }
  else if(k==='snap'){ shake(10,.4); SFX.snap(); toast('줄이 끊어졌어요! 느낌표에 손을 떼요'); splash(S.hook.x,S.hook.y,12); }
  else if(k==='escape'){ toast('놓쳤어요!'); }
  else if(k==='boot'){ SFX.splash(); pop(o.f.x,o.f.y-40,o.coins?'장화 속에 코인!':'앗, 장화!', '#ffd9a0'); if(o.coins){ SFX.coin(); } splash(o.f.x,o.f.y,10); }
  else if(k==='chest'){ SFX.gold(); pop(o.f.x,o.f.y-40,'보물 상자! +'+o.coins,'#ffd23f',true); splash(o.f.x,o.f.y,16,'#ffd23f'); }
  else if(k==='landed'){
    if(o.gold) SFX.gold(); else SFX.good(S.combo); splash(S.hook.x||o.f.x,o.f.y,14); shake(o.big?7:3,.25); setTimeout(()=>{ if(G.S===S&&!G.over) splash(S.rodX+90,S.wy-40,9,'#fff176'); },700);
    if(o.clean && !o.big) pop(S.W*.3,S.wy+70,o.cn>=2?'깔끔! '+o.cn+'번째':'깔끔하게 당겼어요!','#8defff',true);
    pop(o.f.x,o.f.y-50,(o.gold?'황금! ':'')+'+'+o.coins,'#fff176',o.gold||o.big); if(S.combo>=3 && S.combo%5!==0) pop(o.f.x,o.f.y-84,S.combo+' 연속!','#9bf6b0');
    if(S.combo>0 && S.combo%5===0) banner('연속 '+S.combo+'번!','코인 +3',1300);
    SFX.coin(); G.hud.goalDirty=true; refreshPrompt();
  }
  else if(k==='phase'){ refreshPrompt(); if(o.p==='boss'){ SFX.big(); banner(FE.BOSSES[S.spec.boss].ko+'!','깊은 곳으로 줄을 던져요',2400); } else if(o.p==='redo'){ banner('다시 도전!','틀렸던 것을 한 번 더',2000); } }
  else if(k==='bigshow'){ SFX.big(); banner('큰 놈이 나타났어요!','깊은 곳에 숨어 있어요',2000); }
  else if(k==='quiz'){ showQuiz(); }
  else if(k==='qgood'){ SFX.good(); hideQuiz(); }
  else if(k==='qbad'){ missAdd(G.quizQ); SFX.bad(); hideQuiz(); }
  else if(k==='end'){ finishRound(); }
}

/* ---------- 마무리 ---------- */
/* 틀린 말을 결과 화면에서 다시 보게 */
function missAdd(q){ if(q && q.key && !G.missLog.some(m=>m.k===q.key)) G.missLog.push({k:q.key,u:q.unit||G.unit}); }
WF.missList=function(){
  const r=[]; (G.missLog||[]).forEach(m=>{ if(r.length>=4) return; const U=C['g'+G.grade][m.u-1], k=m.k.slice(2); let o=null;
    if(m.k[0]==='w'){ const w=U.words.find(x=>x.en===k); if(w) o={en:w.en,ko:w.ko,say:w.en}; } else if(m.k[0]==='s'){ const s=U.sentences.find(x=>x.en===k); if(s) o={en:s.en,ko:s.ko,say:s.en}; }
    else { const x=U.qa.find(x=>x.q+'|'+x.a===k); if(x) o={en:x.q+' '+x.a,ko:x.ko.join(' → '),say:x.q+' '+x.a}; }
    if(o) r.push(o); }); return r;
};
function finishRound(){
  const S=G.S; if(G.reported) return; G.reported=true; G.over=true;
  try{ speechSynthesis.cancel(); }catch(e){}
  hideQuiz(); reelUi(false);
  const g=G.grade,u=G.unit,ri=G.ri, res={win:S.win,reason:S.reason,stars:S.stars,coins:S.coins,got:S.got,goal:S.goal,lost:S.lost,wrong:S.stats.wrong,bonus:!!S.spec.bonus,redo:S.redoMade,catches:S.catches,endless:G.endless,storm:G.storm,newSp:[],learnedNow:0,t:S.t};
  G.redo = S.redoMade;
  if(G.sim){ G.last=res; return; }
  if(!G.auto){
    const P=up(g,u);
    // 익힌 말
    Object.keys(S.mast).forEach(k=>{ if(!P.mast[k]){ P.mast[k]=1; res.learnedNow++; } });
    if(G.endless){ const sc=S.got; const key=G.storm?'storm':'endless'; res.best=P[key]; res.record = sc>P[key]; if(res.record) P[key]=sc; res.passed=sc; }
    else if(S.win){ if(S.stars>P.stars[ri]) P.stars[ri]=S.stars; delete WF.fails[g+'-'+u+'-'+ri]; }
    else { const fk=g+'-'+u+'-'+ri; WF.fails[fk]=(WF.fails[fk]||0)+1; }
    // 코인
    let c=S.coins; if(S.win && !G.endless) c+=3*S.stars; res.coins=c; wal.coins+=c; saveWal();
    // 수족관·도감
    if(S.win || G.endless || S.got>0){
      S.catches.slice(-12).forEach(ct=>{
        const e={sp:ct.sp,gold:!!ct.gold,size:ct.size,text:ct.text||''};
        if(ct.big==='boss'){ e.boss=S.spec.boss; e.sp=0; } else if(ct.big==='big'){ e.big=1; e.sp=100; }
        addAq(g,e);
        const key = ct.big==='boss'?'b'+S.spec.boss : ct.big==='big'?'big' : ct.gold?'gold' : String(ct.sp);
        if(addBook(g,key,ct.size)) res.newSp.push(key);
      });
    }
    // 구간 보상
    if(S.win && !G.endless){ const zi=Math.floor(ri/4); const all=[0,1,2,3].every(k=>P.stars[zi*4+k]>0);
      if(all && !P.zs[zi]){ P.zs[zi]=1; wal.coins+=40; res.zoneReward=zi; const first=addBook(g,'r'+zi,40); addAq(g,{sp:200+zi,size:40,rare:1,text:''}); saveWal(); } }
    saveProg(g); saveAq();
    try{ window.CL && CL.round({grade:g,unit:u,round:G.endless?0:ri+1,stars:S.stars||0,done:clearedCount(g,u),starSum:starSum(g,u),learned:mastCount(g,u),total:QG.total(g,u),redo:G.redo}); }catch(e){}
  }
  if(S.win) SFX.win(); else SFX.lose();
  G.last=res;
  if(WF.onFinish) setTimeout(()=>WF.onFinish(res), S.win?900:500);
}
WF.clearFx=()=>{ FX=[]; };

/* ---------- 입력 ---------- */
function toLogical(e){ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)/SC, y:(e.clientY-r.top)/SC}; }
cv.addEventListener('pointerdown',e=>{
  const S=G.S; if(!S||G.over||G.paused||G.auto||G.screen!=='game') return; e.preventDefault(); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
  actx(); const p=toLogical(e); G.aim.x=p.x; G.aim.y=p.y; G.aim.on=true; G.kb=false;
  if(S.hook.st==='fight'){ FE.reel(S,true); return; }
  if(S.quiz) return;
  if(S.lan){ const L=S.light; const inside=L.on && Math.hypot(p.x-L.x,p.y-L.y)<S.lightR; L.x=p.x; L.y=p.y; L.on=true; S.idle=Math.min(S.idle,0); if(!inside){ toast('등불 안의 글자를 읽고 눌러요'); return; } }
  FE.cast(S,p.x,p.y);
});
cv.addEventListener('pointermove',e=>{ const S=G.S; if(!S||G.auto) return; const p=toLogical(e); if(S.lan){ S.light.x=p.x; S.light.y=p.y; S.light.on=true; } G.aim.x=p.x; G.aim.y=p.y; G.aim.on=true; G.kb=false; });
const relUp=e=>{ const S=G.S; if(S&&!G.auto) FE.reel(S,false); };
cv.addEventListener('pointerup',relUp); cv.addEventListener('pointercancel',relUp); cv.addEventListener('lostpointercapture',relUp);
/* 화면을 휙 끈 바로 뒤에 누른 단추가 안 눌리던 것 막기 */
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
document.addEventListener('keydown',e=>{
  const S=G.S; if(!S||G.screen!=='game'||G.over||G.auto) return;
  const sp=S.W*.03;
  if(e.key==='Escape'){ WF.pause(!G.paused); return; }
  if(S.pick){ if(/^[1-3]$/.test(e.key)) FE.pickChoose(S,+e.key-1); return; }
  if(G.paused||S.quiz){ if(S.quiz && /^[1-3]$/.test(e.key)){ FE.answer(S,+e.key-1); } return; }
  if(e.key==='ArrowLeft'){ G.aim.x=clamp(G.aim.x-sp,10,S.W-10); G.kb=true; G.aim.on=true; e.preventDefault(); }
  else if(e.key==='ArrowRight'){ G.aim.x=clamp(G.aim.x+sp,10,S.W-10); G.kb=true; G.aim.on=true; e.preventDefault(); }
  else if(e.key==='ArrowUp'){ G.aim.y=clamp(G.aim.y-sp,S.wy+20,S.by); G.kb=true; G.aim.on=true; e.preventDefault(); }
  else if(e.key==='ArrowDown'){ G.aim.y=clamp(G.aim.y+sp,S.wy+20,S.by); G.kb=true; G.aim.on=true; e.preventDefault(); }
  else if(e.key===' '||e.key==='Enter'){ e.preventDefault(); if(e.repeat) return; if(S.hook.st==='fight') FE.reel(S,true); else FE.cast(S,G.aim.x,G.aim.y); }
});
document.addEventListener('keyup',e=>{ const S=G.S; if(S&&(e.key===' '||e.key==='Enter')) FE.reel(S,false); });
WF.pause=function(on){ const S=G.S; if(!S||S.over||!G.started) return; G.paused=on; S.paused=on; if(on) FE.reel(S,false); $('#pauseBox').classList.toggle('show',on); if(on){ try{speechSynthesis.cancel();}catch(e){} } else { const Q=S.quiz?S.quiz.q:S.q; if(Q&&Q.head&&Q.head.listen&&!WF.listenText()) WF.sayCur(); } };
document.addEventListener('visibilitychange',()=>{ if(document.hidden && G.screen==='game' && !G.over && !G.auto) WF.pause(true); });

/* ---------- 화면 위 글자(HUD) ---------- */
G.hud={};
function buildHud(){ G.hud.goalDirty=true; G.shownBaits=-1; $('#goal').innerHTML=''; G.hud.goalN=-1; }
function flashHud(sel){ const el=$(sel); if(!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
function refreshPrompt(){
  const S=G.S, P=$('#prompt'); if(!S||!P) return;
  const Q = S.quiz ? S.quiz.q : S.q; if(!Q){ P.classList.add('off'); return; }
  P.classList.remove('off');
  const h=Q.head||{}; const lt=WF.listenText();
  const emo=$('#pEmo'), big=$('#pBig'), sub=$('#pSub'), built=$('#pBuilt');
  emo.textContent=h.emoji||''; emo.style.display=h.emoji?'':'none';
  let b=h.big||'';
  if(h.listen){ b = lt ? (Q.ko||Q.say||'') : ''; }
  big.textContent=b; big.className = (b.length>22?'long':b.length>14?'mid':'');
  big.style.display = b?'':'none';
  sub.textContent=h.sub||''; sub.style.display=h.sub?'':'none';
  $('#say').style.display = (Q.say && !S.quiz) || (S.quiz&&Q.say) ? '' : 'none';
  const ns=$('#noSnd'); ns.style.display = (h.listen && !G.auto) ? '' : 'none'; ns.textContent = store.get('lt',false)?'소리 듣기':'소리가 안 나요';
  P.classList.toggle('lis', !!h.listen && !lt);
  // 만들어 가는 철자·문장
  if(!S.quiz && Q.pieces){ const n=Q.pieces.length, done=S.built.slice(); let txt=''; if(Q.join===''){ txt=done.join(' ')+(done.length?' ':'')+Array(n-done.length).fill('_').join(' '); } else { txt=done.join(' ')+(done.length?' ':'')+'… '; } built.textContent=txt.trim(); built.style.display=''; }
  else { built.style.display='none'; }
}
WF.refreshPrompt=refreshPrompt; WF.sayCur=()=>{ const S=G.S; const Q=S&&(S.quiz?S.quiz.q:S.q); if(Q&&Q.say) say(Q.say); };
function showQuiz(){
  const S=G.S, Z=S.quiz, box=$('#quiz'); G.quizQ=Z.q; refreshPrompt(); box.innerHTML='';
  if(Z.q.say) say(Z.q.say);
  Z.opts.forEach((o,i)=>{ const b=document.createElement('button'); b.className='qopt'; b.textContent=o.t||o.e||''; b.onclick=()=>{ FE.answer(S,i); }; box.appendChild(b); });
  box.classList.add('show'); $('#quizT').classList.add('show');
}
let pickT=0;
function showPick(opts){ const el=$('#pick'), bx=$('#pickBox'); bx.innerHTML=''; opts.forEach((o,i)=>{ const b=document.createElement('button'); b.className='pk'; b.innerHTML='<span class="pe"></span><b></b><small></small>'; b.children[0].textContent=o.e; b.children[1].textContent=o.t; b.children[2].textContent=o.d; b.onclick=()=>{ if(G.S&&G.S.pick) FE.pickChoose(G.S,i); }; bx.appendChild(b); }); el.classList.add('show'); try{ SFX.tap(); }catch(e){} }
function hidePick(){ $('#pick').classList.remove('show'); }
function hideQuiz(){ $('#quiz').classList.remove('show'); $('#quizT').classList.remove('show'); refreshPrompt(); }
function reelUi(on){ $('#reel').classList.toggle('show',!!on); }
function updateHud(){
  const S=G.S; if(!S) return;
  if(G.shownBaits!==S.baits){ G.shownBaits=S.baits; const bx=$('#baits'); let h=''; for(let i=0;i<S.baitMax;i++) h+='<i class="bt'+(i<S.baits?'':' off')+'"></i>'; if(S.onGear&&S.onGear!=='worm') h+='<b class="bk '+S.onGear+'"></b>'; bx.innerHTML=h; }
  if(G.hud.goalN!==S.got+':'+S.goal+':'+S.phase){ G.hud.goalN=S.got+':'+S.goal+':'+S.phase;
    const gl=$('#goal'); if(S.endless){ gl.innerHTML='<span class="gn">'+S.got+'마리</span>'; }
    else if(S.phase==='boss'){ gl.innerHTML='<span class="gn">대장 낚기!</span>'; }
    else { let h=''; for(let i=0;i<S.goal;i++) h+='<i class="pip'+(i<S.got?' on':'')+'"></i>'; if(S.redoMade && S.phase==='redo') h='<span class="gn">다시 도전 '+(S.redoMade-(S.redoList?S.redoList.length:0))+'/'+S.redoMade+'</span>'; gl.innerHTML=h; } }
  const tb=$('#timeFill'); if(S.endless){ tb.parentNode.style.display='none'; } else { tb.parentNode.style.display=''; const f=clamp(S.timeLeft/Math.max(1,S.timeMax+(S.phase==='boss'?35:0)),0,1); tb.style.width=(f*100)+'%'; tb.classList.toggle('low',S.timeLeft<15); $('#timeTxt').textContent=Math.ceil(S.timeLeft); }
  $('#coinN').textContent=S.coins;
  const F=S.hook.fight, fighting=S.hook.st==='fight'&&F&&!S.quiz;
  reelUi(fighting);
  if(F&&fighting){ $('#tenFill').style.width=(clamp(F.T,0,1)*100)+'%'; $('#tenFill').className=F.T>.8?'hi':F.T>.55?'mid':''; $('#proFill').style.width=(clamp(F.P,0,1)*100)+'%'; $('#reel').classList.toggle('warn',F.ph==='warn'||F.ph==='thrash'); $('#reelBtn').classList.toggle('hold',!!F.reel); $('#reelTxt').textContent = F.ph==='warn'||F.ph==='thrash' ? '손을 떼요!' : '꾹 눌러요!'; }
  if(S.quiz){ $('#quizT').textContent=Math.ceil(S.quiz.left); }
  if(G.hint){ G.hintT-=1/30; const hb=$('#hint'); hb.textContent=G.hint; hb.classList.add('show'); if(G.hintT<=0||!fighting){ if(G.hintT<=0||S.hook.st!=='fight'){ hb.classList.remove('show'); if(G.hintT<=0) G.hint=''; } } } else $('#hint').classList.remove('show');
  if(G.tutHint && S.stats.casts>0){ G.tutHint=false; }
}

/* ---------- 그리기 ---------- */
function draw(){
  const S=G.S; if(!S||G.screen!=='game') return;
  const c=c2, t=S.t||0;
  c.setTransform(DPR*SC,0,0,DPR*SC,0,0);
  { const r=(SHK.until-performance.now())/SHK.dur; if(r>0 && !G.auto) c.translate((Math.random()-.5)*SHK.a*r*2,(Math.random()-.5)*SHK.a*r*2); }
  const night = S.wx==='night';
  A.scene(c,S.zone,S,performance.now()/1000);
  const tt=performance.now()/1000;
  if(night){ c.fillStyle='rgba(8,14,50,.34)'; c.fillRect(0,0,S.W,S.H); }
  if(S.wx==='dusk'){ c.fillStyle='rgba(255,120,60,.14)'; c.fillRect(0,0,S.W,S.H); }
  A.bubbles(c,S,tt);
  if(S.lan && !S.bot){ const L=S.light; if(L.on){ const g=c.createRadialGradient(L.x,L.y,10,L.x,L.y,S.lightR); g.addColorStop(0,'rgba(255,244,170,.55)'); g.addColorStop(1,'rgba(255,244,170,0)'); c.fillStyle=g; c.fillRect(L.x-S.lightR,L.y-S.lightR,S.lightR*2,S.lightR*2); } }
  // 꾸미기 배경 (수족관 장식 일부)
  // 물고기
  if(S.gull>0 && G.tip){ gullDraw(c,S,G.tip,S.gull,tt); }
  // 얼음/부두/배
  if(S.ice) A.iceSheet(c,S,tt); else if(S.g===4) A.pier(c,S,tt); else A.boat(c,S,tt);
  // 낚시꾼
  const H=S.hook, F=H.fight, pull=F?F.T:0;
  const foot = S.ice ? {x:S.W*.1,y:S.wy-24} : S.g===4 ? {x:S.W*.1,y:S.wy-20} : {x:S.W*.1,y:S.wy-30};
  if(S.g===4) A.raccoon(c,foot.x,foot.y,tt,pull); else A.explorer(c,foot.x,foot.y,tt,pull);
  const tip=A.rod(c,foot.x+28,foot.y-44,H.st==='fight',pull); G.tip=tip;
  const fs=S.fish.slice().sort((a,b)=>a.y-b.y);
  fs.forEach(f=>{ A.fish(c,f,S.g,tt,S.font,S); });
  // 줄과 찌
  drawLine(c,S,tip,tt);
  // 갈매기
  // 조준 표시
  if(G.aim.on && H.st==='ready' && !S.over && !S.quiz){ const ax=S.ice?nearHole(S,G.aim.x):G.aim.x; c.save(); c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=2.5; c.setLineDash([6,6]); c.beginPath(); c.arc(ax,G.aim.y,22,0,Math.PI*2); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(ax-30,G.aim.y); c.lineTo(ax+30,G.aim.y); c.moveTo(ax,G.aim.y-30); c.lineTo(ax,G.aim.y+30); c.stroke(); c.restore(); }
  // 날씨
  if(S.wx==='rain'){ c.strokeStyle='rgba(200,225,255,.55)'; c.lineWidth=1.6; c.beginPath(); for(let i=0;i<70;i++){ const x=((i*97+tt*260)%(S.W+60))-30, y=((i*53+tt*620)%S.wy); c.moveTo(x,y); c.lineTo(x-8,y+22); } c.stroke(); c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=1.5; for(let i=0;i<10;i++){ const x=(i*131+tt*40)%S.W, ph=(tt*1.5+i*.37)%1; c.beginPath(); c.ellipse(x,S.wy+6,6+ph*22,2+ph*4,0,0,Math.PI*2); c.stroke(); } c.fillStyle='rgba(60,80,110,.12)'; c.fillRect(0,0,S.W,S.H); }
  // 효과
  const dt=1/60;
  FX=FX.filter(p=>{ p.t+=dt; if(p.t>=p.l) return false;
    if(p.k==='d'){ p.vy+=520*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; c.globalAlpha=1-p.t/p.l; c.fillStyle=p.c; c.beginPath(); c.arc(p.x,p.y,3.4,0,Math.PI*2); c.fill(); c.globalAlpha=1; }
    else { const a=1-p.t/p.l; c.globalAlpha=a; c.font='900 '+(p.big?34:26)+'px "Malgun Gothic",sans-serif'; c.textAlign='center'; c.lineWidth=5; c.strokeStyle='rgba(0,0,0,.55)'; c.strokeText(p.txt,p.x,p.y-p.t*50); c.fillStyle=p.c; c.fillText(p.txt,p.x,p.y-p.t*50); c.globalAlpha=1; }
    return true; });
  // 어둠(밤): 물속 빛
  if(night){ const g=c.createRadialGradient(S.W*.5,S.H*.55,S.H*.2,S.W*.5,S.H*.55,S.H*.95); g.addColorStop(0,'rgba(0,0,30,0)'); g.addColorStop(1,'rgba(0,0,30,.4)'); c.fillStyle=g; c.fillRect(0,0,S.W,S.H); }
}
function nearHole(S,x){ let b=S.holes[0]*S.W,bd=1e9; S.holes.forEach(h=>{ const d=Math.abs(h*S.W-x); if(d<bd){ bd=d; b=h*S.W; } }); return b; }
function sag(c,x0,y0,x1,y1,s){ c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo((x0+x1)/2,Math.max(y0,y1)+s,x1,y1); c.stroke(); }
function drawLine(c,S,tip,t){
  const H=S.hook; c.save(); c.lineCap='round';
  if(H.st==='ready'){
    const bx=tip.x+16, by=S.wy+14+Math.sin(t*2)*2; c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.6; sag(c,tip.x,tip.y,bx,by-6,20); A.bobber(c,bx,by,t);
  } else if(H.st==='fly'){
    const k=clamp(H.t/.18,0,1), x=tip.x+(H.tx-tip.x)*k, y=tip.y+(S.wy-tip.y)*k-Math.sin(k*Math.PI)*90;
    c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(tip.x,tip.y); c.lineTo(x,y); c.stroke();
    if(k>=1){ c.beginPath(); c.moveTo(H.tx,S.wy); c.lineTo(H.x,H.y); c.stroke(); A.hookG(c,H.x,H.y,S.onGear); A.bobber(c,H.tx,S.wy,t); }
    else A.bobber(c,x,y,t);
  } else if(H.st==='rest'){
    c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.6; sag(c,tip.x,tip.y,H.x,S.wy-4,26); c.beginPath(); c.moveTo(H.x,S.wy); c.lineTo(H.x,H.y); c.stroke();
    A.bobber(c,H.x,S.wy,t); A.hookG(c,H.x,H.y,S.onGear);
    if(S.bait==='glow'){ c.globalAlpha=.25; A.ell(c,H.x,H.y+8,26,26,'#fff6a0'); c.globalAlpha=1; }
  } else { // tug, fight
    const T=H.fight?H.fight.T:0; c.strokeStyle=T>.8?'#ff4b4b':T>.55?'#ffd23f':'#e8fff0'; c.lineWidth=T>.55?3:2; c.beginPath(); c.moveTo(tip.x,tip.y); c.lineTo(H.x,H.y); c.stroke();
    if(S.hook.f && S.hook.f.type!=='boss') A.hookG(c,H.x,H.y,'');
  }
  c.restore();
}
function gullDraw(c,S,tip,k,t){ const x=S.W*.85+(tip.x+40-S.W*.85)*k, y=S.wy*.25+(tip.y-30-S.wy*.25)*k+Math.sin(t*5)*6; A.gull(c,x,y,t,true); if(k>.7){ c.save(); c.fillStyle='#fff'; c.strokeStyle='#e04545'; c.lineWidth=3; c.font='900 30px sans-serif'; c.textAlign='center'; c.strokeText('!',x,y-34); c.fillText('!',x,y-34); c.restore(); } }

/* ---------- 반복 ---------- */
let last=performance.now();
const TSCALE=+new URLSearchParams(location.search).get('speed')||1;
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  const S=G.S;
  if(S && G.screen==='game' && !G.auto){ if(!G.paused && !S.over){ for(let k=0;k<TSCALE;k++) FE.update(S,dt); } }
  if(S && G.screen==='game'){ draw(); updateHud(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
WF.startAutoLoop=function(fast){
  G.fast=fast||1; clearInterval(WF._al);
  WF._al=setInterval(()=>{ const S=G.S; if(!S||G.screen!=='game'||G.paused) return;
    for(let k=0;k<G.fast;k++){ try{ FE.update(S,1/30); }catch(e){ document.title='ERR '+e.message+' @'+(e.stack||'').split('\n')[1]; } }
    if(S.over && !G.endReported){ G.endReported=true; document.title='END '+(S.win?'win':'lose')+' '+S.reason+' t='+S.t.toFixed(1)+' baits='+S.baits+'/'+S.baitMax+' got='+S.got+'/'+S.goal+' coins='+S.coins+' lost='+S.lost+' redo='+S.redoMade; }
  },33);
};
/* 화면 없이 한 판을 끝까지 돌리기(시험용) */
WF.sim=function(g,u,ri,mode,opts){
  const keep={auto:G.auto,sim:G.sim,S:G.S,over:G.over,rep:G.reported}; G.sim=true; G.auto=mode||'good'; G.endReported=false;
  startRound(g,u,ri,opts||{}); const S=G.S; let n=0; while(!S.over && n++<40000) FE.update(S,1/30);
  const r={win:S.win,reason:S.reason,t:S.t,stars:S.stars,lost:S.lost,got:S.got,goal:S.goal,redo:S.redoMade,steps:n};
  G.sim=keep.sim; G.auto=keep.auto; G.S=keep.S; G.over=true; G.started=false; return r;
};
resize();
})();
