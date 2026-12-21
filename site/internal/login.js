/* Demo sign-in for /internal. It does not check who anyone is.
   Before go-live, replace it with the company sign-in (SSO) and let the server refuse /internal/app/ to anyone not signed in.
   What the pages need from it is ME: sid, name, dept, email, admin. */
let ME=null;
const ACCOUNTS=[
 {sid:'OSK10234',name:'Aisyah Rahman',dept:'Property',email:'aisyah.rahman@osk.com.my',admin:false},
 {sid:'OSK10871',name:'Melissa Lim',dept:'Human Resources',email:'melissa.lim@osk.com.my',admin:true}];
const SIGNED={key:'osk-rooms-demo-user',
 get(){try{return sessionStorage.getItem(this.key)}catch(e){return null}},
 set(v){try{v?sessionStorage.setItem(this.key,v):sessionStorage.removeItem(this.key)}catch(e){}}};

function vLogin(){
 $('#view').innerHTML=`<section class="vh lg-in">${sky()}<div class="lgbox">
  <form class="lgcard" id="lgform" novalidate>
   <span class="demo">Demo sign-in</span>
   <h1>Staff meeting rooms</h1>
   <p>Sign in with your OSK work account to book a room on Level 13.</p>
   <label for="lgmail">Work email<input id="lgmail" type="email" autocomplete="off" placeholder="name@osk.com.my"></label>
   <p class="sumerr" id="lgerr" role="alert"></p>
   <button class="btn pri big block" type="submit">Continue</button>
   <div class="lgdemo"><b>Try it with a sample account</b>
    ${ACCOUNTS.map((a,i)=>`<button type="button" class="lgacc" data-acc="${i}"><span><b>${esc(a.name)}</b><small>${esc(a.email)}</small></span><span class="pill ${a.admin?'p-held':'p-cancelled'}">${a.admin?'Staff and admin':'Staff'}</span></button>`).join('')}
    <p>This demo doesn't check who you are and never asks for a password. The live version will use OSK's company sign-in.</p>
    <button type="button" class="lgreset" id="lgreset">Reset sample bookings</button></div>
  </form></div></section>`;
 $('#lgform').addEventListener('submit',e=>{e.preventDefault();const i=$('#lgmail'),v=i.value.trim().toLowerCase(),a=ACCOUNTS.find(x=>x.email==v);if(a)return signIn(a);
  i.classList.add('err');i.focus();$('#lgerr').textContent=!v?'Enter your work email.':!v.endsWith('@osk.com.my')?'Use your OSK work email, ending in @osk.com.my.':'This demo only knows the two sample accounts below.'});
 $('#lgmail').addEventListener('input',e=>{e.target.classList.remove('err');$('#lgerr').textContent=''});
 document.querySelectorAll('.lgacc').forEach(b=>b.addEventListener('click',()=>signIn(ACCOUNTS[b.dataset.acc])));
 $('#lgreset').addEventListener('click',()=>{try{[Store.key,Store.key+'-2'].forEach(k=>localStorage.removeItem(k))}catch(e){}toast('Sample bookings are back to the start')})}

function signIn(a){ME=a;SIGNED.set(a.email);$('#view').innerHTML='';scrollTo(0,0);
 document.title='OSK Meeting Rooms · Staff';$('.mode').hidden=!a.admin;$('#signout').hidden=false;
 /* the staff and admin code is only fetched now */
 const files=['../assets/plan.js','../assets/app.js','app/data.js','app/staff.js','app/admin.js'];let left=files.length;
 files.forEach(f=>{const s=document.createElement('script');s.src=f;s.async=false;s.onload=()=>{if(!--left)start()};
  s.onerror=()=>{$('#view').innerHTML='<div class="wrap"><p class="empty">This page could not be loaded. Refresh to try again.</p></div>'};document.body.append(s)})}
$('#signout').addEventListener('click',()=>{SIGNED.set(null);location.hash='';location.reload()});

{const a=ACCOUNTS.find(x=>x.email==SIGNED.get());a?signIn(a):vLogin()}
