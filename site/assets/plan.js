/* OSK Meeting Rooms: Level 13 floor plan, isometric drawing and three.js version */
/* isometric drawing: P(x,y,z) projects floor-plan units to screen */
const K=4.2,PP=(x,y,z=0)=>[(x-y)*.866*K,(x+y)*.5*K-z*K],P=(x,y,z=0)=>PP(x,y,z).map(v=>v.toFixed(1)).join(',');
const pg=(pts,f,x='')=>`<polygon points="${pts.map(p=>P(...p)).join(' ')}" fill="${f}"${x}/>`;
const box=(x0,y0,x1,y1,z0,h,t,sx,sy)=>pg([[x1,y0,z0],[x1,y1,z0],[x1,y1,z0+h],[x1,y0,z0+h]],sx)+pg([[x0,y1,z0],[x1,y1,z0],[x1,y1,z0+h],[x0,y1,z0+h]],sy)+pg([[x0,y0,z0+h],[x1,y0,z0+h],[x1,y1,z0+h],[x0,y1,z0+h]],t);
/* plan units ≈ 5px of drawing S02-L13-01; x runs east along the window wall, y runs south to the lift core */
const LAY={R01:[0,0,23,26],R02:[23,0,46,26],R03:[46,0,68,26],R04:[68,0,92,26],R05:[92,0,115,26],R06:[115,0,131,26],
 VIP:[50,35,83,61],R08:[96,35,116,59],R07:[116,35,137,59],R09:[96,59,140,81],R11:[40,68,51,80],HUB:[58,66,81,80],R10:[86,66,96,80]};
/* drawn on the plan but not bookable */
const DLAY={},DECO={};
const OPW={R02:1,R07:1},OPY={R09:1};/* movable partitions: west wall (Room 1|2, Room 8|7) and north wall (Room 7, 8 | 9) */
const WH=6;
const SHIRT=['#FF8FAB','#4CC9F0','#FFC857','#7BD389','#B892FF','#FF9F68','#2B3442'],SKIN=['#F1C9A5','#D9A57A','#B57E57','#8C5A3C'];
const person=(a,b,z,i)=>{const[X,Y]=PP(a,b,z);return `<path d="M${(X-4.4).toFixed(1)} ${(Y+1).toFixed(1)}q0-11.5 4.4-11.5q4.4 0 4.4 11.5z" fill="${SHIRT[i%7]}"/><circle cx="${X.toFixed(1)}" cy="${(Y-13.4).toFixed(1)}" r="3.5" fill="${SKIN[(i*3)%4]}"/>`};
const lounge=(x0,y0,x1,y1,np=0)=>{const sp=[[x0+7,y0+5.5],[x0+5,y0+13],[x1-7.5,y1-6.5],[x0+12,y0+5.5],[x0+14.5,y1-5]];const so=(a,b,c,d)=>box(a,b,c,d,0,2.6,'#C9BBA6','#A8987F','#B5A58C');
 return so(x0+3,y0+3,x1-4,y0+7)+so(x0+3,y0+7,x0+7,y1-5)+box(x0+12,y0+12,x1-11,y1-10,0,1.6,'#D3A96F','#B68A51','#A87E48')+so(x0+12,y1-7,x0+17,y1-3)+so(x1-10,y1-9,x1-5,y1-4)+sp.slice(0,np).map((p,i)=>person(p[0],p[1],2.6,i+3)).join('')};
/* what each wall screen shows: a call or slides when in use, the room name when free */
const TVBUSY=`<rect width="160" height="90" fill="#FFF7EE"/><g class="sa">${[[4,4,'#FFD6A5','#FF8FAB'],[82,4,'#BDE0FE','#4CC9F0'],[4,47,'#CDEAC0','#7BD389'],[82,47,'#E4D4FF','#B892FF']].map(([x,y,c,sh],i)=>`<rect x="${x}" y="${y}" width="74" height="39" rx="4" fill="${c}"${i==0?' class="spk" stroke="#FF5D8F" stroke-width="3"':''}/><circle cx="${x+37}" cy="${y+16}" r="8" fill="${['#F1C9A5','#B57E57','#D9A57A','#8C5A3C'][i]}"/><path d="M${x+22} ${y+39}q0-12 15-12q15 0 15 12z" fill="${sh}"/>`).join('')}</g>
 <g class="sb"><rect width="160" height="90" fill="#FFFFFF"/><rect x="12" y="10" width="70" height="9" rx="3" fill="#FF7A59"/><rect x="12" y="24" width="44" height="5" rx="2" fill="#FFD3C4"/>${[[22,30,'#FF8FAB'],[46,48,'#FFC857'],[70,26,'#4CC9F0'],[94,60,'#7BD389'],[118,42,'#B892FF']].map(([x,h,c])=>`<rect class="bar" x="${x}" y="${84-h}" width="16" height="${h}" rx="3" fill="${c}"/>`).join('')}</g>`;
const TVOFF='<rect width="160" height="90" fill="#EEF0F2"/><text x="80" y="52" text-anchor="middle" font-size="14" fill="#8A9099">Under maintenance</text>';
function tv(r,o,ax,x0,y0,mx,my){if(!o.st)return'';
 const F=ax?(u,v)=>PP(x0+2.03,my+3.7-7.4*u,8.7-5.9*v):(u,v)=>PP(mx-3.7+7.4*u,y0+2.03,8.7-5.9*v),O=F(0,0),U=F(1,0),V=F(0,1);
 const m=[(U[0]-O[0])/160,(U[1]-O[1])/160,(V[0]-O[0])/90,(V[1]-O[1])/90,O[0],O[1]].map(n=>n.toFixed(4)).join(' ');
 const idle=`<rect width="160" height="90" fill="#FFF4E0"/><circle cx="138" cy="14" r="30" fill="#FFD6A5" opacity=".7"/><circle cx="14" cy="84" r="24" fill="#BDE0FE" opacity=".8"/><circle class="blink" cx="80" cy="20" r="4" fill="#2FBF71"/><text x="80" y="52" text-anchor="middle" font-size="26" font-weight="700" fill="#FF7A59">${esc(r.short||r.name)}</text><text x="80" y="72" text-anchor="middle" font-size="13" fill="#2F7D55">Available</text>`;
 return `<g class="tv" transform="matrix(${m})" style="--dl:-${((r.id.charCodeAt(1)+r.id.charCodeAt(2))*1.3%10).toFixed(1)}s">${o.st=='busy'?TVBUSY:o.st=='off'?TVOFF:idle}</g>`}
