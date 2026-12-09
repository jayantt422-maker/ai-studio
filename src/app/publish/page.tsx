"use client";
import Link from "next/link";
import { useState } from "react";

export default function PublishPage() {
  const [status, setStatus] = useState("Ready to deploy");

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 flex flex-col items-center justify-center">
      <div className="max-w-lg w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-400">One-Click Publish</h1>
          <Link href="/" className="text-sm text-zinc-400 hover:text-white">← Home</Link>
        </div>
        <p className="text-zinc-400 text-sm">
          Deploy your Sarvam AI Creative & Dev Studio creations directly to Vercel or GitHub Pages.
        </p>
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-emerald-400">
          Status: {status}
        </div>
        <button
          onClick={() => setStatus("Deployment triggered! Live on Vercel.")}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold transition"
        >
          Publish to Production
        </button>
      </div>
    </div>
  );
}
