"use client";
import {useState} from "react";
const fields=[["soh_percent","State of health (%)",76,0,100],["temperature_c","Temperature (°C)",42,-60,150],["cell_imbalance_mv","Cell imbalance (mV)",65,0,5000],["cycles","Charge cycles",1200,0,1000000],["degradation_pct_per_100_cycles","Degradation (% points / 100 cycles)",1.5,0,100]] as const;
type Result={score:number;priority:string;factors:{name:string;points:number}[];recommendation:string;method:string};
export default function Maintenance(){
 const [values,setValues]=useState<Record<string,string>>(Object.fromEntries(fields.map(([k,,v])=>[k,String(v)])));
 const [result,setResult]=useState<Result|null>(null);
 const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 async function assess(){setLoading(true);setError("");setResult(null);try{
 const r=await fetch("/api/predictive-maintenance",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(fields.map(([k])=>[k,Number(values[k])])))});
 if(!r.ok)throw Error("Assessment failed: "+r.status);setResult(await r.json());
 }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setLoading(false);}}
 return <main className="min-h-screen bg-slate-950 text-white p-8">
 <p className="text-emerald-400 tracking-widest">INDUSTRIAL BATTERY INTELLIGENCE</p>
 <h1 className="text-4xl font-bold mt-2">Predictive Maintenance</h1>
 <p className="text-slate-400 mt-3">Explainable rule-based maintenance screening</p>
 <form onSubmit={e=>{e.preventDefault();void assess();}} className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6">
 <p className="text-amber-400 mb-4">Illustrative DEMO telemetry — not live sensor data.</p>
 <div className="grid gap-4 md:grid-cols-2">{fields.map(([k,label,,min,max])=><label key={k}>{label}<input required type="number" step={k==="cycles"?1:"any"} min={min} max={max} value={values[k]} onChange={e=>{setValues(v=>({...v,[k]:e.target.value}));setResult(null);}} className="block w-full mt-2 p-3 bg-slate-950 border border-slate-600 rounded-lg"/></label>)}</div>
 <button disabled={loading} className="mt-5 bg-sky-600 px-6 py-3 rounded-lg font-bold">{loading?"Assessing…":"Assess Maintenance"}</button>
 {error&&<p role="alert" className="text-red-400 mt-4">{error}</p>}</form>
 {result&&<section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-6">
 <div className="grid gap-4 md:grid-cols-2"><div>Screening score<h2 className="text-3xl font-bold">{result.score}/100</h2></div><div>Review priority<h2 className={"text-3xl font-bold "+(result.priority==="HIGH"?"text-red-400":result.priority==="REVIEW"?"text-amber-400":"text-emerald-400")}>{result.priority}</h2></div></div>
 <h2 className="text-xl font-bold mt-6">Contributing factors</h2>{result.factors.map(f=><div key={f.name} className="mt-4"><div className="flex justify-between"><span>{f.name}</span><span>{f.points} points</span></div><div className="h-2 bg-slate-800 rounded mt-2"><div className="h-2 bg-sky-500 rounded" style={{width:f.points+"%"}}/></div></div>)}
 <p className="mt-6">{result.recommendation}</p><p className="text-amber-400 mt-3">{result.method}</p></section>}
 <p className="text-slate-400 mt-6">Not a substitute for BMS alarms, manufacturer limits or qualified inspection.</p><a href="/" className="text-sky-400">Back to Main Dashboard</a></main>
}