function roomG(r,[x0,y0,x1,y1],o={}){
 const w=x1-x0,d=y1-y0,ax=w>=d,mg=Math.max(w,d)<16?2.5:5,L=Math.max(w,d)-2*mg,D=Math.max(4,Math.min(8,Math.min(w,d)-12)),mx=(x0+x1)/2,my=(y0+y1)/2;
 const scr=r.fac.includes('tv')||r.fac.includes('vc')?(ax?box(x0+1.4,my-4,x0+2,my+4,2.5,6.5,'#3A3F48','#56707F','#2C3038'):box(mx-4,y0+1.4,mx+4,y0+2,2.5,6.5,'#3A3F48','#2C3038','#56707F')):'';
 let fur;
 const pax=o.st=='busy'?(o.pax||Math.ceil(r.cap*.6)):0;
 if(r.kind=='VIP lounge')fur=lounge(x0,y0,x1,y1,Math.min(pax,5));
 else{const n=Math.max(1,Math.min(Math.ceil(r.cap/2),Math.floor(L/2.6))),nn=Math.max(0,Math.min(n,r.cap-n));
  const tx0=ax?x0+mg:mx-D/2,tx1=ax?x1-mg:mx+D/2,ty0=ax?my-D/2:y0+mg,ty1=ax?my+D/2:y1-mg;
  const ch=(a,b)=>box(a-1.1,b-1.1,a+1.1,b+1.1,0,3.2,'#4B5361','#3A414D','#323843');
  let far='',near='',fp='',np='',k=0;const sit=(a,b,f)=>{if(k<pax){const p=person(a,b,3.2,k+r.id.charCodeAt(2));k++;f?fp+=p:np+=p}};
  for(let i=0;i<n;i++){const t=(i+.5)*L/n;
   if(ax){far+=ch(tx0+t,ty0-2.4);if(i<nn)near+=ch(tx0+t,ty1+2.4)}else{far+=ch(tx0-2.4,ty0+t);if(i<nn)near+=ch(tx1+2.4,ty0+t)}}
  for(let i=0;i<n;i++){const t=(i+.5)*L/n;if(ax){sit(tx0+t,ty0-2.4,1);if(i<nn)sit(tx0+t,ty1+2.4,0)}else{sit(tx0-2.4,ty0+t,1);if(i<nn)sit(tx1+2.4,ty0+t,0)}}
  fur=far+fp+box(tx0,ty0,tx1,ty1,0,4,'#D3A96F','#B68A51','#A87E48')+pg([[tx0,ty0,4],[tx1,ty0,4],[tx1,ty0+.9,4],[tx0,ty0+.9,4]],'#E2BE8A')+near+np}
 const glass=' stroke="rgba(140,165,175,.7)" stroke-width="1"';
 const lit=o.st=='busy'?pg([[x0+1,y0+1,.05],[x1-1,y0+1,.05],[x1-1,y1-1,.05],[x0+1,y1-1,.05]],'#F6C27A',' class="lit"'):'';
 const xw=(o.open||o.openX)?'':o.op?box(x0,y0,x0+.7,y1,0,WH,'#E8CFA6','#C9A06A','#D9B886'):box(x0,y0,x0+.7,y1,0,WH,'#FFFFFF','#E9E1D5','#F6F1E9');
 return pg([[x0,y0,0],[x1,y0,0],[x1,y1,0],[x0,y1,0]],(o.deco||isOn(r))?'#EFE6D9':'#E6E3DE',' class="fl" stroke="#E0D3C0"')
  +lit+(o.openY?'':o.opy?box(x0,y0,x1,y0+.7,0,WH,'#E8CFA6','#C9A06A','#D9B886'):box(x0,y0,x1,y0+.7,0,WH,'#FFFFFF','#E9E1D5','#F6F1E9'))+xw+scr+(scr?tv(r,o,ax,x0,y0,mx,my):'')+fur
  +pg([[x0,y1,0],[x1,y1,0],[x1,y1,WH],[x0,y1,WH]],'rgba(196,218,224,.26)',glass)+pg([[x1,y0,0],[x1,y1,0],[x1,y1,WH],[x1,y0,WH]],'rgba(196,218,224,.26)',glass)}
const plant=(x,y)=>{const[a,b]=PP(x+1,y+1,6);return box(x,y,x+2,y+2,0,2.4,'#B89A74','#9C7F5B','#A88A64')+`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(K*2.6).toFixed(1)}" fill="#8DB497"/><circle cx="${(a-3).toFixed(1)}" cy="${(b-3).toFixed(1)}" r="${(K*1.3).toFixed(1)}" fill="#A9CBB1"/>`};
function miniSvg(r){const ps=PH(r).filter(p=>LAY[p]),bs=ps.map(p=>LAY[p]);
 const[X0,Y0,X1,Y1]=bs.length?[Math.min(...bs.map(b=>b[0])),Math.min(...bs.map(b=>b[1])),Math.max(...bs.map(b=>b[2])),Math.max(...bs.map(b=>b[3]))]:[0,0,24,20],w=X1-X0,d=Y1-Y0;
 const touch=(b,k)=>bs.some(c=>c!==b&&(k?Math.abs(c[3]-b[1])<.01&&c[0]<b[2]&&c[2]>b[0]:Math.abs(c[2]-b[0])<.01&&c[1]<b[3]&&c[3]>b[1]));
 const g=bs.length?ps.map(p=>{const b=LAY[p];return roomG(room(p),[b[0]-X0,b[1]-Y0,b[2]-X0,b[3]-Y0],{openX:touch(b,0),openY:touch(b,1)})}).join(''):roomG(r,[0,0,w,d]);
 const xs=[PP(0,d)[0],PP(w,0)[0]],y1s=PP(0,0,WH+1)[1],y2s=PP(w,d,-2)[1],p=8;
 return `<svg viewBox="${(xs[0]-p).toFixed(0)} ${(y1s-p).toFixed(0)} ${(xs[1]-xs[0]+2*p).toFixed(0)} ${(y2s-y1s+2*p).toFixed(0)}" aria-hidden="true">${box(0,0,w,d,-2,2,'#FFFFFF','#D9CCB8','#E5DACA')}${g}</svg>`}

function liveCtx(){const nm=nowMin();
 if(!shut(tISO)&&nm>=SET.open*60&&nm<SET.close*60)return{ds:tISO,t:nm,label:'live now'};
 const ds=firstOpen(),t=Math.min(SET.open*60+120,SET.close*60-30);return{ds,t,label:`${fmtS(ds)}, ${hm(t)}`}}
function roomNow(r,c){if(!isOn(r))return{k:'off',t:'Under maintenance'};
 const bs=B.filter(b=>b.date==c.ds&&ACT.includes(b.status)&&ov(b.room,r.id)).sort((a,b)=>a.start-b.start),cur=bs.find(b=>b.start<=c.t&&hEnd(b)>c.t);
 if(cur){let e=hEnd(cur);for(const b of bs)if(b.start<=e&&hEnd(b)>e)e=hEnd(b);return{k:'busy',res:cur.status=='held',t:`${cur.status=='held'?'Reserved':'In use'} until ${hm(e)}`,pax:Math.ceil(cur.pax/PH(room(cur.room)).length)}}
 const nx=bs.find(b=>b.start>c.t);return{k:'free',t:nx?`Free until ${hm(nx.start)}`:'Free for the rest of the day'}}
const STC={free:'#2F9E63',busy:'#E5484D',res:'#E2A300',off:'#9AA0A6'};

