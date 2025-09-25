import type { NextApiRequest, NextApiResponse } from 'next'
import { setCors } from '../../lib/cors'
import { getJobStatus } from '../../lib/replicate'

export default async function handler(req:NextApiRequest,res:NextApiResponse){
  if(setCors(req,res)) return;
  const jobId=String(req.query.jobId||'');
  if(!jobId) return res.status(400).json({error:'Missing jobId'});
  const st=await getJobStatus(jobId);
  return res.status(200).json(st);
}
