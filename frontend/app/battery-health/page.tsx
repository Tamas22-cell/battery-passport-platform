"use client";

import { useEffect, useState } from "react";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type Health = {
  soh_percent: number;
  soc_percent: number;
  degradation_percent: number;
  health_status: string;
  version: string;
  assessment_mode: string;
};

function Gauge({ label, value, color }: {
  label: string;
  value: number;
  color: string;
}) {
  const progress = Math.min(100, Math.max(0, value));

  return (
    <div style={{
      background: "#111827",
      border: "1px solid #334155",
      borderRadius: 16,
      padding: 24,
      textAlign: "center"
    }}>
      <p style={{ color: "#94a3b8" }}>{label}</p>
      <svg viewBox="0 0 120 120"
        style={{ width: "150px", margin: "16px auto" }}>
        <circle cx="60" cy="60" r="48"
          fill="none" stroke="#334155" strokeWidth="10" />
        <circle cx="60" cy="60" r="48"
          fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${progress * 3.016} 301.6`}
          strokeLinecap="round"
          transform="rotate(-90 60 60)" />
        <text x="60" y="65" textAnchor="middle"
          fill="white" fontSize="22" fontWeight="bold">
          {value}%
        </text>
      </svg>
    </div>
  );
}

export default function BatteryHealthPage() {
  const [online, setOnline] = useState(false);
  const [design, setDesign] = useState("75000");
  const [current, setCurrent] = useState("67500");
  const [energy, setEnergy] = useState("33750");
  const [result, setResult] = useState<Health | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/battery-health/status`)
      .then(r => {
        if (!r.ok) throw new Error("Offline");
        return r.json();
      })
      .then(data => setOnline(data.status === "online"))
      .catch(() => setOnline(false));
  }, []);

  async function analyze() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const d = Number(design);
      const c = Number(current);
      const e = Number(energy);

      if (!design || !current || !energy ||
          ![d, c, e].every(Number.isFinite) ||
          d <= 0 || c <= 0 || e < 0 || e > c) {
        throw new Error("Invalid battery measurements");
      }

      const response = await fetch(
        `${API}/battery-health/assess`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            design_capacity_wh: d,
            current_capacity_wh: c,
            remaining_energy_wh: e
          })
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setResult(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  const panel = {
    background: "#111827",
    border: "1px solid #334155",
    borderRadius: 16,
    padding: 24
  };

  const field = {
    width: "100%",
    padding: 12,
    marginTop: 8,
    background: "#020617",
    color: "#ffffff",
    border: "1px solid #475569",
    borderRadius: 8
  };

  const healthColor = result?.health_status === "EXCELLENT"
    ? "#22c55e"
    : result?.health_status === "GOOD"
    ? "#38bdf8"
    : result?.health_status === "DEGRADED"
    ? "#f59e0b"
    : "#ef4444";

  return (
    <main style={{
      minHeight: "100vh",
      background: "#020617",
      color: "#f8fafc",
      padding: 32,
      fontFamily: "Arial, sans-serif"
    }}>
      <p style={{ color: "#38bdf8" }}>
        INDUSTRIAL BATTERY INTELLIGENCE
      </p>

      <h1 style={{ fontSize: 36 }}>
        Battery Health Analytics
      </h1>

      <p style={{ color: "#94a3b8" }}>
        Capacity-based Battery Condition Monitoring
      </p>

      <section style={{ ...panel, margin: "24px 0" }}>
        <p>Battery Health Engine</p>
        <h2 style={{ color: online ? "#22c55e" : "#ef4444" }}>
          {online ? "ONLINE" : "OFFLINE"}
        </h2>
      </section>

      <section style={panel}>
        <h2>Battery Measurement Input</h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
          gap: 20,
          margin: "24px 0"
        }}>
          <label>
            Design Capacity (Wh)
            <input type="number" min="1" style={field}
              value={design}
              onChange={e => setDesign(e.target.value)} />
          </label>

          <label>
            Current Capacity (Wh)
            <input type="number" min="1" style={field}
              value={current}
              onChange={e => setCurrent(e.target.value)} />
          </label>

          <label>
            Remaining Energy (Wh)
            <input type="number" min="0" style={field}
              value={energy}
              onChange={e => setEnergy(e.target.value)} />
          </label>
        </div>

        <button onClick={analyze} disabled={loading}
          style={{
            background: "#0284c7",
            color: "white",
            border: 0,
            borderRadius: 8,
            padding: "14px 28px",
            fontWeight: 700,
            cursor: loading ? "wait" : "pointer"
          }}>
          {loading ? "Analyzing..." : "Run Battery Health Analysis"}
        </button>

        {error && <p style={{ color: "#ef4444" }}>{error}</p>}
      </section>

      {result && (
        <>
          <section style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
            gap: 20,
            margin: "24px 0"
          }}>
            <Gauge label="State of Health"
              value={result.soh_percent} color={healthColor} />
            <Gauge label="State of Charge"
              value={result.soc_percent} color="#38bdf8" />
            <Gauge label="Capacity Degradation"
              value={result.degradation_percent} color="#f59e0b" />
          </section>

          <section style={panel}>
            <p>Battery Condition Classification</p>
            <h2 style={{ color: healthColor, fontSize: 32 }}>
              {result.health_status}
            </h2>
            <p>Engine Version: {result.version}</p>
            <p>Assessment Mode: {result.assessment_mode}</p>
          </section>
        </>
      )}

      <p style={{ color: "#94a3b8", marginTop: 24 }}>
        Capacity-based estimates from supplied measurements.
        Not a certified battery safety assessment.
      </p>

      <a href="/" style={{ color: "#38bdf8" }}>
        Back to Main Dashboard
      </a>
    </main>
  );
}