function planSvg(){const c=liveCtx(),it=[],add=(b,s)=>it.push([(b[0]+b[1]+b[2]+b[3])/2,s]);
 const T=(x,y,z,t,fs=15)=>{const[a,b]=PP(x,y,z);return `<text x="${a.toFixed(0)}" y="${b.toFixed(0)}" text-anchor="middle" font-size="${fs}" font-weight="600" fill="#9C8A72">${t}</text>`};
 const wood=['#D3A96F','#B68A51','#A87E48'],soft=['#C9BBA6','#A8987F','#B5A58C'],core=['#EEEAE3','#D3CDC3','#DFD9CF'],pod=['#F7F3ED','#D9CDBB','#E7DDCF'];
 const bx=(b,z,cl)=>box(b[0],b[1],b[2],b[3],0,z,...cl),put=(b,z,cl)=>add(b,bx(b,z,cl));
 const seat=(x,y)=>bx([x-1.2,y-1.2,x+1.2,y+1.2],2.6,soft);
 const rtab=(x,y)=>add([x-4,y-4,x+4,y+4],seat(x,y-3.6)+seat(x-3.6,y)+bx([x-2,y-2,x+2,y+2],3,wood)+seat(x+3.6,y)+seat(x,y+3.6));
 let h=box(0,0,140,82,-3,3,'#FFFFFF','#D9CCB8','#E5DACA')+pg([[24,80.6,0],[33,80.6,0],[33,82,0],[24,82,0]],'#C9A06A');
 Object.keys(LAY).forEach((id,i)=>{const r=room(id);if(!r)return;
  add(LAY[id],`<g class="rm${S.pv==id?' sel':''}" data-act="plan" data-v="${id}" tabindex="0" role="button" aria-label="${esc(r.name)}, ${r.cap} seats, ${roomNow(r,c).t}" style="--d:${(.15+i*.06).toFixed(2)}s">${(n=>roomG(r,LAY[id],{op:!!OPW[id],opy:!!OPY[id],st:n.k,pax:n.pax}))(roomNow(r,c))}</g>`)});
 Object.entries(DLAY).forEach(([id,b])=>add(b,`<g>${roomG(DECO[id],b,{deco:1})}</g>`));
 put([131,0,140,26],WH,core);put([39,35,49,46],WH,pod);put([89,35,96,52],WH,pod);put([40,49,48,53],3.4,wood);
 put([2,37,14,41],2.6,soft);put([2,41,6,50],2.6,soft);put([21,37,31,40],3.6,wood);put([28,46,33,62],2.6,soft);
 rtab(12,57);rtab(12,68);rtab(22,62);
 add([34,36,36,38],plant(34,36));add([1,72,3,74],plant(1,72));add([84,62,86,64],plant(84,62));add([137,36,139,38],plant(137,36));
 it.sort((a,b)=>a[0]-b[0]).forEach(x=>h+=x[1]);
 h+=T(14,44,7,'Breakout area')+T(30,76,0,'Waiting lounge');

 Object.entries(DLAY).forEach(([id,b])=>h+=T((b[0]+b[2])/2,(b[1]+b[3])/2,WH+3,esc(DECO[id].name),13));
 Object.keys(LAY).forEach(id=>{const r=room(id);if(!r)return;const[x0,y0,x1,y1]=LAY[id],mx=(x0+x1)/2,my=(y0+y1)/2,[ax_,ay_]=PP(mx,my,WH),[X,Y]=PP(mx,my,WH+12),s=roomNow(r,c),lb=r.short||r.name,w=lb.length*9.6+40,sel=S.pv==id;
  h+=`<g class="pin" data-act="plan" data-v="${id}" style="cursor:pointer"><line x1="${ax_.toFixed(0)}" y1="${ay_.toFixed(0)}" x2="${X.toFixed(0)}" y2="${Y.toFixed(0)}" stroke="${sel?'#8A6436':'#BFAF98'}" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
  <g class="pb" data-x="${X.toFixed(1)}" data-y="${Y.toFixed(1)}" transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) scale(${Math.min(1,VB[2]/VB0[2]).toFixed(3)})"><rect x="${(-w/2).toFixed(0)}" y="-15" width="${w.toFixed(0)}" height="30" rx="15" fill="${sel?'#8A6436':'#fff'}" stroke="${sel?'#8A6436':'#E3D7C6'}"/>
  ${s.k=='free'?`<circle class="pulse" cx="${(-w/2+16).toFixed(0)}" cy="0" r="5" fill="${STC.free}"/>`:''}<circle cx="${(-w/2+16).toFixed(0)}" cy="0" r="5" fill="${STC[s.res?'res':s.k]}" stroke="#fff" stroke-width="1.2"/>
  <text x="${(-w/2+28).toFixed(0)}" y="6"${sel?' style="fill:#fff"':''}>${esc(lb)}</text></g></g>`});
 return `<svg id="plan" data-act="pclose" viewBox="${VB.map(n=>n.toFixed(1)).join(' ')}" style="touch-action:${VB[2]<VB0[2]-1?'none':'pan-y'}" role="group" aria-label="Level 13 floor plan. Drag to move, use the zoom buttons to zoom.">${h}</svg>`}
/* camera: drag to pan, pinch / Ctrl+scroll / buttons to zoom, fly to a room when it's picked */
const RED=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const VB0=[-308,-62,830,550];let VB=[...VB0],vbRaf=0;
function clampVB([x,y,w,h]){const W=Math.min(VB0[2]*1.15,Math.max(VB0[2]/4.5,w)),H=W*VB0[3]/VB0[2],cx=x+w/2,cy=y+h/2,mx=VB0[0]+VB0[2]/2,my=VB0[1]+VB0[3]/2;
 const nx=Math.min(mx+VB0[2]/2,Math.max(mx-VB0[2]/2,cx)),ny=Math.min(my+VB0[3]/2,Math.max(my-VB0[3]/2,cy));return[nx-W/2,ny-H/2,W,H]}
