/* 영어 낚시터 — 직접 그린 그림 (배경·물고기·낚시꾼·찌·상자·꾸미기) */
(function(){
'use strict';
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function rr(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.arcTo(x+w,y,x+w,y+r,r); c.lineTo(x+w,y+h-r); c.arcTo(x+w,y+h,x+w-r,y+h,r); c.lineTo(x+r,y+h); c.arcTo(x,y+h,x,y+h-r,r); c.lineTo(x,y+r); c.arcTo(x,y,x+r,y,r); c.closePath(); }
function lg(c,x0,y0,x1,y1,stops){ const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s)); return g; }
function ell(c,x,y,rx,ry,fill,rot){ c.beginPath(); c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,TAU); if(fill){ c.fillStyle=fill; c.fill(); } }

/* ---------- 물고기 종류 ---------- */
// a 등, b 배, f 지느러미, pat 무늬, pc 무늬색, tail 꼬리, ex 덧붙임
const SP = {
 4:[
  {n:'붕어',a:'#b79a3c',b:'#f1e3a0',f:'#9a7d28',pat:'none',tail:'fork'},
  {n:'금붕어',a:'#ff8a2b',b:'#ffd9a0',f:'#ff5a1f',pat:'patch',pc:'#fff3df',tail:'fan'},
  {n:'송사리',a:'#8fb4d9',b:'#e6f2ff',f:'#6d95c4',pat:'none',tail:'fork'},
  {n:'잉어',a:'#f0a53a',b:'#ffe3a8',f:'#d9741f',pat:'spot',pc:'#c9561a',tail:'fan',ex:'whisk'},
  {n:'피라미',a:'#7fae8c',b:'#e9f5e8',f:'#d9534f',pat:'stripe',pc:'#ff6a5f',tail:'fork'},
  {n:'메기',a:'#6f7480',b:'#c9cdd6',f:'#555a66',pat:'none',tail:'round',ex:'whisk'},
  {n:'무지개고기',a:'#33c1b3',b:'#c9fff1',f:'#1f8f86',pat:'band',pc:'#ffd23f',tail:'fan'},
  {n:'노랑 복어',a:'#ffd03a',b:'#fff3b0',f:'#e0a31a',pat:'dots',pc:'#b9791a',tail:'round',ex:'spike'},
  {n:'분홍 물고기',a:'#ff8fb6',b:'#ffe0ec',f:'#ff6f9f',pat:'dots',pc:'#fff',tail:'fan'}
 ],
 6:[
  {n:'참치',a:'#3d5f9e',b:'#d8e6f6',f:'#2c4777',pat:'none',tail:'fork'},
  {n:'붉은 도미',a:'#ff6b6b',b:'#ffd9d4',f:'#e04545',pat:'none',tail:'fork',ex:'crest'},
  {n:'줄무늬 고기',a:'#ff9a2e',b:'#ffd9a8',f:'#f27a0c',pat:'bars',pc:'#fff',tail:'round'},
  {n:'노랑 나비고기',a:'#ffd23f',b:'#fff3b8',f:'#f0b400',pat:'bar',pc:'#2b3a55',tail:'round'},
  {n:'하늘 복어',a:'#7fd1ff',b:'#eefaff',f:'#4aa8e8',pat:'dots',pc:'#2e7fc0',tail:'round',ex:'spike'},
  {n:'청새치',a:'#2e86c9',b:'#d6ecff',f:'#1f5f99',pat:'stripe',pc:'#8ccaf5',tail:'fork',ex:'bill'},
  {n:'보라 열대어',a:'#8a5bd6',b:'#e3d3ff',f:'#ffd23f',pat:'none',tail:'fan'},
  {n:'초록 물고기',a:'#4fc08d',b:'#d8f7e7',f:'#2d9a6d',pat:'spot',pc:'#1d6f4d',tail:'fan'},
  {n:'은빛 고기',a:'#aab7c9',b:'#f3f7fc',f:'#7e8da6',pat:'stripe',pc:'#fff',tail:'fork'}
 ]
};
const RARE = {
 4:[{n:'무지개 잉어',a:'#ff8ad0',b:'#fff1b0',f:'#6fd6ff',pat:'band',pc:'#7ee8a6',tail:'fan',ex:'whisk'},{n:'이슬 물고기',a:'#9fe8ff',b:'#ffffff',f:'#7fc8ff',pat:'dots',pc:'#fff',tail:'fan'},{n:'노을 금붕어',a:'#ff7a45',b:'#ffd27a',f:'#c13a6a',pat:'band',pc:'#ffe08a',tail:'fan'},{n:'달빛 물고기',a:'#c9d4ff',b:'#fffbe0',f:'#8fa3ff',pat:'dots',pc:'#fff7a8',tail:'fan'},{n:'별똥 물고기',a:'#6a5cff',b:'#ffe9a8',f:'#ffd23f',pat:'dots',pc:'#fff',tail:'fan'}],
 6:[{n:'산호 요정고기',a:'#ff7ab6',b:'#ffe6a8',f:'#ff9a3c',pat:'bars',pc:'#fff',tail:'fan'},{n:'유리 물고기',a:'#bfefff',b:'#ffffff',f:'#8ad8ff',pat:'dots',pc:'#7fd1ff',tail:'fork'},{n:'심해 등불고기',a:'#3a2a6a',b:'#7a5fd0',f:'#ffe66a',pat:'dots',pc:'#ffe66a',tail:'fan'},{n:'오로라 물고기',a:'#5fe8c4',b:'#d9f6ff',f:'#d070ff',pat:'band',pc:'#ff9af0',tail:'fan'},{n:'어둠 속 별고기',a:'#1d1a4a',b:'#8f7bff',f:'#7affd9',pat:'dots',pc:'#ffe66a',tail:'fan'}]
};
const GOLD={n:'황금 물고기',a:'#ffc72b',b:'#fff0a0',f:'#ff9d00',pat:'dots',pc:'#fff7c4',tail:'fan'};
const BIGST = {4:{n:'큰 메기',a:'#5d6471',b:'#b7bcc8',f:'#444a57',pat:'none',tail:'round',ex:'whisk'}, 6:{n:'큰 참다랑어',a:'#27407a',b:'#c5d6ee',f:'#1b2f5a',pat:'stripe',pc:'#5f86c8',tail:'fork'}};
function styleOf(g,sp,gold){
  if(gold) return GOLD;
  if(sp>=200) return RARE[g][sp-200]||SP[g][0];
  if(sp>=100) return BIGST[g];
  return SP[g][sp%SP[g].length];
}

