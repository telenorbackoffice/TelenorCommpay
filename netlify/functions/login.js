const{auth}=require('./lib/auth');
exports.handler=async e=>{const a=await auth(e);return a?{statusCode:200,body:JSON.stringify({role:a.role,name:a.name,canEmail:a.canEmail,tabs:a.tabs||null})}:{statusCode:401,body:''}};
