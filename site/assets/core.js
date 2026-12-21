/* OSK Meeting Rooms: rooms, opening rules, sample calendar, saved changes and small UI helpers */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const hm=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtD=s=>{const d=parse(s);return DOW[d.getDay()]+', '+d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear()};
const fmtS=s=>{const d=parse(s);return d.getDate()+' '+MON[d.getMonth()]};
const durTxt=m=>{const h=Math.floor(m/60),r=m%60;return (h?h+(h==1?' hr':' hrs'):'')+(h&&r?' ':'')+(r?r+' min':'')};
const RM=n=>'RM'+Number(n).toLocaleString('en-MY',{minimumFractionDigits:0,maximumFractionDigits:2});
const TODAY=new Date();TODAY.setHours(0,0,0,0);
const tISO=iso(TODAY);
const nowMin=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
/* wording and steps, filled in by the page script */
const APP={};

/* ---------- rooms and rules ---------- */
const FS={vc:'Video call',tv:'TV screen',wb:'Whiteboard',pj:'Projector',ph:'Conf. phone'};
/* Plaza OSK Meeting Room Level 13: rooms 1-11, and 12-16 with movable partitions open */
const ROOMS=[
 ...[1,2,3,4,5,6].map(n=>({id:'R'+pad(n),name:'Room '+n,short:'Room '+n,kind:'Meeting room',cap:10,fac:['vc','tv','wb'],rate:100,on:true})),
 {id:'R07',name:'Room 7',short:'Room 7',kind:'Meeting room',cap:8,fac:['vc','tv','wb'],rate:80,on:true},
 {id:'R08',name:'Room 8',short:'Room 8',kind:'Meeting room',cap:8,fac:['vc','tv','wb'],rate:80,on:true},
 {id:'R09',name:'Room 9',short:'Room 9',kind:'Conference',cap:16,fac:['vc','tv','wb','ph'],rate:180,on:true},
 {id:'R10',name:'Room 10',short:'Room 10',kind:'Interview',cap:4,fac:['tv'],rate:40,on:false},
 {id:'R11',name:'Room 11',short:'Room 11',kind:'Interview',cap:4,fac:['tv'],rate:40,on:true},
 {id:'VIP',name:'VIP Room',short:'VIP Room',kind:'VIP lounge',cap:8,fac:['vc','tv'],rate:250,on:true},
 {id:'HUB',name:'Hub Room',short:'Hub Room',kind:'Hub',cap:8,fac:['vc','tv'],rate:90,on:true},
 {id:'C12',name:'Room 1 & 2',short:'Room 1 & 2',kind:'Combined room',cap:20,fac:['vc','tv','wb'],rate:190,on:true,parts:['R01','R02']},
 {id:'C13',name:'Room 7 & 8',short:'Room 7 & 8',kind:'Combined room',cap:16,fac:['vc','tv','wb'],rate:150,on:true,parts:['R07','R08']},
 {id:'C14',name:'Room 7 & 9',short:'Room 7 & 9',kind:'Combined room',cap:24,fac:['vc','tv','wb','ph'],rate:240,on:true,parts:['R07','R09']},
 {id:'C15',name:'Room 8 & 9',short:'Room 8 & 9',kind:'Combined room',cap:24,fac:['vc','tv','wb','ph'],rate:240,on:true,parts:['R08','R09']},
 {id:'C16',name:'Room 7, 8 & 9',short:'Room 7, 8 & 9',kind:'Combined room',cap:32,fac:['vc','tv','wb','ph'],rate:300,on:true,parts:['R07','R08','R09']}];
const SET={open:8,close:18,weekends:false,advance:14,maxDur:540,cancelHrs:24,
 blocked:[{d:iso(new Date(TODAY.getFullYear(),11,25)),why:'Christmas Day'},{d:iso(new Date(TODAY.getFullYear()+1,0,1)),why:"New Year's Day"}]};