function superEll(c,cx,cy,a,b,n){ c.beginPath(); for(let i=0;i<=40;i++){ const t=i/40*TAU, ct=cos(t), st=sin(t); const x=cx+a*Math.sign(ct)*Math.pow(Math.abs(ct),2/n), y=cy+b*Math.sign(st)*Math.pow(Math.abs(st),2/n); if(i) c.lineTo(x,y); else c.moveTo(x,y); } c.closePath(); }

/* 물고기 몸(오른쪽을 보는 방향, 중심 0,0). w 전체 길이, h 몸 높이 */
function body(c,st,w,h,t,hl){
  const tail=Math.min(w*.26,58), bw=w-tail, bx=-w/2+tail+bw/2, a=bw/2, b=h/2*.94, wag=sin(t*7)*h*.08;
  c.save(); c.lineJoin='round';
  // 꼬리
  c.fillStyle=st.f; c.beginPath();
  const tx=-w/2+tail+6;
  if(st.tail==='fork'){ c.moveTo(tx,0); c.lineTo(-w/2,-b*.95+wag); c.lineTo(-w/2+tail*.38,wag*.4); c.lineTo(-w/2,b*.95+wag); }
  else if(st.tail==='fan'){ c.moveTo(tx,0); c.quadraticCurveTo(-w/2-4,-b*1.1+wag,-w/2+2,-b*.2+wag); c.lineTo(-w/2+2,b*.2+wag); c.quadraticCurveTo(-w/2-4,b*1.1+wag,tx,0); }
  else { c.moveTo(tx,0); c.quadraticCurveTo(-w/2+tail*.2,-b*.7+wag,-w/2,-b*.35+wag); c.lineTo(-w/2,b*.35+wag); c.quadraticCurveTo(-w/2+tail*.2,b*.7+wag,tx,0); }
  c.closePath(); c.fill();
  // 등·배 지느러미
  c.beginPath(); c.moveTo(bx-a*.3,-b*.85); c.quadraticCurveTo(bx,-b*1.55-(st.ex==='crest'?b*.35:0),bx+a*.4,-b*.8); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(bx-a*.1,b*.85); c.quadraticCurveTo(bx-a*.25,b*1.35,bx+a*.22,b*.88); c.closePath(); c.fill();
  // 몸통
  const sp= st.ex==='spike';
  superEll(c,bx,0,a,b,sp?2.2:2.6);
  c.fillStyle=lg(c,0,-b,0,b,[st.a,st.a,st.b]); c.fill();
  c.save(); superEll(c,bx,0,a,b,sp?2.2:2.6); c.clip();
  c.fillStyle=st.pc||'rgba(255,255,255,.4)';
  if(st.pat==='stripe'){ c.globalAlpha=.55; c.fillRect(bx-a,-b*.12,a*2,b*.26); c.globalAlpha=1; }
  else if(st.pat==='bars'){ for(let i=0;i<3;i++) c.fillRect(bx-a*.45+i*a*.38,-b,a*.14,b*2); }
  else if(st.pat==='bar'){ c.fillRect(bx-a*.1,-b,a*.2,b*2); }
  else if(st.pat==='band'){ c.globalAlpha=.7; c.fillRect(bx-a*.6,-b*.45,a*.34,b*.9); c.fillRect(bx+a*.1,-b*.45,a*.2,b*.9); c.globalAlpha=1; }
  else if(st.pat==='spot'){ for(let i=0;i<7;i++){ ell(c,bx-a*.7+i*a*.23,(i%2?-1:1)*b*.34,b*.13,b*.13,st.pc); } }
  else if(st.pat==='dots'){ c.globalAlpha=.75; for(let i=0;i<9;i++){ ell(c,bx-a*.75+i*a*.19,((i*37)%5-2)*b*.28,b*.09,b*.09,st.pc); } c.globalAlpha=1; }
  else if(st.pat==='patch'){ ell(c,bx-a*.25,-b*.2,a*.28,b*.32,st.pc); ell(c,bx+a*.3,b*.1,a*.18,b*.25,st.pc); }
  c.restore();
  // 윤곽
  superEll(c,bx,0,a,b,sp?2.2:2.6); c.strokeStyle='rgba(0,0,0,.22)'; c.lineWidth=2; c.stroke();
  if(sp){ c.strokeStyle=st.f; c.lineWidth=3; for(let i=0;i<8;i++){ const ang=-1.2+i*.34; const px=bx+cos(ang)*a*.95, py=sin(ang)*b*.95; c.beginPath(); c.moveTo(px,py); c.lineTo(px+cos(ang)*8,py+sin(ang)*8); c.stroke(); } }
  // 눈과 입
  const ex=bx+a*.78, ey=-b*.22, er=Math.max(5,b*.2);
  ell(c,ex,ey,er,er,'#fff'); ell(c,ex+er*.2,ey,er*.55,er*.55,'#1c2433'); ell(c,ex+er*.35,ey-er*.25,er*.2,er*.2,'#fff');
  c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(bx+a*.96,b*.12); c.quadraticCurveTo(bx+a*.82,b*.2,bx+a*.8,b*.1); c.stroke();
  if(st.ex==='whisk'){ c.strokeStyle=st.f; c.lineWidth=3; c.beginPath(); c.moveTo(bx+a*.95,b*.2); c.quadraticCurveTo(bx+a*1.1,b*.45+sin(t*4)*3,bx+a*.9,b*.75); c.moveTo(bx+a*.92,b*.05); c.quadraticCurveTo(bx+a*1.15,b*.15+sin(t*4+1)*3,bx+a*1.02,b*.5); c.stroke(); }
  if(st.ex==='bill'){ c.fillStyle=st.f; c.beginPath(); c.moveTo(bx+a*.95,-b*.08); c.lineTo(bx+a*1.5,0); c.lineTo(bx+a*.95,b*.1); c.closePath(); c.fill(); }
  c.restore();
}

