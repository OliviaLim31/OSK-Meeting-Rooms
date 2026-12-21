/* OSK Meeting Rooms: booking page. Pick a room, date and time, enter details, pay. */
const GME={name:'Jason Lee',org:'Acme Advisory Sdn Bhd',email:'jason.lee@example.com',phone:'012-345 6789'};
Object.assign(S,{pay:'fpx',f:{...GME,pax:''}});
const price=()=>{const r=room(S.room);return r?r.rate*S.dur/60:0};
const field=(k,l,req,type='text',extra='')=>`<label${extra}><span>${l}${req?' <span class="rq">*</span>':''}</span>${
 type=='area'?`<textarea data-f="${k}" placeholder="Catering, layout, equipment…">${esc(S.f[k])}</textarea>`
 :`<input data-f="${k}" type="${type}" value="${esc(S.f[k])}"${type=='number'?' min="1" inputmode="numeric"':''}${type=='email'?' autocomplete="email"':''}>`}</label>`;

/* ---------- home ---------- */
function renderGal(){const g=$('#gal');if(!g)return;
 g.innerHTML=ROOMS.map(r=>`<article class="gcard"><div class="gimg">${miniSvg(r)}<span class="tag">${esc(r.kind)}</span>${isOn(r)?'':'<span class="tag off">Under maintenance</span>'}</div>
 <div class="gb"><h3>${esc(r.name)}<span>${r.cap} seats</span></h3><div class="fac">${r.fac.map(f=>`<i>${FS[f]}</i>`).join('')}</div>
 <div class="gp"><span><b>${RM(r.rate)}</b> per hour</span><button class="btn pri sm" data-act="bookroom" data-v="${r.id}" ${isOn(r)?'':'disabled'}>Book</button></div></div></article>`).join('')}

function renderBk(){const bk=$('#bk');if(!bk)return;
 if(!S.date||shut(S.date))S.date=firstOpen();
 const r=room(S.room),list=ROOMS.filter(x=>x.cap>=S.cap&&S.fac.every(f=>x.fac.includes(f)));
 let h=`<div class="whohd"><div><h2 style="font-size:clamp(30px,3.4vw,44px);line-height:1.05;margin:0 0 8px">Book in under a minute</h2><p style="margin:0;color:var(--mute);font-size:17px">Pay online when you book and you're confirmed straight away.</p></div>
 <span class="loc-pill"><b>Guest</b>${esc(GME.name)} · ${esc(GME.org)}</span></div>
 <div class="book"><div class="steps">
 <section class="step" id="st1"><h2><span class="n">1</span>Choose a room<span class="rsh">${roomSearch("bk",S.room)}</span><span class="hint" style="margin-left:0">${list.length} of ${ROOMS.length} shown</span></h2>
 <div class="chips"><span class="lb">Seats</span>${[[0,'Any'],[4,'4+'],[8,'8+'],[12,'12+'],[16,'16+']].map(([v,l])=>`<button class="chip" data-act="capf" data-v="${v}" aria-pressed="${S.cap==v}">${l}</button>`).join('')}
 <span class="sep"></span>${['vc','tv','wb','pj'].map(k=>`<button class="chip" data-act="facf" data-v="${k}" aria-pressed="${S.fac.includes(k)}">${FS[k]}</button>`).join('')}</div>
 <div class="tiles">${list.map(x=>{const sel=S.room==x.id;return `<button class="tile${sel?' sel':''}" data-act="room" data-v="${x.id}" ${isOn(x)?'':'disabled'} aria-pressed="${sel}"><span class="ti">${miniSvg(x)}</span>
  <span><b>${esc(x.name)}</b><small>${esc(x.kind)} · ${x.cap} seats</small><small>${isOn(x)?x.fac.map(f=>FS[f]).join(' · '):'Under maintenance'}</small><span class="rate">${RM(x.rate)}<small style="display:inline"> /hr</small></span></span></button>`}).join('')||'<p class="empty">No room matches these filters.</p>'}</div></section>`;
 if(r){const full=(SET.close-SET.open)*60,durs=[30,60,90,120,180,240].filter(d=>d<=SET.maxDur&&d<full);if(SET.maxDur>=full)durs.push(full);if(S.dur&&!durs.includes(S.dur)&&S.dur<=SET.maxDur){durs.push(S.dur);durs.sort((a,b)=>a-b)}
  h+=`<section class="step" id="st2"><h2><span class="n">2</span>Select a date</h2>${dateStrip(S.date,'date')}</section>
  <section class="step" id="st3"><h2><span class="n">3</span>How long?</h2><div class="opts">${durs.map(d=>`<button class="opt" data-act="dur" data-v="${d}" aria-pressed="${S.dur==d}">${d==full?'Full day':durTxt(d)}</button>`).join('')}</div></section>
  <section class="step" id="st4"><h2><span class="n">4</span>Pick a start time<span class="hint">${esc(r.name)} · ${fmtS(S.date)}</span></h2>
  <div class="legend"><span><span class="lg"></span>Available</span><span><span class="lg bk"></span>Booked</span><span><span class="lg sl"></span>Your booking</span></div><div class="slots">`;
  for(let t=SET.open*60;t<SET.close*60;t+=30){const st=slotState(r.id,S.date,t,S.dur),sel=S.start==t,inr=S.start!=null&&t>S.start&&t<S.start+S.dur;
   h+=`<button class="slot ${st}${sel?' sel':inr?' in':''}" data-act="slot" data-v="${t}" ${st=='ok'||inr?'':'disabled'}>${hm(t)}</button>`}
  h+='</div></section>'}
 if(r&&S.start!=null){
  h+=`<section class="step" id="st5"><h2><span class="n">5</span>Your details</h2><div class="fgrid">${field('name','Full name',1)+field('org','Company')+field('email','Email',1,'email')+field('phone','Mobile number',1,'tel')}
   ${field('title','Meeting title',1,'text',' class="full"')}${field('pax',`Attendees (max ${r.cap})`,1,'number')}<div></div>${field('notes','Notes for our team',0,'area',' class="full"')}</div></section>`;
  h+=`<section class="step" id="st6"><h2><span class="n">6</span>Payment</h2><div class="pays">${Object.entries(PAY).map(([k,l])=>`<label class="pay"><input type="radio" name="pay" data-act="pay" value="${k}" ${S.pay==k?'checked':''}>${l}</label>`).join('')}</div>
   <p class="note">Prototype: no payment is taken. In the live system this step hands over to the payment gateway. Free cancellation up to ${SET.cancelHrs} hours before the meeting.</p></section>`}
 h+=`</div><aside class="sum" id="sum">${sum()}</aside></div>`;
 bk.innerHTML=h}

