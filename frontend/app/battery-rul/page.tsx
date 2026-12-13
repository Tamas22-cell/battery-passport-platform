"use client";

import { useEffect, useState } from "react";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type Prediction = {
  current_soh: number;
  eol_threshold: number;
  remaining_cycles: number;
  remaining_days: number;
  remaining_years: number;
  risk_level: string;
  prediction_model: string;
  validated: boolean;
};

export default function BatteryRULPage() {
  const [online, setOnline] = useState(false);
  const [soh, setSoh] = useState("90");
  const [rate, setRate] = useState("0.01");
  const [cycles, setCycles] = useState("1");
  const [threshold, setThreshold] = useState("80");
  const [result, setResult] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/battery-rul/status`)
      .then(r => {
        if (!r.ok) throw new Error("Offline");
        return r.json();
      })
      .then(data => setOnline(data.status === "online"))
      .catch(() => setOnline(false));
  }, []);

  async function predict() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const values = [soh, rate, cycles, threshold];

      if (values.some(v => !v.trim() || !Number.isFinite(Number(v)))) {
        throw new Error("Invalid input values");
      }

      const response = await fetch(
        `${API}/battery-rul/predict`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            current_soh: Number(soh),
            degradation_per_cycle: Number(rate),
            cycles_per_day: Number(cycles),
            eol_threshold: Number(threshold)
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Invalid prediction request: ${response.status}`);
      }

      setResult(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Prediction failed");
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

  const riskColor = result?.risk_level === "LOW"
    ? "#22c55e"
    : result?.risk_level === "MEDIUM"
    ? "#eab308"
    : result?.risk_level === "HIGH"
    ? "#f97316"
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
        Battery RUL Prediction
      </h1>

      <p style={{ color: "#94a3b8" }}>
        Remaining Useful Life and Degradation Analytics
      </p>

      <section style={{ ...panel, margin: "24px 0" }}>
        <p>RUL Prediction Engine</p>
        <h2 style={{ color: online ? "#22c55e" : "#ef4444" }}>
          {online ? "ONLINE" : "OFFLINE"}
        </h2>
      </section>

      <section style={panel}>
        <h2>Prediction Parameters</h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
          gap: 20,
          margin: "24px 0"
        }}>
          <label>
            Current SoH (%)
            <input type="number" style={field}
              min="0" max="100" step="0.1"
              value={soh}
              onChange={e => setSoh(e.target.value)} />
          </label>

          <label>
            Degradation per Cycle (percentage points)
            <input type="number" style={field}
              min="0.0001" step="0.0001"
              value={rate}
              onChange={e => setRate(e.target.value)} />
          </label>

          <label>
            Cycles per Day
            <input type="number" style={field}
              min="0.01" step="0.1"
              value={cycles}
              onChange={e => setCycles(e.target.value)} />
          </label>

          <label>
            End-of-Life Threshold (%)
            <input type="number" style={field}
              min="1" max="99"
              value={threshold}
              onChange={e => setThreshold(e.target.value)} />
          </label>
        </div>

        <button onClick={predict} disabled={loading}
          style={{
            background: "#0284c7",
            color: "white",
            padding: "14px 28px",
            border: 0,
            borderRadius: 8,
            fontWeight: 700,
            cursor: loading ? "wait" : "pointer"
          }}>
          {loading ? "Predicting..." : "Run RUL Prediction"}
        </button>

        {error && <p style={{ color: "#ef4444" }}>{error}</p>}
      </section>

      {result && (
        <>
          <section style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
            gap: 16,
            margin: "24px 0"
          }}>
            <div style={panel}>
              <p>Remaining Cycles</p>
              <h1 style={{ color: "#38bdf8" }}>
                {result.remaining_cycles.toLocaleString()}
              </h1>
            </div>

            <div style={panel}>
              <p>Remaining Days</p>
              <h1 style={{ color: "#a78bfa" }}>
                {result.remaining_days.toLocaleString()}
              </h1>
            </div>

            <div style={panel}>
              <p>Remaining Years</p>
              <h1 style={{ color: "#22c55e" }}>
                {result.remaining_years}
              </h1>
            </div>

            <div style={panel}>
              <p>Risk Classification</p>
              <h1 style={{ color: riskColor }}>
                {result.risk_level}
              </h1>
            </div>
          </section>

          <section style={panel}>
            <h2>Projected Degradation Curve</h2>

            <svg viewBox="0 0 700 300"
              style={{ width: "100%", maxHeight: 360 }}>

              {[0, 25, 50, 75, 100].map(v => (
                <g key={v}>
                  <line x1="60" y1={250-v*2.2}
                    x2="660" y2={250-v*2.2}
                    stroke="#334155" />
                  <text x="12" y={255-v*2.2}
                    fill="#94a3b8" fontSize="12">
                    {v}%
                  </text>
                </g>
              ))}

              <line x1="60" y1={250-result.eol_threshold*2.2}
                x2="660" y2={250-result.eol_threshold*2.2}
                stroke="#f97316" strokeWidth="2"
                strokeDasharray="8 6" />

              <line x1="60" y1={250-result.current_soh*2.2}
                x2={result.remaining_cycles > 0 ? 660 : 60}
                y2={250-Math.min(
                  result.current_soh,
                  result.eol_threshold
                )*2.2}
                stroke="#38bdf8" strokeWidth="4" />

              <circle cx="60"
                cy={250-result.current_soh*2.2}
                r="6" fill="#38bdf8" />

              <text x="60" y="278"
                fill="#94a3b8" fontSize="12">0</text>

              {result.remaining_cycles > 0 && (
                <text x="660" y="278" textAnchor="end"
                  fill="#94a3b8" fontSize="12">
                  {result.remaining_cycles} cycles
                </text>
              )}
            </svg>

            <p style={{ color: "#38bdf8" }}>
              Blue: Projected State of Health
            </p>

            <p style={{ color: "#f97316" }}>
              Orange: End-of-Life Threshold
            </p>

            <p>Model: {result.prediction_model}</p>
            <p>Validated: {result.validated ? "YES" : "NO"}</p>
          </section>
        </>
      )}

      <p style={{ color: "#94a3b8", marginTop: 24 }}>
        Linear degradation estimate. Not a validated
        battery lifetime or safety prediction.
      </p>

      <a href="/" style={{ color: "#38bdf8" }}>
        Back to Main Dashboard
      </a>
    </main>
  );
}
