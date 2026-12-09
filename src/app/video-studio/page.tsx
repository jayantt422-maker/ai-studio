"use client";
import Link from "next/link";
import { useState } from "react";

export default function VideoStudioPage() {
  const [language, setLanguage] = useState("Hindi");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState("Upload a video to start");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoUrl(URL.createObjectURL(file));
      setStatus(`Loaded: ${file.name}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 flex flex-col items-center">
      <div className="max-w-2xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-400">Video Studio</h1>
          <Link href="/" className="text-sm text-zinc-400 hover:text-white">← Home</Link>
        </div>
        <p className="text-zinc-400 text-sm">
          Upload your video and auto-dub into 12+ Indian languages with Sarvam AI.
        </p>
        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-zinc-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"
        />
        {videoUrl && (
          <video src={videoUrl} controls className="w-full rounded-xl border border-zinc-800" />
        )}
        <div className="flex gap-3">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm"
          >
            <option>Hindi</option>
            <option>Tamil</option>
            <option>Telugu</option>
            <option>Bengali</option>
            <option>Marathi</option>
            <option>Kannada</option>
          </select>
          <button
            onClick={() => setStatus(`Dubbing queued in ${language} via Sarvam AI...`)}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition"
          >
            Auto-Dub
          </button>
        </div>
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-emerald-400">
          Status: {status}
        </div>
      </div>
    </div>
  );
}