const PAY={fpx:'FPX online banking',card:'Credit / debit card',duit:'DuitNow QR',tng:"Touch 'n Go eWallet"};
const ACT=['held','booked','confirmed'];
const STL={confirmed:'Paid · confirmed',cancelled:'Cancelled'};
const room=id=>ROOMS.find(r=>r.id==id);
const PH=r=>r?(r.parts||[r.id]):[];
const ov=(a,b)=>{const x=PH(room(a));return PH(room(b)).some(p=>x.includes(p))};
const isOn=r=>!!r&&r.on&&PH(r).every(p=>room(p)?.on);
const PHYS=()=>ROOMS.filter(r=>!r.parts);
const comboOf=id=>ROOMS.filter(r=>r.parts&&r.parts.includes(id));
const hEnd=b=>b.x?b.x.to:b.end;
const B=[];let seq=1001;
const mk=o=>{const id='MR-'+(seq++);B.push({id,end0:o.end,ext:[],...o});return id};
const clash=(rid,ds,s,e,ig)=>B.find(b=>b.date==ds&&ACT.includes(b.status)&&b.id!==ig&&b.start<e&&s<hEnd(b)&&ov(b.room,rid));
/* sample calendar */
const TT=['Project sync','Quarterly review','Vendor briefing','Interview panel','Budget planning','Client presentation','Design workshop','Weekly team meeting','Board paper review','Training session','Tender evaluation','Site progress update'];
{
 let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
 for(let i=-35;i<=14;i++){const d=addDays(TODAY,i);if(d.getDay()%6==0)continue;const ds=iso(d);if(SET.blocked.some(b=>b.d==ds))continue;
  [...ROOMS.filter(r=>r.parts),...PHYS()].forEach(r=>{if(!isOn(r))return;const dens=r.parts?.05:.4;let t=SET.open*60+Math.floor(rnd()*4)*30;
   while(t<SET.close*60-30){if(rnd()<dens){const dur=pick([60,60,90,120,30,180,60]);if(t+dur>SET.close*60)break;
     if(clash(r.id,ds,t,t+dur)){t+=30;continue}
     const online=rnd()<.2,n=rnd();let st=online?'confirmed':'booked';
     if(!online&&i>=0&&rnd()<(i==0?.12:.045))st='held';if(i<0&&rnd()<.06)st='cancelled';if(!online&&rnd()<.03)st='released';
     const k=Math.floor(rnd()*TT.length),mine=online&&n<.2&&(i%4==0||i==1);
     mk({room:r.id,date:ds,start:t,end:t+dur,online,n,i,k,title:mine?TT[k]:'',pax:Math.max(1,Math.round(r.cap*(.4+rnd()*.6))),
      status:st,amount:online?r.rate*dur/60:0,mine,created:Date.now()-(20-i)*864e5});
     t+=dur+30*Math.floor(rnd()*3)}else t+=30}})}
 /* some bookings already run longer; x is extra time held after a booking */
 B.forEach(b=>{if(b.status!='booked'&&b.status!='confirmed')return;const q=rnd(),m=pick([30,30,60]),to=b.end+m;
  if(to>SET.close*60||clash(b.room,b.date,b.end,to,b.id))return;
  if(q<.07){const amt=b.online?room(b.room).rate*m/60:0;b.ext.push({from:b.end,to,mins:m,status:'added',at:b.created,amount:amt});b.end=to;b.amount+=amt}
  else if(q<.09&&!b.online&&b.date>tISO)b.x={from:b.end,to,mins:m,at:Date.now()-36e5}});
}
function shut(ds){const d=parse(ds),w=d.getDay(),bl=SET.blocked.find(x=>x.d==ds);
 if(bl)return bl.why;if(!SET.weekends&&(w==0||w==6))return'Closed on weekends';if(d<TODAY)return'Past date';
 if(Math.round((d-TODAY)/864e5)>SET.advance)return'Outside booking window';return''}
function firstOpen(){for(let i=0;i<=SET.advance;i++){const ds=iso(addDays(TODAY,i));if(!shut(ds)&&(i>0||nowMin()<SET.close*60-30))return ds}return tISO}
const openTxt=()=>`${SET.weekends?'Mon–Sun':'Mon–Fri'}, ${hm(SET.open*60)}–${hm(SET.close*60)}`;

/* ---------- saved changes: kept in this browser for the day, and picked up by other open tabs.
   Replace Store with calls to the booking API when there is one. ---------- */
const SETK=Object.keys(SET),PUB=['id','room','date','start','end','end0','status','x','online','pax'];
const Store={key:'osk-rooms',base:{},
 snap(){B.forEach(b=>this.base[b.id]=JSON.stringify(b))},
 read(k){try{const v=JSON.parse(localStorage.getItem(k));return v?.d==tISO?v:null}catch(e){return null}},
 write(k,v){try{const t=JSON.stringify({d:tISO,...v});if(t!==localStorage.getItem(k))localStorage.setItem(k,t)}catch(e){}},
 put(p){let b=B.find(x=>x.id==p.id);if(!b)B.push(b={id:p.id,ext:[]});if(!p.x)delete b.x;Object.assign(b,p)},
 load(){const v=this.read(this.key);if(v){Object.assign(SET,v.set);ROOMS.splice(0,ROOMS.length,...v.rooms);seq=Math.max(seq,v.seq);v.b.forEach(p=>this.put(p))}APP.loaded?.()},
 save(){const ch=B.filter(b=>this.base[b.id]!==JSON.stringify(b)),only=(o,ks)=>Object.fromEntries(ks.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]));
  this.write(this.key,{seq,set:only(SET,SETK),rooms:ROOMS,b:ch.map(b=>b.online&&b.mine?b:only(b,PUB))});APP.saved?.(ch)}};

