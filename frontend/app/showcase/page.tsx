"use client";

import { useEffect, useState } from "react";

const pages: [string, string, string, string[]][] = [
  [
    "DIGITAL PRODUCT PASSPORT",
    "Battery Passport Platform",
    "An integrated fifteen-module demonstration connecting blockchain battery identity, traceability and battery analytics.",
    [
      "15 integrated modules",
      "Ethereum Sepolia / IPFS",
      "FastAPI / Next.js / Neon PostgreSQL"
    ]
  ],
  [
    "01 / VISION",
    "A verifiable battery identity",
    "Connect physical battery records to a durable digital identity.",
    [
      "Traceable registration",
      "Metadata integrity",
      "Public accessibility"
    ]
  ],
  [
    "02 / CHALLENGE",
    "The trust gap",
    "Traditional records can be fragmented across manufacturers, databases and supply-chain participants.",
    [
      "Fragmented records",
      "Integrity uncertainty",
      "Limited interoperability"
    ]
  ],
  [
    "03 / SOLUTION",
    "A hybrid trust architecture",
    "Separate the on-chain commitment from off-chain metadata and a searchable database projection.",
    [
      "Blockchain commitment",
      "Content-addressed files",
      "Queryable index"
    ]
  ],
  [
    "04 / ARCHITECTURE",
    "End-to-end data flow",
    "The listener bridges confirmed blockchain events to verified database records and the public interface.",
    [
      "Manufacturer → Ethereum",
      "Listener → IPFS → Neon",
      "FastAPI → Next.js → QR"
    ]
  ],
  [
    "05 / STACK",
    "Engineering stack",
    "An integrated smart contract, Python backend and TypeScript frontend.",
    [
      "Solidity / Foundry / Web3.py",
      "FastAPI / SQLAlchemy",
      "Next.js / React / Tailwind"
    ]
  ],
  [
    "06 / BLOCKCHAIN",
    "Ethereum Sepolia",
    "A public testnet provides an inspectable registration history. Chain ID: 11155111.",
    [
      "Public transaction history",
      "Contract-backed identities",
      "Testnet MVP"
    ]
  ],
  [
    "07 / CONTRACT",
    "BatteryPassport.sol",
    "The contract stores battery attributes, metadata URI and the committed hash.",
    [
      "registerBattery()",
      "getBattery()",
      "verifyBattery()"
    ]
  ],
  [
    "08 / ACCESS",
    "Manufacturer authorization",
    "The owner grants or revokes manufacturer wallets; unauthorized registration reverts.",
    [
      "Owner-controlled roles",
      "Authorization events",
      "Wallet-based registration"
    ]
  ],
  [
    "09 / IDENTITY",
    "Deterministic battery IDs",
    "The contract derives a bytes32 identifier using keccak256 over the sender and serial number.",
    [
      "Wallet + serial",
      "Duplicate rejection",
      "Stable identifier"
    ]
  ],
  [
    "10 / DATA MODEL",
    "Battery metadata",
    "The schema captures the core demonstration battery attributes.",
    [
      "Serial / manufacturer / chemistry",
      "Capacity in Wh",
      "Manufacturing timestamp / schema version"
    ]
  ],
  [
    "11 / STORAGE",
    "IPFS and Pinata",
    "Public content-addressed metadata is uploaded through Pinata; its URI is committed on-chain.",
    [
      "Canonical UTF-8 JSON",
      "IPFS CID",
      "Public metadata only"
    ]
  ],
  [
    "12 / CRYPTOGRAPHY",
    "SHA-256 integrity",
    "The verifier hashes downloaded bytes and compares the result to the blockchain commitment.",
    [
      "Fetch metadata",
      "Calculate SHA-256",
      "Compare and persist"
    ]
  ],
  [
    "13 / AUTOMATION",
    "Blockchain event listener",
    "The listener polls every 15 seconds and processes events after a six-block confirmation threshold.",
    [
      "BatteryRegistered event",
      "100-block batches",
      "Automatic verification"
    ]
  ],
  [
    "14 / RECOVERY",
    "Persistent checkpoints",
    "The listener saves the last completed block per chain and contract, allowing restart recovery.",
    [
      "Checkpoint persistence",
      "Retry on exceptions",
      "Resume from last block + 1"
    ]
  ],
  [
    "15 / DATABASE",
    "Neon PostgreSQL",
    "SQLAlchemy stores indexed battery attributes, verification status and synchronization checkpoints.",
    [
      "batteries",
      "sync_checkpoints",
      "Chain / contract filtering"
    ]
  ],
  [
    "16 / API",
    "FastAPI REST interface",
    "Version 1.3.0 exposes blockchain, database, metadata and assessment operations.",
    [
      "GET /blockchain/status",
      "GET /database/batteries",
      "GET /compliance/battery/{id}"
    ]
  ],
  [
    "17 / ASSESSMENT",
    "Battery Compliance Agent",
    "A deterministic Python engine evaluates eight required fields and six validation conditions.",
    [
      "14 technical checks",
      "PASSED / REVIEW_REQUIRED",
      "Not an LLM or legal certification"
    ]
  ],
  [
    "18 / DEMONSTRATION",
    "Two verified demo batteries",
    "The project README records two LFP demonstration batteries with a combined capacity of 160 kWh.",
    [
      "BAT-DEMO-002 · 75 kWh",
      "BAT-DEMO-003 · 85 kWh",
      "Reported 14/14 checks each"
    ]
  ],
  [
    "19 / EXPERIENCE",
    "Public dashboard and passports",
    "The Next.js dashboard displays indexed records and service status; individual passports provide QR access.",
    [
      "15-second dashboard refresh",
      "Mobile-accessible passports",
      "Public registry"
    ]
  ],
  [
    "20 / SECURITY",
    "Trust boundaries",
    "Contract permissions, protected API operations and cryptographic verification provide layered controls.",
    [
      "X-API-Key authentication",
      "Restricted CORS / server secrets",
      "Independent audit still required"
    ]
  ],
  [
    "21 / CLOUD",
    "Deployment topology",
    "The MVP uses cloud hosting and managed infrastructure, with a public testnet contract.",
    [
      "Vercel · frontend",
      "Render · API and listener",
      "Neon · database / Pinata · IPFS"
    ]
  ],
  [
    "22 / VALIDATION",
    "Testing and limitations",
    "The README reports 13/13 Solidity tests. Production readiness requires additional operational and security testing.",
    [
      "Historical project-reported results",
      "Free-tier availability limitations",
      "No official EU certification"
    ]
  ],
  ["23 / INTEGRATION","Fifteen modules, one platform","The original digital passport is extended by fourteen connected analytical and traceability modules, accessible from one dashboard.",["Shared FastAPI backend","Unified Next.js navigation","PostgreSQL and Ethereum Sepolia"]],
  ["24 / MODULE 02","EU Compliance","Rule-based assessment of battery category, capacity and market date; distinct from the original metadata integrity checks.",["Category-based assessment","Regulatory requirements mapping","Not legal certification"]],
  ["25 / MODULE 03","Battery Health Analytics","Capacity-based estimates of state of health, state of charge and degradation.",["Design vs current capacity","Remaining energy","No live BMS telemetry"]],
  ["26 / MODULE 04","Remaining Useful Life","Linear degradation scenario estimates remaining cycles and time to an end-of-life threshold.",["Current SoH","Degradation per cycle","Unvalidated linear model"]],
  ["27 / MODULE 05","Lifecycle Management","PostgreSQL-backed history of seven lifecycle stages, from manufacturing to recycling.",["Controlled state transitions","Public read-only history","Protected writes; blockchain anchoring pending"]],
  ["28 / MODULE 06","Supply Chain Traceability","Records declared material lots, origin countries and evidence references.",["Material provenance","Protected supplier details","Independent verification pending"]],
  ["29 / MODULE 07","Carbon Footprint Analytics","User-input scenario for material, electricity, transport and end-of-life emissions.",["Demo: 3,900 kg CO₂e","Demo: 52 kg CO₂e/kWh capacity","Not a verified life-cycle assessment"]],
  ["30 / MODULE 08","Recycling Management","Material recovery and mass balance scenarios quantify modeled recovery without assuming unmodeled mass is waste.",["Demo: 133.40 kg recovered","Demo: 26.68% of 500 kg battery","Not measured recycling efficiency"]],
  ["31 / MODULE 09","Predictive Maintenance","Explainable rule-based screening uses declared telemetry to prioritize qualified review.",["SoH, temperature, imbalance","Cycles and degradation","Demo: 50/100 · HIGH"]],
  ["32 / MODULE 10","Battery Risk Intelligence","Evidence-gap screening across technical, supply chain, compliance and data integrity domains.",["Conservative treatment of unknowns","Demo: 55/100 · HIGH","Not failure probability or safety clearance"]],
  ["33 / MODULE 11","Battery Digital Twin","Lumped energy and thermal scenario model generates state-of-charge and temperature time series.",["Demo: 67.5 kWh usable capacity","Energy and temperature charts","No calibration or live sensor connection"]],
  ["34 / MODULE 12","Battery Agent","Deterministic read-only orchestration combines maintenance, risk and carbon scenario results.",["Three analytical engines","Explainable findings and review priority","No LLM or trained ML"]],
  ["35 / MODULE 13","BMS Telemetry","Simulated 12-cell pack telemetry with persistent PostgreSQL history.",["Voltage, temperature, SOC and SOH","60-second storage; 24-hour retention","No physical BMS connected"]],
  ["36 / MODULE 14","AI Battery Health Lab","Scikit-learn regression estimates SOH and remaining cycles to 80% SOH using synthetic data.",["1,200 synthetic samples; 300 held out","Demo MAE 0.590 / RMSE 0.744 / R² 0.995","Not validated on physical batteries"]],
  ["37 / MODULE 15","Quantum Battery Optimization Lab","Four-qubit QAOA statevector simulation selects two charging slots and compares with exact classical enumeration.",["Demo cost 0.850 for both methods","Demo optimality gap 0; feasible probability 69.1%","No quantum advantage claimed"]],
  ["38 / MONITORING","Orbit infrastructure integration","Separate Orbit service monitors nine Battery endpoints and diagnostic checks, with persistent Neon history.",["API, Ethereum, PostgreSQL and IPFS","Listener, digital twin and maintenance checks","Rule-based incident analysis; not an LLM"]],
  ["39 / VALIDATION","Integrated demonstration","All fifteen modules are accessible from the deployed dashboard. Full regression and production validation remain separate tasks.",["Two verified LFP demo passports","Public analytical calculators","Industrial validation and security review pending"]],
  [
    "40 / ROADMAP",
    "From MVP to production",
    "Validate analytical models with measured data, complete operational and security testing, and improve regulatory mapping before production use.",
    [
      "Live BMS data and lifecycle audit anchoring",
      "Dedicated worker / production monitoring",
      "Independent audit / regulatory assessment"
    ]
  ]
];

