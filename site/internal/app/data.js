/* Sample people and details for the shared calendar in assets/core.js. Served from /internal/app, behind the sign-in. */
const STAFF=[['Aisyah Rahman','Property'],['Daniel Tan','Financial Services'],['Priya Nair','Group Finance'],['Wong Kar Hoe','Construction'],['Farid Ismail','Hospitality'],['Melissa Lim','Human Resources'],['Hafiz Kamal','IT'],['Grace Chong','Industries'],['Ravi Kumar','Legal & Secretarial'],['Chloe Ng','Property']];
const GUESTS=[['Jason Lee','Acme Advisory Sdn Bhd'],['Nurul Huda','Bayu Consulting'],['Kevin Ong','Meridian Legal'],['Sarah Yeoh','Lumen Events'],['Marcus Teh','Northbridge Capital']];
Object.assign(SET,{staffApproval:true,extApproval:true});
Object.keys(STL).forEach(k=>delete STL[k]);
Object.assign(STL,{held:'Pending approval',booked:'Approved',confirmed:'Paid · confirmed',released:'Rejected',cancelled:'Cancelled'});
B.forEach(b=>{const l=b.online?GUESTS:STAFF,p=l[Math.floor(b.n*l.length)];
 Object.assign(b,{type:b.online?'guest':'staff',name:p[0],org:p[1],title:TT[b.k],email:p[0].toLowerCase().replace(/[^a-z]+/g,'.')+(b.online?'@example.com':'@osk.com.my')})});
/* the shared store keeps only room, time and status; names, titles and approvals go in a store of their own */
const KEY2=Store.key+'-2';
APP.loaded=()=>{const v=Store.read(KEY2);if(v){Object.assign(SET,v.set);v.b.forEach(p=>Store.put(p))}B.forEach(b=>b.type??=b.online?'guest':'staff')};
APP.saved=ch=>Store.write(KEY2,{set:{staffApproval:SET.staffApproval,extApproval:SET.extApproval},b:ch.filter(b=>!(b.online&&b.mine))});
