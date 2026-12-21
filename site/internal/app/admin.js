/* Admin console. Served from /internal/app, which the server must keep behind the sign-in. */
const KINDS=['Meeting room','Conference','Interview','VIP lounge','Hub','Combined room'];
/* ---------- ADMIN ---------- */
const CAL={date:tISO};const FLT={q:'',st:'',ty:'',rm:'',when:'up'};
const pending=()=>B.filter(b=>b.status=='held'&&(b.date>tISO||(b.date==tISO&&b.end>nowMin()))).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
const pendX=()=>B.filter(b=>b.x&&ACT.includes(b.status)&&(b.date>tISO||(b.date==tISO&&b.x.to>nowMin()))).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
function util(rid,dates){let bk=0,op=0;dates.forEach(ds=>{op+=(SET.close-SET.open)*60;B.forEach(b=>{if(b.date==ds&&ACT.includes(b.status)&&PH(room(b.room)).includes(rid))bk+=b.end-b.start})});return op?bk/op:0}
const nextDays=n=>{const a=[];for(let i=0;a.length<n&&i<30;i++){const ds=iso(addDays(TODAY,i));const d=parse(ds);if(SET.weekends||d.getDay()%6)if(!SET.blocked.some(x=>x.d==ds))a.push(ds)}return a};
const pastDays=n=>{const a=[];for(let i=1;i<=n;i++){const ds=iso(addDays(TODAY,-i));const d=parse(ds);if((SET.weekends||d.getDay()%6)&&!SET.blocked.some(x=>x.d==ds))a.push(ds)}return a.reverse()};
const who=b=>`${esc(b.name)}<small>${b.type=='guest'?'Guest · ':''}${esc(b.org)}</small>`;
const xTag=b=>b.x?` · +${b.x.mins} min pending`:b.end>(b.end0??b.end)?` · extended +${b.end-b.end0} min`:'';
const when=b=>`<span class="nw">${fmtS(b.date)}</span><small class="nw">${hm(b.start)}–${hm(b.end)}</small>`;
const xBtns=b=>`<button class="btn okb sm" data-act="xok" data-v="${b.id}">Approve</button><button class="btn bad sm" data-act="xno" data-v="${b.id}">Reject</button>`;
function aActs(b){const up=b.date>tISO||(b.date==tISO&&b.end>nowMin());
 if(b.status=='held')return `<button class="btn okb sm" data-act="approve" data-v="${b.id}">Approve</button><button class="btn bad sm" data-act="reject" data-v="${b.id}">Reject</button>`;
 return (b.x?xBtns(b):'')+(ACT.includes(b.status)&&up?`<button class="btn gh sm" data-act="cancel" data-v="${b.id}">Cancel</button>`:'')}