function sum(){
 const r=room(S.room),ready=r&&S.start!=null;
 const row=(k,v)=>`<div><dt>${k}</dt><dd>${v??'—'}</dd></div>`;
 return `<div class="hd"><h3>Booking summary</h3><small>Level 13, Plaza OSK</small></div><div class="bd"><dl class="rows">
 ${row('Booking as','Guest')}${row('Room',r?esc(r.name)+' · '+r.cap+' pax':null)}${row('Date',r?fmtD(S.date):null)}
 ${row('Time',ready?hm(S.start)+' – '+hm(S.start+S.dur):null)}${row('Duration',durTxt(S.dur))}${row('Attendees',S.f.pax?esc(S.f.pax):null)}
 ${row('Rate',r?RM(r.rate)+' /hr':null)}</dl>
 <div class="total"><span>Total</span><b>${RM(ready?price():0)}</b></div>
 <button class="btn pri block" data-act="submit" ${ready?'':'disabled'}>${ready?'Pay '+RM(price())+' & confirm':'Pay & confirm'}</button>
 <p class="sumerr" id="sumerr" role="alert">${ready?'':'Choose a room, date and time to continue.'}</p></div>`}

function submit(){
 const r=room(S.room),err=$('#sumerr');
 if(!r||S.start==null)return;
 const req=['name','email','phone','title','pax'];
 const miss=req.filter(k=>!String(S.f[k]??'').trim()),bad=S.f.email&&!/^\S+@\S+\.\S+$/.test(S.f.email);
 document.querySelectorAll('[data-f]').forEach(i=>i.classList.toggle('err',miss.includes(i.dataset.f)||(i.dataset.f=='email'&&bad)));
 if(miss.length||bad){err.textContent=miss.length?'Please fill in the highlighted fields.':'Please enter a valid email address.';document.querySelector('.err')?.scrollIntoView({block:'center',behavior:'smooth'});return}
 const pax=+S.f.pax;if(pax<1||pax>r.cap){err.textContent=`${r.name} seats up to ${r.cap}. Adjust attendees or pick a larger room.`;return}
 if(clash(r.id,S.date,S.start,S.start+S.dur)){err.textContent='Sorry, that slot was just taken. Pick another time.';return}
 const b={room:r.id,date:S.date,start:S.start,end:S.start+S.dur,online:true,name:S.f.name.trim(),org:S.f.org||'—',email:S.f.email.trim(),phone:S.f.phone||'',
  title:S.f.title.trim(),pax,notes:S.f.notes||'',amount:price(),mine:true,created:Date.now()};
 modal(`<div class="proc"><div class="spin"></div><h2>Processing payment</h2><p style="color:var(--mute);margin:0">${PAY[S.pay]} · ${RM(b.amount)}</p></div>`,true);
  setTimeout(()=>{b.status='confirmed';b.paid=PAY[S.pay];done(b)},1500)
}
function done(b){Object.assign(S.f,{title:'',notes:'',pax:''});
 placed(b,{title:'Booking confirmed',text:`Payment received. Your receipt and calendar invite will be emailed to <b>${esc(b.email)}</b>.`})}

