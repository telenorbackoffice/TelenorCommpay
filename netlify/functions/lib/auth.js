const crypto=require('crypto'),{getStore,connectLambda}=require('@netlify/blobs');
const eq=(a,b)=>{a=Buffer.from(String(a));b=Buffer.from(String(b));return a.length===b.length&&crypto.timingSafeEqual(a,b)};
const hash=(p,s)=>crypto.scryptSync(String(p),s,32).toString('hex');
async function users(){const raw=await getStore('commission').get('users');return raw?JSON.parse(raw):[]}
async function auth(e){connectLambda(e);
 const d=Buffer.from((e.headers.authorization||'').replace('Basic ',''),'base64').toString(),i=d.indexOf(':');if(i<0)return null;const u=d.slice(0,i),p=d.slice(i+1);
 if(process.env.ADMIN_USER&&eq(u,process.env.ADMIN_USER)&&eq(p,process.env.ADMIN_PASS))return{role:'admin',name:'Admin',username:u,canEmail:true};
 const x=(await users()).find(z=>z.username.toLowerCase()===u.toLowerCase());
 if(!x||!eq(hash(p,x.salt),x.hash))return null;const ac=x.access||'view';return{role:ac==='view'?'viewer':'editor',canEmail:ac==='edit-email',tabs:x.tabs||null,name:x.name,username:x.username}}
module.exports={auth,hash,users,getStore};
