/* 영어 낚시터 — 화면(시작·판 고르기·채비·결과·낚시용품·수족관·도감) */
(function(){
'use strict';
const QG=window.QG, FE=window.FE, A=window.ART, C=window.ENG_CONTENT, WF=window.WF, G=WF.G, $=WF.$, SFX=WF.SFX, store=WF.store, wal=WF.wallet();
const q=new URLSearchParams(location.search);
let sel=Object.assign({g:4,u:1},store.get('sel',{})); if(sel.g!==4&&sel.g!==6) sel.g=4; if(!(sel.u>=1&&sel.u<=12)) sel.u=1;
const saveSel=()=>store.set('sel',sel);
const screens=['title','rounds','game','shop','tank','book'];
const STAR='<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.5 5.7 21.2l1.5-7.1L1.8 9.2 9 8.4z" fill="CLR" stroke="#c98a00" stroke-width="1.4" stroke-linejoin="round"/></svg>';
const star=on=>STAR.replace('CLR',on?'#ffd23f':'#cfd6e6');
const SND=on=>'<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/>'+(on?'<path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>')+'</svg>';
const units=g=>C['g'+g];
const WXTAG={rain:'비',night:'밤',ice:'얼음',dusk:'노을'};
const ZONECLR={dawn:'#c8456e',brook:'#157abd',sunset:'#c64e00',moonlake:'#33307c',sea:'#2675cc',reef:'#0e837b',deep:'#223a8a',ice:'#2d7ca7',starpond:'#5a3fb0',trench:'#0f2a6a'};

/* 첫 화면으로 돌아오면 고르던 단원이 목록에 보이게 한다 */
function seeUnit(u){ const g=$('#unitGrid'), b=g.children[u-1]; if(!b||g.scrollHeight<=g.clientHeight+4) return; g.scrollTop+=b.getBoundingClientRect().top-g.getBoundingClientRect().top-(g.clientHeight-b.offsetHeight)/2; }
function show(id){
  screens.forEach(s=>$('#'+s).classList.toggle('show',s===id)); G.screen=id;
  document.body.className='g'+sel.g+' s-'+id;
  if(id!=='game'){ try{speechSynthesis.cancel();}catch(e){} }
  if(id==='game') WF.resize();
  if(id==='title') seeUnit(sel.u);
  if(id==='tank') setTimeout(tankInit,30);
}
function refreshSnd(){ $('#bSound').innerHTML=SND(WF.sndOn()); $('#pSound').textContent='소리 '+(WF.sndOn()?'켬':'끔'); }
function toggleSnd(){ WF.setSnd(!WF.sndOn()); refreshSnd(); if(WF.sndOn()) SFX.tap(); }
const coinSync=()=>{ ['tCoin','rCoin','sCoin','tkCoin'].forEach(i=>{ const e=$('#'+i); if(e) e.textContent=wal.coins; }); };

/* ---------- 시작 화면 ---------- */
function renderTitle(){
  document.body.className='g'+sel.g+' s-title';
  document.querySelectorAll('.gradeRow:not(.tabs) .gb').forEach(b=>b.classList.toggle('on',+b.dataset.g===sel.g));
  const grid=$('#unitGrid'); grid.innerHTML='';
  units(sel.g).forEach((U,i)=>{
    const u=i+1, m=WF.medal(sel.g,u), b=document.createElement('button'); b.className='uc'+(u===sel.u?' cur':'');
    b.innerHTML='<span class="no">'+u+'</span><b></b><small></small><div class="st">'+star(WF.mastCount(sel.g,u)>0)+' '+WF.mastCount(sel.g,u)+'/'+QG.total(sel.g,u)+'</div>'+(m?'<span class="md">'+['','동','은','금'][m]+'</span>':'');
    b.querySelector('b').textContent=U.title; b.querySelector('small').textContent=U.titleKo;
    b.onclick=()=>{ SFX.tap(); sel.u=u; saveSel(); openRounds(u); };
    grid.appendChild(b);
  });
  coinSync();
}
document.querySelectorAll('.gradeRow:not(.tabs) .gb').forEach(b=>b.onclick=()=>{ SFX.tap(); sel.g=+b.dataset.g; saveSel(); renderTitle(); });
$('#bSound').onclick=toggleSnd; $('#pSound').onclick=toggleSnd;

/* ---------- 장면 그리기(시작 화면) ---------- */
function heroDraw(t){
  const cv=$('#hero'), r=cv.getBoundingClientRect(); if(r.width<10) return;
  const dpr=Math.min(2,window.devicePixelRatio||1), W=Math.round(r.width), H=Math.round(r.height);
  if(cv.width!==W*dpr||cv.height!==H*dpr){ cv.width=W*dpr; cv.height=H*dpr; }
  const c=cv.getContext('2d'), k=Math.min(W/700,H/235), WL=W/k, HL=H/k; /* 넓고 낮은 칸에서도 낚시꾼이 다 보이게 높이에 맞춘다 */
  c.setTransform(dpr*k,0,0,dpr*k,0,0);
  const S={W:WL,H:HL,wy:HL*.5,by:HL-12,holes:[.2,.5,.8],g:sel.g,rodX:WL*.13,hook:{st:'ready'}};
  const zone=sel.g===4?'dawn':'sea';
  A.scene(c,zone,S,t); A.bubbles(c,S,t);
  const n=7; for(let i=0;i<n;i++){ const sp=(i*5+sel.g)%9, dir=i%2?1:-1, w=70+(i%3)*22, x=((t*(18+i*4)*dir)+i*(WL+160)/n+(WL+160)*50)%(WL+160)-80, y=S.wy+30+((i*53)%(HL-S.wy-60))+Math.sin(t+i)*8;
    c.save(); c.translate(x,y); c.scale(dir,1); A.body(c,A.styleOf(sel.g,sp,false),w,w*.5,t+i); c.restore(); }
  if(sel.g===4) A.pier(c,S,t); else A.boat(c,S,t);
  const fx=Math.max(70,Math.min(WL*.1,110)), bx=fx+140, fy=S.wy-(sel.g===4?20:30);
  if(sel.g===4) A.raccoon(c,fx,fy,t,0); else A.explorer(c,fx,fy,t,0);
  const tip=A.rod(c,fx+28,fy-44,false,0); c.strokeStyle='rgba(255,255,255,.8)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(tip.x,tip.y); c.quadraticCurveTo((tip.x+bx)/2,S.wy+10,bx,S.wy+Math.sin(t*2)*2); c.stroke(); A.bobber(c,bx,S.wy+3,t);
}

/* ---------- 판 고르기 ---------- */
let roundsLock=0;
function openRounds(u){
  $('#gear').classList.remove('show'); roundsLock=Date.now()+500;
  sel.u=u; saveSel(); const g=sel.g;
  try{ window.CL && CL.open({grade:g,unit:u,done:WF.clearedCount(g,u),starSum:WF.starSum(g,u),learned:WF.mastCount(g,u),total:QG.total(g,u)}); }catch(e){}
  const U=units(g)[u-1], P=WF.up(g,u);
  $('#rTitle').innerHTML='<span></span><small></small>'; $('#rTitle').children[0].textContent=U.title; $('#rTitle').children[1].textContent=U.titleKo;
  $('#rMast').innerHTML=star(true)+' '+WF.mastCount(g,u)+'/'+QG.total(g,u);
  coinSync();
  const grid=$('#rGrid'); grid.innerHTML='';
  QG.ZONES[g].forEach((Z,zi)=>{
    const hw=document.createElement('div'); hw.className='zhw'; const hd=document.createElement('span'); hd.className='zh'; hd.style.background=ZONECLR[Z.id]; hd.textContent=Z.name; hw.appendChild(hd);
    const rare=document.createElement('canvas'); rare.width=70; rare.height=40; rare.className='zsc'; hw.appendChild(rare);
    const rc=rare.getContext('2d'); if(P.zs[zi]) A.fishIcon(rc,35,20,60,g,200+zi,false,1); else A.silhouette(rc,35,20,60,g,0);
    grid.appendChild(hw);
    const row=document.createElement('div'); row.className='zr'; grid.appendChild(row);
    for(let k=0;k<4;k++){
      const ri=zi*4+k, S=QG.ROUNDS[g][ri], open = ri===0 || P.stars[ri-1]>0, st=P.stars[ri];
      const b=document.createElement('button'); b.className='rc'+(open?'':' lock')+(S.boss?' boss':'')+(S.bonus?' bonus':'')+(st>=3?' gold':'');
      const tag=S.boss?'대장':S.bonus?'보너스':(WXTAG[S.wx]||'');
      b.innerHTML='<span class="no">'+(ri+1)+'</span><b></b><div class="stars">'+[1,2,3].map(n=>star(st>=n)).join('')+'</div>'+(tag?'<i class="tag'+(S.bonus?' bn':S.boss?'':' wx')+'">'+tag+'</i>':'');
      b.querySelector('b').textContent=S.name;
      if(open) b.onclick=()=>{ if(Date.now()<roundsLock) return; SFX.tap(); openGear(g,u,ri); }; else b.disabled=true;
      row.appendChild(b);
    }
  });
  const ex=document.createElement('div'); ex.className='zr ex'; const done=WF.unitDone(g,u);
  const endBtn=(name,best,storm)=>{ const b=document.createElement('button'); b.className='rc ex'+(done?'':' lock'); b.innerHTML='<b></b><small></small>'; b.children[0].textContent=name; b.children[1].textContent=done?(best?'기록 '+best+'마리':'아직 도전 전'):QG.ROUNDS[g].length+'판을 모두 깨면 열려요'; if(done) b.onclick=()=>{ SFX.tap(); openGear(g,u,0,{endless:true,storm}); }; else b.disabled=true; return b; };
  ex.appendChild(endBtn('끝없는 낚시',P.endless,false)); ex.appendChild(endBtn('폭풍 낚시',P.storm,true)); grid.appendChild(ex);
  show('rounds');
}
WF.openRounds=openRounds;

/* ---------- 채비(미끼·낚싯대 고르기) ---------- */
let gearCtx=null;
function openGear(g,u,ri,o){
  o=o||{}; if(G.screen!=='rounds' && !(o.endless===undefined && false)) openRounds(u);
  gearCtx={g,u,ri,o,bait:'worm'};
  const spec = o.endless ? {name:o.storm?'폭풍 낚시':'끝없는 낚시',hint:'미끼가 다 없어질 때까지!'} : QG.ROUNDS[g][ri];
  $('#gName').textContent=spec.name; $('#gHint').textContent=spec.hint;
  const lastB=store.get('bait','worm'); gearCtx.bait = (lastB!=='worm' && wal.baits[lastB]>0) ? lastB : 'worm';
  const many = wal.rods.filter(Boolean).length>1 || (wal.baits.glow||0)>0 || (wal.baits.treasure||0)>0 || wal.coins>=5;
  if(!many && !q.has('gear')){ gearCtx.bait='worm'; $('#gGo').onclick(); return; }
  renderGear(); $('#gear').classList.add('show');
}
function renderGear(){
  const bx=$('#gBaits'); bx.innerHTML='';
  ['worm','glow','treasure'].forEach(id=>{
    const B=WF.BAITS[id], n=id==='worm'?-1:(wal.baits[id]||0);
    const d=document.createElement('div'); d.className='gc'+(gearCtx.bait===id?' on':'')+(n===0?' empty':'');
    const cvs=document.createElement('canvas'); cvs.width=44; cvs.height=44; A.baitIcon(cvs.getContext('2d'),24,18,1.15,id,true); d.appendChild(cvs);
    const t=document.createElement('div'); t.className='gt'; t.innerHTML='<b></b><small></small>'; t.children[0].textContent=B.n+(n>=0?' ×'+n:''); t.children[1].textContent=B.d; d.appendChild(t);
    if(n===0){ const buy=document.createElement('button'); buy.className='gbuy'; buy.innerHTML='<i class="coin"></i>'+B.cost; buy.disabled=wal.coins<B.cost; buy.onclick=e=>{ e.stopPropagation(); wal.coins-=B.cost; wal.baits[id]++; WF.saveWallet(); SFX.buy(); gearCtx.bait=id; coinSync(); renderGear(); }; d.appendChild(buy); }
    d.onclick=()=>{ if(n===0) return; gearCtx.bait=id; SFX.tap(); renderGear(); };
    bx.appendChild(d);
  });
  const rx=$('#gRods'); rx.innerHTML=''; const nR=wal.rods.filter(Boolean).length; rx.previousElementSibling.style.display=nR>1?'':'none'; rx.style.display=nR>1?'':'none';
  WF.ROD.forEach((R,i)=>{ if(!wal.rods[i]) return; const d=document.createElement('div'); d.className='gc'+(wal.rodSel===i?' on':'');
    d.innerHTML='<div class="gt"><b></b><small></small></div>'; d.querySelector('b').textContent=R.n; d.querySelector('small').textContent=R.d; d.onclick=()=>{ wal.rodSel=i; WF.saveWallet(); SFX.tap(); renderGear(); }; rx.appendChild(d); });
}
$('#gBack').onclick=()=>{ $('#gear').classList.remove('show'); };
$('#gGo').onclick=()=>{ const c=gearCtx; if(!c) return; store.set('bait',c.bait); $('#gear').classList.remove('show'); play(c.g,c.u,c.ri,Object.assign({bait:c.bait},c.o)); };
$('#rBack').onclick=()=>{ SFX.tap(); renderTitle(); show('title'); };
$('#rTank').onclick=()=>{ SFX.tap(); openTank('rounds'); }; $('#rShop').onclick=()=>{ SFX.tap(); openShop('rounds'); };
$('#bTank').onclick=()=>{ SFX.tap(); openTank('title'); }; $('#bShop').onclick=()=>{ SFX.tap(); openShop('title'); }; $('#bBook').onclick=()=>{ SFX.tap(); openBook('title'); };

function play(g,u,ri,opts){
  sel.g=g; sel.u=u; saveSel(); G.reported=false; G.endReported=false; $('#result').classList.remove('show'); $('#pauseBox').classList.remove('show'); $('#gear').classList.remove('show');
  show('game'); WF.startRound(g,u,ri,opts||{}); if(q.get('tgoal')&&G.S&&!G.S.endless) G.S.goal=+q.get('tgoal'); G.lastPlay={g,u,ri,opts:opts||{}}; if(G.auto) WF.startAutoLoop(+q.get('fast')||1);
}
WF.play=play;

/* ---------- 결과 ---------- */
const PRAISE=['잘했어요!','멋져요!','대단해요!','야호!'];
WF.onFinish=function(res){
  if(G.sim) return;
  const g=G.grade,u=G.unit,ri=G.ri, el=$('#resCard'); let h='';
  const stars=n=>'<div class="rst">'+[1,2,3].map(k=>'<span class="rs'+(res.stars>=k?' on':'')+'" style="--d:'+k*.18+'s">'+star(res.stars>=k)+'</span>').join('')+'</div>';
  if(res.endless){
    h='<h2>'+(res.record?'새 기록!':'수고했어요!')+'</h2><div class="big2">'+res.passed+'<small>마리 낚았어요</small></div><p class="rl">'+(res.record?'':'기록 '+res.best+'마리')+'</p>';
  } else if(res.win){
    h='<h2>'+PRAISE[Math.floor(Math.random()*PRAISE.length)]+'</h2>'+stars(res)+'<p class="rl">'+(res.bonus?(res.stars===3?'한 번도 안 틀렸어요!':res.wrong+'번 틀렸어요'):res.stars===3?'미끼를 하나도 안 잃었어요!':res.lost+'번 놓쳤어요')+'</p>';
  } else {
    h='<h2>'+(res.reason==='time'?'해가 졌어요':'미끼가 다 떨어졌어요')+'</h2><p class="rl">'+(res.got)+' / '+res.goal+' 마리를 낚았어요. 한 번 더!</p>';
  }
  h+='<div class="coinline"><i class="coin"></i> +'+res.coins+'</div>';
  if(res.learnedNow>0) h+='<p class="rl2">새로 익힌 말 '+res.learnedNow+'개</p>';
  if(res.zoneReward!=null) h+='<p class="rl2 zr2">희귀 물고기가 수족관에 왔어요! +40</p>';
  if(res.newSp.length) h+='<p class="rl2">도감에 새 물고기 '+res.newSp.length+'종!</p>';
  h+='<div class="catchrow" id="catchRow"></div>';
  const ml=WF.missList(); if(ml.length) h+='<div class="mst">다시 볼 말</div><div class="msl">'+ml.map(()=>'<button>'+SND(true)+'<span><b></b><small></small></span></button>').join('')+'</div>';
  h+='<div class="rbtns">';
  if(!res.endless && res.win && ri<19) h+='<button class="big" id="rNext">다음 판</button>';
  h+='<button class="'+((res.win&&!res.endless&&ri<19)?'pill':'big')+'" id="rAgain">다시 하기</button><button class="pill" id="rList">판 고르기</button>'+(res.catches.length?'<button class="pill" id="rTank2">수족관</button>':'')+'</div>';
  el.innerHTML=h; el.scrollTop=0; $('#result').classList.add('show');
  el.querySelectorAll('.msl button').forEach((b,i)=>{ b.querySelector('b').textContent=ml[i].en; b.querySelector('small').textContent=ml[i].ko; b.onclick=()=>WF.say(ml[i].say); });
  const row=$('#catchRow'); res.catches.slice(-10).forEach(ct=>{ const cvs=document.createElement('canvas'); cvs.width=64; cvs.height=40; cvs.className='ci'; const cc=cvs.getContext('2d'); if(ct.big==='boss') A.fishIcon(cc,32,20,56,g,200+Math.floor(ri/4),false,1); else A.fishIcon(cc,32,20,56,g,ct.big?100:ct.sp,ct.gold,1); row.appendChild(cvs); });
  const rn=$('#rNext'); if(rn) rn.onclick=()=>{ $('#result').classList.remove('show'); openGear(g,u,ri+1); };
  $('#rAgain').onclick=()=>{ $('#result').classList.remove('show'); const L=G.lastPlay; if(L) openGearAgain(L); };
  $('#rList').onclick=()=>{ $('#result').classList.remove('show'); openRounds(u); };
  const rt=$('#rTank2'); if(rt) rt.onclick=()=>{ $('#result').classList.remove('show'); openTank('rounds'); };
  coinSync();
};
function openGearAgain(L){ openRounds(L.u); openGear(L.g,L.u,L.ri,L.opts.endless?{endless:true,storm:L.opts.storm}:{}); }
$('#pResume').onclick=()=>WF.pause(false);
$('#bPause').onclick=()=>WF.pause(!G.paused);
$('#pQuit').onclick=()=>{ G.paused=false; $('#pauseBox').classList.remove('show'); G.started=false; G.over=true; if(G.S) G.S.over=true; try{speechSynthesis.cancel();}catch(e){} openRounds(G.unit); };
$('#say').onclick=()=>{ WF.sayCur(); };
$('#noSnd').addEventListener('click',()=>{ store.set('lt',!store.get('lt',false)); WF.refreshPrompt(); if(!store.get('lt',false)) WF.sayCur(); });
$('#prompt').addEventListener('pointerdown',e=>{ e.stopPropagation(); });
(function(){ const rb=$('#reelBtn'); const S=()=>G.S;
  rb.addEventListener('pointerdown',e=>{ e.preventDefault(); e.stopPropagation(); try{ rb.setPointerCapture(e.pointerId); }catch(x){} if(S()&&!G.auto) FE.reel(S(),true); });
  const rel=e=>{ if(S()&&!G.auto) FE.reel(S(),false); }; rb.addEventListener('pointerup',rel); rb.addEventListener('pointercancel',rel); rb.addEventListener('lostpointercapture',rel);
  $('#reel').addEventListener('pointerdown',e=>e.stopPropagation()); })();

/* ---------- 낚시용품 ---------- */
let shopBack='title';
function openShop(from){ shopBack=from||'title'; renderShop(); show('shop'); }
function renderShop(){
  coinSync(); const b=$('#shopBody'); b.innerHTML='';
  const sec=(t)=>{ const h=document.createElement('div'); h.className='gsec2'; h.textContent=t; b.appendChild(h); const r=document.createElement('div'); r.className='scards'; b.appendChild(r); return r; };
  const card=(parent,name,desc,cost,own,onBuy,lvTxt)=>{ const d=document.createElement('div'); d.className='sc'+(own?' own':''); d.innerHTML='<b></b><small></small><div class="sb"></div>'; d.children[0].textContent=name; d.children[1].textContent=desc;
    const sb=d.querySelector('.sb'); if(own){ sb.textContent=lvTxt||'가지고 있어요'; } else { const bt=document.createElement('button'); bt.className='pill sm'; bt.innerHTML='<i class="coin"></i> '+cost; bt.disabled=wal.coins<cost; bt.onclick=()=>{ wal.coins-=cost; onBuy(); WF.saveWallet(); SFX.buy(); renderShop(); }; sb.appendChild(bt); } parent.appendChild(d); };
  const r1=sec('낚싯대'); WF.ROD.forEach((R,i)=>{ if(i===0) return; const own=!!wal.rods[i]; card(r1,R.n,R.d,R.cost,own,()=>{ wal.rods[i]=1; wal.rodSel=i; }, wal.rodSel===i?'쓰는 중':'가지고 있어요'); if(own){ const d=r1.lastChild; d.onclick=()=>{ wal.rodSel=i; WF.saveWallet(); SFX.tap(); renderShop(); }; } });
  const r2=sec('능력');
  const fl=wal.float||0, FC=[40,90]; if(fl>=2) card(r2,'큰 찌 (3단계)','입질 범위가 가장 넓어요',0,true,null,'최고예요'); else card(r2,'큰 찌 '+(fl+1)+'단계','입질 범위가 넓어져요',FC[fl],false,()=>{ wal.float=fl+1; });
  if((wal.bucket||0)>=1) card(r2,'큰 미끼통','미끼가 하나 더 있어요',0,true,null,'가지고 있어요'); else card(r2,'큰 미끼통','미끼가 하나 더 있어요',120,false,()=>{ wal.bucket=1; });
  const r3=sec('미끼'); ['glow','treasure'].forEach(id=>{ const B=WF.BAITS[id]; const d=document.createElement('div'); d.className='sc'; d.innerHTML='<b></b><small></small><div class="sb"></div>'; d.children[0].textContent=B.n+' ×'+(wal.baits[id]||0); d.children[1].textContent=B.d;
    [1,3].forEach(n=>{ const bt=document.createElement('button'); bt.className='pill sm'; bt.innerHTML=n+'개 <i class="coin"></i> '+(B.cost*n); bt.disabled=wal.coins<B.cost*n; bt.onclick=()=>{ wal.coins-=B.cost*n; wal.baits[id]=(wal.baits[id]||0)+n; WF.saveWallet(); SFX.buy(); renderShop(); }; d.querySelector('.sb').appendChild(bt); }); r3.appendChild(d); });
}
$('#sBack').onclick=()=>{ SFX.tap(); if(shopBack==='rounds') openRounds(sel.u); else { renderTitle(); show('title'); } };

/* ---------- 수족관 ---------- */
let tankBack='title', tk=null;
function openTank(from){ tankBack=from||'title'; show('tank'); }
function tankInit(){
  const cv=$('#tankCv'), wrap=$('#tankWrap'); const r=wrap.getBoundingClientRect(); const dpr=Math.min(2,window.devicePixelRatio||1);
  cv.style.width=r.width+'px'; cv.style.height=r.height+'px'; cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr);
  const g=sel.g, L=WF.aq['g'+g];
  const W=r.width,H=r.height; tk={W,H,dpr,g,fish:[],tip:null};
  L.forEach((e,i)=>{ const sc=e.boss?2.1:e.big?1.7:(.8+Math.min(1,(e.size||20)/50)*.5); const w=96*sc, y=H*.14+Math.random()*(H*.62); tk.fish.push({e,w,h:w*.5,x:60+Math.random()*(W-120),y,dir:Math.random()<.5?-1:1,v:14+Math.random()*26,ph:Math.random()*6.28}); });
  $('#tTitle').textContent='수족관 · '+L.length+'마리'; $('#tankTip').classList.remove('show'); renderDecor(); coinSync();
}
function renderDecor(){
  const g=sel.g, own=WF.decorOwn['g'+g], row=$('#decorRow'); row.innerHTML='';
  A.DECOR.forEach(D=>{ const b=document.createElement('button'); const has=!!own[D.id]; b.className='dcc'+(has?' own':''); b.innerHTML='<canvas width="56" height="56"></canvas><em class="dn"></em><b></b>'; b.querySelector('.dn').textContent=D.n; b.querySelector('b').innerHTML = has?(own[D.id]===2?'넣기':'빼기'):'<i class="coin"></i> '+D.cost;
    const cc=b.querySelector('canvas').getContext('2d'); cc.translate(28,50); A.decor(cc,D.id,0,0,.7,0); cc.setTransform(1,0,0,1,0,0);
    b.onclick=()=>{ if(!has){ if(wal.coins<D.cost) { WF.toast('코인이 모자라요'); return; } wal.coins-=D.cost; own[D.id]=1; WF.saveWallet(); SFX.buy(); } else { own[D.id]= own[D.id]===1?2:1; SFX.tap(); } WF.saveAq(); coinSync(); renderDecor(); };
    row.appendChild(b); });
}
function tankDraw(t){
  if(!tk) return; const cv=$('#tankCv'), c=cv.getContext('2d'); const {W,H,dpr,g}=tk;
  c.setTransform(dpr,0,0,dpr,0,0);
  const S={W,H,wy:H*.05,by:H-30,holes:[],g};
  A.scene(c,g===4?'dawn':'reef',S,t); A.bubbles(c,S,t);
  // 장식(1=놓인 것)
  const own=WF.decorOwn['g'+g]; let i=0; A.DECOR.forEach(D=>{ if(own[D.id]===1){ const x=W*(.1+.8*((i*.618)%1)); A.decor(c,D.id,x,S.by+4,W>700?1.2:1,t); i++; } });
  const dt=1/60;
  tk.fish.forEach(f=>{ f.x+=f.dir*f.v*dt; if(f.x<f.w/2){ f.x=f.w/2; f.dir=1; } if(f.x>W-f.w/2){ f.x=W-f.w/2; f.dir=-1; } const y=f.y+Math.sin(t*1.2+f.ph)*8;
    c.save(); c.translate(f.x,y); c.scale(f.dir,1); if(f.e.boss) A.bossBody(c,f.e.boss,f.w,f.h,t+f.ph); else A.body(c,A.styleOf(g,f.e.sp,f.e.gold),f.w,f.h,t+f.ph); c.restore(); });
  if(!tk.fish.length){ c.fillStyle='rgba(255,255,255,.9)'; c.font='800 22px "Malgun Gothic",sans-serif'; c.textAlign='center'; c.lineJoin='round'; c.lineWidth=7; c.strokeStyle='rgba(5,48,66,.82)'; c.strokeText('낚시를 하면 물고기가 여기로 와요',W/2,H*.45); c.fillText('낚시를 하면 물고기가 여기로 와요',W/2,H*.45); }
}
$('#tankCv').addEventListener('pointerdown',e=>{
  if(!tk) return; const r=e.currentTarget.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top; let best=null,bd=1e9;
  tk.fish.forEach(f=>{ const d=Math.hypot(f.x-x,f.y-y); if(d<f.w*.6&&d<bd){ bd=d; best=f; } }); const tip=$('#tankTip');
  if(best){ const e2=best.e, st=e2.boss?FE.BOSSES[e2.boss].ko:e2.big?'큰 놈':A.styleOf(tk.g,e2.sp,e2.gold).n; tip.textContent=st+(e2.size?' · '+e2.size+'cm':'')+(e2.text?' · '+e2.text:''); tip.style.left=Math.min(r.width-160,Math.max(10,best.x-60))+'px'; tip.style.top=Math.max(10,best.y-best.h-30)+'px'; tip.classList.add('show'); clearTimeout(tip.t); tip.t=setTimeout(()=>tip.classList.remove('show'),2600); SFX.tap(); }
  else tip.classList.remove('show');
});
$('#tBack').onclick=()=>{ SFX.tap(); tk=null; if(tankBack==='rounds') openRounds(sel.u); else { renderTitle(); show('title'); } };

/* ---------- 도감 ---------- */
let bookTab='f', bookBack='title';
function openBook(from){ bookBack=from||'title'; renderBook(); show('book'); }
function renderBook(){
  document.querySelectorAll('#book .gb').forEach(b=>b.classList.toggle('on',b.dataset.t===bookTab));
  const bd=$('#bookBody'); bd.innerHTML=''; const g=sel.g, B=WF.book['g'+g];
  if(bookTab==='f'){
    const wrap=document.createElement('div'); wrap.className='bgrid';
    const items=[]; for(let i=0;i<9;i++) items.push({key:String(i),sp:i,label:A.SP[g][i].n});
    items.push({key:'gold',sp:0,gold:1,label:'황금 물고기'}); items.push({key:'big',sp:100,label:A.BIGST[g].n});
    for(let i=0;i<5;i++) items.push({key:'r'+i,sp:200+i,label:A.RARE[g][i].n,rare:1});
    [0,1,2,3].filter(i=>true).forEach(()=>{});
    const bosses = g===4?['carp','lord','turtle']:['angler','squid','whale']; bosses.forEach(k=>items.push({key:'b'+k,boss:k,label:FE.BOSSES[k].ko}));
    const got=items.filter(it=>B[it.key]).length;
    const head=document.createElement('div'); head.className='bhead'; head.textContent=got+' / '+items.length+'종'; bd.appendChild(head);
    items.forEach(it=>{ const d=document.createElement('div'); const o=B[it.key]; d.className='bc'+(o?'':' lock'); const cvs=document.createElement('canvas'); cvs.width=120; cvs.height=70; const cc=cvs.getContext('2d');
      if(o){ if(it.boss){ cc.save(); cc.translate(60,35); cc.scale(1,1); A.bossBody(cc,it.boss,100,48,0); cc.restore(); } else A.fishIcon(cc,60,35,92,g,it.sp,!!it.gold,1); } else A.silhouette(cc,60,35,92,g,0);
      d.appendChild(cvs); const t=document.createElement('div'); t.className='bn'; t.innerHTML='<b></b><small></small>'; t.children[0].textContent=o?it.label:'?'; t.children[1].textContent=o?(o.n+'마리'+(o.max?' · 최대 '+o.max+'cm':'')):(it.rare?'구간을 모두 깨면':''); d.appendChild(t); wrap.appendChild(d); });
    bd.appendChild(wrap);
  } else {
    units(g).forEach((U,i)=>{ const u=i+1, P=WF.up(g,u), keys=Object.keys(P.mast); const sec=document.createElement('div'); sec.className='wsec'; const h=document.createElement('div'); h.className='wh'; h.textContent=u+'. '+U.title+'  '+keys.length+'/'+QG.total(g,u); sec.appendChild(h);
      const chips=document.createElement('div'); chips.className='chips'; keys.forEach(k=>{ const c=document.createElement('span'); c.className='chip2'; c.textContent=k.slice(2).replace('|',' → '); chips.appendChild(c); }); if(!keys.length){ const c=document.createElement('span'); c.className='chip2 dim'; c.textContent='아직 없어요'; chips.appendChild(c); } sec.appendChild(chips); bd.appendChild(sec); });
  }
}
document.querySelectorAll('#book .gb').forEach(b=>b.onclick=()=>{ bookTab=b.dataset.t; SFX.tap(); renderBook(); });
$('#bkBack').onclick=()=>{ SFX.tap(); renderTitle(); show('title'); };

/* 브라우저·태블릿의 '뒤로': 낚시 중에는 멈춤, 멈춤·결과에서는 판 고르기로, 거기서는 첫 화면으로 */
function goBack(){
  const s=G.screen; if(s==='title') return false;
  if(s==='game'){ if($('#result').classList.contains('show')) $('#rList').click(); else if(G.paused) $('#pQuit').click(); else if(!G.over) WF.pause(true); }
  else if(s==='rounds' && $('#gear').classList.contains('show')) $('#gBack').click();
  else $({rounds:'#rBack',shop:'#sBack',tank:'#tBack',book:'#bkBack'}[s]).click();
  return true;
}
try{ CL.back(goBack); }catch(e){}
/* ---------- 반복 그리기(시작·수족관) ---------- */
(function loop(){ const t=performance.now()/1000; if(G.screen==='title') heroDraw(t); else if(G.screen==='tank') tankDraw(t); requestAnimationFrame(loop); })();

/* ---------- 시작 ---------- */
(function init(){
  if(q.get('g')){ const g=+q.get('g'); if(g===4||g===6) sel.g=g; }
  if(q.get('auto')!==null) G.auto=q.get('auto')||'good';
  if(G.auto==='true') G.auto='good';
  refreshSnd(); WF.resize();
  if(q.has('mute')) WF.setSnd(false,true);
  renderTitle(); show('title');
  try{ CL.mount($('#clHost')); CL.ready(function(i){ if(i.grade&&!q.get('g')){ sel.g=i.grade; saveSel(); if(G.screen==='title') renderTitle(); } }); }catch(e){}
  window.__wf={WF,G,sel,openRounds,play,FE,QG};
  const u=+q.get('u'); if(u>=1&&u<=12){ sel.u=u; saveSel(); openRounds(u); }
  if(q.get('round')!==null && u>=1){ play(sel.g,u,Math.max(0,Math.min(19,+q.get('round')-1))); }
  if(q.has('endless')&&u>=1) play(sel.g,u,0,{endless:true,storm:q.has('storm')});
  if(q.has('selftest')) runSelf(sel.g,u>=1?u:1);
  if(q.has('autoflow')) runFlow(sel.g,u>=1?u:1,+q.get('autoflow')||5,q.get('bot')||'good');
  if(q.has('autoall')) runAll(sel.g,u>=1?u:1,q.get('autoall')||'good');
  if(q.has('tank')) openTank('title'); if(q.has('shop')) openShop('title'); if(q.has('book')) openBook('title');
})();

/* ---------- 자동 점검 ---------- */
function runSelf(g,u){
  const out=[], t0=performance.now();
  for(let ri=0;ri<20;ri++){
    const a=WF.sim(g,u,ri,'good'), m=WF.sim(g,u,ri,'mid'), b=WF.sim(g,u,ri,'bad'), c=WF.sim(g,u,ri,'idle');
    out.push({ri:ri+1,id:QG.ROUNDS[g][ri].id,good:a.win?'win':'LOSE',t:+a.t.toFixed(1),mid:m.win?'win':'lose',bad:b.win?'WIN!':'lose',idle:c.win?'WIN!':'lose',idleT:+c.t.toFixed(1)});
  }
  const e=WF.sim(g,u,0,'good',{endless:true}); out.push({endless:e.win,t:+e.t.toFixed(1)});
  window.__st=out; const bad=out.filter(r=>r.good==='LOSE'||r.bad==='WIN!'||r.idle==='WIN!').length;
  document.title='ST g'+g+'u'+u+' bad='+bad+' mid='+out.filter(r=>r.mid==='win').length+'/20 ms='+Math.round(performance.now()-t0);
  show('title');
}
/* 입력만 자동(봇), 화면 흐름은 직접 플레이와 같은 경로(결과 창 → 다음 판 → 채비 창 → 시작)로 n판 연속(시험용) */
function runFlow(g,u,n,bot){
  wal.coins=Math.max(wal.coins,40); WF.saveWallet(); G.inBot=bot; const log=[]; let ri=0;
  play(g,u,0,{}); log.push('start');
  const iv=setInterval(()=>{
    if(/^ERR/.test(document.title)||(window.__err&&window.__err.length)){ clearInterval(iv); document.title='FLOW ERR '+(window.__err||[]).join(';')+' '+document.title; return; }
    if(G.S&&G.S.over&&$('#result').classList.contains('show')&&!G.flowBusy){ G.flowBusy=true; log.push((G.S.win?'W':'L')+(G.screen));
      if(ri>=n-1){ clearInterval(iv); document.title='FLOW ok g'+g+'u'+u+' n='+n+' '+log.join(',')+' scr='+screens.filter(x=>$('#'+x).classList.contains('show')).join('+'); return; }
      setTimeout(()=>{ const nb=$('#rNext'); (nb||$('#rAgain')).click(); setTimeout(()=>{ const on=$('#gear').classList.contains('show'); log.push(on?'gear':'nogear:'+G.screen); if(on) $('#gGo').click(); ri++; G.flowBusy=false; },400); },400); }
  },200);
}
/* 화면까지 그리며 16판을 차례로 자동 플레이(시험용) */
function runAll(g,u,mode){
  G.auto=mode; const res=[]; let ri=0; const fast=+q.get('fast')||10;
  function next(){ if(ri>=20){ document.title='ALL g'+g+'u'+u+' '+mode+' win='+res.filter(r=>r.w).length+'/20 '+res.map(r=>(r.w?'W':'L')+r.s).join('')+(window.__err&&window.__err.length?' ERR '+window.__err.join(';'):''); return; }
    G.endReported=false; G.reported=false; play(g,u,ri,{}); WF.startAutoLoop(fast);
    const iv=setInterval(()=>{ if(G.S&&G.S.over){ clearInterval(iv); res.push({w:G.S.win,s:G.S.reason[0]}); ri++; setTimeout(next,80); } else if(/^ERR/.test(document.title)){ clearInterval(iv); window.__err=document.title; res.push({w:false,s:'E'}); ri++; setTimeout(next,80); } },60); }
  next();
}
})();
