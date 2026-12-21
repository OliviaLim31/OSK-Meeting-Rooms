/* OSK Meeting Rooms: home with the floor plan, availability board, my bookings, extend and cancel, routing */

/* ---------- home ---------- */
function vBook(){
 if(!S.date||shut(S.date))S.date=firstOpen();
 const ph=PHYS(),on=ph.filter(r=>r.on),c=liveCtx(),free=on.filter(r=>roomNow(r,c).k=='free').length,caps=ROOMS.filter(isOn).map(r=>r.cap),rates=ROOMS.filter(isOn).map(r=>r.rate);
 const o=APP.page({ph,caps,rates}),mq=o.mq.map(t=>`<span>${t}</span><em>•</em>`).join('');
 $('#view').innerHTML=`<section class="vh">${sky()}<div class="vin"><div class="copy">${o.copy}</div>
  <div class="planbox"><div class="pcap"><span class="live"><i></i>${free} of ${on.length} rooms free · ${c.label}</span><span class="legend" style="margin:0"><span class="st free"><i></i>Free</span><span class="st busy"><i></i>In use</span><span class="st res"><i></i>Reserved</span><span class="st off"><i></i>Maintenance</span><span class="st op"><i></i>Movable partition</span><span style="color:var(--mute)">· Drag to turn, scroll to zoom, press T for top view</span></span></div><div id="planwrap"></div><div class="zoom" role="group" aria-label="Floor plan view"><button class="ztop${T3.usedTop?' used':''}" data-act="ztop" aria-pressed="${!!T3.top}" aria-label="Top view" title="Top view (press T)">Top</button><button id="zin" data-act="zin" aria-label="Zoom in" title="Zoom in (or scroll, or pinch)">+</button><button id="zout" data-act="zout" aria-label="Zoom out" title="Zoom out">−</button><button data-act="zreset" aria-label="Reset view" title="Reset view"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/></svg></button></div><div class="pinfo" id="pinfo"></div></div></div></section>
 <div class="marq" aria-hidden="true"><div>${mq+mq}</div></div>
 <div class="stats"><div><b>${ph.length}</b><span>meeting rooms</span></div><div><b>${Math.min(...caps)}–${Math.max(...caps)}</b><span>seats per room</span></div>${o.stat}<div><b>${hm(SET.open*60)}–${hm(SET.close*60)}</b><span>${SET.weekends?'every day':'Monday to Friday'}</span></div></div>
 ${o.main}
 <section class="band2">${o.info}
  <div class="locb"><div><h3>Address</h3><p>Level 13, Plaza OSK<br>Jalan Ampang, 50450 Kuala Lumpur</p></div>
   <div><h3>Getting here</h3><p>Opposite Ampang Park, a two-minute walk from Ampang Park LRT and MRT.</p></div>
   <div><h3>On arrival</h3><p>${o.arrive}</p></div></div></section>
 ${o.after||''}`;
 load3D();planFirst=true;renderPlan();APP.drawn?.();renderHomeAvail();spyNav()}
const navOn=h=>document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+h));
const avSec=()=>$('#havail')?.closest('section');
/* the nav follows the scroll: once the board's top passes the middle of the screen, Room availability is lit */
let spyRaf=0;const spyNav=()=>{const sec=avSec(),hs=APP.home;if(!sec||!hs||spyLock>performance.now())return;navOn(sec.getBoundingClientRect().top<=innerHeight*.5?hs[1]:hs[0])};
let spyLock=0;addEventListener('scroll',()=>{if(!spyRaf)spyRaf=requestAnimationFrame(()=>{spyRaf=0;spyNav()})},{passive:true});
const goHome=(h,sm)=>{navOn(h);if(sm)spyLock=performance.now()+900;h==APP.home[0]?scrollTo({top:0,behavior:sm?'smooth':'auto'}):avSec()?.scrollIntoView({behavior:sm?'smooth':'auto',block:'start'})};