function aDash(m){const today=B.filter(b=>b.date==tISO&&ACT.includes(b.status)),p=pending(),px=pendX(),n=p.length+px.length,act=PHYS().filter(r=>r.on);
 const ut=shut(tISO)&&shut(tISO)!='Past date'?0:act.reduce((s,r)=>s+util(r.id,[tISO]),0)/act.length;
 const p30=pastDays(30),rev=B.filter(b=>b.type=='guest'&&b.status=='confirmed'&&p30.includes(b.date)).reduce((s,b)=>s+b.amount,0);
 const n7=nextDays(5),u7=PHYS().map(r=>[r,r.on?util(r.id,n7):0]).sort((a,b)=>b[1]-a[1]),xt=today.filter(b=>b.end>(b.end0??b.end)).length;
 const q=[...p.map(b=>[b,0]),...px.map(b=>[b,1])].sort(([a],[b])=>a.date.localeCompare(b.date)||a.start-b.start);
 m.innerHTML=`<div class="ph"><div><h1>${today.length} meetings today, ${n} request${n==1?'':'s'} waiting</h1><p>${fmtD(tISO)} · Level 13, Plaza OSK</p></div><a class="btn pri" href="#admin-approvals">Review requests</a></div>
 <div class="kpis"><div class="kpi hl"><small>Pending approvals</small><b>${n}</b><span>${p.length} bookings · ${px.length} extensions</span></div>
 <div class="kpi"><small>Bookings today</small><b>${today.length}</b><span>${new Set(today.flatMap(b=>PH(room(b.room)))).size} rooms in use${xt?` · ${xt} extended`:''}</span></div>
 <div class="kpi"><small>Utilisation today</small><b>${Math.round(ut*100)}%</b><span>of open hours, ${act.length} active rooms</span></div>
 <div class="kpi"><small>Guest revenue</small><b>${RM(rev)}</b><span>Last 30 days</span></div></div>
 <div class="dnav"><h2>Today on Level 13</h2><a class="btn gh sm" href="#admin-calendar">Open calendar</a></div>
 <div class="legend"><span><span class="lg ap"></span>Staff</span><span><span class="lg gs"></span>Guest</span><span><span class="lg ex"></span>Extended time</span><span><span class="lg pd"></span>Pending</span></div>
 <div class="tlwrap">${timeline(tISO,true)}</div>
 <div class="two"><div class="card"><h2>Needs approval <a class="btn gh sm" href="#admin-approvals">See all</a></h2><div class="alist">${q.slice(0,6).map(([b,x])=>`<div class="aitem"><div><b>${x?'Extension · ':''}${esc(b.title)}</b><p>${esc(b.name)} · ${esc(b.org)}</p><p>${esc(room(b.room).name)} · ${fmtS(b.date)}, ${hm(b.start)}–${x?`${hm(b.end)} → ${hm(b.x.to)} (+${b.x.mins} min)`:hm(b.end)}</p></div><div class="acts">${x?xBtns(b):aActs(b)}</div></div>`).join('')||'<p class="empty">All caught up.</p>'}</div></div>
 <div class="card"><h2>Room utilisation · next 5 working days</h2><div class="bars">${u7.map(([r,u])=>`<div class="bar"><span>${esc(r.name)}</span><div class="t"><i style="width:${(u*100).toFixed(1)}%"></i></div><em>${r.on?Math.round(u*100)+'%':'Off'}</em></div>`).join('')}</div></div></div>`}