export default function Showcase() {
  const [index, setIndex] = useState(0);
  const [section, title, description, points] = pages[index];
  const total = pages.length;
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setIndex(i => Math.min(total - 1, i + 1));
      if (event.key === "ArrowLeft") setIndex(i => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <a href="/" className="text-emerald-400 font-semibold">BATTERY / PASSPORT</a>
          <a href="https://github.com/Tamas22-cell/battery-passport-platform" className="text-slate-300 underline">GitHub</a>
        </header>
        <section aria-live="polite" className="relative overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 min-h-[480px] p-7 md:p-14 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4">
            <p className="text-emerald-400 tracking-widest text-xs font-mono">{section}</p>
            <span className="text-slate-400 font-mono text-sm">{String(index+1).padStart(2,"0")} / {total}</span>
          </div>
          <div className="grid md:grid-cols-2 gap-10 items-center my-10">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">{title}</h1>
              <p className="mt-6 text-lg md:text-xl text-slate-300 leading-relaxed">{description}</p>
            </div>
            <div className="space-y-3">
              {points.map((point,i) => (
                <div key={point} className="flex gap-4 items-center rounded-xl border border-emerald-400/20 bg-slate-950/60 p-4">
                  <span className="text-emerald-400 font-mono text-sm">{String(i+1).padStart(2,"0")}</span>
                  <span className="font-medium">{point}</span>
                </div>
              ))}
            </div>
          </div>
          <footer className="flex flex-wrap justify-between gap-2 text-sm text-slate-400 border-t border-slate-700 pt-4">
            <span>Tamás Németh · Blockchain Engineering</span><span>Technical demonstration · 2026</span>
          </footer>
        </section>
        <div className="h-1 rounded-full bg-slate-800 mt-5 overflow-hidden"><div className="h-full bg-emerald-400 transition-all" style={{width: ((index+1)/total*100)+"%"}} /></div>
        <nav aria-label="Showcase navigation" className="flex items-center justify-between gap-3 mt-5">
          <button type="button" disabled={index===0} onClick={()=>setIndex(i=>i-1)} className="rounded-lg border border-slate-600 px-4 py-3 disabled:opacity-30">← Previous</button>
          <select aria-label="Go to page" value={index} onChange={e=>setIndex(Number(e.target.value))} className="min-w-0 max-w-[42%] bg-slate-900 border border-slate-600 rounded-lg p-3 text-sm">
            {pages.map((p,i)=><option key={i} value={i}>{i+1}. {p[1]}</option>)}
          </select>
          <button type="button" disabled={index===total-1} onClick={()=>setIndex(i=>i+1)} className="rounded-lg bg-emerald-400 text-slate-950 font-semibold px-4 py-3 disabled:opacity-30">Next →</button>
        </nav>
        <div className="flex flex-wrap gap-5 mt-8 text-sm text-emerald-300">
          <a href="/">Live dashboard</a>
          <a href="https://battery-passport-platform-lpu4.onrender.com/docs">API documentation</a>
          <a href="https://github.com/Tamas22-cell/battery-passport-platform/blob/main/docs/ARCHITECTURE.md">Architecture</a>
        </div>
      </div>
    </main>
  );
}