/* ---------- availability board ---------- */
function renderHomeAvail(){const el=$('#havail');if(!el)return;if(!AV.date||shut(AV.date))AV.date=firstOpen();
 el.innerHTML=`<div class="shd" style="margin-bottom:18px"><div><h2>Room availability</h2><p>All ${PHYS().length} rooms on Level 13${APP.board.home}.</p></div></div>
 ${dateStrip(AV.date,'hdate')}<div class="legend" style="margin:14px 0"><span><span class="lg"></span>Free</span>${APP.board.legend}</div>
 <p class="qb">Click or drag across empty boxes to select a time, then press Book this time</p><div class="selbar"><div class="selact"><span class="selinfo">No time selected yet</span><button class="pclose" style="position:static;width:32px;height:32px" data-act="selClear" aria-label="Clear selection">×</button><button class="btn pri" data-act="bookSel" disabled>Book this time</button></div></div><div class="tlwrap">${timeline(AV.date,false,AVF)}</div>`}
/* select first, book second: click a box (and another in the same row) or drag to select; "Book this time" confirms */
const SEL={rid:null},DG={on:0,sup:0};
const selCells=row=>[...row.children].filter(x=>x.classList.contains('c'));
function selDraw(){document.querySelectorAll('.dsel').forEach(e=>e.remove());const info=$('.selinfo'),btn=$('[data-act=bookSel]'),o=SET.open*60;
 if(!SEL.rid||!SEL.row?.isConnected){SEL.rid=null;if(info)info.textContent='No time selected yet';if(btn)btn.disabled=true;$('.selact')?.classList.remove('on');return}
 const a=Math.min(SEL.i0,SEL.i1),b=Math.max(SEL.i0,SEL.i1),n=SEL.cells.length,t=`${hm(o+a*30)}–${hm(o+(b+1)*30)}`,d=durTxt((b-a+1)*30),el=document.createElement('div');
 el.className='dsel';el.style.left=`calc(${(a/n*100).toFixed(3)}% + 2px)`;el.style.width=`calc(${((b-a+1)/n*100).toFixed(3)}% - 4px)`;el.textContent=`${t} · ${d}`;SEL.row.append(el);
 if(info)info.innerHTML=`<b>${esc(room(SEL.rid).name)}</b> · ${fmtS(AV.date)}, ${t} · ${d}`;if(btn)btn.disabled=false;$('.selact')?.classList.add('on')}
function selTo(i){const st=Math.sign(i-SEL.i0);let j=SEL.i0;while(j!=i&&SEL.cells[j+st]?.tagName=='BUTTON'&&(Math.abs(j+st-SEL.i0)+1)*30<=SET.maxDur)j+=st;SEL.i1=j;selDraw()}
function selStart(c){const row=c.parentElement,cells=selCells(row),i=cells.indexOf(c);Object.assign(SEL,{rid:c.dataset.v.split('|')[0],row,cells,i0:i,i1:i})}
function selPick(c){const row=c.parentElement,i=selCells(row).indexOf(c);
 if(SEL.rid&&SEL.row===row&&row.isConnected&&(i<Math.min(SEL.i0,SEL.i1)||i>Math.max(SEL.i0,SEL.i1)))return selTo(i);
 selStart(c);selDraw()}
function selClear(){SEL.rid=null;selDraw()}
function selBook(){if(!SEL.rid||!SEL.row?.isConnected)return selClear();const a=Math.min(SEL.i0,SEL.i1),b=Math.max(SEL.i0,SEL.i1),rid=SEL.rid;selClear();APP.pick(rid,SET.open*60+a*30,(b-a+1)*30)}
document.addEventListener('pointerdown',e=>{const c=e.target.closest?.('button.c[data-act=avslot]');if(!c||e.pointerType=='touch'||e.button)return;e.preventDefault();Object.assign(DG,{on:1,moved:0,x0:e.clientX,c})});
addEventListener('pointermove',e=>{if(!DG.on)return;if(!DG.moved&&Math.abs(e.clientX-DG.x0)<6)return;
 if(!DG.moved){DG.moved=1;selStart(DG.c)}const r=SEL.row.getBoundingClientRect(),n=SEL.cells.length;selTo(Math.max(0,Math.min(n-1,Math.floor((e.clientX-r.left)/r.width*n))))});
addEventListener('pointerup',()=>{if(!DG.on)return;DG.on=0;DG.sup=1;setTimeout(()=>DG.sup=0,0);if(!DG.moved)selPick(DG.c)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&SEL.rid&&modalEl.hidden)selClear()});
addEventListener('click',e=>{if(DG.sup){DG.sup=0;e.stopImmediatePropagation();e.preventDefault()}},true);

