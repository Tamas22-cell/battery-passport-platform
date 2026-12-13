"use client";
import {useState} from "react";
const fields=[
["capacity_kwh","Nominal capacity (kWh)",75,0.1,10000],
["soh_percent","State of health (%)",90,0.01,100],
["initial_soc_percent","Initial state of charge (%)",80,0,100],
["power_kw","Power (kW; positive discharge, negative charge)",20,-1000,1000],
["efficiency_percent","Energy efficiency (%)",95,50,100],
["ambient_c","Ambient temperature (°C)",25,-50,60],
["initial_temperature_c","Initial battery temperature (°C)",25,-50,100],
["thermal_resistance_c_per_kw","Thermal resistance (°C/kW)",4,0.001,100],
["thermal_capacity_kwh_per_c","Thermal capacity (kWh/°C)",0.2,0.01,100],
["duration_minutes","Duration (minutes)",60,5,1440],
] as const;
type Point={minute:number;soc_percent:number;temperature_c:number};
type Result={usable_capacity_kwh:number;net_delivered_energy_kwh:number;final_soc_percent:number;final_temperature_c:number;points:Point[];assessment:string};
function Plot({points,metric,title,color}:{points:Point[];metric:"soc_percent"|"temperature_c";title:string;color:string}){
 const lo=metric==="soc_percent"?0:Math.min(...points.map(p=>p[metric]))-1;
 const hi=metric==="soc_percent"?100:Math.max(...points.map(p=>p[metric]))+1;
 const duration=points[points.length-1].minute;
 const path=points.map(p=>((p.minute/duration)*540+45)+","+(180-(p[metric]-lo)/(hi-lo)*155)).join(" ");
 return <div className="rounded-xl border border-slate-700 p-4"><h3 className="font-bold">{title}</h3><svg viewBox="0 0 610 215" role="img" aria-label={title} className="w-full">
 {[0,1,2,3,4].map(i=><g key={i}><line x1="45" x2="585" y1={25+i*38.75} y2={25+i*38.75} stroke="#334155"/><text x="40" y={29+i*38.75} fill="#cbd5e1" textAnchor="end" fontSize="11">{(hi-(hi-lo)*i/4).toFixed(1)}</text></g>)}
 <polyline points={path} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round"/><text x="45" y="200" fill="#cbd5e1" fontSize="11">0 min</text><text x="585" y="200" textAnchor="end" fill="#cbd5e1" fontSize="11">{duration} min</text></svg></div>
}
export default function DigitalTwin(){
 const [values,setValues]=useState<Record<string,string>>(Object.fromEntries(fields.map(([k,,v])=>[k,String(v)])));
 const [result,setResult]=useState<Result|null>(null);
 const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 async function run(){
 setLoading(true);setError("");setResult(null);
 try{const r=await fetch("/api/digital-twin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(fields.map(([k])=>[k,Number(values[k])])))});
 if(!r.ok)throw new Error("Simulation failed: "+r.status);setResult(await r.json());
 }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setLoading(false);}
 }
 return <main className="min-h-screen bg-slate-950 text-white p-8">
 <p className="text-emerald-400 text-sm tracking-widest">INDUSTRIAL BATTERY INTELLIGENCE</p><h1 className="text-4xl font-bold mt-2">Battery Digital Twin</h1><p className="text-slate-400 mt-3">Energy balance • thermal response • time-series simulation</p>
 <form onSubmit={e=>{e.preventDefault();void run();}} className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6">
 <p className="text-amber-400 mb-4">Illustrative DEMO parameters — not live sensor data.</p>
 <div className="grid gap-4 md:grid-cols-2">{fields.map(([k,label,,min,max])=><label key={k} className="block text-slate-300">{label}<input required type="number" step={k==="duration_minutes"?1:"any"} min={min} max={max} value={values[k]} onChange={e=>{setValues(v=>({...v,[k]:e.target.value}));setResult(null);}} className="block w-full mt-2 p-3 bg-slate-950 rounded-lg border border-slate-600 text-white"/></label>)}</div>
 <button disabled={loading} className="mt-5 bg-sky-600 px-6 py-3 rounded-lg font-bold">{loading?"Simulating…":"Run Simulation"}</button>{error&&<p role="alert" className="text-red-400 mt-4">{error}</p>}
 </form>
 {result&&<section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-6">
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Usable capacity",result.usable_capacity_kwh,"kWh"],["Net delivered energy",result.net_delivered_energy_kwh,"kWh"],["Final SoC",result.final_soc_percent,"%"],["Final temperature",result.final_temperature_c,"°C"]].map(([label,v,u])=><div key={label} className="border border-slate-700 rounded-lg p-4">{label}<h2 className="text-2xl font-bold text-emerald-400">{Number(v).toFixed(2)} {u}</h2></div>)}</div>
 <div className="grid gap-4 lg:grid-cols-2 mt-6"><Plot points={result.points} metric="soc_percent" title="State of charge (%)" color="#34d399"/><Plot points={result.points} metric="temperature_c" title="Temperature (°C)" color="#fbbf24"/></div>
 <p className="text-amber-400 mt-4">{result.assessment}</p></section>}
 <p className="text-slate-400 mt-6">No voltage, cell-level or safety control model. Not a substitute for BMS or qualified testing.</p><a href="/" className="text-sky-400">Back to Main Dashboard</a>
 </main>
}