/* ---------- ui helpers ---------- */
const modalEl=$('#modal'),mbox=$('#mbox');let mLock=false;
function modal(h,lock){mbox.innerHTML=h;mLock=!!lock;modalEl.hidden=false;setTimeout(()=>mbox.querySelector('input,textarea,select,button')?.focus(),30)}
function closeM(){modalEl.hidden=true;mLock=false}
let tT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('show'),2600)}
const pill=s=>`<span class="pill p-${s}">${STL[s]}</span>`;
const icoOk='<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function art(r){
 const n=Math.max(2,Math.min(r.cap,20)),side=Math.ceil(n/2),gap=17,tw=Math.max(44,side*gap+14),x0=100-tw/2;let ch='';
 for(let i=0;i<side;i++){const cx=x0+7+gap/2+i*gap;
  ch+=`<rect x="${cx-6}" y="27" width="12" height="10" rx="3" fill="#dfe6ee"/><rect x="${cx-6}" y="27" width="12" height="3" rx="1.5" fill="#fff"/>`;
  if(i<n-side)ch+=`<rect x="${cx-6}" y="73" width="12" height="10" rx="3" fill="#dfe6ee"/><rect x="${cx-6}" y="80" width="12" height="3" rx="1.5" fill="#b9c4d1"/>`}
 const scr=r.fac.includes('tv')||r.fac.includes('vc')?'<rect x="72" y="7" width="56" height="5" rx="2" fill="#081320" stroke="#B0844C" stroke-width="1"/>':'';
 return `<svg viewBox="0 0 200 110" aria-hidden="true"><rect width="200" height="110" fill="#17324f"/><rect width="200" height="110" fill="url(#fl)"/>
 <rect x="194" y="0" width="6" height="110" fill="#8fb6dc" opacity=".45"/>${scr}
 <rect x="${x0+2}" y="43" width="${tw}" height="30" rx="7" fill="#0b1a2d" opacity=".45"/>
 <rect x="${x0}" y="40" width="${tw}" height="30" rx="7" fill="#b98c55"/><rect x="${x0}" y="40" width="${tw}" height="5" rx="2.5" fill="#d4ab76"/>${ch}
 <circle cx="14" cy="96" r="7" fill="#3d7a57"/><circle cx="12" cy="94" r="3" fill="#5a9c74"/></svg>`}

function dateStrip(sel,act){let h='<div class="dates">';
 for(let i=0;i<=SET.advance;i++){const d=addDays(TODAY,i),ds=iso(d),why=shut(ds);
  h+=`<button class="date${sel==ds?' sel':''}" data-act="${act}" data-v="${ds}" ${why?`disabled title="${esc(why)}"`:''} aria-pressed="${sel==ds}"><small>${i==0?'Today':DOW[d.getDay()]}</small><b>${d.getDate()}</b><small>${why?'Closed':MON[d.getMonth()]}</small></button>`}
 return h+'</div>'}