/* room search dropdown: on the availability board it filters the rows, in booking step 1 it picks the room */
let AVF=null;const RS={inp:null,ctx:'',items:[],act:0};
const ICS='<svg class="rsic" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>';
function roomSearch(ctx,sel){const r=sel&&room(sel);
 return `<span class="rsx" data-ctx="${ctx}">${ICS}<input class="rsi" type="text" value="${r?esc(r.name):''}" data-sel="${r?esc(r.name):''}" placeholder="${ctx=='board'?'Search':'Search rooms'}" aria-label="Search rooms" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="rspanel">${r?`<button class="rsclr" data-act="rsclear" data-v="${ctx}" aria-label="Show all rooms">×</button>`:'<svg class="rsic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'}</span>`}
function rsPanel(){let p=$('#rspanel');if(!p){p=document.createElement('div');p.id='rspanel';p.className='rsp';p.setAttribute('role','listbox');p.hidden=true;document.body.append(p);
 p.addEventListener('mousedown',e=>{e.preventDefault();const o=e.target.closest('.rso');if(o&&!o.classList.contains('dis'))rsChoose(o.dataset.id)})}return p}
function rsPlace(){const p=rsPanel();if(!RS.inp?.isConnected)return rsClose();const r=RS.inp.closest('.rsx').getBoundingClientRect(),w=Math.max(r.width,260),below=innerHeight-r.bottom>220;
 p.style.width=w+'px';p.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';p.style.top=below?r.bottom+6+'px':'';p.style.bottom=below?'':innerHeight-r.top+6+'px'}
function rsRender(){const p=rsPanel(),i=RS.inp,q=(i.value===i.dataset.sel?'':i.value).trim().toLowerCase(),bk=RS.ctx=='bk';
 RS.items=(!bk&&!q?[{id:'',name:'All rooms',sub:PHYS().length+' rooms'}]:[]).concat(ROOMS.filter(r=>!q||[r.name,r.short,r.kind,r.cap+' seats',r.cap+' pax'].join(' ').toLowerCase().includes(q)).map(r=>({id:r.id,name:r.name,sub:`${r.cap} seats · ${r.kind}${isOn(r)?'':' · maintenance'}`,dis:bk&&!isOn(r)})));
 RS.act=Math.max(0,Math.min(RS.act,RS.items.length-1));
 p.innerHTML=RS.items.map((o,k)=>`<div class="rso${k==RS.act?' on':''}${o.dis?' dis':''}" role="option" aria-selected="${k==RS.act}" data-id="${o.id}"><b>${esc(o.name)}</b><small>${esc(o.sub)}</small></div>`).join('')||'<div class="rsn">No room matches</div>';
 p.hidden=false;rsPlace();p.querySelector('.rso.on')?.scrollIntoView({block:'nearest'})}
function rsClose(){const p=$('#rspanel');if(p)p.hidden=true;RS.inp?.setAttribute('aria-expanded','false');RS.inp=null}
function rsChoose(id){const ctx=RS.ctx,i=RS.inp;rsClose();i?.blur();
 if(ctx=='board'){AVF=id||null;selClear();renderHomeAvail();if(location.hash.includes('availability')&&!$('#havail'))vAvail();return}
 if(id&&isOn(room(id)))H.room(id)}
document.addEventListener('focusin',e=>{if(e.target.matches?.('.rsi')){RS.inp=e.target;RS.ctx=e.target.closest('.rsx').dataset.ctx;RS.act=0;e.target.select();e.target.setAttribute('aria-expanded','true');rsRender()}});
document.addEventListener('focusout',e=>{if(e.target.matches?.('.rsi'))setTimeout(()=>{if(RS.inp===e.target&&document.activeElement!==e.target){e.target.value=e.target.dataset.sel;rsClose()}},120)});
document.addEventListener('input',e=>{if(e.target===RS.inp){RS.act=0;rsRender()}});
document.addEventListener('keydown',e=>{if(e.target!==RS.inp)return;const n=RS.items.length;
 if(e.key=='ArrowDown'||e.key=='ArrowUp'){e.preventDefault();RS.act=(RS.act+(e.key=='ArrowDown'?1:-1)+n)%Math.max(n,1);rsRender()}
 else if(e.key=='Enter'){e.preventDefault();const o=RS.items[RS.act];if(o&&!o.dis)rsChoose(o.id)}
 else if(e.key=='Escape'){e.stopPropagation();e.target.value=e.target.dataset.sel;e.target.blur()}},true);
addEventListener('scroll',()=>{if(RS.inp)rsPlace()},{passive:true,capture:true});addEventListener('resize',()=>{if(RS.inp)rsPlace()});

/* ---------- availability page & my bookings ---------- */
const AV={date:null};let MT='up';
function vAvail(){if(!AV.date||shut(AV.date))AV.date=S.date&&!shut(S.date)?S.date:firstOpen();
 $('#view').innerHTML=`<section class="hero slim"><div class="in"><div><h1>Room availability</h1><p>All ${PHYS().length} rooms on Level 13 at a glance${APP.board.page}.</p></div></div></section>
 <div class="wrap">${dateStrip(AV.date,'avdate')}<div class="legend" style="margin:14px 0"><span><span class="lg"></span>Free</span>${APP.board.legend}</div>
 <p class="qb">Click or drag across empty boxes to select a time, then press Book this time</p><div class="selbar"><div class="selact"><span class="selinfo">No time selected yet</span><button class="pclose" style="position:static;width:32px;height:32px" data-act="selClear" aria-label="Clear selection">×</button><button class="btn pri" data-act="bookSel" disabled>Book this time</button></div></div>
 <div class="tlwrap">${timeline(AV.date,false,AVF)}</div></div>`}
function bCard(b,actions){const d=parse(b.date),r=room(b.room),nm=nowMin(),live=b.date==tISO&&b.start<=nm&&b.end>nm&&ACT.includes(b.status),e0=b.end0??b.end;
 return `<article class="bcard"><div class="dd"><small>${DOW[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></div>
 <div><h3>${esc(b.title)}</h3><p>${esc(r?.name)} · ${hm(b.start)}–${hm(b.end)} · ${b.pax} pax${b.end>e0?` <span class="xt">· extended +${b.end-e0} min</span>`:''}${APP.cardTime?.(b)||''}</p>
 <p><span class="ref">${b.id}</span>${b.amount?' · '+RM(b.amount):''}${APP.cardNote?.(b)||''}</p></div>
 <div class="r">${live?'<span class="pill p-live">In progress</span>':''}${pill(b.status)}${actions}</div></article>`}
const canX=b=>(b.status=='booked'||b.status=='confirmed')&&!b.x&&isOn(room(b.room));
function vMine(){const up=b=>b.date>tISO||(b.date==tISO&&b.end>nowMin());
 const mine=B.filter(b=>APP.own(b)),list=MT=='up'?mine.filter(b=>up(b)&&ACT.includes(b.status)).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start):mine.filter(b=>!up(b)||!ACT.includes(b.status)).sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start);
 const acts=b=>`<div class="acts">${canX(b)?`<button class="btn gh sm" data-act="extend" data-v="${b.id}">Extend time</button>`:''}${APP.cardActs?.(b)||''}<button class="btn bad sm" data-act="cancel" data-v="${b.id}">Cancel</button></div>`;
 $('#view').innerHTML=`<section class="hero slim"><div class="in"><div><h1>My bookings</h1><p>${APP.mineIntro()}</p></div></div></section>
 <div class="wrap"><div class="tabs"><button class="chip" data-act="mtab" data-v="up" aria-pressed="${MT=='up'}">Upcoming</button><button class="chip" data-act="mtab" data-v="past" aria-pressed="${MT=='past'}">Past &amp; cancelled</button></div>
 ${MT=='up'?`<p class="note" style="margin:0 0 14px">Running over? Use <b>Extend time</b> on a confirmed booking, as long as the room is free after you. ${APP.mineNote()}</p>`:''}
 <div class="mine">${list.map(b=>bCard(b,MT=='up'?acts(b):'')).join('')||`<p class="empty">${MT=='up'?`No upcoming bookings. <a href="#${APP.home[0]}">Book a room</a>`:'Nothing here yet.'}</p>`}</div></div>`}
