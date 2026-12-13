"use client";
import {useState} from "react";
type Material={material:string;mass_kg:string;recovery_pct:string};
type Result={materials:{material:string;input_kg:number;recovery_pct:number;recovered_kg:number;unrecovered_kg:number}[];modeled_mass_kg:number;recovered_kg:number;unrecovered_modeled_kg:number;unmodeled_mass_kg:number;recovered_share_of_battery_pct:number;assessment:string};
export default function Recycling(){
 const [mass,setMass]=useState("500");
 const [rows,setRows]=useState<Material[]>([
 {material:"Lithium",mass_kg:"8",recovery_pct:"80"},
 {material:"Copper",mass_kg:"40",recovery_pct:"95"},
 {material:"Aluminium",mass_kg:"60",recovery_pct:"90"},
 {material:"Graphite",mass_kg:"50",recovery_pct:"70"}]);
 const [result,setResult]=useState<Result|null>(null);
 const [error,setError]=useState("");const [loading,setLoading]=useState(false);
 const field="w-full bg-slate-950 border border-slate-600 rounded-lg p-3 text-white";
 const panel="rounded-xl border border-slate-700 bg-slate-900 p-6";
 function update(i:number,k:keyof Material,v:string){setRows(old=>old.map((r,j)=>i===j?{...r,[k]:v}:r));setResult(null);}
 async function calculate(){
  setLoading(true);setError("");setResult(null);
  try{
   const r=await fetch("/api/recycling",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({battery_mass_kg:Number(mass),materials:rows.map(m=>({material:m.material,mass_kg:Number(m.mass_kg),recovery_pct:Number(m.recovery_pct)}))})});
   if(!r.ok)throw new Error(r.status===422?"Invalid inputs: check unique material names, masses and recovery rates.":"Calculation failed: "+r.status);
   setResult(await r.json());
  }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setLoading(false);}
 }
 return <main className="min-h-screen bg-slate-950 text-white p-8">
  <p className="text-emerald-400 text-sm tracking-widest">INDUSTRIAL BATTERY INTELLIGENCE</p>
  <h1 className="text-4xl font-bold mt-2">Recycling Management</h1>
  <p className="text-slate-400 mt-3">Material recovery • Mass balance • Circular economy</p>
  <form className={panel+" mt-8"} onSubmit={e=>{e.preventDefault();void calculate();}}>
   <p className="text-amber-400 mb-4">Illustrative DEMO inputs — not measured recovery data.</p>
   <fieldset disabled={loading}>
   <label>Battery mass (kg)<input className={field+" mt-2 mb-5"} type="number" step="any" min="0.000001" max="10000000" required value={mass} onChange={e=>{setMass(e.target.value);setResult(null);}}/></label>
   {rows.map((r,i)=><div key={i} className="grid gap-3 md:grid-cols-4 mb-4 items-end">
   <label>Material<input required maxLength={80} className={field} value={r.material} onChange={e=>update(i,"material",e.target.value)}/></label>
   <label>Mass (kg)<input required type="number" min={0} max={10000000} step="any" className={field} value={r.mass_kg} onChange={e=>update(i,"mass_kg",e.target.value)}/></label>
   <label>Recovery (%)<input required type="number" min={0} max={100} step="any" className={field} value={r.recovery_pct} onChange={e=>update(i,"recovery_pct",e.target.value)}/></label>
   <button type="button" disabled={rows.length===1} className="border border-slate-600 p-3 rounded-lg" onClick={()=>{setRows(v=>v.filter((_,j)=>i!==j));setResult(null);}}>Remove</button>
   </div>)}
   <div className="flex flex-wrap gap-3"><button type="button" disabled={rows.length>=30} className="border border-sky-600 px-5 py-3 rounded-lg" onClick={()=>{setRows(v=>[...v,{material:"",mass_kg:"0",recovery_pct:"0"}]);setResult(null);}}>Add Material</button>
   <button disabled={loading} className="bg-sky-600 px-6 py-3 rounded-lg font-bold">{loading?"Calculating…":"Calculate Recovery"}</button></div>
   </fieldset>
   {error&&<p role="alert" className="text-red-400 mt-4">{error}</p>}
  </form>
  {result&&<section className={panel+" mt-6"}>
    <div className="grid gap-4 md:grid-cols-3">
    {[["Recovered mass",result.recovered_kg.toFixed(2)+" kg"],["Unrecovered modeled mass",result.unrecovered_modeled_kg.toFixed(2)+" kg"],["Unmodeled mass",result.unmodeled_mass_kg.toFixed(2)+" kg"],["Recovered share of battery",result.recovered_share_of_battery_pct.toFixed(2)+"%"]].map(([label,value])=><div key={label} className="border border-slate-700 rounded-lg p-4"><p>{label}</p><h2 className="text-2xl text-emerald-400 font-bold">{value}</h2></div>)}
    </div>
    <h2 className="text-xl font-bold mt-6">Material Recovery Breakdown</h2>
    {result.materials.map(m=><div key={m.material} className="mt-4"><div className="flex justify-between"><span>{m.material}</span><span>{m.recovered_kg.toFixed(2)} / {m.input_kg.toFixed(2)} kg ({m.recovery_pct}%)</span></div><div className="bg-slate-700 h-3 rounded mt-2"><div className="bg-emerald-500 h-3 rounded" style={{width:m.recovery_pct+"%"}}/></div></div>)}
    <p className="text-amber-400 mt-5">{result.assessment}</p>
  </section>}
  <p className="text-slate-400 mt-6">Mass balance scenario only. Unmodeled mass is not assumed to be waste or recovered.</p>
  <a href="/" className="text-sky-400">Back to Main Dashboard</a>
 </main>
}
