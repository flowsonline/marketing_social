import type { NextApiRequest, NextApiResponse } from 'next'
import { setCors } from '../../lib/cors'
import { startReplicateJob } from '../../lib/replicate'

type RenderBody={prompt?:string;format?:string}
function inferAspect(format?:string):'9:16'|'1:1'|'16:9'{const f=(format||'').toLowerCase();if(f.includes('square')||f.includes('(1:1)'))return '1:1';if(f.includes('wide')||f.includes('16:9'))return '16:9';return '9:16'}

export default async function handler(req:NextApiRequest,res:NextApiResponse){
  if(setCors(req,res)) return;
  if(req.method!=='POST') return res.status(405).json({error:'Method Not Allowed'});
  const body=(req.body||{}) as RenderBody;
  const prompt=(body.prompt||'').trim();
  if(!prompt) return res.status(400).json({error:'Missing prompt'});
  const aspect=inferAspect(body.format);
  const out=await startReplicateJob({prompt,aspect});
  return res.status(200).json({jobId:out.jobId});
}