function setVB(v){VB=clampVB(v);const p=$('#plan');if(!p)return;p.setAttribute('viewBox',VB.map(n=>n.toFixed(1)).join(' '));const k=Math.min(1,VB[2]/VB0[2]).toFixed(3);
 p.querySelectorAll('.pb').forEach(g=>g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${k})`));p.classList.toggle('zoomed',VB.some((n,i)=>Math.abs(n-VB0[i])>1));p.style.touchAction=VB[2]<VB0[2]-1?'none':'pan-y';
 const zi=$('#zin'),zo=$('#zout');if(zi)zi.disabled=VB[2]<=VB0[2]/4.5+1;if(zo)zo.disabled=VB[2]>=VB0[2]*1.15-1}
function flyVB(t,ms=520){cancelAnimationFrame(vbRaf);t=clampVB(t);if(RED())return setVB(t);const f=[...VB],t0=performance.now();
 const step=n=>{const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,3);setVB(f.map((a,i)=>a+(t[i]-a)*e));if(k<1)vbRaf=requestAnimationFrame(step)};vbRaf=requestAnimationFrame(step)}
const zoomAt=(v,f,px,py)=>[px-(px-v[0])*f,py-(py-v[1])*f,v[2]*f,v[3]*f];
function toSvg(v,cx,cy){const p=$('#plan'),r=p.getBoundingClientRect(),s=Math.max(v[2]/r.width,v[3]/r.height),ox=(r.width-v[2]/s)/2,oy=(r.height-v[3]/s)/2;return[v[0]+(cx-r.left-ox)*s,v[1]+(cy-r.top-oy)*s,s]}
function focusRoom(id){if(T3.st=='on')return T3.focus(id);const b=LAY[id];if(!b)return;const[cx,cy]=PP((b[0]+b[2])/2,(b[1]+b[3])/2,WH/2),w=Math.min(VB[2],VB0[2]*.6),h=w*VB0[3]/VB0[2],wide=innerWidth>1000;
 flyVB([cx-w*(wide?.4:.5),cy-h*(wide?.4:.5),w,h])}
const PZ={ps:new Map(),moved:0,c0:null,v0:null,d0:0,m0:null};
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('#plan')||e.button>0)return;cancelAnimationFrame(vbRaf);PZ.ps.set(e.pointerId,[e.clientX,e.clientY]);PZ.v0=[...VB];
 if(PZ.ps.size==1){PZ.moved=0;PZ.c0=[e.clientX,e.clientY]}
 else if(PZ.ps.size==2){const[a,b]=[...PZ.ps.values()];PZ.d0=Math.hypot(a[0]-b[0],a[1]-b[1])||1;PZ.m0=[(a[0]+b[0])/2,(a[1]+b[1])/2]}});
addEventListener('pointermove',e=>{if(!PZ.ps.has(e.pointerId))return;PZ.ps.set(e.pointerId,[e.clientX,e.clientY]);const p=$('#plan');if(!p)return;
 if(PZ.ps.size==1){const dx=e.clientX-PZ.c0[0],dy=e.clientY-PZ.c0[1];if(!PZ.moved&&Math.hypot(dx,dy)<6)return;
  if(!PZ.moved&&e.pointerType=='touch'&&PZ.v0[2]>=VB0[2]-1&&Math.abs(dy)>Math.abs(dx)){PZ.ps.delete(e.pointerId);return}
  PZ.moved=1;p.classList.add('drag');const s=toSvg(PZ.v0,0,0)[2];setVB([PZ.v0[0]-dx*s,PZ.v0[1]-dy*s,PZ.v0[2],PZ.v0[3]])}
 else if(PZ.ps.size==2){const[a,b]=[...PZ.ps.values()],f=PZ.d0/(Math.hypot(a[0]-b[0],a[1]-b[1])||1),[X,Y]=toSvg(PZ.v0,PZ.m0[0],PZ.m0[1]);PZ.moved=1;setVB(zoomAt(PZ.v0,f,X,Y))}});
const pzEnd=e=>{if(!PZ.ps.delete(e.pointerId))return;if(PZ.ps.size==1){PZ.v0=[...VB];PZ.c0=[...PZ.ps.values()][0]}if(!PZ.ps.size)$('#plan')?.classList.remove('drag')};
addEventListener('pointerup',pzEnd);addEventListener('pointercancel',pzEnd);
addEventListener('click',e=>{if(PZ.moved&&e.target.closest?.('#plan')){PZ.moved=0;e.stopImmediatePropagation();e.preventDefault()}},true);
document.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)||!e.target.closest?.('#plan'))return;e.preventDefault();cancelAnimationFrame(vbRaf);const[X,Y]=toSvg(VB,e.clientX,e.clientY);setVB(zoomAt(VB,Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.006),X,Y))},{passive:false});
document.addEventListener('dblclick',e=>{if(!e.target.closest?.('#plan')||e.target.closest('.pin,.rm'))return;const[X,Y]=toSvg(VB,e.clientX,e.clientY);flyVB(zoomAt(VB,.6,X,Y))});
function pinfo(){const r=room(S.pv);if(!r||!LAY[r.id])return'';
 const s=roomNow(r,liveCtx()),cbs=comboOf(r.id);
 return `<button class="pclose" data-act="pclose" aria-label="Close room details">×</button><h3>${esc(r.name)}</h3><p>${esc(r.kind)} · ${r.cap} seats · ${r.fac.map(f=>FS[f]).join(', ')}</p><div class="st ${s.res?'res':s.k}"><i></i>${s.t}</div>
 ${cbs.length?`<p style="margin:10px 0 4px;color:var(--ink)">Movable partition: also bookable as</p><div class="acts">${cbs.map(cb=>`<button class="btn wh sm" data-act="bookroom" data-v="${cb.id}" ${isOn(cb)?'':'disabled'}>${esc(cb.name)} · ${cb.cap}</button>`).join('')}</div>`:''}
 <div class="ctas" style="margin-top:14px;align-items:center"><button class="btn pri" data-act="bookroom" data-v="${r.id}" ${isOn(r)?'':'disabled'}>Book ${esc(r.short||r.name)}</button><span class="ty">${APP.price(r)}</span></div>`}
/* ---------- 3D floor plan: three.js on WebGL2. The SVG plan above is the fallback when WebGL2 or the library is unavailable. ---------- */
const T3={st:'',rooms:{},hov:null};
const P3=(x,y)=>[x-70,y-41];
const GLOW={free:'#2EE59D',busy:'#FF5A5F',res:'#FFC93C',off:'#B8BDC4'};
const WH3=7;
function load3D(){if(T3.st)return;let ok=false;
 try{const c=document.createElement('canvas'),g=c.getContext('webgl2');ok=!!g;g?.getExtension('WEBGL_lose_context')?.loseContext()}catch(e){}
 if(!ok){T3.st='off';return}
 T3.st='loading';const fail=()=>{if(T3.st=='loading'){T3.st='off';renderPlan()}};
 const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';
 s.onload=()=>{try{init3D();T3.st='on';renderPlan()}catch(e){console.warn('3D plan unavailable',e);T3.st='loading';fail()}};
 s.onerror=fail;document.head.append(s);setTimeout(fail,8000)}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
/* wall screens: a call or slides when the room is in use, the room name when free */
function drawTV(s,now){const g=s.ctx,W=320,H=180,F='Inter,system-ui,sans-serif';g.textAlign='center';
 if(s.mode=='busy'){const ph=(now/1000+s.off)%12;
  if(ph<6){g.fillStyle='#FFF7EE';g.fillRect(0,0,W,H);const sp=Math.floor(ph*.8)%4;
   [[8,8,'#FFD6A5','#2E3440'],[164,8,'#BDE0FE','#1F2A44'],[8,94,'#CDEAC0','#4A4E57'],[164,94,'#E4D4FF','#2F3B52']].forEach(([x,y,c,j],i)=>{
    g.fillStyle=c;rr(g,x,y,148,78,8);g.fill();if(i==sp){g.lineWidth=5;g.strokeStyle='#FF5D8F';g.stroke()}
    g.save();rr(g,x,y,148,78,8);g.clip();g.fillStyle=j;g.beginPath();g.ellipse(x+74,y+82,34,26,0,0,Math.PI*2);g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(x+66,y+56);g.lineTo(x+82,y+56);g.lineTo(x+74,y+70);g.fill();g.restore();
    g.fillStyle=['#F1C9A5','#B57E57','#D9A57A','#8C5A3C'][i];g.beginPath();g.arc(x+74,y+34,15,0,Math.PI*2);g.fill();
    g.fillStyle=['#3B2A20','#1C1A19','#5A4030','#1C1A19'][i];g.beginPath();g.arc(x+74,y+29,15.5,Math.PI,0);g.fill()});
  }else{const k=Math.min(1,(ph-6)/1.3),e=1-Math.pow(1-k,3);g.fillStyle='#FFFFFF';g.fillRect(0,0,W,H);
   g.fillStyle='#FF7A59';rr(g,22,18,150,18,5);g.fill();g.fillStyle='#FFD3C4';rr(g,22,44,90,10,4);g.fill();
   [[44,60,'#FF8FAB'],[92,96,'#FFC857'],[140,52,'#4CC9F0'],[188,120,'#7BD389'],[236,84,'#B892FF']].forEach(([x,h,c])=>{const hh=h*e;g.fillStyle=c;rr(g,x,166-hh,34,Math.max(hh,6),6);g.fill()})}
 }else if(s.mode=='free'){g.fillStyle='#FFF4E0';g.fillRect(0,0,W,H);g.fillStyle='#FFD6A5';g.beginPath();g.arc(286,22,62,0,Math.PI*2);g.fill();
  g.fillStyle='#BDE0FE';g.beginPath();g.arc(24,166,50,0,Math.PI*2);g.fill();g.fillStyle='#2FBF71';g.beginPath();g.arc(160,40,9,0,Math.PI*2);g.fill();
  g.fillStyle='#FF7A59';g.font=`700 54px ${F}`;g.fillText(s.r.short||s.r.name,160,112);g.fillStyle='#2F7D55';g.font=`600 26px ${F}`;g.fillText('Available',160,150);
 }else if(s.mode=='deco'){g.fillStyle='#F4F6FA';g.fillRect(0,0,W,H);g.fillStyle='#BDE0FE';g.beginPath();g.arc(286,22,62,0,Math.PI*2);g.fill();g.fillStyle='#2B3442';g.font=`700 44px ${F}`;g.fillText(s.r.name,160,104)
 }else{g.fillStyle='#EEF0F2';g.fillRect(0,0,W,H);g.fillStyle='#8A9099';g.font=`600 26px ${F}`;g.fillText('Under maintenance',160,100)}
 s.tex.needsUpdate=true}
function init3D(){const T=THREE,red=RED();if(T.ColorManagement)T.ColorManagement.legacyMode=false;
 const box=document.createElement('div');box.className='p3';
 box.innerHTML='<canvas role="img" aria-label="3D model of Level 13. Drag to rotate, scroll to zoom, tap a room for details."></canvas><div class="pins"></div>';
 const cv=box.querySelector('canvas'),pinsEl=box.querySelector('.pins');
 const gl=cv.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});
 const R=new T.WebGLRenderer({canvas:cv,context:gl,antialias:true,alpha:true});
 R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.setClearColor(0,0);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1.5,1,3000);
 sc.add(new T.HemisphereLight(0xfffaf0,0xb8a68c,.7));
 const sun=new T.DirectionalLight(0xfff2e2,.8);sun.position.set(70,150,95);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-95,right:95,top:80,bottom:-80,near:20,far:420});sun.shadow.bias=-.0004;sun.shadow.normalBias=.35;sc.add(sun);
 const fill=new T.DirectionalLight(0xe3ebff,.28);fill.position.set(-90,70,-50);sc.add(fill);
 const MC={},mat=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=new T.MeshStandardMaterial({color:c,roughness:.85,metalness:0,...o}))};
 const BG=new T.BoxGeometry(1,1,1),CYL=new T.CylinderGeometry(1,1,1,20);
 const blk=(par,x0,y0,x1,y1,z0,h,m,sh=true)=>{const me=new T.Mesh(BG,m),[a,b]=P3((x0+x1)/2,(y0+y1)/2);
  me.scale.set(Math.abs(x1-x0),h,Math.abs(y1-y0));me.position.set(a,z0+h/2,b);me.castShadow=sh;me.receiveShadow=true;par.add(me);return me};
 const cyl=(par,x,y,z0,h,r,m)=>{const me=new T.Mesh(CYL,m),[a,b]=P3(x,y);me.scale.set(r,h,r);me.position.set(a,z0+h/2,b);me.castShadow=true;me.receiveShadow=true;par.add(me);return me};
 const M={slab:mat('#FBF8F3'),wall:mat('#FFFFFF'),frost:mat('#FFFFFF',{transparent:true,opacity:.42,depthWrite:false}),part:mat('#D9B886',{transparent:true,opacity:.85}),
  glass:mat('#CFE4EA',{transparent:true,opacity:.2,depthWrite:false,roughness:.1,metalness:.1}),frame:mat('#A3B2B8',{roughness:.4,metalness:.5}),
  wood:mat('#B68A51'),top:mat('#D9AE76',{roughness:.6}),leg:mat('#6E5B48'),chair:mat('#3A414D',{roughness:.6}),seat:mat('#4B5361',{roughness:.7}),
  fab:mat('#CBBDA8'),fab2:mat('#B9A88F'),pot:mat('#B89A74'),leaf:mat('#7FAF8C'),leaf2:mat('#9CC7A6'),core:mat('#ECE7DF'),tv:mat('#2B2F36',{roughness:.45}),gold:mat('#C9A06A')};
 blk(sc,0,0,140,82,-3,3,M.slab,false);
 /* chairs face +Z in their own space; rot turns them toward the table */
 const chair=(par,x,y,rot)=>{const g=new T.Group(),[a,b]=P3(x,y);g.position.set(a,0,b);g.rotation.y=rot;
  const s=new T.Mesh(BG,M.seat);s.scale.set(2.3,.45,2.2);s.position.y=2.35;const bk=new T.Mesh(BG,M.chair);bk.scale.set(2.3,2.8,.35);bk.position.set(0,3.9,-1.05);
  const st=new T.Mesh(CYL,M.leg);st.scale.set(.18,2.1,.18);st.position.y=1.1;const ba=new T.Mesh(CYL,M.chair);ba.scale.set(1,.18,1);ba.position.y=.1;
  [s,bk,st,ba].forEach(m=>{m.castShadow=true;m.receiveShadow=true;g.add(m)});par.add(g)};
 const sofa=(par,x0,y0,x1,y1,side)=>{blk(par,x0,y0,x1,y1,0,1.9,M.fab);const t=1.1;
  if(side=='n')blk(par,x0,y0,x1,y0+t,1.9,1.9,M.fab2);if(side=='s')blk(par,x0,y1-t,x1,y1,1.9,1.9,M.fab2);
  if(side=='w')blk(par,x0,y0,x0+t,y1,1.9,1.9,M.fab2);if(side=='e')blk(par,x1-t,y0,x1,y1,1.9,1.9,M.fab2)};
 const plant=(x,y)=>{cyl(sc,x,y,0,1.9,.95,M.pot);const[a,b]=P3(x,y);[[0,3.6,0,1.9,M.leaf],[.7,4.6,.3,1.2,M.leaf2],[-.6,4.3,-.4,1.1,M.leaf2]].forEach(([dx,yy,dz,r,m])=>{const f=new T.Mesh(new T.IcosahedronGeometry(r,1),m);f.position.set(a+dx,yy,b+dz);f.castShadow=true;sc.add(f)})};
 /* rooms */
 const glowTex=hz=>{const c=document.createElement('canvas');c.width=hz?64:8;c.height=hz?8:64;const x=c.getContext('2d'),g=hz?x.createLinearGradient(0,0,64,0):x.createLinearGradient(0,0,0,64);
  [[0,0],[.3,.35],[.46,.95],[.5,1],[.54,.95],[.7,.35],[1,0]].forEach(([p,a])=>g.addColorStop(p,`rgba(255,255,255,${a})`));x.fillStyle=g;x.fillRect(0,0,c.width,c.height);return new T.CanvasTexture(c)};
 const gtV=glowTex(0),gtH=glowTex(1);
 const ents=Object.entries({...LAY,...DLAY}),groups=[];
 ents.forEach(([id,bb],i)=>{const deco=!!DECO[id],r=deco?DECO[id]:room(id);if(!r)return;const[x0,y0,x1,y1]=bb,g=new T.Group();sc.add(g);if(!deco){g.userData.id=id;groups.push(g)}
  const fm=new T.MeshStandardMaterial({color:'#EFE6D9',roughness:.9});blk(g,x0+.25,y0+.25,x1-.25,y1-.25,0,.3,fm,false);
  blk(g,x0,y0,x1,y0+.5,0,WH3,OPY[id]?M.part:M.wall);
  if(OPW[id])blk(g,x0,y0+.5,x0+.6,y1,0,WH3,M.part,false);else blk(g,x0,y0+.5,x0+.4,y1,0,WH3,M.frost,false);
  const nbX=ents.some(([k,c])=>k!=id&&Math.abs(c[0]-x1)<.01&&c[1]<y1&&c[3]>y0),nbY=ents.some(([k,c])=>k!=id&&Math.abs(c[1]-y1)<.01&&c[0]<x1&&c[2]>x0);
  if(!nbX){blk(g,x1-.3,y0,x1,y1,0,WH3,M.glass,false);blk(g,x1-.45,y0,x1+.1,y1,WH3,.35,M.frame,false)}
  if(!nbY){blk(g,x0,y1-.3,x1,y1,0,WH3,M.glass,false);blk(g,x0,y1-.45,x1,y1+.1,WH3,.35,M.frame,false)}
  const w=x1-x0,d=y1-y0,ax=w>=d,mx=(x0+x1)/2,my=(y0+y1)/2,seats=[];
  if(r.kind=='VIP lounge'){sofa(g,x0+3,y0+3,x1-4,y0+7,'n');sofa(g,x0+3,y0+7,x0+7,y1-5,'w');blk(g,x0+12,y0+12,x1-11,y1-10,0,1.6,M.top);
   sofa(g,x0+12,y1-7,x0+17,y1-3,'s');sofa(g,x1-10,y1-9,x1-5,y1-4,'e');
   [[x0+8,y0+5.8,0],[x0+15,y0+5.8,0],[x0+5.8,y0+14,Math.PI/2],[x0+14.5,y1-5.4,Math.PI],[x1-7.4,y1-6.5,-Math.PI/2]].forEach(([x,y,rot])=>seats.push({x,y,rot,dy:-.55}))}
  else{const mg=Math.max(w,d)<16?2.5:5,L=Math.max(w,d)-2*mg,D=Math.max(4,Math.min(8,Math.min(w,d)-12));
   const n=Math.max(1,Math.min(Math.ceil(r.cap/2),Math.floor(L/2.6))),nn=Math.max(0,Math.min(n,r.cap-n));
   const tx0=ax?x0+mg:mx-D/2,tx1=ax?x1-mg:mx+D/2,ty0=ax?my-D/2:y0+mg,ty1=ax?my+D/2:y1-mg;
   blk(g,tx0,ty0,tx1,ty1,3.4,.45,M.top);
   (ax?[tx0+1.4,tx1-1.4]:[ty0+1.4,ty1-1.4]).forEach(p=>ax?blk(g,p-.35,ty0+1,p+.35,ty1-1,0,3.4,M.leg):blk(g,tx0+1,p-.35,tx1-1,p+.35,0,3.4,M.leg));
   for(let k=0;k<n;k++){const t=(k+.5)*L/n;
    const f=ax?{x:tx0+t,y:ty0-2.6,rot:0}:{x:tx0-2.6,y:ty0+t,rot:Math.PI/2};chair(g,f.x,f.y,f.rot);seats.push({...f,dy:0});
    if(k<nn){const q=ax?{x:tx0+t,y:ty1+2.6,rot:Math.PI}:{x:tx1+2.6,y:ty0+t,rot:-Math.PI/2};chair(g,q.x,q.y,q.rot);seats.push({...q,dy:0})}}}
  let scr=null;
  if(r.fac.includes('tv')||r.fac.includes('vc')){const c2=document.createElement('canvas');c2.width=320;c2.height=180;const tex=new T.CanvasTexture(c2);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
   const sg=new T.Group(),fr=new T.Mesh(BG,M.tv);fr.scale.set(8.7,5,.3);sg.add(fr);
   const pl=new T.Mesh(new T.PlaneGeometry(8.2,4.6),new T.MeshBasicMaterial({map:tex,toneMapped:false}));pl.position.z=.17;sg.add(pl);
   if(ax){const[a,b]=P3(x0+.8,my);sg.position.set(a,4.5,b);sg.rotation.y=Math.PI/2}else{const[a,b]=P3(mx,y0+.8);sg.position.set(a,4.5,b)}
   g.add(sg);scr={ctx:c2.getContext('2d'),tex,mode:'',off:i*1.7,r}}
  const lit=new T.Mesh(new T.PlaneGeometry(w-1,d-1),new T.MeshBasicMaterial({color:0xffc27a,transparent:true,opacity:.18,depthWrite:false}));
  lit.rotation.x=-Math.PI/2;const[la,lb]=P3(mx,my);lit.position.set(la,.33,lb);lit.visible=false;g.add(lit);
  const gmk=tx=>new T.MeshBasicMaterial({map:tx,color:0x2EE59D,transparent:true,opacity:0,depthWrite:false,depthTest:false,toneMapped:false}),gm=[gmk(gtV),gmk(gtH)],glow=new T.Group(),GW=3.4;
  [[x0,y0,x1,y0],[x0,y1,x1,y1],[x0,y0,x0,y1],[x1,y0,x1,y1]].forEach(([a,b,c,d])=>{const hz=b==d,len=Math.hypot(c-a,d-b)+GW*.5;
   const m=new T.Mesh(new T.PlaneGeometry(hz?len:GW,hz?GW:len),hz?gm[0]:gm[1]);m.rotation.x=-Math.PI/2;const[px,pz]=P3((a+c)/2,(b+d)/2);m.position.set(px,WH3+.5,pz);m.renderOrder=10;glow.add(m)});
  glow.visible=false;g.add(glow);
  const dyn=new T.Group();g.add(dyn);
  const pin=document.createElement(deco?'span':'button');pin.className=deco?'pin3 deco':'pin3';if(!deco){pin.dataset.act='plan';pin.dataset.v=id}pin.innerHTML=deco?esc(r.name):`<i></i>${esc(r.short||r.name)}`;pinsEl.append(pin);
  if(deco&&scr){scr.mode='deco';drawTV(scr,0)}
  T3.rooms[id]={g,fm,dyn,lit,scr,seats,pin,glow,gm,deco,key:'',i,pos:new T.Vector3(la,WH3+4,lb)}});
 /* the rest of the floor */
 blk(sc,131,0,140,26,0,WH3,M.core);
 [[39,35,49,46],[89,35,96,52]].forEach(([a,b,c,d])=>{blk(sc,a,b,c,d,0,WH3,M.glass,false);[[a,b,c,b+.4],[a,d-.4,c,d],[a,b,a+.4,d],[c-.4,b,c,d]].forEach(e=>blk(sc,...e,WH3,.35,M.frame,false));blk(sc,a+2,b+2,c-2,b+4.5,0,2.4,M.fab)});
 blk(sc,40,49,48,53,0,3.6,M.top);blk(sc,40,53,48,53.4,0,3.6,M.wood);
 sofa(sc,2,37,14,41,'n');sofa(sc,2,41,6,50,'w');blk(sc,21,37,31,40,3.6,.4,M.top);blk(sc,25.6,38,26.4,39,0,3.6,M.leg);
 [[12,57],[12,68],[22,62]].forEach(([x,y])=>{cyl(sc,x,y,3.2,.35,2.1,M.top);cyl(sc,x,y,0,3.2,.25,M.leg);[[0,-3.4],[0,3.4],[-3.4,0],[3.4,0]].forEach(([dx,dy])=>cyl(sc,x+dx,y+dy,0,2.3,.85,M.seat))});
 sofa(sc,28,46,33,62,'e');blk(sc,24,80.6,33,82,0,.12,M.gold,false);
 [[35,37],[1.5,73],[85,63],[138,37]].forEach(([x,y])=>plant(x,y));
 /* people: seated, business dress, facing +Z (the table) */
 const PG={torso:new T.CapsuleGeometry(.95,1.1,4,12),arm:new T.CapsuleGeometry(.32,1.6,3,10),head:new T.SphereGeometry(.9,22,16),
  hair:new T.SphereGeometry(.96,22,12,0,Math.PI*2,0,Math.PI*.55),hand:new T.SphereGeometry(.3,10,8),neck:new T.CylinderGeometry(.33,.37,.6,12)};
 const JACK=['#1F2A44','#2E3440','#3B4252','#4A4E57','#23272E','#5B6068','#2F3B52','#3D3A36'],SHIRT=['#FFFFFF','#DCE8F5','#F3F1EC','#E6ECF2'],
  TIE=['#7A1F2B','#1F3A5F','#3E4A3D','#5B2A4A','#8A6436'],SKIN=['#F1C9A5','#D9A57A','#B57E57','#8C5A3C','#E8BE96'],HAIR=['#1C1A19','#3B2A20','#5A4030','#2A2522','#141312'];
 const person=seed=>{const q=k=>(seed*7919+k*104729)%997,pk=(a,k)=>a[q(k)%a.length],g=new T.Group();
  const jm=mat(pk(JACK,1),{roughness:.75}),sk=mat(pk(SKIN,2),{roughness:.65}),tr=mat('#2A2D33',{roughness:.8}),hm=mat(pk(HAIR,3),{roughness:.55}),lg=q(4)%3==0,tie=!lg&&q(5)%5<3;
  const add=(geo,m,x,y,z,sx=1,sy=1,sz=1)=>{const me=new T.Mesh(geo,m);me.position.set(x,y,z);me.scale.set(sx,sy,sz);me.castShadow=true;g.add(me);return me};
  [-.52,.52].forEach(x=>{add(BG,tr,x,2.95,.8,.86,.8,2.3);add(BG,tr,x,1.55,1.8,.74,2.5,.74);add(BG,mat('#121315'),x,.22,2.05,.78,.42,1.25)});
  add(PG.torso,jm,0,4.45,-.35,1.06,1,.68);
  add(BG,mat(pk(SHIRT,6),{roughness:.6}),0,5.25,.28,.72,1.05,.12);
  if(tie)add(BG,mat(pk(TIE,7),{roughness:.5}),0,4.95,.36,.24,1.15,.1);
  if(lg)add(BG,mat(pk(SHIRT,8)),0,5.45,.3,.9,.35,.1);
  [-1,1].forEach(s=>{const a=add(PG.arm,jm,s*1.22,4.55,.45);a.rotation.x=-1.05;a.rotation.z=s*.1;add(PG.hand,sk,s*1.05,3.98,1.75)});
  add(PG.neck,sk,0,5.95,-.3);const hd=add(PG.head,sk,0,6.8,-.25,.93,1.06,.97);
  const hr=add(PG.hair,hm,0,6.9,-.32);hr.rotation.x=-.38;
  if(lg)add(BG,hm,0,6.15,-.95,1.75,1.9,.5);
  return g};
 /* camera */
 const C=T3.C={az:.72,el:.66,R:258,tAz:.72,tEl:.66,tR:258,base:.72,tgt:new T.Vector3(0,0,2),tT:new T.Vector3(0,0,2),last:-1e9};
 const clampR=v=>Math.min(330,Math.max(62,v)),ray=new T.Raycaster(),ndc=new T.Vector2(),ground=new T.Plane(new T.Vector3(0,1,0),0),gp=new T.Vector3();
 const aim=e=>{const b=cv.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(ndc,cam)};
 const pick=e=>{aim(e);const h=ray.intersectObjects(groups,true)[0];let o=h?.object;while(o&&!o.userData.id)o=o.parent;return o?.userData.id||null};
 const groundAt=e=>{aim(e);return ray.ray.intersectPlane(ground,gp)?gp.clone():null};
 const keepIn=()=>{C.tT.x=Math.max(-70,Math.min(70,C.tT.x));C.tT.z=Math.max(-41,Math.min(41,C.tT.z))};
 T3.zoom=f=>{C.tR=clampR(C.tR*f);C.last=performance.now()};
 T3.reset=()=>{C.tT.set(0,0,2);C.tR=258;C.tAz=C.base=.72;C.tEl=.66;C.last=performance.now()};
 T3.top=false;T3.gl=0;
 T3.setTop=on=>{T3.top=on;T3.usedTop=true;document.querySelectorAll('.ztop').forEach(b=>b.classList.add('used'));const k=Math.round(C.tAz/(2*Math.PI))*2*Math.PI;C.last=performance.now();
  if(on){C.tAz=k;C.tEl=1.5;C.tR=240;C.tT.set(0,0,0)}else{C.tAz=C.base=k+.72;C.tEl=.66;C.tR=258;C.tT.set(0,0,2)}
  cv.style.touchAction=on?'none':'pan-y';document.querySelectorAll('[data-act=ztop]').forEach(b=>b.setAttribute('aria-pressed',on))};
 T3.focus=id=>{const o=T3.rooms[id];if(!o)return;C.tT.set(o.pos.x,1.5,o.pos.z);C.tR=Math.min(C.tR,118);C.base=C.tAz;C.last=performance.now()};
 const PT=new Map();let moved=0,sx=0,sy=0,az0=0,el0=0,tx0=0,tz0=0,d0=1,r0=258,hovRaf=0;
 cv.addEventListener('pointerdown',e=>{PT.set(e.pointerId,[e.clientX,e.clientY]);C.last=performance.now();
  if(PT.size==1){moved=0;sx=e.clientX;sy=e.clientY;az0=C.tAz;el0=C.tEl;tx0=C.tT.x;tz0=C.tT.z}else if(PT.size==2){const[a,b]=[...PT.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1])||1;r0=C.tR}});
 cv.addEventListener('pointermove',e=>{
  if(!PT.has(e.pointerId)){if(e.pointerType=='mouse'&&!hovRaf)hovRaf=requestAnimationFrame(()=>{hovRaf=0;const id=pick(e);if(id!=T3.hov){T3.hov=id;cv.classList.toggle('hov',!!id);paint3D()}});return}
  PT.set(e.pointerId,[e.clientX,e.clientY]);C.last=performance.now();
  if(PT.size==1){const dx=e.clientX-sx,dy=e.clientY-sy;if(!moved&&Math.hypot(dx,dy)<6)return;
   if(!moved){moved=1;try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.classList.add('drag')}
   if(T3.top){const k=2*C.R*Math.tan(cam.fov*Math.PI/360)/(cv.clientHeight||1);C.tT.x=tx0-dx*k;C.tT.z=tz0-dy*k;keepIn()}
   else{C.tAz=az0-dx*.007;C.tEl=Math.max(.32,Math.min(1.25,el0+dy*.005))}}
  else if(PT.size==2){moved=1;const[a,b]=[...PT.values()];C.tR=clampR(r0*d0/(Math.hypot(a[0]-b[0],a[1]-b[1])||1))}});
 const up=e=>{if(!PT.delete(e.pointerId))return;cv.classList.remove('drag');C.base=C.tAz;C.last=performance.now();
  if(!PT.size&&!moved&&e.type=='pointerup'){const id=pick(e);if(id)H.plan(id);else if(S.pv){S.pv=null;renderPlan()}}};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('pointerleave',()=>{if(T3.hov){T3.hov=null;cv.classList.remove('hov');paint3D()}});
 cv.addEventListener('wheel',e=>{e.preventDefault();C.last=performance.now();const nR=clampR(C.tR*Math.exp(Math.max(-80,Math.min(80,e.deltaY))*.0017));
  if(nR<C.tR){const p=groundAt(e);if(p){C.tT.lerp(p,(1-nR/C.tR)*.9);keepIn()}}C.tR=nR},{passive:false});
 cv.addEventListener('dblclick',e=>{const p=groundAt(e);if(p){C.tT.lerp(p,.5);keepIn()}C.tR=clampR(C.tR*.6);C.last=performance.now()});
 /* render loop: runs only while the model is on screen */
 const v=new T.Vector3();let t0=0,lastTV=0;
 const frame=now=>{T3.raf=0;if(!box.isConnected||!T3.vis)return;T3.raf=requestAnimationFrame(frame);if(!t0)t0=now;
  if(!red&&!T3.top&&now-C.last>4000)C.tAz=C.base+Math.sin(now*.00017)*.2;
  T3.gl+=((T3.top&&C.el>1.3?1:0)-T3.gl)*.12;
  C.az+=(C.tAz-C.az)*.07;C.el+=(C.tEl-C.el)*.08;C.R+=(C.tR-C.R)*.1;C.tgt.lerp(C.tT,.08);
  const ce=Math.cos(C.el);cam.position.set(C.tgt.x+Math.sin(C.az)*ce*C.R,C.tgt.y+Math.sin(C.el)*C.R,C.tgt.z+Math.cos(C.az)*ce*C.R);cam.lookAt(C.tgt);
  const busyTV=!red&&now-lastTV>120;if(busyTV)lastTV=now;
  Object.values(T3.rooms).forEach(o=>{
   if(!red){const k=Math.min(1,Math.max(0,(now-t0-150-o.i*70)/750));o.g.position.y=28*Math.pow(1-k,3)}
   o.glow.visible=!o.deco&&T3.gl>.02;if(o.glow.visible){const op=T3.gl*(red?.85:.68+.24*Math.sin(now*.0032+o.i*.9));o.gm[0].opacity=o.gm[1].opacity=op}
   if(o.lit.visible)o.lit.material.opacity=red?.2:.14+.1*Math.sin(now*.002+o.i);
   if(busyTV&&o.scr?.mode=='busy')drawTV(o.scr,now)});
  R.render(sc,cam);
  const W=box.clientWidth,Hh=box.clientHeight;
  Object.values(T3.rooms).forEach(o=>{v.copy(o.pos);v.y+=o.g.position.y;v.project(cam);const x=(v.x+1)/2*W,y=(1-v.y)/2*Hh,on=v.z<1&&x>-30&&x<W+30&&y>10&&y<Hh+20;
   o.pin.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,calc(-100% - 12px))`;o.pin.style.visibility=on?'visible':'hidden'})};
 T3.start=()=>{if(!T3.raf&&T3.vis)T3.raf=requestAnimationFrame(frame)};
 const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
 new ResizeObserver(()=>{size();T3.start()}).observe(box);
 new IntersectionObserver(es=>{T3.vis=es[0].isIntersecting;T3.start()}).observe(box);
 T3.box=box;T3.person=person;T3.cv=cv;
 document.fonts?.ready.then(()=>Object.values(T3.rooms).forEach(o=>o.scr&&drawTV(o.scr,performance.now())))}
