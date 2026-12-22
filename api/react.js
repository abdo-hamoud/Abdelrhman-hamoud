const endpoint='https://vbtnshafykocfootqvaz.supabase.co/rest/v1/rpc/hamoud_react';
const publishable='sb_publishable_6NrjWh41zcaG1FZIZ-5feg_dFBEa49G';
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).end();
 const {work_id,actor,choice}=req.body||{};
 if(typeof work_id!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(work_id)||typeof actor!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(actor)||!['read','heart','fire','clear'].includes(choice))return res.status(400).end();
 const token=process.env.PORTFOLIO_METRICS_WRITE;
 if(!token)return res.status(503).end();
 try{
 const r=await fetch(endpoint,{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({token,actor,work_id,choice}),signal:AbortSignal.timeout(5000)});
 if(!r.ok)return res.status(502).end();
 return res.status(200).json(await r.json())
 }catch{return res.status(503).end()}
};
