const crypto=require('crypto'),{auth,hash,users,getStore}=require('./lib/auth');
exports.handler=async e=>{const a=await auth(e);if(!a||a.role!=='admin')return{statusCode:401,body:'Admin only'};
 const st=getStore('commission'),list=await users();
 if(e.httpMethod==='GET')return{statusCode:200,body:JSON.stringify(list.map(({name,username,access,tabs})=>({name,username,access:access||'view',tabs:tabs||null})))};
 if(e.httpMethod==='DELETE'){const u=((e.queryStringParameters||{}).u||'').toLowerCase();await st.set('users',JSON.stringify(list.filter(x=>x.username.toLowerCase()!==u)));return{statusCode:200,body:'ok'}}
 const{name,username,password,access,tabs:tb}=JSON.parse(e.body||'{}'),tabs=Array.isArray(tb)?tb.filter(t=>/^[a-z]{2,12}$/.test(t)).slice(0,20):null,ac=['view','edit','edit-email'].includes(access)?access:'view',old=list.find(x=>x.username.toLowerCase()===String(username).toLowerCase());
 if(!name||!/^[A-Za-z0-9._-]{3,30}$/.test(username||''))return{statusCode:400,body:'Name required; username 3-30 letters, numbers, . _ -'};
 if(old&&!password){await st.set('users',JSON.stringify(list.map(x=>x===old?{...x,name,access:ac,tabs}:x)));return{statusCode:200,body:'ok'}}
 if((password||'').length<8)return{statusCode:400,body:'Password must be at least 8 characters'};
 if(username.toLowerCase()===String(process.env.ADMIN_USER).toLowerCase())return{statusCode:400,body:'That username is reserved'};
 const salt=crypto.randomBytes(16).toString('hex'),rec={name,username,access:ac,tabs,salt,hash:hash(password,salt)};
 await st.set('users',JSON.stringify([...list.filter(x=>x.username.toLowerCase()!==username.toLowerCase()),rec]));return{statusCode:200,body:'ok'}};
