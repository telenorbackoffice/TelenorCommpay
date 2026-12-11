const nodemailer=require('nodemailer'),{auth}=require('./lib/auth');
exports.handler=async e=>{const a=await auth(e);if(!a||a.role!=='admin')return{statusCode:401,body:'Unauthorized'};
 const{to,cc,subject,html}=JSON.parse(e.body);
 const t=nodemailer.createTransport({service:'gmail',auth:{user:process.env.GMAIL_USER,pass:process.env.GMAIL_APP_PASSWORD}});
 try{await t.sendMail({from:process.env.GMAIL_USER,to,cc:cc||undefined,subject,html,text:html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')});return{statusCode:200,body:'ok'}}catch(err){return{statusCode:500,body:err.message}}};
