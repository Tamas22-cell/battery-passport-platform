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

      <nav aria-label="Platform modules" className="mb-10">
        <h2 className="text-2xl font-bold mb-4">Platform Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { title: "Blockchain Battery Passport", href: "#battery-registry", description: "Digital identity, registry and blockchain verification" },
            { title: "EU Compliance", href: "/eu-compliance", description: "Battery passport regulatory assessment" },
            { title: "Battery Health Analytics", href: "/battery-health", description: "State of health, charge and degradation" },
            { title: "Remaining Useful Life", href: "/battery-rul", description: "Battery lifetime estimation" },
            { title: "Lifecycle Management", href: "/battery-lifecycle", description: "Lifecycle stages and event history" },
            { title: "Supply Chain Traceability", href: "/supply-chain", description: "Material origin and supply chain evidence" },
          ].map((module) => (
            <a key={module.href} href={module.href}
              className="block rounded-xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-400">
              <h3 className="font-semibold text-emerald-400">{module.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{module.description}</p>
              <span className="mt-4 inline-block text-sm text-blue-400">Open module →</span>
            </a>
          ))}
        </div>
      </nav>

      <section id="battery-registry" className="bg-slate-900 rounded-xl border border-slate-800 p-6">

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