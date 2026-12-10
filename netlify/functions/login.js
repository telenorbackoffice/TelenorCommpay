exports.handler=async e=>{const{u,p}=JSON.parse(e.body||'{}');return{statusCode:u===process.env.ADMIN_USER&&p===process.env.ADMIN_PASS?200:401,body:''}};
