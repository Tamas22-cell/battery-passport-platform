"use client";
import {useState} from "react";
const numericGroups = {
 telemetry: {soh_percent:78,temperature_c:42,cell_imbalance_mv:65,cycles:1200,degradation_pct_per_100_cycles:1.5},
 carbon: {capacity_kwh:75,materials_kg_co2e:3000,manufacturing_kwh:1500,electricity_kg_co2e_per_kwh:0.4,transport_kg_co2e:200,end_of_life_kg_co2e:100}
};
type Result={priority:string;maintenance:{score:number;priority:string};risk:{score:number;priority:string};carbon:{total_kg_co2e:number;kg_co2e_per_kwh_capacity:number};findings:{source:string;text:string}[];method:string};
const panel="rounded-xl border border-slate-700 bg-slate-900 p-6";
export default function AgentPage(){
 const [numbers,setNumbers]=useState<Record<string,string>>(Object.fromEntries(Object.values(numericGroups).flatMap(g=>Object.entries(g)).map(([k,v])=>[k,String(v)])));
 const [evidence,setEvidence]=useState<Record<string,string>>({technical:"review",supply_chain:"unknown",compliance:"documented",data_integrity:"gap"});
 const [result,setResult]=useState<Result|null>(null);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 async function analyze(){
  setLoading(true);setError("");setResult(null);
  try{
   const group=(g:Record<string,number>)=>Object.fromEntries(Object.keys(g).map(k=>[k,Number(numbers[k])]));
   const r=await fetch("/api/battery-agent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({telemetry:group(numericGroups.telemetry),carbon:group(numericGroups.carbon),evidence})});
   if(!r.ok)throw new Error("Analysis failed: "+r.status);
   setResult(await r.json());
  }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setLoading(false);}
 }
 return <main className="min-h-screen bg-slate-950 text-white p-8">
  <p className="text-emerald-400 text-sm tracking-widest">INDUSTRIAL BATTERY INTELLIGENCE</p>
  <h1 className="text-4xl font-bold mt-2">Battery Agent — Integrated Analysis</h1>
  <p className="text-slate-400 mt-3">Deterministic orchestration • Maintenance • Risk • Carbon</p>
  <form className="mt-8 space-y-5" onSubmit={e=>{e.preventDefault();void analyze();}}>
   <p className="text-amber-400">Illustrative DEMO inputs — not live battery data.</p>
   {Object.entries(numericGroups).map(([name,g])=><section key={name} className={panel}><h2 className="text-xl font-bold mb-4 capitalize">{name}</h2><div className="grid gap-4 md:grid-cols-2">{Object.keys(g).map(k=><label key={k}>{k.replaceAll("_"," ")}<input required type="number" step={k==="cycles"?1:"any"} value={numbers[k]} onChange={e=>{setNumbers(v=>({...v,[k]:e.target.value}));setResult(null);}} className="block w-full mt-2 p-3 bg-slate-950 border border-slate-600 rounded-lg"/></label>)}</div></section>)}
   <section className={panel}><h2 className="text-xl font-bold mb-4">Evidence status</h2><div className="grid gap-4 md:grid-cols-2">{Object.entries(evidence).map(([k,v])=><label key={k}>{k.replaceAll("_"," ")}<select value={v} onChange={e=>{setEvidence(p=>({...p,[k]:e.target.value}));setResult(null);}} className="block w-full mt-2 p-3 bg-slate-950 border border-slate-600 rounded-lg">{(k==="technical"?["no_flag","review","urgent","unknown"]:["documented","gap","unknown"]).map(o=><option key={o}>{o}</option>)}</select></label>)}</div></section>
   <button disabled={loading} className="bg-sky-600 px-6 py-3 rounded-lg font-bold">{loading?"Analyzing…":"Run Integrated Analysis"}</button>
   {error&&<p role="alert" className="text-red-400">{error}</p>}
  </form>
  {result&&<section className={panel+" mt-6"}><h2 className="text-2xl font-bold">Analysis report</h2><div className="grid gap-4 md:grid-cols-2 mt-4">
  {[["Review priority",result.priority],["Maintenance score",result.maintenance.score+"/100"],["Risk score",result.risk.score+"/100"],["Scenario emissions",result.carbon.total_kg_co2e.toLocaleString()+" kg CO₂e"]].map(([k,v])=><div key={k} className="bg-slate-950 p-4 rounded-lg"><p>{k}</p><p className="text-2xl font-bold text-sky-400">{v}</p></div>)}</div>
  <h3 className="text-xl font-bold mt-6">Findings</h3>{result.findings.map(f=><div key={f.source} className="border-l-4 border-sky-500 pl-4 mt-4"><h4 className="font-bold">{f.source}</h4><p>{f.text}</p></div>)}
  <p className="text-amber-400 mt-6">{result.method}</p></section>}
  <p className="text-slate-400 mt-6">Not a safety clearance, official LCA or regulatory certification.</p><a href="/" className="text-sky-400">Back to Main Dashboard</a>
 </main>
}
