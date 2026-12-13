"use client";
import { useEffect, useState } from "react";

type Battery = { battery_id: string; serial_number: string; manufacturer: string };
type Material = { material: string; origin_country: string; evidence_hash: string | null; verification: string };
type Trace = { battery_id: string; lot_count: number; materials: Material[] };
const panel = { background: "#111827", border: "1px solid #334155", borderRadius: 16, padding: 24 };
const API = "/api/supply-chain";

export default function SupplyChainPage() {
  const [batteries, setBatteries] = useState<Battery[]>([]);
  const [id, setId] = useState("");
  const [trace, setTrace] = useState<Trace | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(API, { cache: "no-store" }).then(async r => {
      if (!r.ok) throw new Error("Battery list unavailable: " + r.status);
      const rows: Battery[] = await r.json();
      setBatteries(rows); setId(rows[0]?.battery_id || "");
    }).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);
  async function load() {
    setLoading(true); setError(""); setTrace(null);
    try {
      const r = await fetch(API + "?id=" + encodeURIComponent(id), { cache: "no-store" });
      if (!r.ok) throw new Error("Supply chain unavailable: " + r.status);
      setTrace(await r.json());
    } catch (e) { setError(e instanceof Error ? e.message : "Request failed"); }
    finally { setLoading(false); }
  }
  return <main style={{minHeight:"100vh",background:"#020617",color:"#f8fafc",padding:32,fontFamily:"Arial,sans-serif"}}>
    <p style={{color:"#38bdf8"}}>INDUSTRIAL BATTERY INTELLIGENCE</p>
    <h1 style={{fontSize:36}}>Supply Chain Traceability</h1>
    <p style={{color:"#94a3b8"}}>Material provenance | Origin disclosure | Evidence references</p>
    <section style={{...panel,margin:"24px 0"}}>
      <label htmlFor="battery">Select Battery</label>
      <select id="battery" value={id} disabled={loading} onChange={e=>{setId(e.target.value);setTrace(null);}} style={{display:"block",width:"100%",padding:12,margin:"12px 0",background:"#020617",color:"white"}}>
        {!batteries.length && <option value="">No batteries available</option>}
        {batteries.map(b=><option key={b.battery_id} value={b.battery_id}>{b.serial_number || b.battery_id} — {b.manufacturer}</option>)}
      </select>
      <button disabled={loading || !id} onClick={load} style={{background:"#0284c7",color:"white",padding:"14px 28px",border:0,borderRadius:8}}>{loading?"Loading...":"Load Supply Chain"}</button>
      {error && <p role="alert" style={{color:"#f87171"}}>{error}</p>}
    </section>
    {trace && <>
      <section style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:16}}>
        <div style={panel}>Material Lots<h2 style={{color:"#38bdf8"}}>{trace.lot_count}</h2></div>
        <div style={panel}>Origin Countries<h2 style={{color:"#22c55e"}}>{new Set(trace.materials.map(m=>m.origin_country)).size}</h2></div>
        <div style={panel}>Evidence References<h2 style={{color:"#a78bfa"}}>{trace.materials.filter(m=>m.evidence_hash).length}</h2></div>
      </section>
      <section style={{...panel,marginTop:24}}><h2>Material Provenance</h2>
        {!trace.materials.length && <p>No material lots recorded.</p>}
        {trace.materials.map((m,i)=><div key={i} style={{borderLeft:"3px solid #38bdf8",padding:16,marginTop:12,background:"#0f172a"}}>
          <h3>{m.material}</h3><p>Origin: {m.origin_country}</p><p style={{overflowWrap:"anywhere"}}>Evidence hash: {m.evidence_hash || "Not recorded"}</p><p>Verification: {m.verification}</p>
        </div>)}
      </section>
    </>}
    <p style={{color:"#94a3b8"}}>Declared provenance is not independently verified. Supplier details and registration are restricted.</p>
    <a href="/" style={{color:"#38bdf8"}}>Back to Main Dashboard</a>
  </main>;
}
