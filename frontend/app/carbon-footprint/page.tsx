"use client";
import {useState} from "react";
const fields = [
 ["capacity_kwh","Battery capacity (kWh)",75],
 ["materials_kg_co2e","Materials (kg CO₂e)",3000],
 ["manufacturing_kwh","Manufacturing electricity (kWh)",1500],
 ["electricity_kg_co2e_per_kwh","Electricity emission factor (kg CO₂e/kWh)",0.4],
 ["transport_kg_co2e","Transport (kg CO₂e)",200],
 ["end_of_life_kg_co2e","End of life (kg CO₂e)",100],
] as const;
type Result={stages_kg_co2e:Record<string,number>;total_kg_co2e:number;kg_co2e_per_kwh_capacity:number;assessment:string};
export default function CarbonFootprint(){
 const [values,setValues]=useState<Record<string,string>>(Object.fromEntries(fields.map(([k,,v])=>[k,String(v)])));
 const [result,setResult]=useState<Result|null>(null);
 const [error,setError]=useState("");
 const [loading,setLoading]=useState(false);
 async function calculate(){
  setLoading(true);setError("");setResult(null);
  try{
   const r=await fetch("/api/carbon-footprint",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.fromEntries(fields.map(([k])=>[k,Number(values[k])])))});
   if(!r.ok)throw new Error("Calculation failed: "+r.status);
   setResult(await r.json());
  }catch(e){setError(e instanceof Error?e.message:"Request failed");}finally{setLoading(false);}
 }
 return <main className="min-h-screen bg-slate-950 text-white p-8">
  <p className="text-emerald-400 text-sm tracking-widest">INDUSTRIAL BATTERY INTELLIGENCE</p>
  <h1 className="text-4xl font-bold mt-2">Carbon Footprint Analytics</h1>
  <p className="text-slate-400 mt-3">Scenario calculator • kg CO₂e • capacity-normalized intensity</p>
  <form className="mt-8 rounded-xl border border-slate-700 bg-slate-900 p-6" onSubmit={e=>{e.preventDefault();void calculate();}}>
   <h2 className="text-xl font-bold mb-4">Scenario inputs</h2>
   <p className="text-amber-400 mb-4">Illustrative DEMO values, not actual battery emissions.</p>
   <div className="grid gap-4 md:grid-cols-2">{fields.map(([k,label])=><label key={k} className="block text-slate-300">{label}<input required type="number" step="any" min={k==="capacity_kwh"?0.000001:0} max={k==="electricity_kg_co2e_per_kwh"?10:k==="capacity_kwh"?1000000:1e12} className="block w-full mt-2 p-3 bg-slate-950 rounded-lg border border-slate-600 text-white" value={values[k]} onChange={e=>{setValues(v=>({...v,[k]:e.target.value}));setResult(null);}}/></label>)}</div>
   <button disabled={loading} className="mt-5 bg-sky-600 px-6 py-3 rounded-lg font-bold">{loading?"Calculating…":"Calculate Footprint"}</button>
   {error&&<p role="alert" className="mt-4 text-red-400">{error}</p>}
  </form>
  {result&&<section className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-6">
   <div className="grid gap-4 md:grid-cols-2"><div>Total scenario emissions<h2 className="text-3xl text-emerald-400 font-bold">{result.total_kg_co2e.toLocaleString()} kg CO₂e</h2></div><div>Per kWh battery capacity<h2 className="text-3xl text-sky-400 font-bold">{result.kg_co2e_per_kwh_capacity.toFixed(2)} kg CO₂e/kWh</h2></div></div>
   <h2 className="text-xl font-bold mt-8">Stage breakdown</h2>
   {Object.entries(result.stages_kg_co2e).map(([k,v])=><div key={k} className="mt-4"><div className="flex justify-between"><span>{k.replaceAll("_"," ")}</span><span>{v.toLocaleString()} kg CO₂e</span></div><div className="h-3 mt-2 bg-slate-800 rounded"><div className="h-3 bg-emerald-500 rounded" style={{width:(result.total_kg_co2e?100*v/result.total_kg_co2e:0)+"%"}}/></div></div>)}
   <p className="text-amber-400 mt-6">{result.assessment}</p>
  </section>}
  <p className="text-slate-400 mt-6">Excludes unspecified emissions and use-phase impacts. Not an official EU carbon footprint declaration.</p>
  <a href="/" className="text-sky-400">Back to Main Dashboard</a>
 </main>
}
