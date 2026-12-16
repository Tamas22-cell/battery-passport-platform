"use client";
import {useEffect,useState} from "react";
type Sample={timestamp:number;source:string;soc_percent:number;soh_percent:number;current_a:number;pack_voltage_v:number;power_kw:number;imbalance_mv:number;cells:{cell:number;voltage_v:number;temperature_c:number}[];warnings:string[]};
const API=process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
export default function BMS(){
 const [samples,setSamples]=useState<Sample[]>([]);
 const [error,setError]=useState(false);
 useEffect(()=>{let active=true;let busy=false;const controller=new AbortController();
 async function refresh(){if(busy)return;busy=true;try{const r=await fetch(API+"/bms/telemetry",{cache:"no-store",signal:controller.signal});if(!r.ok)throw Error();const d:Sample=await r.json();if(active){setSamples(s=>[...s,d].slice(-60));setError(false)}}catch{if(active)setError(true)}finally{busy=false}}
 refresh();const timer=setInterval(refresh,5000);return()=>{active=false;controller.abort();clearInterval(timer)}},[]);
 const [hours,setHours]=useState(1);
 const [history,setHistory]=useState<Sample[]>([]);
 const [historyError,setHistoryError]=useState(false);
 useEffect(()=>{let active=true;const controller=new AbortController();
 async function load(){try{const r=await fetch(API+"/bms/history?hours="+hours,{cache:"no-store",signal:controller.signal});if(!r.ok)throw Error();const d=await r.json();if(active){setHistory(d.samples);setHistoryError(false)}}catch{if(active)setHistoryError(true)}}
 setHistory([]);load();const timer=setInterval(load,60000);return()=>{active=false;controller.abort();clearInterval(timer)}},[hours]);
 const d=samples.at(-1);
 return <main className="min-h-screen bg-slate-950 text-white p-8">
 <a href="/" className="text-emerald-400">← Battery Passport Platform</a>
 <h1 className="text-4xl font-bold mt-4">BMS Telemetry</h1>
 <p className="text-amber-400 my-4">SIMULATION ONLY · No physical battery connected · Not safety-certified</p>
 {error&&<p role="alert" className="text-red-400">Telemetry unavailable. Last displayed sample may be stale.</p>}
 {!d?<p>Waiting for telemetry...</p>:<>
 <p className="text-slate-400 mb-4">Last sample: {new Date(d.timestamp*1000).toLocaleTimeString()}</p>
 <section className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">{[["SOC",d.soc_percent,"%"],["SOH (fixed demo)",d.soh_percent,"%"],["Current",d.current_a,"A"],["Pack voltage",d.pack_voltage_v,"V"],["Power",d.power_kw,"kW"],["Imbalance",d.imbalance_mv,"mV"]].map(([label,value,unit])=><div key={label} className="bg-slate-900 border border-slate-800 rounded-xl p-5"><p className="text-slate-400">{label}</p><p className="text-2xl font-bold text-emerald-400">{value} {unit}</p></div>)}</section>
 <section className="grid md:grid-cols-2 gap-5">{(["voltage_v","temperature_c"] as const).map(metric=><div key={metric} className="bg-slate-900 border border-slate-800 rounded-xl p-5"><h2 className="text-xl font-bold mb-4">{metric==="voltage_v"?"Cell voltage (V)":"Cell temperature (°C)"}</h2><div className="flex items-end gap-1 h-48">{d.cells.map(c=><div key={c.cell} className="flex-1 flex flex-col items-center justify-end h-full"><span className="text-xs">{c[metric]}</span><div className="w-full bg-cyan-500 rounded-t" style={{height:Math.min(100,c[metric]/(metric==="voltage_v"?4.2:50)*85)+"%"}}/><span className="text-xs">{c.cell}</span></div>)}</div></div>)}</section>
 <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 mt-5"><h2 className="text-xl font-bold">SOC trend · session samples</h2><svg viewBox="0 0 600 120" className="w-full" role="img" aria-label="Simulated state of charge trend">{samples.length>1&&<polyline fill="none" stroke="#34d399" strokeWidth="2" points={samples.map((s,i)=>i*600/(samples.length-1)+","+(120-s.soc_percent*1.2)).join(" ")}/>}</svg><p className="text-slate-400">{samples.length} samples · 0–100% scale · browser session only</p></section>
 <section className="mt-5 bg-slate-900 border border-slate-800 rounded-xl p-5"><h2 className="text-xl font-bold">Persistent SOC history</h2><select aria-label="History range" className="bg-slate-800 p-2 my-3" value={hours} onChange={e=>setHours(Number(e.target.value))}>{[1,6,24].map(h=><option key={h} value={h}>{h} hours</option>)}</select>{historyError?<p className="text-red-400">History unavailable</p>:<><svg viewBox="0 0 600 120" className="w-full" role="img" aria-label="Stored simulated SOC history">{history.map((s,i)=><circle key={i} cx={Math.max(0,Math.min(600,600-(Date.now()/1000-s.timestamp)*600/(hours*3600)))} cy={120-s.soc_percent*1.2} r="2" fill="#34d399"/>)}</svg><p>{history.length} stored simulated samples · 0–100% SOC scale</p></>}</section>
 <section className="mt-5 bg-slate-900 border border-slate-800 rounded-xl p-5"><h2 className="text-xl font-bold">Demo warnings</h2>{d.warnings.length?d.warnings.map(w=><p key={w} className="text-amber-400">{w}</p>):<p className="text-emerald-400">No simulated warnings</p>}</section></>}
 </main>
}
