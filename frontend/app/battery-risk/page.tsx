"use client";
import {useState} from "react";
const fields=[
 {key:"technical",label:"Technical review",options:["no_flag","review","urgent","unknown"]},
 {key:"supply_chain",label:"Supply chain evidence",options:["documented","gap","unknown"]},
 {key:"compliance",label:"Compliance evidence",options:["documented","gap","unknown"]},
 {key:"data_integrity",label:"Data integrity evidence",options:["documented","gap","unknown"]},
];
type Result={score:number;priority:string;domains:Record<string,{status:string;points:number;maximum:number}>;unknown_domains:string[];assessment:string};
export default function BatteryRisk(){
 const [values,setValues]=useState<Record<string,string>>({technical:"review",supply_chain:"unknown",compliance:"documented",data_integrity:"gap"});
 const [result,setResult]=useState<Result|null>(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 async function assess(){
  setLoading(true);setError("");setResult(null);
  try{
   const r=await fetch("/api/battery-risk",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(values)});
   if(!r.ok)throw new Error("Assessment failed: "+r.status);
   setResult(await r.json());
  }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setLoading(false);}
 }
 return <main className="min-h-screen bg-slate-950 text-white p-8">
  <p className="text-emerald-400 text-sm tracking-widest">INDUSTRIAL BATTERY INTELLIGENCE</p>
  <h1 className="text-4xl font-bold mt-2">Battery Risk Intelligence</h1>
  <p className="text-slate-400 mt-3">Explainable evidence-gap screening | Four risk domains</p>
  <form className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6" onSubmit={e=>{e.preventDefault();void assess();}}>
   <p className="text-amber-400 mb-4">Illustrative DEMO inputs — not independently verified evidence.</p>
   <div className="grid gap-4 md:grid-cols-2">{fields.map(f=><label key={f.key} className="block text-slate-300">{f.label}<select disabled={loading} className="block w-full mt-2 p-3 bg-slate-950 rounded-lg border border-slate-600 text-white" value={values[f.key]} onChange={e=>{setValues(v=>({...v,[f.key]:e.target.value}));setResult(null);}}>{f.options.map(o=><option key={o} value={o}>{o.replaceAll("_"," ")}</option>)}</select></label>)}</div>
   <button disabled={loading} className="mt-5 bg-sky-600 px-6 py-3 rounded-lg font-bold">{loading?"Assessing…":"Assess Risk"}</button>
   {error&&<p role="alert" className="mt-4 text-red-400">{error}</p>}
  </form>
  {result&&<section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-6">
   <div className="grid gap-4 md:grid-cols-2"><div>Screening score<h2 className="text-3xl font-bold">{result.score}/100</h2></div><div>Review priority<h2 className={"text-3xl font-bold "+(result.priority==="HIGH"?"text-red-400":result.priority==="MEDIUM"?"text-amber-400":"text-emerald-400")}>{result.priority}</h2></div></div>
   <h2 className="text-xl font-bold mt-8">Risk domain breakdown</h2>
   {Object.entries(result.domains).map(([k,v])=><div key={k} className="mt-4"><div className="flex justify-between gap-2"><span>{k.replaceAll("_"," ")} — {v.status.replaceAll("_"," ")}</span><span>{v.points}/{v.maximum}</span></div><div className="h-3 mt-2 bg-slate-800 rounded"><div className="h-3 bg-sky-400 rounded" style={{width:100*v.points/v.maximum+"%"}}/></div></div>)}
   {result.unknown_domains.length>0&&<p className="text-amber-400 mt-5">Missing evidence: {result.unknown_domains.join(", ").replaceAll("_"," ")}. Unknowns are conservatively scored at the domain maximum.</p>}
   <p className="text-amber-400 mt-5">{result.assessment}</p>
  </section>}
  <p className="text-slate-400 mt-6">A low score is not a safety clearance. Use qualified review and verified evidence.</p>
  <a href="/" className="text-sky-400">Back to Main Dashboard</a>
 </main>
}
