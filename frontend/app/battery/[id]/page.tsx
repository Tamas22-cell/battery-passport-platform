"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";

const API =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

type Battery = {
  battery_id: string;
  serial_number: string;
  manufacturer: string;
  chemistry: string;
  capacity_wh: number;
  manufactured_at: number;
  metadata_uri: string;
  data_hash: string;
  exists: boolean;
};

type Compliance = {
  agent: string;
  version: string;
  technical_score: number;
  status: string;
  passed_checks: number;
  total_checks: number;
  failed_checks: string[];
  checks: Record<string, boolean>;
};

function BatteryDetails() {
  const { id } = useParams<{ id: string }>();

  const [battery, setBattery] =
    useState<Battery | null>(null);

  const [compliance, setCompliance] =
    useState<Compliance | null>(null);

  const [error, setError] = useState("");
  const [complianceError, setComplianceError] = useState("");
  const [passportUrl, setPassportUrl] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setPassportUrl(
      `${window.location.origin}/battery/${id}`
    );

    fetch(`${API}/batteries/${encodeURIComponent(id)}`, {
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Battery not found");
        }
        return response.json();
      })
      .then(setBattery)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      });

    fetch(`${API}/compliance/battery/${encodeURIComponent(id)}`, {
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Compliance report unavailable");
        }
        return response.json();
      })
      .then(setCompliance)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setComplianceError(err.message);
        }
      });

    return () => controller.abort();
  }, [id]);

  if (error) {
    return (
      <main className="min-h-screen bg-slate-950 text-red-400 p-8">
        {error}
      </main>
    );
  }

  if (!battery) {
    return (
      <main className="min-h-screen bg-slate-950 text-white p-8">
        Loading Battery Passport...
      </main>
    );
  }

  const fields = [
    ["Serial Number", battery.serial_number],
    ["Manufacturer", battery.manufacturer],
    ["Chemistry", battery.chemistry],
    ["Capacity", `${battery.capacity_wh / 1000} kWh`],
    [
      "Manufacturing Date",
      new Date(
        battery.manufactured_at * 1000
      ).toLocaleDateString()
    ],
    ["Battery ID", battery.battery_id],
    ["Metadata URI", battery.metadata_uri],
    ["SHA-256 Hash", battery.data_hash],
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">

      <Link
        href="/"
        className="text-blue-400 hover:text-blue-300"
      >
        ← Back to Dashboard
      </Link>

      <header className="mt-8 mb-8">

        <p className="text-emerald-400 tracking-widest text-sm">
          DIGITAL BATTERY PASSPORT
        </p>

        <h1 className="text-4xl font-bold mt-2">
          {battery.serial_number}
        </h1>

      </header>

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">

        <p className="text-slate-400">
          Blockchain Registration
        </p>

        <h2 className={`text-2xl font-bold mt-2 ${
          battery.exists
            ? "text-emerald-400"
            : "text-red-400"
        }`}>
          {battery.exists ? "Registered" : "Not Registered"}
        </h2>

        <p className="text-slate-400 mt-2">
          Ethereum Sepolia
        </p>

      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {fields.map(([label, value]) => (
          <div
            key={label}
            className="bg-slate-900 border border-slate-800 rounded-xl p-5"
          >

            <p className="text-slate-400 text-sm">
              {label}
            </p>

            <p className="mt-2 font-semibold break-all">
              {value}
            </p>

          </div>
        ))}

      </section>

      {/* COMPLIANCE AGENT */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-8 mt-8">

        <p className="text-blue-400 text-sm tracking-widest">
          AUTOMATED TECHNICAL ANALYSIS
        </p>

        <h2 className="text-2xl font-bold mt-2 mb-6">
          Battery Compliance Agent
        </h2>

        {complianceError && (
          <p className="text-red-400">
            {complianceError}
          </p>
        )}

        {!compliance && !complianceError && (
          <p className="text-slate-400">
            Loading compliance report...
          </p>
        )}

        {compliance && (
          <>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">

              <div className="bg-slate-950 rounded-xl p-5">

                <p className="text-slate-400">
                  Technical Score
                </p>

                <p className="text-4xl font-bold text-emerald-400 mt-2">
                  {compliance.technical_score}%
                </p>

              </div>

              <div className="bg-slate-950 rounded-xl p-5">

                <p className="text-slate-400">
                  Passed Checks
                </p>

                <p className="text-4xl font-bold text-blue-400 mt-2">
                  {compliance.passed_checks}/
                  {compliance.total_checks}
                </p>

              </div>

              <div className="bg-slate-950 rounded-xl p-5">

                <p className="text-slate-400">
                  Status
                </p>

                <p className={`text-lg font-bold mt-3 ${
                  compliance.status === "PASSED"
                    ? "text-emerald-400"
                    : "text-amber-400"
                }`}>
                  {compliance.status}
                </p>

              </div>

            </div>

            <div className="w-full bg-slate-700 rounded-full h-3 mb-8">

              <div
                className="bg-emerald-500 h-3 rounded-full"
                style={{
                  width: `${compliance.technical_score}%`
                }}
              />

            </div>

            <h3 className="text-xl font-semibold mb-4">
              Technical Checks
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

              {Object.entries(compliance.checks).map(
                ([name, passed]) => (

                  <div
                    key={name}
                    className="bg-slate-950 rounded-lg p-4 flex justify-between gap-3"
                  >

                    <span className="text-slate-300">
                      {name.replaceAll("_", " ")}
                    </span>

                    <span className={
                      passed
                        ? "text-emerald-400"
                        : "text-red-400"
                    }>
                      {passed ? "PASSED" : "FAILED"}
                    </span>

                  </div>
                )
              )}

            </div>

            <p className="text-slate-500 text-sm mt-6">
              Rule-based technical assessment.
              Not an official regulatory certification.
            </p>

          </>
        )}

      </section>

      {/* QR CODE */}

      <section className="bg-slate-900 border border-slate-800 rounded-xl p-8 mt-8">

        <h2 className="text-2xl font-bold mb-3">
          Digital Passport QR Code
        </h2>

        <p className="text-slate-400 mb-6">
          Scan to access this Battery Passport.
        </p>

        {passportUrl && (
          <div className="bg-white p-5 rounded-xl w-fit">

            <QRCodeSVG
              value={passportUrl}
              size={220}
              level="H"
              marginSize={4}
            />

          </div>
        )}

        <p className="text-blue-400 text-sm mt-5 break-all">
          {passportUrl}
        </p>

      </section>

      <footer className="mt-10 text-slate-500 text-sm">
        Blockchain-powered Digital Battery Passport
      </footer>

    </main>
  );
}

export default function BatteryPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-slate-950 text-white p-8">
        Loading Digital Passport...
      </main>
    }>
      <BatteryDetails />
    </Suspense>
  );
}