const endpoint='https://vbtnshafykocfootqvaz.supabase.co/rest/v1/rpc/portfolio_measure_v1';
const publishable='sb_publishable_6NrjWh41zcaG1FZIZ-5feg_dFBEa49G';
const projects=new Set(['Healthy & Pretty Clinic','CVO - Clear Vision','Dr. Nancy - Endocrinology Clinic','Cue Capital Real Estate','Mindwear Altamayoz Center','Aura Film KSA','AW - Dr. Ahmed Hany Wahdan','دكتور ندى مجدى','Dr. Hossam Abdelaziz Surgery']);
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return res.status(403).end();
 const token=process.env.PORTFOLIO_METRICS_WRITE;
 if(!token)return res.status(503).end();
 const {sid,vid,kind,item='',elapsed=0,is_quick=false}=req.body||{};
 const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
 if(!uuid.test(sid)||!uuid.test(vid)||!['visit','time','whatsapp','cv','project'].includes(kind)||typeof is_quick!=='boolean'||!Number.isInteger(elapsed)||elapsed<0||elapsed>120||(kind==='project'?!projects.has(item):item!==''))return res.status(400).end();
 const country=req.headers['x-vercel-ip-country'],region=/^[A-Z]{2}$/.test(country)?country:'ZZ';
 try{
 const r=await fetch(endpoint,{method:'POST',headers:{apikey:publishable,'Content-Type':'application/json'},body:JSON.stringify({token,sid,vid,region,kind,item,elapsed,is_quick}),signal:AbortSignal.timeout(4500)});
 return res.status(r.ok?204:502).end()
 }catch{return res.status(503).end()}
};
