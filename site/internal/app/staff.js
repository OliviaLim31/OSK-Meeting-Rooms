/* Staff booking. Served from /internal/app, behind the sign-in. ME is the signed-in account, set by internal/login.js */
/* ---------- booking a free slot: a short form over the board ---------- */
const SB={};
function staffAsk(id,t,ds,dur){const r=room(id);Object.assign(SB,{id,t,ds,title:'',note:'',pax:Math.min(4,r.cap),dur:dur||[60,30].find(d=>slotState(id,ds,t,d)=='ok')||30});sbModal()}
function sbModal(){const r=room(SB.id),ap=SET.staffApproval,ds=[...new Set([30,60,90,120,180,240,SB.dur])].filter(d=>d<=SET.maxDur).sort((a,b)=>a-b);
 modal(`<h2>Book ${esc(r.name)}</h2><p>${fmtD(SB.ds)} · up to ${r.cap} seats</p>
 <div class="sbg"><div><span class="sl">Starts</span><b class="sbv">${hm(SB.t)}</b></div><div><span class="sl">Ends</span><b class="sbv">${hm(SB.t+SB.dur)}</b></div></div>
 <span class="sl">How long</span><div class="opts" style="margin:6px 0 16px">${ds.map(d=>`<button class="opt" data-act="sbdur" data-v="${d}" aria-pressed="${d==SB.dur}" ${slotState(SB.id,SB.ds,SB.t,d)=='ok'?'':'disabled'}>${durTxt(d)}</button>`).join('')}</div>
 <div class="fgrid"><label class="full"><span>Meeting title <span class="rq">*</span></span><input id="sbt" value="${esc(SB.title)}" placeholder="e.g. Project sync" autocomplete="off"></label>
 <label><span>Attendees</span><input id="sbp" type="number" min="1" max="${r.cap}" inputmode="numeric" value="${SB.pax}"></label></div>
 <details class="qnote"${SB.note?' open':''}><summary>Add a note for the admin team</summary><textarea id="sbn" placeholder="Catering, layout, equipment…">${esc(SB.note)}</textarea></details>
 <p class="note">Booking as ${esc(ME.name)} · ${esc(ME.sid)} · ${esc(ME.dept)}</p>${ap?'<p class="warn">The slot is held for you until an admin approves it.</p>':''}<p class="sumerr" id="sberr" role="alert"></p>
 <div class="mact"><button class="btn gh" data-act="close">Cancel</button><button class="btn pri" data-act="sbbook">${ap?'Send request':'Book room'}</button></div>`);setTimeout(()=>$('#sbt')?.focus(),40)}
function sbKeep(){SB.title=$('#sbt')?.value||'';SB.pax=+$('#sbp')?.value||SB.pax;SB.note=$('#sbn')?.value||''}
function staffBook(){const r=room(SB.id),ti=$('#sbt'),t=ti.value.trim(),pi=$('#sbp'),pax=+pi.value,err=$('#sberr');
 if(!t){ti.classList.add('err');err.textContent='Add a meeting title.';ti.focus();return}
 if(!(pax>=1&&pax<=r.cap)){pi.classList.add('err');err.textContent=`${r.name} seats up to ${r.cap}.`;return}
 if(slotState(SB.id,SB.ds,SB.t,SB.dur)!='ok'){err.textContent='Sorry, that slot was just taken. Pick another box.';return}
 staffDone({room:r.id,date:SB.ds,start:SB.t,end:SB.t+SB.dur,online:false,type:'staff',name:ME.name,org:ME.dept,email:ME.email,phone:'',sid:ME.sid,title:t,pax,notes:($('#sbn')?.value||'').trim(),amount:0,created:Date.now(),status:SET.staffApproval?'held':'booked'});
 if(location.hash.includes('availability'))vAvail();else renderHomeAvail()}
function staffDone(b){const p=b.status=='held';
 placed(b,{wait:p&&icoWait,title:p?'Request sent for approval':'Booking confirmed',
  text:p?`The slot is held for you. We'll email <b>${esc(b.email)}</b> once an admin approves or declines it.`:`Your calendar invite will be emailed to <b>${esc(b.email)}</b>.`})}
addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='sbt'){e.preventDefault();staffBook()}});
const icoWait='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';

Object.assign(H,{
 mode:v=>{location.hash=v=='a'?'admin':'staff'},
 bookroom:v=>{S.pv=null;renderPlan();$('#booking').scrollIntoView({behavior:'smooth',block:'start'});const nm=room(room(v).parts?.[0]||v).name,row=[...document.querySelectorAll('#havail .tln b')].find(b=>b.textContent==nm)?.closest('.tlr');
  if(row){row.classList.remove('flash');void row.offsetWidth;row.classList.add('flash')}},
 sbdur:v=>{sbKeep();SB.dur=+v;sbModal()},
 sbbook:()=>staffBook(),
 xwd:v=>{const b=B.find(x=>x.id==v);delete b.x;toast('Extension request withdrawn');route()}});

/* ---------- what the staff pages show ---------- */
const ownUp=()=>B.filter(b=>APP.own(b)&&ACT.includes(b.status)&&(b.date>tISO||(b.date==tISO&&b.end>nowMin()))).sort((a,b)=>a.date.localeCompare(b.date)||a.start-b.start);
const STAFFHOME=['staff','staff-availability'];
Object.assign(APP,{start:ME.admin?'admin':'staff',home:STAFFHOME,mine:'staff-bookings',
 nav:[['staff','Book a room'],['staff-availability','Room availability'],['staff-bookings','My bookings']],
 /* runs before every page; returns true when the admin console has drawn it */
 enter(h){const a=h.startsWith('admin');if(a&&!ME.admin){location.replace('#staff');return true}
  APP.home=a?null:STAFFHOME;document.body.dataset.mode=a?'a':'s';
  document.querySelectorAll('.mode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v==(a?'a':'s'))));
  $('.brand').setAttribute('href',a?'#admin':'#staff');
  $('.sub').textContent=a?'Admin console · Level 13, Plaza OSK':'Staff meeting rooms · Level 13, Plaza OSK';
  if(a){$('#nav').innerHTML='';vAdmin(h)}return a},
 price:()=>'Free for staff',
 own:b=>!b.online&&(b.sid?b.sid==ME.sid:b.name==ME.name&&(b.i%4==0||b.i==1)),
 board:{home:', with who has booked each room',page:', with who has booked each room',legend:'<span><span class="lg ap"></span>Staff meeting</span><span><span class="lg gs"></span>Guest booking</span><span><span class="lg ex"></span>Extended time</span><span><span class="lg pd"></span>Pending approval</span>'},
 blk(b,pc,o,ro){const g=b.type=='guest',base=b.status=='held'?'held':g?'guest':'',r=room(b.room),hide=!ro&&g,e0=Math.min(b.end0??b.end,b.end),cb=r?.parts?esc(r.short)+' · ':'';
  const put=(s,e,cls,lab,sub,tt)=>{const h=seg(pc,o,s,e,cls,lab,sub,tt);return ro?h.replace('<span','<button data-act="view" data-v="'+b.id+'"').replace(/span>$/,'button>'):h};
 let h=put(b.start,e0,base,hide?'Guest booking':esc(b.title),`${cb}${hm(b.start)}–${hm(b.end)} · ${esc(hide?b.org:b.name)}`,`${hide?'Guest booking':b.title} · ${hide?b.org:b.name}`);
 if(b.end>e0)h+=put(e0,b.end,base+' ext','+'+(b.end-e0)+'m',`to ${hm(b.end)}`,`Extended by ${b.end-e0} min, until ${hm(b.end)}`);
 if(b.x)h+=put(b.end,b.x.to,'xp','+'+b.x.mins+'m','pending',`Extension until ${hm(b.x.to)}, waiting for approval`);
 return h},
 pick:(rid,t,dur)=>staffAsk(rid,t,AV.date,dur),
 page({ph}){const myUp=ownUp(),myPend=myUp.filter(b=>b.status=='held'||b.x).length;return{
  mq:['Free for OSK staff','Book any room on Level 13','Approvals tracked for you','See who has which room','Partitions open for bigger groups','Extend a meeting that runs over'],
  copy:`<span class="loc-pill"><b>OSK staff</b>Signed in as ${esc(ME.name)} · ${esc(ME.dept)}</span>
  <h1>Hi ${esc(ME.name.split(' ')[0])}, which room today?</h1>
  <p>Book any of the ${ph.length} rooms on Level 13 at no charge. ${SET.staffApproval?'Your request holds the slot until an admin approves it.':'Bookings are confirmed instantly.'}</p>
  <div class="ctas"><button class="btn pri big" data-act="scrollto" data-v="booking">Book a room</button><a class="btn wh big" href="#staff-bookings">My bookings${myUp.length?` (${myUp.length})`:''}</a></div>
  <div class="trust"><span><i></i>No charge for staff</span><span><i></i>${myPend} request${myPend==1?'':'s'} awaiting approval</span><span><i></i>${openTxt()}</span></div>`,
  stat:`<div><b>${ROOMS.filter(r=>r.parts).length}</b><span>combined layouts</span></div>`,
  main:'<section class="bkband" id="booking"><div class="band2" id="havail"></div></section>',
  info:`<div class="how"><div class="hcard"><h3>How staff booking works</h3><p>No charge. Every request is checked by the admin team.</p><ol>
   <li><span><b>Pick a room and time</b><span>See what's free on the floor plan or the availability board.</span></span></li>
   <li><span><b>Send your request</b><span>Your staff ID is filled in for you. The slot is held while you wait.</span></span></li>
   <li><span><b>Get approved</b><span>You'll get an email as soon as an admin approves or declines.</span></span></li>
   <li><span><b>Running over?</b><span>Extend from My bookings if the room is free after you.</span></span></li></ol></div><div class="hcard g"><h3>Your upcoming bookings</h3><p>${myUp.length?'Your next meetings on Level 13.':'Nothing booked yet.'}</p><div class="alist">${myUp.slice(0,3).map(b=>`<div class="aitem"><div><b>${esc(b.title)}</b><p>${esc(room(b.room).name)} · ${fmtS(b.date)}, ${hm(b.start)}–${hm(b.end)}${b.x?' · extension pending':''}</p></div>${pill(b.status)}</div>`).join('')}</div>
   <a class="btn gh" href="#staff-bookings" style="margin-top:14px">See all my bookings</a></div></div>`,
  arrive:'Meet your guests at the Level 13 concierge. Report room issues to the admin team.'}},
 mineIntro:()=>`Signed in as ${esc(ME.name)} (${esc(ME.sid)}), ${esc(ME.dept)}.`,
 mineNote:()=>SET.extApproval?'Staff extensions go to the admin team for approval; the extra time is held while you wait.':'Extensions are added straight away.',
 cardTime:b=>b.x?` <span class="xt">· +${b.x.mins} min requested, until ${hm(b.x.to)}</span>`:'',
 cardNote(b){const rj=(b.ext||[]).filter(e=>e.status=='declined').at(-1);return(b.reason?' · Reason: '+esc(b.reason):'')+(rj&&!b.x?' · Extension declined: '+esc(rj.reason):'')},
 cardActs:b=>b.x?`<button class="btn gh sm" data-act="xwd" data-v="${b.id}">Withdraw extension</button>`:'',
 ext:{opt:()=>'',row:()=>'',
  note:b=>SET.extApproval?`<p class="warn">An admin needs to approve this. Until then your booking still ends at ${hm(b.end)}, and the extra time is held for you.</p>`:'',
  btn:()=>SET.extApproval?'Request extension':'Extend meeting',
  go(b,e){if(SET.extApproval){b.x=e;xDone(b,e,{wait:icoWait,title:'Extension requested',text:`We'll email <b>${esc(b.email)}</b> when an admin decides. The extra time is held for you.`,pill:'<span class="pill p-held">Extension pending</span>'})}
   else{xAdd(b,e);xDone(b,e,{title:'Meeting extended',text:`${esc(room(b.room).name)} is now booked until <b>${hm(e.to)}</b>.`})}}}});