function paint3D(){Object.entries(T3.rooms).forEach(([id,o])=>{if(o.deco)return;const r=room(id);o.fm.color.set(!isOn(r)?'#E2DFDA':S.pv==id?'#EBC995':T3.hov==id?'#F5E2C5':'#EFE6D9')})}
function update3D(){const c=liveCtx();
 Object.entries(T3.rooms).forEach(([id,o])=>{if(o.deco)return;const r=room(id),st=roomNow(r,c),key=st.k+':'+(st.pax||0);
  if(o.key!=key){o.key=key;o.dyn.clear();o.lit.visible=st.k=='busy';
   if(st.k=='busy'){const n=Math.min(st.pax||Math.ceil(r.cap*.6),o.seats.length);
    for(let i=0;i<n;i++){const s=o.seats[i],p=T3.person(i*13+o.i*7+3),[a,b]=P3(s.x,s.y);p.position.set(a,s.dy,b);p.rotation.y=s.rot;o.dyn.add(p)}}
   if(o.scr){o.scr.mode=st.k;drawTV(o.scr,performance.now())}}
  o.pin.className=`pin3 ${st.k}${st.res?' res':''}${S.pv==id?' sel':''}`;o.pin.firstChild.style.background=STC[st.res?'res':st.k];
  const gc=GLOW[st.res?'res':st.k];o.gm.forEach(m=>m.color.set(gc));o.pin.setAttribute('aria-label',`${r.name}, ${r.cap} seats, ${st.t}`)});
 paint3D()}
let planFirst=true;
function renderPlan(){const w=$('#planwrap');if(!w)return;
 if(T3.st=='on'){if(T3.box.parentNode!==w){w.innerHTML='';w.append(T3.box)}w.closest('.planbox')?.classList.add('is3d');update3D();T3.start()}
 else if(T3.st=='loading'){if(!w.querySelector('.p3'))w.innerHTML='<div class="p3 wait" aria-hidden="true"></div>'}
 else{w.innerHTML=planSvg();setVB(VB);if(!planFirst)w.classList.add('still');planFirst=false}
 const pi=$('#pinfo');pi.innerHTML=pinfo();pi.hidden=!pi.innerHTML}