/* one compact information card */
const IC={cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',card:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',
 ok:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.4 2.4 4.6-5"/>',undo:'<path d="M9 7H5V3"/><path d="M5.3 7A8 8 0 1 1 4 12"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 ppl:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.6-3 2.8-4.5 5.5-4.5s4.9 1.5 5.5 4.5"/><circle cx="17" cy="10" r="2.3"/><path d="M16 14.6c2.3.1 4 1.5 4.5 4"/>',
 tv:'<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M9 21h6M12 17v4"/>',sofa:'<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M6 18v2M18 18v2"/>'};
function infoV(){const caps=ROOMS.filter(isOn).map(r=>r.cap),rates=ROOMS.filter(isOn).map(r=>r.rate),vc=PHYS().filter(r=>r.fac.includes('vc')).length;
 const it=[['cal','Pick a room and time',`From ${RM(Math.min(...rates))}/hr, rates on every room`],['card','Pay securely',"FPX, card, DuitNow QR or Touch 'n Go"],
  ['ok','Confirmed instantly','Receipt and calendar invite by email'],['undo','Free cancellation',`Up to ${SET.cancelHrs} hrs before your booking`],
  ['clock','Need more time?','Extend from My bookings, same hourly rate'],['ppl',`${Math.min(...caps)} to ${Math.max(...caps)} seats`,'Partitions open for bigger groups'],
  ['tv','Screens and video calls',`${vc} rooms with video conferencing`],['sofa','Waiting lounge','Check in at the Level 13 concierge']];
 return `<div class="info"><div class="ihd"><h3>Information</h3><span>Good to know before you book</span></div><div class="igrid">${it.map(([k,t,d])=>`<div class="iit"><span class="iic"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg></span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div></div>`}

function pickRoom(v){S.room=v;if(S.start!=null&&slotState(v,S.date,S.start,S.dur)!='ok')S.start=null;renderPlan();renderBk()}
Object.assign(H,{
 capf:v=>{S.cap=+v;renderBk()},
 facf:v=>{S.fac=S.fac.includes(v)?S.fac.filter(x=>x!=v):[...S.fac,v];renderBk()},
 room:v=>{const first=!S.room;pickRoom(v);if(first)$('#st2')?.scrollIntoView({behavior:'smooth',block:'start'})},
 bookroom:v=>{S.pv=null;pickRoom(v);$('#st2')?.scrollIntoView({behavior:'smooth',block:'start'})},
 noroom:()=>{S.room=null;S.start=null;renderPlan();renderBk()},
 gal:v=>$('#gal')?.scrollBy({left:+v*340,behavior:'smooth'}),
 date:v=>{S.date=v;if(S.start!=null&&slotState(S.room,v,S.start,S.dur)!='ok')S.start=null;renderBk()},
 dur:v=>{S.dur=+v;if(S.start!=null&&slotState(S.room,S.date,S.start,S.dur)!='ok')S.start=null;renderBk()},
 slot:v=>{const t=+v,first=S.start==null;if(S.start!=null&&t>S.start&&t<S.start+S.dur)return;S.start=t;renderBk();if(first)$('#st5')?.scrollIntoView({behavior:'smooth',block:'start'})},
 submit:()=>submit()});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.f){S.f[t.dataset.f]=t.value;t.classList.remove('err');const s=$('#sum');if(s&&t.dataset.f=='pax')s.innerHTML=sum()}});

/* ---------- what this page shows ---------- */
Object.assign(APP,{start:'book',home:['book','availability'],mine:'my-bookings',
 nav:[['book','Book a room'],['availability','Room availability'],['my-bookings','My bookings']],
 price:r=>RM(r.rate)+' per hour',
 own:b=>b.mine,
 board:{home:' at a glance',page:'',legend:'<span><span class="lg ap"></span>Booked</span><span><span class="lg pd"></span>Reserved</span>'},
 blk:(b,pc,o)=>{const h=b.status=='held';return seg(pc,o,b.start,hEnd(b),h?'held':'',h?'Reserved':'Booked',`${hm(b.start)}–${hm(hEnd(b))}`,'')},
 drawn:()=>{renderGal();renderBk()},
 pick(rid,t,dur){S.room=rid;S.date=AV.date;S.start=t;S.dur=dur;
 if($('#bk')){renderBk();try{history.replaceState(null,'','#book')}catch(_){}navOn('book');setTimeout(()=>$('#st5')?.scrollIntoView({behavior:'smooth',block:'start'}),30);return}
 location.hash='book';setTimeout(()=>$('#st5')?.scrollIntoView({block:'start'}),60)},
 page:({ph,caps,rates})=>({
  mq:['Up to '+Math.max(...caps)+' seats with partitions open','Video conferencing','Confirmed instantly','Pay with FPX, card or DuitNow','Free cancellation up to '+SET.cancelHrs+' hrs','Level 13, Plaza OSK'],
  copy:`<span class="loc-pill"><b>Level 13</b>Plaza OSK, Jalan Ampang</span>
  <h1>Meeting rooms in the heart of KL. Book in a minute.</h1>
  <p>${ph.length} rooms on one floor, from ${Math.min(...caps)}-seat interview rooms to ${Math.max(...caps)} seats with the partitions open. Pay online and you're confirmed on the spot.</p>
  <div class="ctas"><button class="btn pri big" data-act="scrollto" data-v="booking">Book a room</button><a class="btn wh big" href="#availability">See today's availability</a></div>
  <div class="trust"><span><i></i>From ${RM(Math.min(...rates))}/hr</span><span><i></i>Instant confirmation</span><span><i></i>Free cancellation up to ${SET.cancelHrs} hrs before</span></div>`,
  stat:`<div><b>${RM(Math.min(...rates))}</b><span>per hour, from</span></div>`,
  main:`<section class="band2" id="rooms"><div class="shd"><div><h2>${ph.length} rooms, one floor</h2><p>Movable partitions join Room 1 &amp; 2, and Rooms 7, 8 and 9 in any combination, for groups of up to ${Math.max(...caps)}. Pick by size and setup.</p></div>
  <div class="gnav"><button data-act="gal" data-v="-1" aria-label="Previous rooms">‹</button><button data-act="gal" data-v="1" aria-label="Next rooms">›</button></div></div><div class="gal" id="gal"></div></section>
 <section class="bkband" id="booking"><div class="band2" id="bk"></div></section>`,
  info:infoV(),
  arrive:'Take the lift to Level 13 and check in at the concierge with your booking reference.',
  after:'<section class="bkband" id="avail"><div class="band2" id="havail"></div></section>'}),
 mineIntro:()=>`Signed in as ${esc(GME.name)}, ${esc(GME.org)}. Receipts are sent to ${esc(GME.email)}.`,
 mineNote:()=>"Extra time is charged at the room's hourly rate.",
 ext:{cost:(r,m)=>RM(r.rate*m/60),
  opt:(r,m)=>' · '+APP.ext.cost(r,m),
  row:(r,m)=>`<div><dt>Extra charge</dt><dd>${APP.ext.cost(r,m)} · ${PAY[S.pay]}</dd></div>`,
  note:()=>'',
  btn:(r,m)=>`Pay ${APP.ext.cost(r,m)} & extend`,
  go(b,e){e.amount=room(b.room).rate*e.mins/60;e.paid=PAY[S.pay];modal(`<div class="proc"><div class="spin"></div><h2>Processing payment</h2><p style="color:var(--mute);margin:0">${PAY[S.pay]} · ${RM(e.amount)}</p></div>`,true);
   setTimeout(()=>{xAdd(b,e);b.amount+=e.amount;
    xDone(b,e,{title:'Meeting extended',text:`${esc(room(b.room).name)} is now booked until <b>${hm(e.to)}</b>. ${RM(e.amount)} paid by ${esc(e.paid)}.`})},1200)}}});
start();
