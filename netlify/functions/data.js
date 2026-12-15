const{auth,getStore}=require('./lib/auth');
exports.handler=async e=>{const a=await auth(e);if(!a)return{statusCode:401,body:'Unauthorized'};
 const st=getStore('commission'),m=(e.queryStringParameters||{}).m;
 try{if(e.httpMethod==='PUT'&&m){if(a.role==='viewer')return{statusCode:403,body:'View only'};await st.set('m-'+m,e.body);return{statusCode:200,body:'ok'}}
  if(m){const v=await st.get('m-'+m);return{statusCode:v?200:404,body:v||''}}
  const{blobs}=await st.list({prefix:'m-'});return{statusCode:200,body:JSON.stringify(blobs.map(b=>b.key.slice(2)))}}
 catch(err){return{statusCode:500,body:err.message}}};
