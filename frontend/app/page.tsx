"use client";

import { useEffect, useState } from "react";

type Battery = {
  battery_id: string;
  serial_number: string;
  manufacturer: string;
  chemistry: string;
  capacity_wh: number;
  metadata_uri: string;
  data_hash: string;
  verified: boolean;
};

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const [batteries, setBatteries] = useState<Battery[]>([]);
  const [blockchain, setBlockchain] = useState(false);
  const [database, setDatabase] = useState(false);

  async function refresh() {
    const results = await Promise.allSettled([
      fetch(`${API}/blockchain/status`).then((r) => {
        if (!r.ok) throw new Error("Blockchain unavailable");
        return r.json();
      }),
      fetch(`${API}/database/status`).then((r) => {
        if (!r.ok) throw new Error("Database unavailable");
        return r.json();
      }),
      fetch(`${API}/database/batteries`).then((r) => {
        if (!r.ok) throw new Error("Battery data unavailable");
        return r.json();
      }),
    ]);

    setBlockchain(
      results[0].status === "fulfilled" &&
      results[0].value.connected === true
    );

    setDatabase(
      results[1].status === "fulfilled" &&
      results[1].value.connected === true
    );

    setBatteries(
      results[2].status === "fulfilled"
        ? results[2].value
        : []
    );
  }

  useEffect(() => {
    refresh();

    const timer = setInterval(refresh, 15000);

    return () => clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">

      <header className="border-b border-slate-800 pb-6 mb-8">

        <p className="text-emerald-400 text-sm tracking-widest">
          DIGITAL PRODUCT PASSPORT
        </p>

        <h1 className="text-4xl font-bold mt-2">
          Battery Passport Platform
        </h1>

        <p className="text-slate-400 mt-3">
          Blockchain • IPFS • PostgreSQL • Digital Identity
        </p>

      </header>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <p className="text-slate-400">Ethereum Sepolia</p>

          <h2 className={`text-2xl font-bold mt-3 ${
            blockchain ? "text-emerald-400" : "text-red-400"
          }`}>
            {blockchain ? "Online" : "Offline"}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <p className="text-slate-400">Neon PostgreSQL</p>

          <h2 className={`text-2xl font-bold mt-3 ${
            database ? "text-emerald-400" : "text-red-400"
          }`}>
            {database ? "Connected" : "Disconnected"}
          </h2>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <p className="text-slate-400">Indexed Batteries</p>

          <h2 className="text-3xl font-bold text-blue-400 mt-3">
            {batteries.length}
          </h2>
        </div>

      </section>

      <section className="mb-10" aria-label="Platform modules">
        <h2 className="text-2xl font-bold mb-2">Integrated Battery Intelligence</h2>
        <p className="text-slate-400 mb-5">Fifteen connected modules — one Battery Passport Platform</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {[
            {number:"01",title:"Blockchain Battery Passport",description:"Digital identity, Ethereum, IPFS and battery registry",href:"/blockchain-passport",color:"#34d399"},
            {number:"02",title:"EU Compliance",description:"EU battery regulation and passport requirements",href:"/eu-compliance",color:"#60a5fa"},
            {number:"03",title:"Battery Health Analytics",description:"State of health, charge and degradation",href:"/battery-health",color:"#22d3ee"},
            {number:"04",title:"Remaining Useful Life",description:"Battery lifetime estimation and RUL analytics",href:"/battery-rul",color:"#a78bfa"},
            {number:"05",title:"Lifecycle Management",description:"Manufacturing to recycling event history",href:"/battery-lifecycle",color:"#fbbf24"},
            {number:"06",title:"Supply Chain Traceability",description:"Material provenance and origin disclosure",href:"/supply-chain",color:"#2dd4bf"},
            {number:"07",title:"Carbon Footprint Analytics",description:"Scenario emissions and carbon intensity",href:"/carbon-footprint",color:"#4ade80"},
            {number:"08",title:"Recycling Management",description:"Material recovery and mass balance scenarios",href:"/recycling",color:"#84cc16"},
            {number:"09",title:"Predictive Maintenance",description:"Explainable telemetry screening and review priority",href:"/predictive-maintenance",color:"#f59e0b"},
            {number:"10",title:"Battery Risk Intelligence",description:"Technical, provenance, compliance and data evidence screening",href:"/battery-risk",color:"#fb7185"},
            {number:"11",title:"Battery Digital Twin",description:"Energy and thermal time-series simulation",href:"/digital-twin",color:"#818cf8"},
            {number:"12",title:"Battery Agent",description:"Integrated analytical engines and explainable findings",href:"/battery-agent",color:"#c084fc"},
            {number:"13",title:"BMS Telemetry",description:"Simulated cell voltage, temperature and pack monitoring",href:"/bms-telemetry",color:"#38bdf8"},
            {number:"14",title:"AI Battery Health Lab",description:"Synthetic ML health prediction and degradation analytics",href:"/ai-battery-health",color:"#c084fc"},
            {number:"15",title:"Quantum Battery Optimization Lab",description:"QAOA charging schedule and classical benchmark",href:"/quantum-battery",color:"#818cf8"},
          ].map(module => (
            <a key={module.number} href={module.href} className="block rounded-xl border border-slate-700 bg-slate-900 p-6 transition hover:border-sky-400 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400">
              <span className="text-sm font-bold tracking-widest" style={{color:module.color}}>MODULE {module.number}</span>
              <h3 className="text-xl font-semibold mt-3">{module.title}</h3>
              <p className="text-sm text-slate-400 mt-2">{module.description}</p>
              <p className="text-sm font-semibold mt-5" style={{color:module.color}}>Open module →</p>
            </a>
          ))}
        </div>
      </section>

      <section id="battery-registry" className="bg-slate-900 rounded-xl border border-slate-800 p-6 scroll-mt-6">

        <h2 className="text-2xl font-bold mb-6">
          Battery Registry
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead className="text-slate-400 border-b border-slate-700">
              <tr>
                <th className="p-3">Serial Number</th>
                <th className="p-3">Manufacturer</th>
                <th className="p-3">Chemistry</th>
                <th className="p-3">Capacity</th>
                <th className="p-3">Verification</th>
              </tr>
            </thead>

            <tbody>
              {batteries.map((battery) => (
                <tr
                  key={battery.battery_id}
                  className="border-b border-slate-800"
                >
                  <td className="p-3 text-blue-400">
                    <a href={`/battery/${battery.battery_id}`} className="hover:underline">{battery.serial_number}</a>
                  </td>

                  <td className="p-3">
                    {battery.manufacturer}
                  </td>

                  <td className="p-3">
                    {battery.chemistry}
                  </td>

                  <td className="p-3">
                    {battery.capacity_wh / 1000} kWh
                  </td>

                  <td className="p-3">
                    {battery.verified ? (
                      <span className="text-emerald-400">
                        Verified
                      </span>
                    ) : (
                      <span className="text-amber-400">
                        Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </section>

      <footer className="mt-10 text-slate-500 text-sm">
        Battery Passport Platform | Ethereum · Neon · IPFS
      </footer>

    </main>
  );
}