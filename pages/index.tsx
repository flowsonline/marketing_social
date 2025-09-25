import React,{useEffect,useMemo,useRef,useState} from 'react'
const ALL_FORMATS=['Reel (9:16)','Story (9:16)','Square (1:1)','Wide (16:9)'] as const
type FormatId=typeof ALL_FORMATS[number]
type Status={status:'starting'|'processing'|'succeeded'|'failed';url?:string|null;error?:string}
export default function Home(){
  const [postDesc,setPostDesc]=useState('')
  const [tone,setTone]=useState('Cinematic')
  const [format,setFormat]=useState<FormatId>('Reel (9:16)')
  const [script,setScript]=useState('')
  const [jobId,setJobId]=useState<string|null>(null)
  const [render,setRender]=useState<Status|null>(null)
  const [rendering,setRendering]=useState(false)
  const pollRef=useRef<ReturnType<typeof setInterval>|null>(null)
  const phoneOrientation: 'vertical'|'horizontal'|'square'=useMemo(()=>format.includes('Wide')?'horizontal':format.includes('Square')?'square':'vertical',[format])
  function generateCopy(){const s=postDesc?`Hook: ${postDesc}\nBody: Stay on-brand.\nCTA: Tap to learn more!`:`Hook: Big idea.\nBody: Stay on-brand.\nCTA: Tap to learn more!`;setScript(`${tone.toLowerCase()} ${format.toLowerCase()}\n\n${s}`)}
  async function startRender(){setRendering(true);setRender(null);setJobId(null);const r=await fetch('/api/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:postDesc||'Short brand promo',tone,format})});const j=await r.json();if(!r.ok){setRender({status:'failed',error:j?.error||'render error'});setRendering(false);return;}setJobId(j.jobId)}
  useEffect(()=>{if(!jobId) return;pollRef.current&&clearInterval(pollRef.current);pollRef.current=setInterval(async()=>{try{const r=await fetch(`/api/status?jobId=${jobId}`);const j:Status=await r.json();setRender(j);if(j.status==='succeeded'||j.status==='failed'){pollRef.current&&clearInterval(pollRef.current);setRendering(false)}}catch{}},900);return()=>{pollRef.current&&clearInterval(pollRef.current)}},[jobId])
  return <div style={{padding:24,color:'#e8eefd',background:'#0b1220',minHeight:'100svh'}}>
    <h1>Orion — MVP</h1>
    <div>
      <label>Post description</label>
      <textarea rows={3} value={postDesc} onChange={e=>setPostDesc(e.target.value)} />
      <div>
        <label>Tone</label>
        <select value={tone} onChange={e=>setTone(e.target.value)}>
          <option>Cinematic</option><option>Minimal</option><option>Playful</option><option>Bold</option>
        </select>
        <label>Format</label>
        <select value={format} onChange={e=>setFormat(e.target.value as FormatId)}>
          {ALL_FORMATS.map(f=><option key={f}>{f}</option>)}
        </select>
      </div>
      <button onClick={generateCopy}>Generate Copy (AI)</button>
      <button onClick={startRender} disabled={rendering}>{rendering?'Starting…':'Generate (Video/Image)'}</button>
    </div>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginTop:16}}>
      <div style={{border:'1px solid #334',borderRadius:8,padding:12}}>
        {render?.status==='succeeded'? <img src={render.url||''} style={{width:'100%'}}/> : <div>{rendering? (render?.status||'starting…') : 'Waiting for preview…'} {render?.error?`— ${render.error}`:''}</div>}
      </div>
      <div style={{border:'1px solid #334',borderRadius:8,padding:12}}>
        <div style={{fontWeight:700,marginBottom:6}}>Copy</div>
        <pre style={{whiteSpace:'pre-wrap'}}>{script||'Click “Generate Copy”'}</pre>
      </div>
    </div>
  </div>
}