function aAppr(m){const p=pending(),px=pendX(),n=p.length+px.length;
 m.innerHTML=`<div class="ph"><div><h1>Approvals</h1><p>${n} staff request${n==1?'':'s'} waiting: ${p.length} new booking${p.length==1?'':'s'}, ${px.length} extension${px.length==1?'':'s'}. Pending requests hold their time until you decide.</p></div>${n?'<button class="btn dk" data-act="approveall">Approve all</button>':''}</div>
 <h2 class="sh">New bookings</h2>
 ${p.length?`<div class="tcard"><table class="stack"><thead><tr><th>Ref</th><th>Requested by</th><th>Room</th><th>When</th><th>Meeting</th><th class="num">Pax</th><th>Action</th></tr></thead><tbody>
 ${p.map(b=>`<tr><td><button class="btn gh sm" data-act="view" data-v="${b.id}">${b.id}</button></td><td>${who(b)}</td><td>${esc(room(b.room).name)}<small>${room(b.room).cap} seats</small></td><td>${when(b)}</td><td>${esc(b.title)}${b.notes?`<small>${esc(b.notes)}</small>`:''}</td><td class="num">${b.pax}</td><td><div class="acts">${aActs(b)}</div></td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">No booking requests waiting.</p>'}
 <h2 class="sh">Extension requests</h2>
 ${px.length?`<div class="tcard"><table class="stack"><thead><tr><th>Ref</th><th>Requested by</th><th>Room</th><th>Booked</th><th>Extend to</th><th>Meeting</th><th>Action</th></tr></thead><tbody>
 ${px.map(b=>`<tr><td><button class="btn gh sm" data-act="view" data-v="${b.id}">${b.id}</button></td><td>${who(b)}</td><td>${esc(room(b.room).name)}</td><td>${when(b)}</td><td><b class="nw">${hm(b.x.to)}</b><small>+${b.x.mins} min</small></td><td>${esc(b.title)}</td><td><div class="acts">${xBtns(b)}</div></td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">No extension requests waiting.</p>'}`}

function aBooks(m){
 m.innerHTML=`<div class="ph"><div><h1>All bookings</h1><p>Search, filter and manage every booking on Level 13.</p></div><button class="btn gh" data-act="copycsv">Copy as CSV</button></div>
 <div class="tools"><input type="search" data-flt="q" placeholder="Search name, reference or meeting" value="${esc(FLT.q)}" aria-label="Search">
 <select data-flt="when" aria-label="When"><option value="up">Upcoming</option><option value="past">Past</option><option value="">All dates</option></select>
 <select data-flt="st" aria-label="Status"><option value="">Any status</option>${Object.entries(STL).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select>
 <select data-flt="ty" aria-label="Type"><option value="">Staff &amp; guests</option><option value="staff">Staff</option><option value="guest">Guests</option></select>
 <select data-flt="rm" aria-label="Room"><option value="">All rooms</option>${ROOMS.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></div>
 <div class="tcard"><table class="stack"><thead><tr><th>Ref</th><th>When</th><th>Room</th><th>Booked by</th><th>Meeting</th><th>Status</th><th class="num">Amount</th><th>Action</th></tr></thead><tbody id="btb"></tbody></table></div><p class="note" id="bcount"></p>`;
 m.querySelectorAll('select[data-flt]').forEach(s=>s.value=FLT[s.dataset.flt]);fillBooks()}
function filtered(){const q=FLT.q.toLowerCase(),nm=nowMin();
 return B.filter(b=>{const up=b.date>tISO||(b.date==tISO&&b.end>nm);
  return(!FLT.when||(FLT.when=='up'?up:!up))&&(!FLT.st||b.status==FLT.st)&&(!FLT.ty||b.type==FLT.ty)&&(!FLT.rm||b.room==FLT.rm)&&(!q||[b.id,b.name,b.title,b.org,b.email].join(' ').toLowerCase().includes(q))})
 .sort((a,b)=>FLT.when=='up'?a.date.localeCompare(b.date)||a.start-b.start:b.date.localeCompare(a.date)||b.start-a.start)}
function fillBooks(){const l=filtered(),tb=$('#btb');if(!tb)return;
 tb.innerHTML=l.slice(0,80).map(b=>`<tr><td><button class="btn gh sm" data-act="view" data-v="${b.id}">${b.id}</button></td><td>${when(b)}</td><td>${esc(room(b.room)?.name)}</td><td>${who(b)}</td><td>${esc(b.title)}<small>${b.pax} pax${xTag(b)}</small></td><td>${pill(b.status)}</td><td class="num">${b.amount?RM(b.amount):'—'}</td><td><div class="acts">${aActs(b)}</div></td></tr>`).join('')||'<tr><td colspan="8" style="text-align:center;color:var(--mute);padding:30px">No bookings match.</td></tr>';
 $('#bcount').textContent=`${l.length} booking${l.length==1?'':'s'}${l.length>80?' · showing first 80':''}`}

function aCal(m){const d=parse(CAL.date),cl=shut(CAL.date),n=B.filter(b=>b.date==CAL.date&&ACT.includes(b.status)).length;
 m.innerHTML=`<div class="ph"><div><h1>Calendar</h1><p>Click a booking to see details or take action.</p></div></div>
 <div class="dnav"><h2>${fmtD(CAL.date)} <span class="ty">· ${n} booking${n==1?'':'s'}${cl&&cl!='Past date'?' · '+esc(cl):''}</span></h2>
 <button class="btn gh sm" data-act="calnav" data-v="-1" aria-label="Previous day">‹ Prev</button><button class="btn gh sm" data-act="calnav" data-v="0">Today</button><button class="btn gh sm" data-act="calnav" data-v="1" aria-label="Next day">Next ›</button>
 <input type="date" id="calpick" value="${CAL.date}" aria-label="Pick date"></div>
 <div class="legend"><span><span class="lg ap"></span>Staff (approved)</span><span><span class="lg gs"></span>Guest (paid)</span><span><span class="lg ex"></span>Extended time</span><span><span class="lg pd"></span>Pending booking or extension</span></div>
 <div class="tlwrap">${timeline(CAL.date,true)}</div>`}

function aRooms(m){const ph=PHYS(),cb=ROOMS.filter(r=>r.parts);
 m.innerHTML=`<div class="ph"><div><h1>Rooms</h1><p>${ph.length} rooms on Level 13 · ${ph.filter(r=>r.on).length} active · ${cb.length} combined layouts with the partition open</p></div><button class="btn pri" data-act="editroom" data-v="new">Add room</button></div>
 <div class="tcard"><table class="stack"><thead><tr><th>Room</th><th>Type</th><th class="num">Seats</th><th>Facilities</th><th class="num">Guest rate</th><th>Status</th><th>Action</th></tr></thead><tbody>
 ${ROOMS.map(r=>`<tr><td><b>${esc(r.name)}</b><small>${r.id}${r.parts?' · '+r.parts.map(p=>esc(room(p).short||room(p).name)).join(' + ')+', partition open':comboOf(r.id).length?' · movable partition':''}</small></td><td>${esc(r.kind)}</td><td class="num">${r.cap}</td><td><div class="fac">${r.fac.map(f=>`<i>${FS[f]}</i>`).join('')}</div></td><td class="num">${RM(r.rate)}/hr</td>
 <td>${isOn(r)?'<span class="pill p-booked">Active</span>':r.on?'<span class="pill p-cancelled">Part in maintenance</span>':'<span class="pill p-cancelled">Maintenance</span>'}</td>
 <td><div class="acts"><button class="btn gh sm" data-act="editroom" data-v="${r.id}">Edit</button><button class="btn gh sm" data-act="togroom" data-v="${r.id}">${r.on?'Set maintenance':'Activate'}</button></div></td></tr>`).join('')}</tbody></table></div>`}
function roomForm(id){const n=id=='new',r=n?{name:'',kind:'Meeting room',cap:6,fac:['tv'],rate:80,on:true}:room(id);
 modal(`<h2>${n?'Add room':'Edit '+esc(r.name)}</h2><p>Level 13, Plaza OSK</p><div class="fgrid">
 <label class="full"><span>Room name <span class="rq">*</span></span><input id="rf-name" value="${esc(r.name)}"></label>
 <label>Type<select id="rf-kind">${KINDS.map(k=>`<option${k==r.kind?' selected':''}>${k}</option>`).join('')}</select></label>
 <label><span>Seats <span class="rq">*</span></span><input id="rf-cap" type="number" min="1" value="${r.cap}"></label>
 <label>Guest rate (RM / hr)<input id="rf-rate" type="number" min="0" value="${r.rate}"></label>
 <label>Status<select id="rf-on"><option value="1"${r.on?' selected':''}>Active</option><option value="0"${r.on?'':' selected'}>Under maintenance</option></select></label>
 <div class="full"><div style="font-size:14px;font-weight:600;margin-bottom:8px">Facilities</div><div class="pays">${Object.entries(FS).map(([k,l])=>`<label class="pay"><input type="checkbox" class="rf-fac" value="${k}"${r.fac.includes(k)?' checked':''}>${l}</label>`).join('')}</div></div></div>
 <p class="sumerr" id="rferr"></p><div class="mact"><button class="btn gh" data-act="close">Cancel</button><button class="btn pri" data-act="saveroom" data-v="${id}">${n?'Add room':'Save changes'}</button></div>`)}

function aSet(m){const hrs=[...Array(17)].map((_,i)=>i+6);
 const opt=(v,sel,l)=>`<option value="${v}"${v==sel?' selected':''}>${l}</option>`;
 m.innerHTML=`<div class="ph"><div><h1>Settings</h1><p>Changes apply immediately to the visitor booking page.</p></div></div><div class="sgrid">
 <section class="card"><h2>Opening hours</h2><div class="fgrid"><label>Opens<select data-set="open">${hrs.map(h=>opt(h,SET.open,hm(h*60))).join('')}</select></label>
 <label>Closes<select data-set="close">${hrs.map(h=>opt(h,SET.close,hm(h*60))).join('')}</select></label></div>
 <label class="tog"><span>Open on weekends<small>Allow Saturday and Sunday bookings</small></span><input type="checkbox" data-set="weekends"${SET.weekends?' checked':''}></label></section>
 <section class="card"><h2>Booking rules</h2>
 <label class="tog"><span>Staff bookings need approval<small>Off = staff bookings are confirmed instantly</small></span><input type="checkbox" data-set="staffApproval"${SET.staffApproval?' checked':''}></label>
 <label class="tog"><span>Staff extensions need approval<small>Off = extra time is added straight away if the room is free</small></span><input type="checkbox" data-set="extApproval"${SET.extApproval?' checked':''}></label>
 <div class="fgrid"><label>Book up to<select data-set="advance">${[7,14,30,60,90].map(d=>opt(d,SET.advance,d+' days ahead')).join('')}</select></label>
 <label>Longest booking<select data-set="maxDur">${[120,240,540].map(d=>opt(d,SET.maxDur,d==540?'Full day':durTxt(d))).join('')}</select></label>
 <label>Free cancellation (guests)<select data-set="cancelHrs">${[12,24,48,72].map(d=>opt(d,SET.cancelHrs,d+' hrs before')).join('')}</select></label>
 <label>Slot length<select disabled><option>30 minutes</option></select></label></div></section>
 <section class="card"><h2>Guest rates <a class="btn gh sm" href="#admin-rooms">Edit per room</a></h2><div class="bars">${ROOMS.map(r=>`<div class="bl"><span>${esc(r.name)} <span class="ty">· ${r.cap} seats</span></span><b class="nw">${RM(r.rate)} /hr</b></div>`).join('')}</div>
 <p class="note" style="margin:0">Guests pay the full amount online when booking. Accepted: ${Object.values(PAY).join(', ')}.</p></section>
 <section class="card"><h2>Blocked dates</h2><p class="note" style="margin:0">No bookings can be made on these days (public holidays, floor maintenance, events).</p>
 <div>${SET.blocked.slice().sort((a,b)=>a.d.localeCompare(b.d)).map(b=>`<div class="bl"><span>${fmtD(b.d)} <span class="ty">· ${esc(b.why)}</span></span><button class="btn bad sm" data-act="rmblock" data-v="${b.d}">Remove</button></div>`).join('')||'<p class="note">None.</p>'}</div>
 <div class="inl"><input type="date" id="bd" aria-label="Date to block"><input id="bw" placeholder="Reason, e.g. Deepavali" aria-label="Reason"><button class="btn dk" data-act="addblock">Block date</button></div><p class="sumerr" id="blerr"></p></section></div>`}

function aRep(m){const days=pastDays(30),inP=b=>days.includes(b.date)&&['booked','confirmed'].includes(b.status),L=B.filter(inP);
 const hrs=L.reduce((s,b)=>s+(b.end-b.start),0)/60,rev=L.filter(b=>b.type=='guest').reduce((s,b)=>s+b.amount,0),XL=L.filter(b=>b.end>(b.end0??b.end)),xh=XL.reduce((s,b)=>s+b.end-b.end0,0)/60;
 const dec=B.filter(b=>days.includes(b.date)&&b.type=='staff'&&['booked','released'].includes(b.status)),ar=dec.length?dec.filter(b=>b.status=='booked').length/dec.length:0;
 const dep={};L.forEach(b=>{const k=b.type=='guest'?'Outside guests':b.org;dep[k]=(dep[k]||0)+1});const dl=Object.entries(dep).sort((a,b)=>b[1]-a[1]),dmax=dl[0]?.[1]||1;
 const ur=PHYS().map(r=>[r,util(r.id,days)]).sort((a,b)=>b[1]-a[1]);
 const per=days.map(ds=>[ds,L.filter(b=>b.date==ds).length]),pmax=Math.max(1,...per.map(p=>p[1]));
 const top=ur[0];
 m.innerHTML=`<div class="ph"><div><h1>${top?esc(top[0].name)+' is the busiest room, at '+Math.round(top[1]*100)+'% of open hours':'Reports'}</h1><p>Last 30 days · ${fmtS(days[0])} – ${fmtS(days[days.length-1])} · ${days.length} working days</p></div><button class="btn gh" data-act="copycsv">Copy as CSV</button></div>
 <div class="kpis"><div class="kpi"><small>Meetings held</small><b>${L.length}</b><span>${L.filter(b=>b.type=='guest').length} by guests</span></div>
 <div class="kpi"><small>Hours booked</small><b>${Math.round(hrs)}</b><span>${XL.length?`incl. ${xh.toFixed(1)} hrs from ${XL.length} extensions`:'across '+PHYS().filter(r=>r.on).length+' active rooms'}</span></div>
 <div class="kpi hl"><small>Guest revenue</small><b>${RM(rev)}</b><span>Paid online</span></div>
 <div class="kpi"><small>Staff approval rate</small><b>${Math.round(ar*100)}%</b><span>${dec.length} decisions</span></div></div>
 <div class="card"><h2>Meetings per day</h2><div class="cols">${per.map(([ds,n])=>`<div title="${fmtS(ds)}: ${n}"><em>${n}</em><i style="height:${n/pmax*100}%"></i></div>`).join('')}</div>
 <div class="colx">${per.map(([ds],i)=>`<span>${i%5==0?fmtS(ds):''}</span>`).join('')}</div></div>
 <div class="two"><div class="card"><h2>Utilisation by room</h2><div class="bars">${ur.map(([r,u])=>`<div class="bar"><span>${esc(r.name)}</span><div class="t"><i style="width:${(u*100).toFixed(1)}%"></i></div><em>${r.on?Math.round(u*100)+'%':'Off'}</em></div>`).join('')}</div></div>
 <div class="card"><h2>Meetings by department</h2><div class="bars">${dl.map(([k,n])=>`<div class="bar nv"><span>${esc(k)}</span><div class="t"><i style="width:${n/dmax*100}%"></i></div><em>${n}</em></div>`).join('')}</div></div></div>`}

function detail(id){const b=B.find(x=>x.id==id),r=room(b.room);
 modal(`<h2>${esc(b.title)}</h2><p><span class="ref">${b.id}</span> · ${pill(b.status)}${b.x?' <span class="pill p-held">Extension pending</span>':''}</p><dl class="rows">
 <div><dt>Room</dt><dd>${esc(r.name)} · ${r.cap} seats</dd></div><div><dt>When</dt><dd>${fmtD(b.date)}, ${hm(b.start)}–${hm(b.end)}</dd></div>
 ${b.end>(b.end0??b.end)?`<div><dt>Extended</dt><dd>+${b.end-b.end0} min (first booked until ${hm(b.end0)})</dd></div>`:''}
 ${b.x?`<div><dt>Extension request</dt><dd>Until ${hm(b.x.to)} (+${b.x.mins} min)</dd></div>`:''}
 ${(b.ext||[]).filter(e=>e.status=='declined').map(e=>`<div><dt>Extension declined</dt><dd>+${e.mins} min · ${esc(e.reason)}</dd></div>`).join('')}
 <div><dt>Booked by</dt><dd>${esc(b.name)}${b.sid?' · '+esc(b.sid):''}</dd></div><div><dt>${b.type=='guest'?'Company':'Department'}</dt><dd>${esc(b.org)}</dd></div>
 <div><dt>Email</dt><dd>${esc(b.email)}</dd></div>${b.phone?`<div><dt>Mobile</dt><dd>${esc(b.phone)}</dd></div>`:''}<div><dt>Attendees</dt><dd>${b.pax}</dd></div>
 ${b.type=='guest'?`<div><dt>Payment</dt><dd>${RM(b.amount)}${b.paid?' · '+esc(b.paid):''}</dd></div>`:''}${b.notes?`<div><dt>Notes</dt><dd>${esc(b.notes)}</dd></div>`:''}${b.reason?`<div><dt>Reason</dt><dd>${esc(b.reason)}</dd></div>`:''}</dl>
 <div class="mact"><button class="btn gh" data-act="close">Close</button>${aActs(b)}</div>`)}

const CSVST={held:'pending',booked:'approved',released:'rejected'};
const csv=()=>{const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 return [['Ref','Date','Start','End','Booked end','Extended (min)','Extension pending until','Room','Type','Name','Dept/Company','Email','Meeting','Pax','Status','Amount (RM)'].join(','),
 ...B.slice().sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start).map(b=>[b.id,b.date,hm(b.start),hm(b.end),hm(b.end0??b.end),b.end-(b.end0??b.end),b.x?hm(b.x.to):'',room(b.room)?.name,b.type,b.name,b.org,b.email,b.title,b.pax,CSVST[b.status]||b.status,b.amount].map(q).join(','))].join('\n')};

const AV_ROUTES={'admin':['Dashboard',aDash],'admin-approvals':['Approvals',aAppr],'admin-bookings':['All bookings',aBooks],'admin-calendar':['Calendar',aCal],'admin-rooms':['Rooms',aRooms],'admin-settings':['Settings',aSet],'admin-reports':['Reports',aRep]};
function vAdmin(h){const k=AV_ROUTES[h]?h:'admin',pc=pending().length+pendX().length;
  $('#view').innerHTML=`<div class="admin"><nav class="side" aria-label="Admin"><div class="lbl">Admin console</div>${Object.entries(AV_ROUTES).map(([r,[l]])=>`<a href="#${r}" class="${r==k?'on':''}">${l}${r=='admin-approvals'&&pc?`<span class="badge">${pc}</span>`:''}</a>`).join('')}</nav><main class="main" id="am"></main></div>`;
 AV_ROUTES[k][1]($('#am'))}

Object.assign(H,{
 approve:v=>{const b=setStatus(v,'booked');closeM();toast(`${b.id} approved · ${b.name} will be notified`);route()},
 approveall:()=>{const p=pending(),px=pendX();p.forEach(b=>b.status='booked');px.forEach(b=>xAdd(b,b.x));toast(`${p.length+px.length} requests approved`);route()},
 reject:v=>{const b=B.find(x=>x.id==v);modal(`<h2>Reject request ${b.id}?</h2><p>${esc(b.name)} · ${esc(b.title)} · ${fmtS(b.date)}, ${hm(b.start)}–${hm(b.end)}</p>
  <label>Reason sent to the requester<textarea id="rjr" placeholder="e.g. Room reserved for a management meeting. Please try Penang instead."></textarea></label>
  <div class="mact"><button class="btn gh" data-act="close">Back</button><button class="btn bad" data-act="doreject" data-v="${b.id}">Reject request</button></div>`)},
 doreject:v=>{const b=setStatus(v,'released',{reason:$('#rjr').value.trim()||'No reason given'});closeM();toast(`${b.id} rejected · the slot is free again`);route()},
 view:v=>detail(v),
 calnav:v=>{CAL.date=v=='0'?tISO:iso(addDays(parse(CAL.date),+v));route()},
 editroom:v=>roomForm(v),
 saveroom:v=>{const name=$('#rf-name').value.trim(),cap=+$('#rf-cap').value,rate=Math.max(0,+$('#rf-rate').value||0);
  if(!name||cap<1){$('#rferr').textContent='Enter a room name and at least 1 seat.';return}
  const o={name,cap,rate,kind:$('#rf-kind').value,on:$('#rf-on').value=='1',fac:[...document.querySelectorAll('.rf-fac:checked')].map(i=>i.value)};
  if(v=='new'){const id='R'+pad(ROOMS.length+1);ROOMS.push({id,short:name,...o})}else Object.assign(room(v),o);
  closeM();toast(v=='new'?`${name} added`:`${name} saved`);route()},
 togroom:v=>{const r=room(v);r.on=!r.on;if(S.room&&!isOn(room(S.room))){S.room=null;S.start=null}toast(`${r.name} ${r.on?'is active':'set to maintenance'}`);route()},
 addblock:()=>{const d=$('#bd').value,w=$('#bw').value.trim();if(!d){$('#blerr').textContent='Pick a date to block.';return}
  if(SET.blocked.some(b=>b.d==d)){$('#blerr').textContent='That date is already blocked.';return}
  SET.blocked.push({d,why:w||'Not available'});toast(`${fmtS(d)} blocked`);route()},
 rmblock:v=>{SET.blocked=SET.blocked.filter(b=>b.d!=v);toast(`${fmtS(v)} unblocked`);route()},
 copycsv:async()=>{try{await navigator.clipboard.writeText(csv());toast(`${B.length} bookings copied as CSV, paste into Excel`)}catch(e){toast('Copy was blocked by the browser')}},
 xok:v=>{const b=B.find(x=>x.id==v),e=b?.x;if(!e)return;xAdd(b,e);closeM();toast(`${b.id} extended to ${hm(b.end)} · ${b.name} will be notified`);route()},
 xno:v=>{const b=B.find(x=>x.id==v);if(!b?.x)return;modal(`<h2>Reject extension for ${b.id}?</h2><p>${esc(b.name)} · ${esc(b.title)} · ${fmtS(b.date)}, ${hm(b.start)}–${hm(b.end)}, asking to run until ${hm(b.x.to)}</p>
  <label>Reason sent to the requester<textarea id="xrr" placeholder="e.g. The room is needed straight after for a client meeting."></textarea></label>
  <div class="mact"><button class="btn gh" data-act="close">Back</button><button class="btn bad" data-act="doxno" data-v="${b.id}">Reject extension</button></div>`)},
 doxno:v=>{const b=B.find(x=>x.id==v),e=b?.x;if(!e)return;e.status='declined';e.reason=$('#xrr').value.trim()||'No reason given';b.ext.push(e);delete b.x;closeM();toast(`Extension for ${b.id} rejected · the time is free again`);route()}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.flt=='q'){FLT.q=t.value;fillBooks()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.flt&&t.dataset.flt!='q'){FLT[t.dataset.flt]=t.value;fillBooks()}
 if(t.id=='calpick'&&t.value){CAL.date=t.value;route()}
 if(t.dataset.set){const k=t.dataset.set;
  if(t.type=='checkbox')SET[k]=t.checked;else SET[k]=+t.value;
  if(SET.open>=SET.close){if(k=='open')SET.close=SET.open+1;else SET.open=SET.close-1}
  S.start=null;toast('Setting saved');route()}});
