"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type Network = { connected: boolean; chain_id: number; block_number: number; contract_address: string };
type Battery = { battery_id: string; serial_number: string; manufacturer: string; chemistry: string; capacity_wh: number; metadata_uri: string; data_hash: string; verified: boolean };
type Result = { verified: boolean; expected_hash: string; actual_hash: string; database_updated: boolean };
async function read<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(API + path, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("API request failed (" + response.status + ")");
  return response.json();
}
const panel = "rounded-xl border border-slate-800 bg-slate-900 p-6";
export default function BlockchainPassport() {
  const [network, setNetwork] = useState<Network | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [batteries, setBatteries] = useState<Battery[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const [checks, setChecks] = useState<Record<string, { busy?: boolean; error?: string; result?: Result; onchain?: boolean }>>({});
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNetwork(null); setCount(null); setBatteries(null); setErrors([]);
    Promise.allSettled([
      read<Network>("/blockchain/status", controller.signal),
      read<{ total_batteries: number }>("/batteries/count", controller.signal),
      read<Battery[]>("/database/batteries", controller.signal),
    ] as const).then(([n,c,b]) => {
      if (controller.signal.aborted) return;
      if (n.status === "fulfilled") setNetwork(n.value);
      if (c.status === "fulfilled") setCount(c.value.total_batteries);
      if (b.status === "fulfilled") setBatteries(b.value);
      setErrors([n.status === "rejected" ? "Network status unavailable" : "", c.status === "rejected" ? "On-chain count unavailable" : "", b.status === "rejected" ? "Registry unavailable" : ""].filter(Boolean));
      setLoading(false);
    });
    return () => controller.abort();
  }, [revision]);
  async function verify(b: Battery, metadata: boolean) {
    const id = b.battery_id;
    setChecks(prev => ({ ...prev, [id]: { busy: true } }));
    try {
      const query = new URLSearchParams({ battery_id: id, data_hash: b.data_hash });
      const path = metadata ? "/batteries/" + encodeURIComponent(id) + "/verify-metadata" : "/batteries/verify?" + query.toString();
      const response = await fetch(API + path, { method: "POST" });
      if (!response.ok) throw new Error("Verification unavailable (" + response.status + ")");
      if (metadata) {
        const result: Result = await response.json();
        setChecks(prev => ({ ...prev, [id]: { result } }));
        if (result.database_updated) setBatteries(prev => prev?.map(row => row.battery_id === id ? { ...row, verified: result.verified } : row) ?? null);
      } else {
        const result: { verified: boolean } = await response.json();
        setChecks(prev => ({ ...prev, [id]: { onchain: result.verified } }));
      }
    } catch (error) {
      setChecks(prev => ({ ...prev, [id]: { error: error instanceof Error ? error.message : "Verification failed" } }));
    }
  }
  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <Link href="/" className="text-emerald-400 hover:underline">← Back to Dashboard</Link>
      <header className="my-8 border-b border-slate-800 pb-6">
        <p className="text-emerald-400 text-sm tracking-widest">MODULE 01 · DIGITAL IDENTITY</p>
        <h1 className="text-4xl font-bold mt-2">Blockchain Battery Passport</h1>
        <p className="text-slate-400 mt-3">Ethereum · Smart Contract · IPFS · SHA-256 Verification</p>
      </header>
      <div className="flex items-center gap-4 mb-6">
        <button disabled={loading} onClick={() => setRevision(v => v + 1)} className="rounded-lg bg-emerald-700 px-4 py-2 disabled:opacity-50">Refresh status</button>
        {loading && <span role="status" className="text-slate-400">Loading live data…</span>}
      </div>
      {errors.length > 0 && <p role="alert" className="text-amber-400 mb-6">{errors.join(" · ")}</p>}
      <section className="grid gap-4 md:grid-cols-3 mb-6">
        <div className={panel}><p className="text-slate-400">Blockchain Network</p><h2 className="text-2xl font-bold mt-2">{network ? network.chain_id === 11155111 ? "Ethereum Sepolia" : "Chain " + network.chain_id : "Unavailable"}</h2><p className={network?.connected ? "text-emerald-400" : "text-slate-400"}>{network?.connected ? "Online" : loading ? "Checking" : "Not confirmed"}</p></div>
        <div className={panel}><p className="text-slate-400">Latest observed block</p><h2 className="text-2xl font-bold mt-2">{network?.block_number.toLocaleString() ?? "—"}</h2></div>
        <div className={panel}><p className="text-slate-400">On-chain battery count</p><h2 className="text-2xl font-bold mt-2">{count ?? "—"}</h2><p className="text-slate-400 mt-2">Indexed: {batteries?.length ?? "—"}</p></div>
      </section>
      <section className={panel + " mb-8"}>
        <h2 className="text-xl font-bold mb-3">Battery Passport Smart Contract</h2>
        <p className="font-mono break-all text-slate-300">{network?.contract_address ?? "Unavailable"}</p>
        {network?.chain_id === 11155111 && /^0x[a-fA-F0-9]{40}$/.test(network.contract_address) && <a href={"https://sepolia.etherscan.io/address/" + network.contract_address} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-emerald-400 hover:underline">View on Etherscan ↗</a>}
      </section>
      <h2 className="text-2xl font-bold mb-4">Battery Registry & Verification</h2>
      {batteries?.length === 0 && <p className="text-slate-400">No indexed batteries.</p>}
      <section className="grid gap-5 lg:grid-cols-2">
        {batteries?.map(b => {
          const check = checks[b.battery_id];
          return <article key={b.battery_id} className={panel}>
            <div className="flex justify-between gap-3 flex-wrap"><h3 className="text-xl font-bold">{b.serial_number}</h3><span className={b.verified ? "text-emerald-400" : "text-amber-400"}>{b.verified ? "Indexed: Verified" : "Indexed: Pending"}</span></div>
            <p className="text-slate-400 mt-2">{b.manufacturer} · {b.chemistry} · {b.capacity_wh / 1000} kWh</p>
            <dl className="mt-5 space-y-3 text-sm">
              <dt className="text-slate-400">Battery ID</dt><dd className="break-all font-mono">{b.battery_id}</dd>
              <dt className="text-slate-400">IPFS Metadata URI</dt><dd className="break-all">{b.metadata_uri}</dd>
              <dt className="text-slate-400">Stored SHA-256 Hash</dt><dd className="break-all font-mono">{b.data_hash}</dd>
            </dl>
            <div className="flex flex-wrap gap-3 mt-6">
              <Link href={"/battery/" + encodeURIComponent(b.battery_id)} className="rounded-lg border border-emerald-600 px-4 py-2 text-emerald-400">Open Digital Passport →</Link>
              <button disabled={check?.busy} onClick={() => verify(b, false)} className="rounded-lg bg-slate-700 px-4 py-2 disabled:opacity-50">Verify on-chain hash</button>
              <button disabled={check?.busy} onClick={() => verify(b, true)} className="rounded-lg bg-emerald-700 px-4 py-2 disabled:opacity-50">Verify IPFS / SHA-256</button>
            </div>
            <div className="mt-4 text-sm break-all" aria-live="polite">
              {check?.busy && <p>Verifying…</p>}
              {check?.error && <p className="text-amber-400">{check.error}</p>}
              {check?.onchain !== undefined && <p className={check.onchain ? "text-emerald-400" : "text-red-400"}>{check.onchain ? "Indexed hash matches smart contract" : "Indexed hash does not match smart contract"}</p>}
              {check?.result && <><p className={check.result.verified ? "text-emerald-400" : "text-red-400"}>{check.result.verified ? "IPFS content matches on-chain hash" : "IPFS content hash mismatch"}</p><p className="mt-2">Expected: {check.result.expected_hash}</p><p>Actual: {check.result.actual_hash}</p><p>Index updated: {check.result.database_updated ? "Yes" : "No"}</p></>}
            </div>
          </article>;
        })}
      </section>
      <p className="mt-8 text-sm text-slate-400">Test-network engineering prototype. Hash verification checks data integrity, not regulatory certification. IPFS verification refreshes the indexed verification status.</p>
    </main>
  );
}
