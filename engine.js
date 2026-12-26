/* 영어 낚시터 — 낚시 엔진 (화면 없이 돌아가는 규칙: 물고기·찌 던지기·당기기·미끼·시간·보스·자동 플레이) */
(function(root){
'use strict';
const QG = root.QG;
const rnd = Math.random;
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const shuffle = QG.shuffle, pick = QG.pick;
const BANDS = [.2,.47,.74];
const RODS = [ {n:'대나무 낚싯대', reel:.80, str:1.0, cost:0}, {n:'유리 낚싯대', reel:.92, str:.9, cost:60}, {n:'탄소 낚싯대', reel:1.06, str:.8, cost:140}, {n:'황금 낚싯대', reel:1.22, str:.7, cost:260} ];
const BOSSES = { carp:{ko:'심술쟁이 잉어', sp:'boss4a'}, lord:{ko:'호수의 주인', sp:'boss4b'}, turtle:{ko:'큰 거북 대왕', sp:'boss4c'}, whale:{ko:'고래 대왕', sp:'boss6c'}, angler:{ko:'심해 아귀', sp:'boss6a'}, squid:{ko:'북극 대왕오징어', sp:'boss6b'} };
const NSPEC = {4:9, 6:9};

/* ---------- 이름표 모양(그리기와 같은 계산을 써요) ---------- */
function splitLabel(t){
  if(t.length<=15 || t.indexOf(' ')<0) return [t];
  const mid=t.length/2; let best=-1, bd=1e9;
  for(let i=0;i<t.length;i++) if(t[i]===' '){ const d=Math.abs(i-mid); if(d<bd){ bd=d; best=i; } }
  return [t.slice(0,best), t.slice(best+1)];
}
function layout(text, font, emo){
  if(emo) return {lines:[text], emo:true, tw:font*1.5, pw:font*2.1, ph:font*1.9};
  const lines=splitLabel(text), cw=font*.56, tw=Math.max.apply(null,lines.map(l=>l.length))*cw;
  return {lines, emo:false, tw, pw:Math.max(font*1.5, tw+font*.9), ph:lines.length*font*1.18+font*.55};
}

/* ---------- 읽는 시간 ---------- */
/* 문제와 물고기의 글을 다 읽고 고르는 데 필요한 초. 등불 판은 하나씩 비춰 읽어서 더 걸린다 */
function readSec(S,q,step){
  const E=root.ENGR, h=q&&q.head||{}; if(!E||!q) return 0;
  return E.need(S.g,(step?[]:[h.big,h.sub]).concat(q.waves[step||0].lanes.map(l=>l.wall?'':l.t)),h.listen&&!step?q.say:'',28)*(S.lan?1.3:1);
}
/* 한 마리에 드는 시간을 읽을 양에 맞추고, 문장 판이 너무 길어지지 않게 마릿수를 줄인다 */
function fitGoal(S){
  const spec=S.spec, c=QG.ctxFor(S.g,S.u,!!spec.review); let t=0, n=0;
  S.tpq=spec.tpq||(S.g===4?15:13); if(S.endless) return;
  spec.kinds.forEach(k=>{ for(let i=0;i<4;i++){ const q=QG.make(c,k); if(q) q.waves.forEach((w,j)=>{ t+=readSec(S,q,j)*(spec.tpq?.85:1); n++; }); } });
  const per=t/Math.max(1,n)+5;
  if(spec.fixedTime) S.goal=Math.max(6,Math.min(spec.goal,Math.floor(spec.fixedTime/(per+2))))-S.assist;
  else if(per>S.tpq){ S.goal=Math.max(8,Math.round(spec.goal*S.tpq/per)); S.tpq=per; }
}

/* ---------- 판 만들기 ---------- */
/* 읽다가 미끼를 뺏길 때마다 늘어나는 읽기 여유. 켜 둔 동안 학년마다 다음 판으로 이어진다 */
const PACE={4:1,6:1};
function moreTime(S){ if(S.endless) return; S.slowK=Math.min(2.2,S.slowK+.35); if(!S.auto) PACE[S.g]=S.slowK; }
function newRound(g,u,ri,o){
  o=o||{};
  const endless=!!o.endless, spec = endless ? {id:'endless',name:'끝없는 낚시',kinds:QG.ENDLESS[g],mix:true,goal:9999,sp:1,wx:o.storm?'rain':'',storm:!!o.storm} : QG.ROUNDS[g][ri];
  const gear=Object.assign({rod:0,bucket:0,float:0,bait:'worm'}, o.gear||{});
  const rod=RODS[clamp(gear.rod|0,0,3)];
  const S = {
    g,u,ri,spec,endless, rod, gear, bait:gear.bait||'worm', auto:o.auto||null, on:o.on||null,
    W:1000,H:600, wy:160, by:580, font:g===4?34:30, t:0, over:false, win:false, reason:'', phase:'play', fid:0, waveId:0,
    fish:[], hook:{st:'ready',x:0,y:0,tx:0,ty:0,t:0,dur:0,rest:0,f:null,fight:null}, q:null, wi:0, built:[], qst:{i:0,last:''}, ctx:QG.ctxFor(g,u,!!spec.review),
    got:0, goal:spec.goal, coins:0, combo:0, bestCombo:0, lost:0, redo:[], redoLeft:0, redoDone:0, redoMade:0, mast:{}, firstTry:0, catches:[], stats:{casts:0,wrong:0,snaps:0,escape:0,thief:0,boots:0,chests:0,big:0,golds:0},
    pend:0, waveReady:false, idle:0, quiz:null, nextBoot:18+rnd()*12, nextChest:spec.bonus?5:28+rnd()*14, nextBig: 9+rnd()*8, bigFish:null, assist:o.assist|0,
    wx:spec.wx||'', ice:!!spec.ice, holes:[.2,.5,.8], goldAll:!!spec.golden, spd:1, rodX:0, rodTX:0, pendingBoss:false, bossFish:null, gull:0, thiefT:0, pickOn:!o.auto||!!o.pick, pickDone:false, pick:null, goldLeft:0, goldW:false, lan:!!spec.lan, lightR:170, light:{x:500,y:350,on:false}
  };
  fitGoal(S);
  S.slowK = (endless||S.auto) ? 1 : Math.max(1+.3*S.assist, 1+(PACE[g]-1)*.7); if(!endless&&!S.auto) PACE[g]=S.slowK;
  S.baitMax = (spec.xb|0) + 6 + (endless?0:Math.max(0,Math.round(((spec.bonus?12:S.goal)-12)*(g===4?.5:.65)))) + clamp(gear.bucket|0,0,1) + (S.assist>=1?1:0) + (!endless && ri<2 ? 1 : 0) + (spec.boss ? 1 : 0);
  S.baits = S.baitMax; /* 갈매기: 처음에는 천천히 한 개만, 계속 가만히 있으면 자주 더 많이 */
  S.idleLim = 8; S.thiefN = S.baitMax>=7 ? 2 : 1; S.idleGap = Math.min(4, 17/Math.ceil((S.baitMax-1)/S.thiefN));
  S.bite = 14 + (gear.float|0)*8 + (S.bait==='glow'?14:0);
  S.timeMax = endless ? 0 : (spec.fixedTime || Math.round(S.goal*S.tpq+22)); if(S.assist>=1 && !spec.fixedTime) S.timeMax*=1.2;
  S.timeLeft = S.timeMax;
  S.spd0 = (spec.sp||1)*(S.wx==='rain'?1.25:1)*(S.assist>=2?.82:1);
  S.spd = S.spd0;
  if(S.auto){ S.bot = mkBot(S.auto, g, o); }
  setGeo(S,1000,600);
  S.q = QG.nextQ(S.ctx, spec, S.qst); S.wi=0;
  S.pend = .5;
  emit(S,'start');
  return S;
}
function emit(S,k,o){ if(S.on) try{ S.on(k,o||{}); }catch(e){} }

function setGeo(S,W,H){
  const ow=S.W, oh=S.H, owy=S.wy, oby=S.by;
  S.W=W; S.H=H; S.wy=Math.max(150, H*(W<800?.33:.27)); S.by=H-24-(W<800?96:0); S.font = (S.g===4?34:30)*(W<800?.88:1);
  S.rodX=S.rodTX=W*.13;
  if(S.fish){ S.fish.forEach(f=>{ f.x*=W/ow; const b=(f.y0-owy)/(oby-owy); f.y0=S.wy+b*(S.by-S.wy); f.y=f.y0; }); }
  const H0=S.hook; if(H0){ H0.x*=W/ow; H0.tx*=W/ow; H0.y = S.wy+(H0.y-owy)/(oby-owy)*(S.by-S.wy); H0.ty = S.wy+(H0.ty-owy)/(oby-owy)*(S.by-S.wy); }
}
const bandY = (S,b)=> S.wy + (S.by-S.wy)*BANDS[b];

/* ---------- 물고기 ---------- */
function mkFish(S, o){
  const f = Object.assign({id:++S.fid, text:'', emo:false, ok:false, type:'opt', band:1, dir:rnd()<.5?-1:1, state:'swim', alpha:0, cool:0, gold:false, ph:rnd()*6.28, sp:Math.floor(rnd()*NSPEC[S.g]), wave:0, t:0}, o);
  f.L = layout(f.text, S.font, f.emo);
  if(f.type==='boss'){ f.w=Math.min(S.W*.42,340); f.h=150; }
  else if(f.type==='big'){ f.w=Math.min(S.W*.3,250); f.h=120; }
  else if(f.type==='boot'){ f.w=78; f.h=70; }
  else if(f.type==='chest'){ f.w=84; f.h=70; }
  else { f.w=f.L.pw+S.font*3.2; f.h=Math.max(f.L.ph+S.font*1.1, S.font*2.4); }
  f.y0=bandY(S,f.band); f.y=f.y0;
  const base = S.W*(S.g===4?.05:.08);
  f.v = f.type==='boss' ? base*.9 : f.type==='big' ? base*.8 : base*(.75+rnd()*.5);
  if(!f.x) f.x = f.w/2+20 + rnd()*(S.W-f.w-40);
  return f;
}
function spawnWave(S){
  const q=S.q, w=q.waves[S.wi]; S.waveId++; S.goldW = S.goldLeft>0; if(S.goldW) S.goldLeft--;
  const lanes=w.lanes.filter(l=>!l.wall), b3=shuffle([0,1,2]), bands=lanes.map((_,i)=>b3[i%3]);
  const xs=[], fs=[];
  lanes.forEach((l,i)=>{
    const f=mkFish(S,{text:l.t||l.e||'', emo:!l.t&&!!l.e, ok:!!l.ok, band:bands[i], wave:S.waveId, gold: S.goldAll || S.goldW || rnd()<.11});
    fs.push(f);
  });
  if(fs.length>3){ const ys=shuffle([.12,.31,.5,.69,.88]); fs.forEach((f,i)=>{ f.y0=S.wy+(S.by-S.wy)*ys[i]; f.y=f.y0; }); }
  // 가로 자리를 고르게 흩어 놓기
  const slots=lanes.length>3?shuffle([.14,.32,.5,.68,.86]):shuffle([.2,.5,.8]); fs.forEach((f,i)=>{ f.x = clamp(S.W*slots[i]+ (rnd()-.5)*S.W*.12, f.w/2+12, S.W-f.w/2-12); S.fish.push(f); });
  if(S.lan && !S.lanDemo){ S.lanDemo=1; const d=fs[0]; S.light={x:d.x,y:d.y,on:true}; }
  const rs=readSec(S,q,S.wi)*(S.endless?1-.5*clamp(S.got/60,0,1):S.slowK); S.readT=rs>8?rs:0;
  S.waveReady=true; S.idle=-Math.max(S.g===6?1.8:1.2,rs-4); S.waveT=0; S.mLeft=q.multi||1;
  emit(S,'wave',{q:q,wi:S.wi});
}
function removeWaveFish(S, keep){
  S.fish.forEach(f=>{ if(f.wave===S.waveId && f!==keep && (f.state==='swim'||f.state==='away')){ f.state='leave'; f.alpha=Math.min(f.alpha,1); } });
}

/* ---------- 던지기 ---------- */
function cast(S,x,y){
  if(S.over||S.quiz||S.paused) return false;
  const H=S.hook; if(H.st==='fight'||H.st==='tug') return false;
  if(S.ice){ let b=0,bd=1e9; S.holes.forEach((h,i)=>{ const d=Math.abs(h*S.W-x); if(d<bd){ bd=d; b=i; } }); x=S.holes[b]*S.W; }
  x=clamp(x,24,S.W-24); y=clamp(y,S.wy+44,S.by-16);
  H.tgt=null; H.miss=false;
  if(!S.ice){ let bf=null, bd=9; const m=S.bite+4; for(const f of S.fish){ if(f.state!=='swim'||f.cool>0||f.alpha<.5) continue; const dx=(x-f.x)/(f.w/2+m), dy=(y-f.y)/(f.h/2+m), d=dx*dx+dy*dy; if(d<=1&&d<bd){ bd=d; bf=f; } }
    if(bf){ H.tgt=bf; x=bf.x; y=bf.y; } else H.miss=true; }
  H.st='fly'; H.tx=x; H.ty=y; H.t=0; H.dur=.2+(y-S.wy)/950; if(H.miss) emit(S,'aimmiss',{x:x,y:y}); H.x=x; H.y=S.wy; H.rest=0; S.idle=0; S.stole=0; S.stats.casts++; S.rodTX=S.W*.13;
  emit(S,'cast',{x:x,y:y});
  return true;
}
function reel(S,on){ const H=S.hook; if(H.fight) H.fight.reel=!!on; S.reelHeld=!!on; }

function bitCheck(S){
  const H=S.hook; let best=null, bd=9;
  for(const f of S.fish){
    if(f.state!=='swim' || f.cool>0 || f.alpha<.7) continue;
    const m=S.bite+(f.type==='boss'?20:0);
    const dx=(H.x-f.x)/(f.w/2+m), dy=(H.y-f.y)/(f.h/2+m), d=dx*dx+dy*dy;
    if(d<=1 && d<bd){ bd=d; best=f; }
  }
  return best;
}
function landTarget(S){ const H=S.hook; if(S.ice) return bitCheck(S); if(H.miss) return null; const f=H.tgt; if(f && f.state==='swim' && f.cool<=0 && f.alpha>.3) return f; return null; }
function loseBait(S, why){
  S.baits--; S.lost++; S.combo=0; emit(S,'bait',{why:why,left:S.baits});
  if(S.baits<=0) finish(S,false,'bait');
}
function bite(S,f){
  const H=S.hook; H.f=f; f.state='hooked'; f.ox=f.x; f.oy=f.y; H.x=f.x; H.y=f.y;
  emit(S,'bite',{f:f});
  if(f.type==='chest'){ H.st='tug'; H.t=0; H.kind='chest'; return; }
  if(f.type==='boot'){ H.st='tug'; H.t=0; H.kind='boot'; return; }
  if((f.type==='opt' && !f.ok)){ H.st='tug'; H.t=0; H.kind='wrong'; S.stats.wrong++; if(S.q) S.q.missed=true; return; }
  // 당기기 시작
  const big = f.type==='big'||f.type==='boss';
  const nq = f.type==='boss' ? (S.spec.quizzes||2) : f.type==='big' ? 1 : 0;
  const cps=[]; for(let i=1;i<=nq;i++) cps.push(i/(nq+1));
  H.st='fight';
  H.fight={ P:.2, T:0, ph:'calm', pt:(big?.8:.5)+rnd()*.4, t:0, reel:!!S.reelHeld, p:f.type==='boss'?1.5:f.type==='big'?1.3:f.gold?1.1:1, cps, cpi:0, thT:f.type==='boss'?.85:.65, calmMin:big?.55:.8, frozen:false, hi:0 };
  emit(S,'fight',{f:f});
}
function tugEnd(S){
  const H=S.hook, f=H.f; H.st='ready'; H.f=null;
  if(H.kind==='wrong'){
    f.state='away'; f.t=0; f.dir=(f.x<S.W/2)?-1:1; emit(S,'wrong',{f:f}); S.combo=0;
    if(!S.spec.bonus) S.fish.forEach(o=>{ if(o.wave===S.waveId && o.ok && o.type==='opt' && o.state==='swim') o.flash=1.1; });
    if(S.spec.bonus){ S.timeLeft-=10; emit(S,'bait',{why:'time',left:S.baits}); } else loseBait(S,'wrong');
  } else if(H.kind==='boot'){
    S.stats.boots++; const c = rnd()<.4 ? 3 : 0; S.coins+=c; f.state='lift'; f.t=0; f.junk=1; emit(S,'boot',{f:f,coins:c});
  } else if(H.kind==='chest'){
    S.stats.chests++; const c=(6+Math.floor(rnd()*5))*(S.bait==='treasure'?2:1); S.coins+=c; f.state='lift'; f.t=0; f.junk=1; emit(S,'chest',{f:f,coins:c});
  }
}
function landed(S){
  const H=S.hook, f=H.f, F0=H.fight; H.st='ready'; H.f=null; H.fight=null; f.state='lift'; f.t=0;
  const q=S.q;
  if(f.type==='big'||f.type==='boss'){
    S.stats.big++; S.bigFish=null;
    const c = f.type==='boss' ? 25 : 10; S.coins += c*(S.bait==='treasure'?2:1);
    if(f.type==='big'){ S.got+=2; }
    S.catches.push({sp:f.sp, big:f.type, text:f.type==='boss'?BOSSES[S.spec.boss].ko:'큰 놈', size:Math.round((f.type==='boss'?95:60)+rnd()*40)});
    emit(S,'landed',{f:f,coins:c,big:true});
    if(f.type==='boss'){ S.bossFish=null; finish(S,true,'boss'); return; }
    afterCatch(S); return;
  }
  // 보통 물고기(정답)
  const w=q.waves[S.wi]; let c=1; if(f.gold){ c = S.goldAll?3:5; S.stats.golds++; }
  S.combo++; S.bestCombo=Math.max(S.bestCombo,S.combo); if(S.combo%5===0) c+=3;
  const clean = !!F0 && F0.hi<.8; if(clean){ c+=1; S.cleanN=(S.cleanN||0)+1; S.stats.clean=(S.stats.clean||0)+1; }
  if(S.bait==='treasure') c*=2; S.coins+=c; S.got++;
  S.built.push(f.text); S.catches.push({sp:f.sp, gold:f.gold, text:q.pieces?q.done:f.text, key:q.key, size:Math.round(12+rnd()*40)});
  emit(S,'landed',{f:f,coins:c,gold:f.gold,clean:clean,cn:S.cleanN|0});
  if(S.mLeft>1){ S.mLeft--; S.idle=-1; afterCatchMulti(S); return; }
  removeWaveFish(S,f);
  S.waveReady=false;
  S.wi++;
  if(S.wi>=q.waves.length){ // 문제 하나 끝
    if(!q.missed){ if(!S.redoMode){ S.mast[q.key]=1; S.firstTry++; } else { S.mast[q.key]=1; S.redoDone++; } }
    else if(!S.redoMode && q.waves.length===1 && S.redo.length<3 && !S.redo.some(x=>x.key===q.key)) S.redo.push(q);
    else if(S.redoMode){ /* 여기까지 오면 다시 맞힘 */ }
    S.built=[]; S.wi=0; S.q=null;
  }
  afterCatch(S);
}
function afterCatchMulti(S){ if(S.endless) return; if(S.got>=S.goal && S.phase==='play'){ /* 목표 도달해도 이 문제는 마저 */ } }
function redoCorrect(S){ /* 다시 도전에서 정답 — landed 에서 처리 */ }
function openPick(S){
  const o=[{id:'time',e:'⏱',t:'시간 더!',d:'+15초'}];
  if(S.baits<S.baitMax) o.push({id:'bait',e:'🪱',t:'미끼 채우기',d:'+2개'}); else o.push({id:'coin',e:'🪙',t:'코인 듬뿍',d:'+10'});
  o.push({id:'gold',e:'✨',t:'황금 물고기',d:'4번 · 코인 5배'});
  S.pick={opts:o,left:8}; S.pickDone=true; emit(S,'pick',{opts:o});
}
function pickChoose(S,i){
  const P=S.pick; if(!P) return false; const o=P.opts[i]; if(!o) return false; S.pick=null;
  if(o.id==='time') S.timeLeft+=15; else if(o.id==='bait') S.baits=Math.min(S.baitMax,S.baits+2); else if(o.id==='coin') S.coins+=10; else S.goldLeft=4;
  emit(S,'picked',{o:o}); return true;
}
function afterCatch(S){
  if(!S.endless && !S.spec.bonus && S.pickOn && !S.pickDone && S.phase==='play' && S.got>=Math.ceil(S.goal/2) && S.got<S.goal-2 && S.hook.st!=='fight'){ openPick(S); }
  if(S.endless){ S.spd = Math.min(1.8, S.spd0*(1+Math.floor(S.got/6)*.05)); }
  if(!S.endless && S.got>=S.goal && S.phase==='play' && !S.q){
    if(S.redo.length){ S.phase='redo'; S.redoMode=true; S.redoList=S.redo.slice(); S.redoMade=S.redoList.length; S.timeLeft+=Math.max(10,S.tpq)*S.redoList.length; emit(S,'phase',{p:'redo'}); }
    else if(S.spec.boss){ startBoss(S); return; }
    else { finish(S,true,'goal'); return; }
  }
  if(S.phase==='boss'){ return; }
  nextWave(S);
}
function nextWave(S){
  if(S.over) return;
  if(!S.q){
    if(S.phase==='redo'){
      if(!S.redoList.length){ // 다시 도전 끝
        S.redoMode=false; if(S.spec.boss){ startBoss(S); return; } finish(S,true,'goal'); return;
      }
      const q0=S.redoList.shift(); const lanes=shuffle(q0.waves[0].lanes.slice());
      S.q=Object.assign({},q0,{waves:[{lanes}],missed:false}); S.wi=0;
    } else S.q = QG.nextQ(S.ctx, S.spec, S.qst);
  }
  S.pend=.45; S.waveReady=false;
}
function startBoss(S){
  S.phase='boss'; S.timeLeft+=35+(S.spec.quizzes||2)*Math.max(0,S.tpq-12); S.pend=0; S.waveReady=false; S.q=null;
  S.fish.forEach(f=>{ if(f.state==='swim'||f.state==='away'){ f.state='leave'; } });
  const f=mkFish(S,{type:'boss', text:'BOSS', band:2, sp:BOSSES[S.spec.boss].sp, ok:true, alpha:0});
  f.x=S.W*(rnd()<.5?.3:.7); f.band=2; f.y0=bandY(S,2)-10; S.fish.push(f); S.bossFish=f; S.idle=0;
  emit(S,'phase',{p:'boss'});
}
function finish(S,win,reason){
  if(S.over) return; S.over=true; S.win=win; S.reason=reason;
  const lostN=S.spec.bonus?S.stats.wrong:S.lost; S.stars = win ? (lostN===0?3: lostN<=2?2:1) : 0;
  emit(S,'end',{win:win,reason:reason});
}

/* ---------- 큰 놈 문제 (당기는 도중) ---------- */
function openQuiz(S){
  const H=S.hook, F=H.fight; F.frozen=true; F.reel=false;
  const q=QG.quizQ(S.ctx,S.spec), lanes=shuffle(q.waves[0].lanes.filter(l=>!l.wall));
  S.quiz={q, opts:lanes, left:Math.max(9,Math.round((readSec(S,q,0)+2)*S.slowK)), key:q.key};
  emit(S,'quiz',{q:q});
}
function answer(S,i){
  const Z=S.quiz; if(!Z||S.over) return false; const o=Z.opts[i]; if(!o) return false;
  const H=S.hook, F=H.fight, f=H.f;
  if(o.ok){ S.mast[Z.key]=1; S.quiz=null; F.frozen=false; F.cpi++; F.P+=.04; emit(S,'qgood',{}); }
  else {
    S.quiz=null; S.stats.wrong++; emit(S,'qbad',{});
    f.state='swim'; f.cool=3; f.x=f.ox; f.y=f.oy; H.st='ready'; H.f=null; H.fight=null; loseBait(S,'quiz');
  }
  return true;
}

/* ---------- 한 걸음 ---------- */
function update(S,dt){
  if(S.over||S.paused) return;
  if(S.pick){ S.pick.left-=dt; if(S.bot) pickChoose(S,Math.floor(rnd()*S.pick.opts.length)); else if(S.pick.left<=0) pickChoose(S,0); return; }
  S.t+=dt;
  if(S.bot) botStep(S,dt);
  // 시간
  if(!S.endless){ S.timeLeft-=S.readT>0?dt/S.slowK:dt; if(S.timeLeft<=0){ S.timeLeft=0; finish(S,false,'time'); return; } }
  if(S.quiz){ S.quiz.left-=dt; if(S.quiz.left<=0){ moreTime(S); const wrong=S.quiz.opts.findIndex(o=>!o.ok); answer(S,wrong); } if(S.over) return; }
  // 새 문제 물고기
  if(S.pend>0 && S.phase!=='boss'){ S.pend-=dt; if(S.pend<=0 && S.q){ spawnWave(S); } }
  // 물고기
  const H=S.hook, calm=S.readT>0?.5:1; if(S.readT>0) S.readT-=dt; /* 문장을 읽는 동안은 물고기가 천천히 */
  for(let i=S.fish.length-1;i>=0;i--){
    const f=S.fish[i];
    if(f.state==='swim'){
      f.alpha=Math.min(1,f.alpha+dt*3); f.cool-=dt; if(f.flash>0) f.flash-=dt;
      f.x+=f.dir*f.v*S.spd*dt*(f.type==='chest'?0:f.type==='opt'?calm:1);
      const lo=f.w*.5+8, hi=S.W-f.w*.5-8;
      if(f.x<lo){ f.x=lo; f.dir=1; } else if(f.x>hi){ f.x=hi; f.dir=-1; }
      if(f.type==='chest'){ const gy=S.by-34; if(f.y0<gy) f.y0=Math.min(gy,f.y0+60*dt); f.y=f.y0; f.life=(f.life||0)+dt; if(f.life>14){ f.state='leave'; } }
      else if(f.type==='boot'){ f.y=f.y0+Math.sin(S.t*1.1+f.ph)*14; f.life=(f.life||0)+dt; if(f.life>26){ f.state='leave'; } }
      else f.y=f.y0+Math.sin(S.t*1.4+f.ph)*(f.type==='boss'?8:10);
      if(f.type==='big'){ f.life=(f.life||0)+dt; if(f.life>17){ f.state='leave'; S.bigFish=null; } }
    } else if(f.state==='leave'){ f.x+=f.dir*f.v*3*dt; f.alpha-=dt*2.2; if(f.alpha<=0){ if(f===S.bigFish) S.bigFish=null; S.fish.splice(i,1); }
    } else if(f.state==='away'){ f.t+=dt; f.x+=f.dir*f.v*4*dt; f.alpha-=dt*2.2; if(f.t>1.6){ f.state='swim'; f.alpha=0; f.cool=.6; f.x=clamp(S.W*(.15+rnd()*.7),f.w/2+10,S.W-f.w/2-10); f.dir=rnd()<.5?-1:1; } }
    else if(f.state==='lift'){ f.t+=dt; if(f.t>.9) S.fish.splice(i,1); }
  }
  // 찌
  S.rodX += (S.rodTX-S.rodX)*Math.min(1,dt*6);
  if(H.st==='fly'){
    H.t+=dt; if(H.tgt&&H.tgt.state==='swim'){ H.tx=H.tgt.x; H.ty=H.tgt.y; H.x=H.tx; } const k=clamp((H.t-.18)/Math.max(.01,H.dur-.18),0,1); H.y=S.wy+(H.ty-S.wy)*k;
    if(H.t>=H.dur){ H.st='rest'; H.rest=H.miss?1.3:2.8+(S.bait==='glow'?.8:0); H.y=H.ty; const f=landTarget(S); if(f) bite(S,f); }
  } else if(H.st==='rest'){
    H.rest-=dt; const f=landTarget(S); if(f) bite(S,f); else if(H.rest<=0){ H.st='ready'; emit(S,'retract',{}); }
  } else if(H.st==='tug'){
    H.t+=dt; const f=H.f; if(f){ H.x=f.x; H.y=f.y; } if(H.t>=(H.kind==='chest'?.25:.6)) tugEnd(S);
  } else if(H.st==='fight'){
    fightStep(S,dt);
  }
  if(S.over) return;
  // 가만히 있으면: 갈매기 도둑
  const idleNow = H.st==='ready' && !S.quiz && (S.waveReady || S.phase==='boss');
  if(idleNow){
    S.idle+=dt; S.gull = clamp((S.idle-(S.idleLim-1.6))/1.6,0,1);
    if(S.idle>=S.idleLim){ const n=S.stole?S.thiefN:1; S.idle=S.idleLim-S.idleGap; if(!S.stole) moreTime(S); S.stole=1; S.stats.thief++; emit(S,'thief',{}); for(let i=0;i<n&&!S.over;i++) loseBait(S,'thief'); }
  } else S.gull=Math.max(0,S.gull-dt*2);
  // 장화·보물 상자·큰 놈
  if(S.phase==='play' && !S.endless || S.endless){
    if(S.phase!=='boss'){
      S.nextBoot-=dt; if(S.nextBoot<=0){ S.nextBoot=(S.wx==='rain'?16:26)+rnd()*14; if(!S.spec.bonus) spawnBoot(S); }
      S.nextChest-=dt; if(S.nextChest<=0){ S.nextChest=(S.spec.bonus?6:(S.bait==='treasure'?20:34))+rnd()*10; spawnChest(S); }
      S.nextBig-=dt; if(S.nextBig<=0){ S.nextBig=14+rnd()*10; const ok=!S.spec.bonus && !S.spec.boss && S.ri>=2 && !S.bigFish && S.phase==='play' && S.waveReady && S.timeLeft>25 || (S.endless && !S.bigFish && S.waveReady);
        if(ok && rnd()<(S.wx==='night'?.7:S.bait==='treasure'?.65:.5)) spawnBig(S); }
    }
  }
}
function spawnBoot(S){ const f=mkFish(S,{type:'boot',text:'',band:Math.floor(rnd()*3),sp:0,ok:false}); S.fish.push(f); }
function spawnChest(S){ const f=mkFish(S,{type:'chest',text:'',band:0,sp:0,ok:false}); f.y0=S.wy+30; f.x=S.W*(.2+rnd()*.6); S.fish.push(f); }
function spawnBig(S){ const f=mkFish(S,{type:'big',text:'BIG',band:2,sp:100,ok:true}); f.y0=bandY(S,2)-6; f.x=S.W*(rnd()<.5?.25:.75); S.fish.push(f); S.bigFish=f; emit(S,'bigshow',{f:f}); }

function fightStep(S,dt){
  const H=S.hook,F=H.fight,f=H.f; if(!F||!f) return;
  F.t+=dt; if(F.frozen) return;
  F.pt-=dt;
  if(F.pt<=0){
    if(F.ph==='calm'){ F.ph='warn'; F.pt=S.g===4?.5:.4; emit(S,'warn',{}); }
    else if(F.ph==='warn'){ F.ph='thrash'; F.pt=F.thT; emit(S,'thrash',{}); }
    else { F.ph='calm'; F.pt=F.calmMin+rnd()*.7; }
  }
  const hold=F.reel;
  let up = F.ph==='thrash' ? 1.7*F.p : F.ph==='warn' ? .42 : .34;
  up*=S.rod.str*(S.bait==='glow'?.9:1);
  if(hold) F.T+=up*dt; else F.T-=(S.wx==='rain'?.65:.85)*dt;
  F.T=clamp(F.T,0,1.05); if(F.T>F.hi) F.hi=F.T;
  if(hold) F.P+=S.rod.reel*dt/Math.sqrt(F.p)*(F.ph==='thrash'?.5:1); else F.P-=(F.ph==='thrash'?.2:.1)*dt;
  if(F.T>=1){
    S.stats.snaps++; emit(S,'snap',{}); f.state='swim'; f.cool=2.5; f.x=f.ox; f.y=f.oy; H.st='ready'; H.f=null; H.fight=null; S.combo=0; S.timeLeft-=S.endless?0:2; return;
  }
  if(F.P<=0 && F.t>.7){ S.stats.escape++; emit(S,'escape',{}); f.state='swim'; f.cool=1.6; f.x=f.ox; f.y=f.oy; H.st='ready'; H.f=null; H.fight=null; return; }
  if(F.cpi<F.cps.length && F.P>=F.cps[F.cpi]){ openQuiz(S); return; }
  if(F.P>=1){ F.P=1; landed(S); return; }
  const e=F.P*F.P*(3-2*F.P), tx=S.rodX+90, ty=S.wy-40;
  f.x=f.ox+(tx-f.ox)*e; f.y=f.oy+(ty-f.oy)*e; H.x=f.x; H.y=f.y;
}

/* ---------- 자동 플레이 ---------- */
function mkBot(mode,g,o){
  const B={mode, wait:0, acc:1, think:[.5,.5], err:[0,0], react:[.08,.12], lastPh:'', rel:0, relAt:0, qWait:0, holdDelay:0};
  if(mode==='mid'||mode==='good'&&false){ }
  if(mode==='mid'){ B.acc=.75; B.think= g===4?[2.2,4.4]:[3.0,6.0]; B.err=[20,14]; B.react=[.2,.62]; }
  else if(mode==='bad'){ B.acc=.1; B.think=[1,2]; B.err=[40,30]; B.react=[.8,1.2]; }
  else if(mode==='idle'){ }
  else if(mode==='read'){ B.cps=o&&o.cps||6; B.acc=.94; B.think=[.9,1.6]; B.err=[12,8]; B.react=[.15,.5]; } /* 1초에 cps 글자를 읽는 학생 */
  else if(mode==='guess'||mode==='light'){ B.think=[.5,1]; B.err=[8,6]; B.react=[.1,.4]; } /* 읽지 않고 찍는 학생 / 찍고 나서 빛나는 것을 따라가는 학생 */
  else { B.mode='good'; B.acc=1; B.think=[.6,1]; B.err=[0,0]; B.react=[.05,.12]; }
  return B;
}
const rr=(a,b)=>a+(b-a)*rnd(), pick1=a=>a[Math.floor(rnd()*a.length)];
function botStep(S,dt){
  const B=S.bot; if(B.mode==='idle') return;
  const H=S.hook;
  if(S.quiz){ B.qWait-=dt; if(B.qWait<=0 && B.qSet!==S.quiz){ B.qSet=S.quiz; B.qWait=rr(B.think[0],B.think[1])*.6+(B.cps?root.ENGR.letters([S.quiz.q.head.big,S.quiz.q.head.sub].concat(S.quiz.opts.map(o=>o.t)))/B.cps:0); if(B.mode==='guess'||B.mode==='light') B.acc=1/3; }
    if(B.qSet===S.quiz && B.qWait<=0){ const ok=S.quiz.opts.findIndex(o=>o.ok), bad=S.quiz.opts.findIndex(o=>!o.ok); answer(S, rnd()<B.acc?ok:bad); B.qSet=null; } return; }
  if(H.st==='fight'){
    const F=H.fight; if(!F||F.frozen) return;
    if(B.mode==='bad'){ reel(S,true); return; }
    if(F.ph!==B.lastPh){ B.lastPh=F.ph; B.relAt=rr(B.react[0],B.react[1]); B.rel=0; }
    B.rel+=dt;
    let hold;
    if(F.ph==='calm') hold = F.T<.78;
    else if(F.ph==='warn') hold = B.rel<B.relAt && F.T<.8;
    else hold = B.mode==='mid' && B.rel<B.relAt*.45 && F.T<.45;
    reel(S,hold); return;
  }
  reel(S,false);
  if(H.st!=='ready') return;
  const key=S.phase+':'+S.waveId; if(B.key!==key){ B.key=key; B.wait=rr(B.think[0],B.think[1])+(B.cps&&S.q&&S.phase!=='boss'?root.ENGR.letters([S.q.head.big,S.q.head.sub].concat(S.q.waves[S.wi].lanes.map(l=>l.wall?'':l.t)))/B.cps*(S.lan?1.3:1)+(S.q.head.listen&&!S.wi?.6+(S.q.say||'').length/11:0):0); }
  if(!S.waveReady && S.phase!=='boss') return;
  B.wait-=dt; if(B.wait>0) return;
  let target=null;
  if(S.phase==='boss' && S.bossFish) target=S.bossFish;
  else {
    const cur=S.fish.filter(f=>f.wave===S.waveId && f.state==='swim' && f.type==='opt');
    if(!cur.length) return;
    const wantOk = rnd()<(B.mode==='mid'?Math.pow(B.acc,1/Math.max(1,S.q?S.q.waves.length:1)):B.acc);
    target = cur.find(f=>f.ok===wantOk) || cur[0];
    if(B.mode==='guess'||B.mode==='light'){ const lit=B.mode==='light'&&cur.find(f=>f.flash>0); target=lit||pick1(cur); }
    if(S.bigFish && S.bigFish.state==='swim' && B.mode==='good' && S.timeLeft>30 && S.baits>=3 && rnd()<.5) target=S.bigFish;
    if(B.mode==='good' && S.fish.some(f=>f.type==='chest'&&f.state==='swim') && rnd()<.3) target=S.fish.find(f=>f.type==='chest'&&f.state==='swim');
  }
  if(!target) return;
  const dur=.2+(target.y-S.wy)/950+.05;
  const x=target.x+target.dir*target.v*S.spd*(S.readT>0?.5:1)*dur+(rnd()-.5)*2*B.err[0], y=target.y+(rnd()-.5)*2*B.err[1];
  cast(S,x,y); B.wait=.5+rr(0,.4);
}

const FE = {pickChoose, RODS, BOSSES, layout, newRound, setGeo, cast, reel, answer, update, bandY, finish, NSPEC, _x:{startBoss,spawnBig,openQuiz,bite}};
root.FE = FE;
if(typeof module!=='undefined') module.exports = FE;
})(typeof window!=='undefined' ? window : globalThis);