/* availability board: ro = read only (no search box, no free slots to pick) */
const seg=(pc,o,s,e,cls,lab,sub,tt)=>`<span class="bkb ${cls}" style="left:calc(${pc(s)} + 2px);width:calc(${pc(o+e-s)} - 4px)"${tt?` title="${esc(tt)}"`:''}>${lab}<small>${sub}</small></span>`;
function timeline(ds,ro,flt){
 const o=SET.open*60,c=SET.close*60,n=(c-o)/30,pc=m=>((m-o)/(c-o)*100).toFixed(3)+'%',cl=shut(ds),isT=ds==tISO,nm=nowMin();
 let h=`<div class="tl" style="--n:${n}"><div class="tlh">${ro?"<span></span>":`<span class="tlc">${roomSearch("board",flt)}</span>`}<div class="tlhours">`;
 for(let t=o;t<=c;t+=60)h+=`<span style="left:${pc(t)}">${hm(t)}</span>`;
 h+='</div></div>';
 PHYS().filter(r=>!flt||PH(room(flt)).includes(r.id)).forEach(r=>{const jn=[...new Set(comboOf(r.id).flatMap(c=>c.parts))].filter(p=>p!=r.id).map(p=>room(p).short.replace('Room ',''));
  h+=`<div class="tlr"><div class="tln"><b>${esc(r.name)}</b><small>${r.cap} pax${jn.length?' · joins '+esc(jn.join(', ')):' · '+esc(r.kind)}</small></div><div class="tlt">`;
  for(let t=o;t<c;t+=30){const free=!ro&&r.on&&!cl&&!clash(r.id,ds,t,t+30);
   h+=free?`<button class="c" data-act="avslot" data-v="${r.id}|${t}" aria-label="Book ${esc(r.name)} at ${hm(t)}"></button>`:'<span class="c"></span>'}
  if(!r.on)h+='<div class="tlx">Under maintenance</div>';
  else if(cl&&!ro)h+=`<div class="tlx">${esc(cl)}</div>`;
  B.filter(b=>b.date==ds&&ACT.includes(b.status)&&PH(room(b.room)).includes(r.id)).forEach(b=>h+=APP.blk(b,pc,o,ro));
  if(isT&&nm>o&&nm<c)h+=`<span class="nowl" style="left:${pc(nm)}"></span>`;
  h+='</div></div>'});
 return h+'</div>'}

const S={room:null,pv:null,date:null,dur:60,start:null,cap:0,fac:[]};
function slotState(rid,ds,t,dur){const c=SET.close*60;
 if(shut(ds))return'no';if(clash(rid,ds,t,t+30))return'bk';
 if(t+dur>c||clash(rid,ds,t,t+dur))return'no';return'ok'}

function sky(){let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 let h=`<svg class="skyimg" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
 <linearGradient id="skg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F5E4CB"/><stop offset=".55" stop-color="#FBF4EA"/><stop offset="1" stop-color="#FAF7F2"/></linearGradient>
 <radialGradient id="sun"><stop offset="0" stop-color="#FFEBC9"/><stop offset="1" stop-color="#FFEBC9" stop-opacity="0"/></radialGradient>
 <linearGradient id="lft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FAF7F2" stop-opacity=".82"/><stop offset=".42" stop-color="#FAF7F2" stop-opacity=".5"/><stop offset=".6" stop-color="#FAF7F2" stop-opacity="0"/></linearGradient><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAF7F2" stop-opacity="0"/><stop offset="1" stop-color="#FAF7F2"/></linearGradient></defs>
 <rect width="1440" height="700" fill="url(#skg)"/><circle cx="1110" cy="190" r="280" fill="url(#sun)"/>`;
 [[120,1,95,0],[70,.75,130,.32],[160,1.15,80,.58],[95,.85,115,.12],[205,.6,150,.8],[45,.95,105,.46],[140,.7,125,.9]].forEach(([y,k,t,p])=>h+=`<g class="cloud" style="--t:${t}s;animation-delay:-${(t*p).toFixed(0)}s"><g transform="translate(0 ${y}) scale(${k})" fill="#fff" opacity=".9"><ellipse rx="78" ry="17"/><ellipse cx="-26" cy="-12" rx="36" ry="20"/><ellipse cx="20" cy="-18" rx="32" ry="24"/></g></g>`);
 [['#EFE5D6','',250,430],['#E5D8C5','#F3EADD',170,330],['#DACAB2','#ECE0CD',90,210]].forEach(([c,wc,lo,hi],li)=>{let x=-30;
  while(x<1470){const w=50+r()*90,bh=lo+r()*(hi-lo),y=700-bh;h+=`<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${bh.toFixed(0)}" fill="${c}"/>`;
   if(r()<.22)h+=`<rect x="${(x+w/2-2).toFixed(0)}" y="${(y-34).toFixed(0)}" width="4" height="34" fill="${c}"/>`;
   if(wc)for(let wy=y+14;wy<690;wy+=17)for(let wx=x+8;wx<x+w-10;wx+=14)if(r()<.5)h+=`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="8" fill="${wc}"${r()<.05?' class="tw"':''}/>`;
   x+=w+2+r()*14}
  if(li==0)h+=`<rect x="318" y="190" width="10" height="320" fill="#E8DCCB"/><ellipse cx="323" cy="214" rx="22" ry="13" fill="#E8DCCB"/><rect x="321" y="120" width="4" height="80" fill="#E8DCCB"/>`});
 return h+`<rect y="540" width="1440" height="160" fill="url(#fade)"/><rect width="1440" height="700" fill="url(#lft)"/></svg>`}
