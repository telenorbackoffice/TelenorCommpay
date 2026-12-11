const{auth}=require('./lib/auth');
exports.handler=async e=>{const a=await auth(e);return a?{statusCode:200,body:JSON.stringify({role:a.role,name:a.name})}:{statusCode:401,body:''}};