const X={id:null,m:0};
function extendAsk(id,sel){const b=B.find(x=>x.id==id),r=room(b.room),c=SET.close*60;
 const opts=[30,60,90,120].map(m=>{const to=b.end+m;let why='';
  if(to>c)why='Past closing time';else if(to-b.start>SET.maxDur)why='Over the '+durTxt(SET.maxDur)+' limit';
  else{const k=B.filter(x=>x.date==b.date&&ACT.includes(x.status)&&x.id!==b.id&&x.start<to&&b.end<hEnd(x)&&ov(x.room,b.room)).sort((p,q)=>p.start-q.start)[0];if(k)why='Booked from '+hm(Math.max(k.start,b.end))}
  return{m,to,why}});
 const ok=opts.filter(o=>!o.why);X.id=id;X.m=ok.some(o=>o.m==sel)?sel:(ok[0]?.m||0);
 const pk=opts.find(o=>o.m==X.m);
 modal(`<h2>Extend this meeting?</h2><p>${esc(b.title)} · ${esc(r.name)} · ${fmtS(b.date)}, ${hm(b.start)}–${hm(b.end)}</p>
 <div class="opts">${opts.map(o=>`<button class="opt o2" data-act="xpick" data-v="${o.m}" aria-pressed="${o.m==X.m}" ${o.why?'disabled':''}><b>+${durTxt(o.m)}</b><small>${o.why||'Until '+hm(o.to)+APP.ext.opt(r,o.m)}</small></button>`).join('')}</div>
 ${pk?`<dl class="rows" style="margin-top:16px"><div><dt>New time</dt><dd>${hm(b.start)} – ${hm(pk.to)}</dd></div>${APP.ext.row(r,pk.m)}</dl>
  ${APP.ext.note(b)}`
  :`<p class="warn">${esc(r.name)} isn't free after ${hm(b.end)}. Try booking another room for the rest of your meeting.</p>`}
 <div class="mact"><button class="btn gh" data-act="close">Keep current time</button><button class="btn pri" data-act="doextend" ${pk?'':'disabled'}>${pk?APP.ext.btn(r,pk.m):'Extend'}</button></div>`)}
/* result boxes after a booking or an extension; o.wait shows the clock instead of the tick */
function placed(b,o){const id=mk(b),r=room(b.room);S.start=null;Store.save();APP.drawn?.();renderPlan();renderHomeAvail();
 modal(`<div class="okic${o.wait?' wait':''}">${o.wait||icoOk}</div><h2>${o.title}</h2>
 <p>${o.text}</p>
 <dl class="rows"><div><dt>Reference</dt><dd><span class="ref">${id}</span></dd></div><div><dt>Room</dt><dd>${esc(r.name)}, Level 13</dd></div><div><dt>Date</dt><dd>${fmtD(b.date)}</dd></div>
 <div><dt>Time</dt><dd>${hm(b.start)} – ${hm(b.end)}</dd></div><div><dt>Status</dt><dd>${pill(b.status)}</dd></div>${b.amount?`<div><dt>Paid</dt><dd>${RM(b.amount)} · ${esc(b.paid)}</dd></div>`:''}</dl>
 <div class="mact"><button class="btn gh" data-act="close">Book another room</button><a class="btn dk" href="#${APP.mine}" data-act="close">View my bookings</a></div>`)}
function xDone(b,e,o){route();
 modal(`<div class="okic${o.wait?' wait':''}">${o.wait||icoOk}</div><h2>${o.title}</h2>
 <p>${o.text}</p>
 <dl class="rows"><div><dt>Reference</dt><dd><span class="ref">${b.id}</span></dd></div><div><dt>Time</dt><dd>${hm(b.start)} – ${hm(e.to)}</dd></div><div><dt>Status</dt><dd>${o.pill||pill(b.status)}</dd></div></dl>
 <div class="mact"><button class="btn dk" data-act="close">Done</button></div>`)}
const xAdd=(b,e)=>{e.status='added';b.ext.push(e);b.end=e.to;delete b.x};

/* ---------- routing ---------- */
const route=()=>{Store.save();draw()};
function draw(){const h=location.hash.slice(1)||APP.start;if(APP.enter?.(h))return;
 $('#nav').innerHTML=APP.nav.map(([k,l])=>`<a href="#${k}" class="${k==h?'on':''}">${l}</a>`).join('');
 if(h==APP.mine)vMine();else{vBook();if(h==APP.home[1])requestAnimationFrame(()=>goHome(h))}}
document.addEventListener('click',e=>{const a=e.target.closest?.('#nav a,.brand,a[href="#availability"]');if(!a||!APP.home||!$('#havail'))return;const h=a.getAttribute('href').slice(1);if(!APP.home.includes(h))return;
 e.preventDefault();try{history.replaceState(null,'','#'+h)}catch(_){}goHome(h,1)});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);closeM();
 if(APP.home?.includes(h)&&$('#havail')){goHome(h,1);return}
 scrollTo(0,0);route()});
/* another tab changed something: take it over and redraw, without saving again, unless a dialog is open */
addEventListener('storage',e=>{if(!e.key?.startsWith(Store.key))return;Store.load();if(!modalEl.hidden)return;
 if($('#havail')){APP.drawn?.();renderPlan();renderHomeAvail()}else{const y=scrollY;draw();scrollTo(0,y)}});

/* ---------- actions ---------- */
function setStatus(id,st,extra){const b=B.find(x=>x.id==id);Object.assign(b,{status:st},extra||{});return b}
function cancelAsk(id){const b=B.find(x=>x.id==id),r=room(b.room),g=b.online,hrsLeft=(parse(b.date).getTime()+b.start*6e4-Date.now())/36e5;
 modal(`<h2>Cancel this booking?</h2><p>${esc(b.title)} · ${esc(r.name)} · ${fmtS(b.date)}, ${hm(b.start)}–${hm(b.end)}</p>
 ${g?`<p class="warn">${hrsLeft>=SET.cancelHrs?`More than ${SET.cancelHrs} hours away: ${RM(b.amount)} will be refunded in full.`:`Less than ${SET.cancelHrs} hours away: not eligible for a refund under the cancellation policy.`}</p>`:''}
 <div class="mact"><button class="btn gh" data-act="close">Keep booking</button><button class="btn bad" data-act="docancel" data-v="${id}">Cancel booking</button></div>`)}
const H={
 plan:v=>{S.pv=S.pv==v?null:v;renderPlan();if(S.pv)focusRoom(S.pv)},
 zin:()=>T3.st=='on'?T3.zoom(.72):flyVB(zoomAt(VB,.68,VB[0]+VB[2]/2,VB[1]+VB[3]/2)),
 zout:()=>T3.st=='on'?T3.zoom(1/.72):flyVB(zoomAt(VB,1/.68,VB[0]+VB[2]/2,VB[1]+VB[3]/2)),
 zreset:()=>T3.st=='on'?(T3.top?T3.setTop(true):T3.reset()):flyVB([...VB0]),
 ztop:()=>{if(T3.st=='on')T3.setTop(!T3.top)},
 pclose:()=>{if(S.pv){S.pv=null;renderPlan()}},
 hdate:v=>{AV.date=v;renderHomeAvail()},
 scrollto:v=>$('#'+v)?.scrollIntoView({behavior:'smooth',block:'start'}),
 avdate:v=>{AV.date=v;vAvail()},
 bookSel:()=>selBook(),
 rsclear:v=>{if(v=='board'){AVF=null;selClear();renderHomeAvail()}else H.noroom()},
 selClear:()=>selClear(),
 avslot:v=>{const c=document.querySelector(`button.c[data-v="${v}"]`);if(c)selPick(c)},
 mtab:v=>{MT=v;vMine()},
 cancel:v=>cancelAsk(v),
 docancel:v=>{const b=setStatus(v,'cancelled');closeM();toast(`${b.id} cancelled${b.online?' · refund rules applied':''}`);route()},
 extend:v=>extendAsk(v),
 xpick:v=>extendAsk(X.id,+v),
 doextend:()=>{const b=B.find(x=>x.id==X.id),m=X.m;if(!b||!m)return;const to=b.end+m;
  if(clash(b.room,b.date,b.end,to,b.id)){toast('Sorry, that time was just taken');extendAsk(b.id);return}
  APP.ext.go(b,{from:b.end,to,mins:m,at:Date.now()})},
 close:()=>closeM()};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;
 if(el.type=='radio'){S.pay=el.value;return}
 const f=H[el.dataset.act];if(!f)return;if(el.tagName!='A')e.preventDefault();f(el.dataset.v)});
modalEl.addEventListener('click',e=>{if(e.target==modalEl&&!mLock)closeM()});
addEventListener('keydown',e=>{if((e.key=='t'||e.key=='T')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&modalEl.hidden&&!e.target.closest?.('input,textarea,select,[contenteditable]')&&T3.st=='on'&&T3.box?.isConnected){e.preventDefault();H.ztop()}});
addEventListener('keydown',e=>{if(e.key=='Escape'&&!modalEl.hidden&&!mLock)closeM();if((e.key=='Enter'||e.key==' ')&&e.target.matches?.('g[data-act=plan]')){e.preventDefault();H.plan(e.target.dataset.v)}else if(e.key=='Escape'&&modalEl.hidden&&S.pv){S.pv=null;renderPlan()}});
function start(){Store.snap();Store.load();route()}
