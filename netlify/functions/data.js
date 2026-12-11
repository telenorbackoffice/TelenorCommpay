const{getStore,connectLambda}=require('@netlify/blobs');
exports.handler=async e=>{connectLambda(e);
 const[u,p]=Buffer.from((e.headers.authorization||'').replace('Basic ',''),'base64').toString().split(':');
 if(u!==process.env.ADMIN_USER||p!==process.env.ADMIN_PASS)return{statusCode:401,body:'Unauthorized'};
 const st=getStore('commission'),m=(e.queryStringParameters||{}).m;
 try{if(e.httpMethod==='PUT'&&m){await st.set('m-'+m,e.body);return{statusCode:200,body:'ok'}}
  if(m){const v=await st.get('m-'+m);return{statusCode:v?200:404,body:v||''}}
  const{blobs}=await st.list({prefix:'m-'});return{statusCode:200,body:JSON.stringify(blobs.map(b=>b.key.slice(2)))}}
 catch(err){return{statusCode:500,body:err.message}}};