/* 이름표(글자는 뒤집히지 않아요) */
function plate(c,x,y,L,font,opt){
  opt=opt||{};
  c.save(); rr(c,x-L.pw/2,y-L.ph/2,L.pw,L.ph,Math.min(L.ph/2,font*.7));
  c.fillStyle='rgba(255,255,255,.96)'; c.fill(); c.lineWidth=opt.gold?4:2.5; c.strokeStyle=opt.gold?'#ffb400':opt.col||'rgba(20,50,90,.45)'; c.stroke();
  c.fillStyle='#14304f'; c.textAlign='center'; c.textBaseline='middle';
  if(L.emo){ c.font=Math.round(font*1.35)+'px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; c.fillText(L.lines[0],x,y+font*.06); }
  else {
    c.font='800 '+font+'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif';
    const lh=font*1.18, y0=y-(L.lines.length-1)*lh/2+font*.04;
    L.lines.forEach((ln,i)=>c.fillText(ln,x,y0+i*lh,L.pw-font*.5));
  }
  c.restore();
}

function fish(c,f,g,t,font,S){
  const st=styleOf(g,f.sp,f.gold), a=clamp(f.alpha,0,1); if(a<=0) return;
  c.save(); c.globalAlpha=a; c.translate(f.x,f.y);
  let ang=0, sc=1, shake=0;
  if(f.state==='hooked'){ const F=S.hook.fight; if(F){ shake= F.ph==='thrash'?1:F.ph==='warn'?.5:.15; } ang=sin(t*22)*.06*shake*2; c.translate(sin(t*30)*5*shake,0); }
  if(f.state==='lift'){ const k=clamp(f.t/.8,0,1); c.translate((S.rodX+60-f.x)*k,(S.wy+10-f.y)*k-45*sin(k*Math.PI)); { const z=(1+(f.junk?0:.12)*sin(k*Math.PI))*(1-.45*k); c.translate(f.x,f.y); c.scale(z,z); c.translate(-f.x,-f.y); } c.globalAlpha=a*(1-Math.max(0,k-.7)/.3); }
  if(f.state==='away'||f.state==='leave'){ ang=f.dir*.18; }
  c.rotate(ang);
  if(f.type==='boot'){ boot(c,f.w); c.restore(); return; }
  if(f.type==='chest'){ chest(c,f.w,f.f2||0); c.restore(); return; }
  const bob=1+sin(t*3+f.ph)*.015;
  c.save(); c.scale(f.dir,bob);
  if(f.type==='boss') bossBody(c,S.spec.boss,f.w,f.h,t); else body(c,st,f.w,f.h,t+f.ph);
  if(f.gold){ c.globalAlpha=a*.35; ell(c,0,0,f.w*.55,f.h*.6,'#fff2a0'); c.globalAlpha=a; }
  c.restore();
  // 이름표
  const tail=Math.min(f.w*.26,58), shift=-f.dir*0+ f.dir*tail/2*0;
  const px = f.dir*(tail/2 - .16*(f.w-tail));
  if(f.type==='boss'||f.type==='big'){
    const L=FEL(f.text,font*.8); plate(c,px*.4,f.type==='boss'?0:0,L,font*.8,{col:'#a22'});
    if(f.type==='boss'){ crown(c,px*.3,-f.h*.5-6,font*.9); }
  } else {
    const dark = S.lan && !S.bot && f.type==='opt' && f.state==='swim' && !(S.light && S.light.on && Math.hypot(f.x-S.light.x,f.y-S.light.y)<S.lightR);
    if(f.flash>0){ const k=Math.min(1,f.flash/.3)*(.55+.45*Math.sin(f.flash*22)); c.save(); c.globalAlpha=a*k; ell(c,px,0,f.L.pw*.62+14,f.L.ph*.62+12,'#fff7a0'); c.restore(); }
    plate(c,px,0,dark?FEL('?',font):f.L,font,{gold:f.gold,flash:f.flash>0});
  }
  if(f.gold){ for(let i=0;i<3;i++){ const q=t*2+i*2.1, sx=sin(q)*f.w*.4, sy=cos(q*1.3)*f.h*.4; spark(c,sx,sy,5+sin(q*3)*2); } }
  if(f.state==='hooked' && S.hook.fight && S.hook.fight.ph==='warn'){ c.fillStyle='#ff3b30'; c.strokeStyle='#fff'; c.lineWidth=4; c.font='900 '+Math.round(font*1.5)+'px sans-serif'; c.textAlign='center'; c.strokeText('!',0,-f.h/2-12); c.fillText('!',0,-f.h/2-12); }
  c.restore();
}
function FEL(text,font){ return window.FE.layout(text,font,false); }
function spark(c,x,y,r){ c.save(); c.translate(x,y); c.fillStyle='#fff9c4'; c.beginPath(); for(let i=0;i<8;i++){ const rad=i%2?r*.35:r; c.lineTo(cos(i*TAU/8)*rad,sin(i*TAU/8)*rad); } c.closePath(); c.fill(); c.restore(); }
function crown(c,x,y,s){ c.save(); c.translate(x,y); c.fillStyle='#ffd23f'; c.strokeStyle='#b8860b'; c.lineWidth=2; c.beginPath(); c.moveTo(-s*.7,0); c.lineTo(-s*.7,-s*.6); c.lineTo(-s*.35,-s*.25); c.lineTo(0,-s*.8); c.lineTo(s*.35,-s*.25); c.lineTo(s*.7,-s*.6); c.lineTo(s*.7,0); c.closePath(); c.fill(); c.stroke(); c.restore(); }

/* 우두머리 물고기 */
function bossBody(c,kind,w,h,t){
  c.save();
  if(kind==='carp'){
    body(c,{a:'#ff8a2b',b:'#fff1da',f:'#ff5a1f',pat:'patch',pc:'#fff',tail:'fan',ex:'whisk'},w,h,t);
    c.strokeStyle='#5a1a00'; c.lineWidth=5; c.lineCap='round'; const ex=w*.28; c.beginPath(); c.moveTo(ex-18,-h*.3); c.lineTo(ex+16,-h*.22); c.stroke();
  } else if(kind==='lord'){
    body(c,{a:'#2f9d64',b:'#bfe9c9',f:'#1e6f45',pat:'stripe',pc:'#7fe0a0',tail:'fork',ex:'spike'},w,h,t);
  } else if(kind==='turtle'){
    ell(c,-w*.02,0,w*.36,h*.46,'#4f8a3a'); ell(c,-w*.02,-h*.04,w*.3,h*.36,'#6fb04e'); c.strokeStyle='#3b6a2b'; c.lineWidth=3; for(let i=-1;i<=1;i++){ c.beginPath(); c.moveTo(-w*.02+i*w*.1,-h*.34); c.lineTo(-w*.02+i*w*.1,h*.28); c.stroke(); } c.beginPath(); c.moveTo(-w*.28,-h*.04); c.lineTo(w*.24,-h*.04); c.stroke();
    ell(c,w*.38,-h*.02,w*.1,h*.15,'#9fd27a'); ell(c,w*.41,-h*.06,h*.04,h*.04,'#1c2433'); const fl=sin(t*2)*.2; c.fillStyle='#9fd27a'; c.beginPath(); c.ellipse(w*.14,h*.4,w*.12,h*.07,.5+fl,0,TAU); c.fill(); c.beginPath(); c.ellipse(-w*.2,h*.4,w*.1,h*.06,-.4-fl,0,TAU); c.fill(); c.beginPath(); c.ellipse(-w*.44,h*.04,w*.07,h*.04,0,0,TAU); c.fill();
  } else if(kind==='whale'){
    body(c,{a:'#3a6fd0',b:'#cfe6ff',f:'#2a4fa0',pat:'none',tail:'fork'},w,h,t); ell(c,w*.1,h*.12,w*.3,h*.2,'#e8f3ff'); c.strokeStyle='#a8d0ff'; c.lineWidth=4; c.lineCap='round'; for(let i=0;i<3;i++){ const yy=-h*.55-i*6; c.beginPath(); c.moveTo(w*.05,-h*.42); c.quadraticCurveTo(w*.05+i*14-14,yy,w*.05+i*22-22,yy-10); c.stroke(); }
  } else if(kind==='angler'){
    body(c,{a:'#3a2a63',b:'#7a5fd0',f:'#241a43',pat:'dots',pc:'#a89aff',tail:'round'},w,h,t);
    c.strokeStyle='#241a43'; c.lineWidth=5; c.beginPath(); c.moveTo(w*.2,-h*.4); c.quadraticCurveTo(w*.42,-h*.95,w*.52,-h*.55); c.stroke();
    const g=c.createRadialGradient(w*.52,-h*.52,2,w*.52,-h*.52,40); g.addColorStop(0,'#fff9b0'); g.addColorStop(1,'rgba(255,240,120,0)'); c.fillStyle=g; c.fillRect(w*.52-40,-h*.52-40,80,80); ell(c,w*.52,-h*.52,7,7,'#fff6a0');
    c.fillStyle='#fff'; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(w*.3+i*10,h*.17); c.lineTo(w*.3+i*10+5,h*.34); c.lineTo(w*.3+i*10+10,h*.17); c.fill(); }
  } else {
    // 오징어
    c.fillStyle='#e0566a'; c.beginPath(); c.moveTo(-w/2,0); c.quadraticCurveTo(-w*.2,-h*.62,w*.12,-h*.4); c.lineTo(w*.18,h*.4); c.quadraticCurveTo(-w*.2,h*.62,-w/2,0); c.fill();
    c.fillStyle='#f7a1ad'; c.beginPath(); c.moveTo(-w/2,0); c.lineTo(-w*.35,-h*.38); c.lineTo(-w*.28,0); c.lineTo(-w*.35,h*.38); c.fill();
    ell(c,w*.2,0,w*.12,h*.42,'#f4768a');
    c.strokeStyle='#e0566a'; c.lineWidth=9; c.lineCap='round'; for(let i=0;i<5;i++){ const yy=-h*.35+i*h*.175; c.beginPath(); c.moveTo(w*.28,yy); c.bezierCurveTo(w*.4,yy+sin(t*3+i)*14,w*.45,yy-8,w*.52,yy+sin(t*3+i*2)*18); c.stroke(); }
    ell(c,w*.22,-h*.12,h*.12,h*.12,'#fff'); ell(c,w*.24,-h*.12,h*.065,h*.065,'#1c2433');
    ell(c,w*.22,h*.12,h*.12,h*.12,'#fff'); ell(c,w*.24,h*.12,h*.065,h*.065,'#1c2433');
  }
  c.restore();
}

