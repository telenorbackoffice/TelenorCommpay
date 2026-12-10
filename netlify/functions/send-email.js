const nodemailer=require('nodemailer');
exports.handler=async e=>{const[u,p]=Buffer.from((e.headers.authorization||'').replace('Basic ',''),'base64').toString().split(':');
 if(u!==process.env.ADMIN_USER||p!==process.env.ADMIN_PASS)return{statusCode:401,body:'Unauthorized'};
 const{to,cc,subject,text}=JSON.parse(e.body);
 const t=nodemailer.createTransport({service:'gmail',auth:{user:process.env.GMAIL_USER,pass:process.env.GMAIL_APP_PASSWORD}});
 try{await t.sendMail({from:process.env.GMAIL_USER,to,cc:cc||undefined,subject,text});return{statusCode:200,body:'ok'}}catch(err){return{statusCode:500,body:err.message}}};