/* 장화·보물 상자 */
function boot(c,w){ c.save(); c.scale(w/78,w/78); c.fillStyle='#7a5230'; c.strokeStyle='#4a2f17'; c.lineWidth=3; c.beginPath(); c.moveTo(-14,-34); c.lineTo(12,-34); c.lineTo(12,6); c.quadraticCurveTo(38,8,38,24); c.lineTo(38,32); c.lineTo(-20,32); c.lineTo(-20,-10); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#4a2f17'; c.fillRect(-20,22,58,10); c.fillStyle='#9a7048'; c.fillRect(-14,-34,26,9); c.restore(); }
function chest(c,w,open){ c.save(); c.scale(w/84,w/84); c.fillStyle='#b87333'; c.strokeStyle='#5a3414'; c.lineWidth=3; rr(c,-36,-6,72,38,6); c.fill(); c.stroke(); c.fillStyle='#c98a4a'; c.beginPath(); c.moveTo(-36,-6); c.quadraticCurveTo(0,-44,36,-6); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#ffd23f'; c.fillRect(-5,-8,10,20); c.strokeStyle='#8a6500'; c.strokeRect(-5,-8,10,20); c.fillStyle='#ffd23f'; c.fillRect(-36,10,72,5); c.restore(); }

/* ---------- 낚시꾼 ---------- */
function raccoon(c,x,y,t,pull){ // 발 위치 (x,y)
  c.save(); c.translate(x,y); const bob=sin(t*2)*1.5;
  // 꼬리
  c.save(); c.translate(-22,-18); c.rotate(-.5+sin(t*2)*.05); c.fillStyle='#8c909b'; c.beginPath(); c.ellipse(-14,0,24,10,0,0,TAU); c.fill(); c.fillStyle='#3b3e47'; for(let i=-1;i<=1;i++){ c.beginPath(); c.ellipse(-14+i*14,0,4,10,0,0,TAU); c.fill(); } c.restore();
  // 몸
  ell(c,0,-26+bob,22,28,'#9aa0ac'); ell(c,2,-22+bob,13,19,'#e7e9ee');
  // 팔
  c.strokeStyle='#868b97'; c.lineWidth=9; c.lineCap='round'; c.beginPath(); c.moveTo(8,-34+bob); c.lineTo(28,-44+bob-pull*6); c.stroke();
  // 머리
  const hy=-64+bob; ell(c,0,hy,20,17,'#9aa0ac'); ell(c,-14,hy-15,6,8,'#6f7480'); ell(c,14,hy-15,6,8,'#6f7480');
  ell(c,0,hy+4,13,10,'#f4f5f8'); c.fillStyle='#2b2d35'; c.beginPath(); c.ellipse(-8,hy-2,8,5.5,.2,0,TAU); c.ellipse(8,hy-2,8,5.5,-.2,0,TAU); c.fill();
  ell(c,-8,hy-2,2.6,2.6,'#fff'); ell(c,8,hy-2,2.6,2.6,'#fff'); ell(c,0,hy+6,4,3,'#2b2d35');
  // 밀짚모자
  c.fillStyle='#f2cf63'; c.beginPath(); c.ellipse(0,hy-12,30,7,0,0,TAU); c.fill(); c.fillStyle='#e6b94a'; c.beginPath(); c.ellipse(0,hy-17,15,11,0,Math.PI,TAU); c.fill(); c.fillStyle='#e0553d'; c.fillRect(-15,hy-17,30,4);
  c.restore();
}
function explorer(c,x,y,t,pull){
  c.save(); c.translate(x,y); const bob=sin(t*2)*1.2;
  ell(c,0,-26+bob,19,28,'#ff9a2e'); c.fillStyle='#ffc46b'; c.fillRect(-4,-50+bob,8,40);
  c.strokeStyle='#ff9a2e'; c.lineWidth=9; c.lineCap='round'; c.beginPath(); c.moveTo(8,-34+bob); c.lineTo(28,-44+bob-pull*6); c.stroke();
  ell(c,0,-62+bob,16,16,'#ffd7b0'); c.fillStyle='#ff9a2e'; c.beginPath(); c.ellipse(0,-66+bob,19,15,0,Math.PI,TAU); c.fill(); c.fillRect(-19,-67+bob,38,5);
  ell(c,6,-60+bob,2.4,2.4,'#1c2433'); ell(c,-6,-60+bob,2.4,2.4,'#1c2433'); c.strokeStyle='#a2562a'; c.lineWidth=2; c.beginPath(); c.arc(0,-55+bob,5,.2,Math.PI-.2); c.stroke();
  c.restore();
}
function rod(c,bx,by,fighting,tension){ // 대와 줄 끝 좌표 돌려주기
  const bend=fighting?(.4+tension*.8):0, tx=bx+88, ty=by-92+bend*20;
  c.save(); c.lineCap='round'; c.strokeStyle='#7a4a1f'; c.lineWidth=6; c.beginPath(); c.moveTo(bx-16,by+12); c.quadraticCurveTo(bx+40,by-34+bend*8,tx,ty); c.stroke();
  c.strokeStyle='#c48a46'; c.lineWidth=3; c.stroke(); c.restore();
  return {x:tx,y:ty};
}

/* ---------- 배경 ---------- */
const ZS = {
 dawn:{sky:['#ffc9dd','#fff1c9'],wat:['#68d6c9','#1d8c85'],sand:'#d6c288',deco:'reed',sun:1},
 brook:{sky:['#8fd8ff','#e6fbff'],wat:['#7fe3ee','#2a9fb8'],sand:'#c9bd97',deco:'rock'},
 sunset:{sky:['#ff9a6c','#ffd9a0'],wat:['#d9788f','#5a3a8a'],sand:'#8a6a6a',deco:'cattail',sun:2},
 moonlake:{sky:['#0f1a4a','#2e3e86'],wat:['#2a4a9a','#0c1744'],sand:'#3b4568',deco:'lily',night:1},
 sea:{sky:['#7fd0ff','#e5f7ff'],wat:['#2fb6e8','#0b5aa5'],sand:'#e0cf9a',deco:'wave'},
 reef:{sky:['#8fe8ff','#e9fff9'],wat:['#35d6d0','#0d7d9a'],sand:'#f0dca8',deco:'coral'},
 deep:{sky:['#16295e','#2a3f86'],wat:['#123a8a','#030a28'],sand:'#1b2548',deco:'deep',night:1},
 ice:{sky:['#bfe9ff','#f0fbff'],wat:['#1fa4c9','#06364f'],sand:'#6f8ea3',deco:'ice',aurora:1},
 starpond:{sky:['#1b1250','#5a3a9a'],wat:['#3a3a9a','#120f46'],sand:'#443a6a',deco:'lily',night:1},
 trench:{sky:['#0a1236','#1b2a66'],wat:['#0c2a6a','#02061c'],sand:'#141a3a',deco:'deep',night:1}
};
function cloud(c,x,y,s,col){ c.fillStyle=col||'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(x,y,38*s,16*s,0,0,TAU); c.ellipse(x-26*s,y+4*s,24*s,12*s,0,0,TAU); c.ellipse(x+28*s,y+5*s,26*s,12*s,0,0,TAU); c.ellipse(x+4*s,y-10*s,22*s,14*s,0,0,TAU); c.fill(); }
function scene(c,zid,S,t,night){
  const z=ZS[zid]||ZS.dawn, W=S.W, H=S.H, wy=S.wy, by=S.by;
  c.fillStyle=lg(c,0,0,0,wy+10,z.sky); c.fillRect(0,0,W,wy+10);
  if(z.night||zid==='moonlake'){ c.fillStyle='#fff'; for(let i=0;i<40;i++){ const sx=(i*137.5)%W, sy=(i*53.3)%(wy*.8); c.globalAlpha=.5+.5*sin(t*2+i); c.fillRect(sx,sy,2,2); } c.globalAlpha=1; if(zid==='moonlake'){ ell(c,W*.8,wy*.38,26,26,'#fff7d0'); ell(c,W*.8+9,wy*.38-5,22,22,'#17235a'); } }
  if(z.sun){ const sy=z.sun===2?wy-24:wy-8, sc=z.sun===2?'#ffe08a':'#fff0a8'; const g=c.createRadialGradient(W*.8,sy,6,W*.8,sy,90); g.addColorStop(0,sc); g.addColorStop(1,'rgba(255,240,170,0)'); c.fillStyle=g; c.fillRect(W*.8-90,sy-90,180,180); c.save(); c.beginPath(); c.rect(0,0,W,wy); c.clip(); ell(c,W*.8,sy,34,34,sc); c.restore(); }
  if(z.aurora){ for(let k=0;k<3;k++){ c.globalAlpha=.28; c.fillStyle=['#7fffd4','#c58bff','#7fc8ff'][k]; c.beginPath(); c.moveTo(0,wy*.5); for(let x=0;x<=W;x+=40) c.lineTo(x,wy*(.25+.08*k)+sin(x*.012+t*.6+k)*14); c.lineTo(W,wy*.6); c.lineTo(0,wy*.6); c.fill(); } c.globalAlpha=1; }
  if(!z.night) { cloud(c,((t*8)%(W+200))-100,wy*.28,1,'rgba(255,255,255,.8)'); cloud(c,((t*5+400)%(W+200))-100,wy*.52,.8,'rgba(255,255,255,.7)'); }
  // 먼 풍경
  if(zid==='dawn'||zid==='brook'||zid==='sunset'||zid==='moonlake'){ c.fillStyle= zid==='moonlake'?'#14204f':zid==='sunset'?'#7a4a7a':'#7fc48f'; c.beginPath(); c.moveTo(0,wy); for(let x=0;x<=W;x+=30) c.lineTo(x,wy-18-Math.abs(sin(x*.013))*26); c.lineTo(W,wy); c.fill(); c.fillStyle= zid==='moonlake'?'#0e183c':zid==='sunset'?'#5a3560':'#5fae74'; c.beginPath(); c.moveTo(0,wy); for(let x=0;x<=W;x+=24) c.lineTo(x,wy-8-Math.abs(sin(x*.021+1))*14); c.lineTo(W,wy); c.fill(); }
  if(zid==='ice'){ c.fillStyle='#dff4ff'; c.beginPath(); c.moveTo(0,wy); for(let x=0;x<=W;x+=50) c.lineTo(x,wy-30-Math.abs(sin(x*.011))*50); c.lineTo(W,wy); c.fill(); }
  // 물
  c.fillStyle=lg(c,0,wy,0,H,[z.wat[0],z.wat[1]]); c.fillRect(0,wy,W,H-wy);
  // 햇살
  if(!z.night){ c.save(); c.globalAlpha=.12; c.fillStyle='#fff'; for(let i=0;i<4;i++){ const x0=W*(.2+i*.22)+sin(t*.4+i)*30; c.beginPath(); c.moveTo(x0,wy); c.lineTo(x0+70,wy); c.lineTo(x0+200,by); c.lineTo(x0+60,by); c.fill(); } c.restore(); }
  // 바닥
  c.fillStyle=z.sand; c.beginPath(); c.moveTo(0,H); c.lineTo(0,by-6); for(let x=0;x<=W;x+=40) c.lineTo(x,by-8+sin(x*.03)*7); c.lineTo(W,H); c.fill();
  c.fillStyle='rgba(0,0,0,.12)'; c.fillRect(0,by+10,W,H-by);
  decoBottom(c,z.deco,S,t);
  // 물결 가장자리
  c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(0,wy+8); for(let x=0;x<=W;x+=16) c.lineTo(x,wy+3+sin(x*.05+t*2)*3); c.lineTo(W,wy+9); c.lineTo(0,wy+9); c.fill();
}
function decoBottom(c,d,S,t){
  const W=S.W, by=S.by;
  if(d==='reed'||d==='cattail'){ c.strokeStyle=d==='reed'?'#3f8f55':'#5a3a4a'; c.lineWidth=5; for(let i=0;i<14;i++){ const x=(i*83)%W+20, h=60+((i*47)%50); c.beginPath(); c.moveTo(x,by); c.quadraticCurveTo(x+sin(t+i)*10,by-h/2,x+sin(t*.8+i)*14,by-h); c.stroke(); if(d==='cattail'&&i%3===0){ c.fillStyle='#7a4a2a'; rr(c,x+sin(t*.8+i)*14-4,by-h-16,8,20,4); c.fill(); } } }
  if(d==='rock'){ for(let i=0;i<9;i++){ const x=(i*131)%W+30; ell(c,x,by-2,26+(i%3)*10,14+(i%2)*8,'#8c8f9a'); ell(c,x+6,by-8,18,8,'#a4a8b3'); } }
  if(d==='lily'){ for(let i=0;i<7;i++){ const x=(i*157)%W+40; c.strokeStyle='#2e8a76'; c.lineWidth=4; c.beginPath(); c.moveTo(x,by); c.quadraticCurveTo(x+10,by-60,x+sin(t+i)*8,by-100-((i*23)%40)); c.stroke(); ell(c,x+sin(t+i)*8,by-102-((i*23)%40),14,6,'#8affd8'); } for(let i=0;i<10;i++){ const fx=(i*97+t*20)%W, fy=S.wy+40+((i*71)%(by-S.wy-40)); c.globalAlpha=.4+.4*sin(t*3+i); ell(c,fx,fy,3,3,'#e8ff7a'); } c.globalAlpha=1; }
  if(d==='coral'){ const cols=['#ff7ab6','#ff9a3c','#c070ff','#ff6b6b']; for(let i=0;i<10;i++){ const x=(i*109)%W+20; c.strokeStyle=cols[i%4]; c.lineWidth=7; c.lineCap='round'; for(let k=-1;k<=1;k++){ c.beginPath(); c.moveTo(x,by); c.quadraticCurveTo(x+k*14,by-30,x+k*22+sin(t+i)*3,by-52-(i%3)*10); c.stroke(); } } }
  if(d==='deep'){ for(let i=0;i<8;i++){ const x=(i*149)%W+30; ell(c,x,by-2,30,16,'#26325e'); } c.fillStyle='rgba(180,220,255,.35)'; for(let i=0;i<26;i++){ const x=(i*61)%W, y=((i*97+t*14)%(S.by-S.wy))+S.wy; c.fillRect(x,y,2,2); } }
  if(d==='ice'){ c.fillStyle='rgba(220,245,255,.5)'; for(let i=0;i<8;i++){ const x=(i*131)%W+30; c.beginPath(); c.moveTo(x-18,by); c.lineTo(x,by-50-(i%3)*18); c.lineTo(x+18,by); c.fill(); } }
  if(d==='wave'){ c.fillStyle='rgba(255,255,255,.1)'; for(let i=0;i<5;i++){ c.fillRect(0,S.wy+60+i*70+sin(t+i)*6,W,2); } }
}
function bubbles(c,S,t){
  c.strokeStyle='rgba(255,255,255,.45)'; c.lineWidth=1.5;
  for(let i=0;i<14;i++){ const x=((i*173)%S.W)+sin(t+i)*8, p=((t*30+i*61)%(S.by-S.wy)), y=S.by-p; c.beginPath(); c.arc(x,y,3+(i%3)*2,0,TAU); c.stroke(); }
}
function pier(c,S,t){ // 4학년: 나무 부두
  const W=S.W, wy=S.wy, pw=W*.2;
  c.fillStyle='#8a5a2b'; c.fillRect(pw-16,wy-10,12,110); c.fillRect(10,wy-10,12,90);
  c.fillStyle='#b07a3d'; c.fillRect(0,wy-20,pw,14); c.fillStyle='#8a5a2b'; for(let x=14;x<pw;x+=34) c.fillRect(x,wy-20,3,14);
  c.fillStyle='#6b4420'; c.fillRect(0,wy-6,pw,5);
}
function boat(c,S,t){ // 6학년: 탐사선 아쿠아
  const wy=S.wy, x0=S.W*.015, w=S.W*.25, bob=sin(t*1.6)*2;
  c.save(); c.translate(0,bob);
  c.fillStyle='#f5f7fb'; c.beginPath(); c.moveTo(x0,wy-30); c.lineTo(x0+w,wy-30); c.lineTo(x0+w-26,wy+8); c.lineTo(x0+16,wy+8); c.closePath(); c.fill();
  c.fillStyle='#2a5fb0'; c.beginPath(); c.moveTo(x0+4,wy-14); c.lineTo(x0+w-4,wy-14); c.lineTo(x0+w-16,wy+8); c.lineTo(x0+16,wy+8); c.closePath(); c.fill();
  c.fillStyle='#ffd23f'; c.fillRect(x0+4,wy-30,w-8,6);
  c.fillStyle='#e9eef7'; rr(c,x0+w*.5,wy-76,w*.38,48,6); c.fill(); c.fillStyle='#78c7ff'; rr(c,x0+w*.55,wy-68,w*.12,22,4); c.fill(); rr(c,x0+w*.72,wy-68,w*.1,22,4); c.fill();
  c.strokeStyle='#e04545'; c.lineWidth=3; c.beginPath(); c.moveTo(x0+w*.78,wy-76); c.lineTo(x0+w*.78,wy-108); c.stroke(); c.fillStyle='#e04545'; c.beginPath(); c.moveTo(x0+w*.78,wy-108); c.lineTo(x0+w*.78+24+sin(t*4)*3,wy-100); c.lineTo(x0+w*.78,wy-92); c.fill();
  c.restore();
}
function iceSheet(c,S,t){
  const W=S.W, wy=S.wy;
  c.fillStyle='#e7f8ff'; c.fillRect(0,wy-24,W,38); c.fillStyle='#bfe6f7'; c.fillRect(0,wy+8,W,8);
  c.fillStyle='rgba(255,255,255,.7)'; for(let i=0;i<8;i++) c.fillRect((i*137)%W,wy-18+(i%3)*8,60,3);
  S.holes.forEach(h=>{ c.fillStyle='#0b3a55'; c.beginPath(); c.ellipse(h*W,wy-6,34,10,0,0,TAU); c.fill(); c.strokeStyle='#fff'; c.lineWidth=3; c.stroke(); });
  c.fillStyle='#cdeefa'; for(let i=0;i<12;i++){ const x=(i*89)%W+10; c.beginPath(); c.moveTo(x-8,wy+14); c.lineTo(x,wy+34+(i%3)*10); c.lineTo(x+8,wy+14); c.fill(); }
}

/* 갈매기 도둑 */
function gull(c,x,y,t,flap){
  c.save(); c.translate(x,y); const w=sin(t*14)*.5*(flap?1:.5);
  c.fillStyle='#f4f6fa'; c.strokeStyle='#8a94a6'; c.lineWidth=2;
  c.beginPath(); c.ellipse(0,0,24,10,0,0,TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-6,-2); c.quadraticCurveTo(-24,-30*(1+w),-44,-14*(1+w)); c.quadraticCurveTo(-24,-12,-6,4); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(6,-2); c.quadraticCurveTo(24,-30*(1+w),44,-14*(1+w)); c.quadraticCurveTo(24,-12,6,4); c.fill(); c.stroke();
  ell(c,20,-4,9,8,'#f4f6fa'); c.fillStyle='#ffb02e'; c.beginPath(); c.moveTo(27,-5); c.lineTo(38,-2); c.lineTo(27,0); c.fill(); ell(c,22,-6,2,2,'#1c2433');
  c.restore();
}

/* 찌·낚싯바늘 */
function bobber(c,x,y,t){ c.save(); c.translate(x,y+sin(t*3)*2); ell(c,0,-3,9,9,'#fff'); c.save(); c.beginPath(); c.arc(0,-3,9,0,TAU); c.clip(); c.fillStyle='#ff4b4b'; c.fillRect(-10,-13,20,10); c.restore(); c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=1.5; c.beginPath(); c.arc(0,-3,9,0,TAU); c.stroke(); c.restore(); }
function hookG(c,x,y,bait){ c.save(); c.translate(x,y); c.strokeStyle='#e8ecf3'; c.lineWidth=3; c.beginPath(); c.moveTo(0,-8); c.lineTo(0,6); c.arc(-6,6,6,0,Math.PI*.9); c.stroke();
  if(bait==='glow'){ const g=c.createRadialGradient(-6,12,1,-6,12,18); g.addColorStop(0,'#fffbb0'); g.addColorStop(1,'rgba(255,240,120,0)'); c.fillStyle=g; c.fillRect(-26,-6,40,36); ell(c,-6,12,4,4,'#fff6a0'); }
  else if(bait==='treasure'){ ell(c,-6,12,5,5,'#ffd23f'); c.strokeStyle='#b8860b'; c.lineWidth=1.5; c.stroke(); }
  else { c.strokeStyle='#e07a7a'; c.lineWidth=4; c.lineCap='round'; c.beginPath(); c.moveTo(-9,11); c.quadraticCurveTo(-5,6,-1,11); c.stroke(); }
  c.restore(); }

/* ---------- 아이콘(그림) ---------- */
function baitIcon(c,x,y,s,kind,on){ c.save(); c.translate(x,y); c.scale(s,s); c.globalAlpha=on?1:.28;
  c.strokeStyle='#cfd6e2'; c.lineWidth=3.2; c.beginPath(); c.moveTo(0,-14); c.lineTo(0,6); c.arc(-7,6,7,0,Math.PI*.95); c.stroke();
  if(kind==='glow'){ ell(c,-7,13,5,5,'#fff48a'); } else if(kind==='treasure'){ ell(c,-7,13,5,5,'#ffd23f'); } else { c.strokeStyle='#e07a7a'; c.lineWidth=5; c.lineCap='round'; c.beginPath(); c.moveTo(-12,12); c.quadraticCurveTo(-7,5,-2,12); c.stroke(); }
  c.restore(); }
function fishIcon(c,x,y,w,g,sp,gold,dir){ c.save(); c.translate(x,y); c.scale(dir||1,1); body(c,styleOf(g,sp,gold),w,w*.5,0); c.restore(); }
function silhouette(c,x,y,w,g,sp){ c.save(); c.translate(x,y); body(c,{a:'#3b4a63',b:'#3b4a63',f:'#2c3850',pat:'none',tail:'fork'},w,w*.5,0); c.restore(); }

/* ---------- 꾸미기 물건 ---------- */
const DECOR = [
  {id:'weed',n:'수초',cost:20},{id:'shell',n:'조개',cost:25},{id:'coral',n:'산호',cost:40},{id:'star',n:'불가사리',cost:30},
  {id:'chest',n:'보물 상자',cost:60},{id:'castle',n:'모래성',cost:80},{id:'lamp',n:'등불',cost:70},{id:'bubble',n:'물방울 기계',cost:90}
];
function decor(c,id,x,y,s,t){
  c.save(); c.translate(x,y); c.scale(s,s);
  if(id==='weed'){ c.strokeStyle='#3fae6a'; c.lineWidth=7; c.lineCap='round'; for(let k=-1;k<=1;k++){ c.beginPath(); c.moveTo(k*10,0); c.quadraticCurveTo(k*10+sin(t*1.5+k)*10,-34,k*10+sin(t*1.5+k+1)*12,-70-k*k*8); c.stroke(); } }
  else if(id==='shell'){ c.fillStyle='#ffd7e6'; c.strokeStyle='#e58aa8'; c.lineWidth=2.5; c.beginPath(); c.moveTo(-22,0); c.quadraticCurveTo(-26,-34,0,-36); c.quadraticCurveTo(26,-34,22,0); c.closePath(); c.fill(); c.stroke(); for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(0,0); c.lineTo(i*9,-32); c.stroke(); } }
  else if(id==='coral'){ c.strokeStyle='#ff7ab6'; c.lineWidth=8; c.lineCap='round'; for(let k=-1;k<=1;k++){ c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(k*16,-24,k*26,-48-k*k*10); c.stroke(); } }
  else if(id==='star'){ c.fillStyle='#ff8a3d'; c.beginPath(); for(let i=0;i<10;i++){ const r=i%2?9:22; c.lineTo(cos(i*TAU/10-1.57)*r,sin(i*TAU/10-1.57)*r-20); } c.closePath(); c.fill(); }
  else if(id==='chest'){ c.translate(0,-2); chest(c,84,0); }
  else if(id==='castle'){ c.fillStyle='#e8d08a'; c.strokeStyle='#b89d54'; c.lineWidth=2; c.fillRect(-34,-36,68,36); c.strokeRect(-34,-36,68,36); [-34,-8,18].forEach(x=>{ c.fillRect(x,-48,16,12); c.strokeRect(x,-48,16,12); }); c.fillStyle='#8a6a2a'; rr(c,-8,-22,16,22,8); c.fill(); }
  else if(id==='lamp'){ c.strokeStyle='#6b7488'; c.lineWidth=5; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-50); c.stroke(); const g=c.createRadialGradient(0,-58,2,0,-58,40); g.addColorStop(0,'rgba(255,240,150,.9)'); g.addColorStop(1,'rgba(255,240,150,0)'); c.fillStyle=g; c.fillRect(-40,-98,80,80); ell(c,0,-58,9,11,'#fff3a0'); }
  else if(id==='bubble'){ c.fillStyle='#7a8499'; rr(c,-18,-26,36,26,6); c.fill(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=2; for(let i=0;i<5;i++){ const p=((t*.6+i*.2)%1); c.beginPath(); c.arc(sin(i*2+t)*6,-30-p*70,3+i%3*1.5,0,TAU); c.stroke(); } }
  c.restore();
}

window.ART = {SP,RARE,GOLD,BIGST,styleOf,body,plate,fish,scene,bubbles,pier,boat,iceSheet,gull,bobber,hookG,rod,raccoon,explorer,baitIcon,fishIcon,silhouette,DECOR,decor,rr,ell,spark,crown,boot,chest,bossBody,cloud};
})();
