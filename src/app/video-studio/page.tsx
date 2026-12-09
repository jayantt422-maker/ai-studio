"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function VideoStudioPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);

  // Pro Editing States
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturate, setSaturate] = useState<number>(100);
  const [preset, setPreset] = useState<string>("none");
  const [speed, setSpeed] = useState<number>(1);
  const [overlayText, setOverlayText] = useState<string>("");

  // Sarvam Dubbing & Export States
  const [language, setLanguage] = useState<string>("Hindi");
  const [status, setStatus] = useState<string>("Upload a raw video to start pro editing");
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const getFilterString = () => {
    let base = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;
    if (preset === "bw") base += " grayscale(100%)";
    if (preset === "vintage") base += " sepia(60%) contrast(110%)";
    if (preset === "cinematic") base += " contrast(125%) saturate(120%) sepia(15%)";
    return base;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setStatus(`Loaded: ${file.name}`);
    }
  };

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (v) {
      setDuration(v.duration);
      setStartTime(0);
      setEndTime(v.duration);
    }
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Keep preview within trim bounds
  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.currentTime < startTime) v.currentTime = startTime;
    if (endTime > 0 && v.currentTime >= endTime) {
      v.currentTime = startTime;
      if (!isExporting) v.pause();
    }
  };

  // Export trimmed & filtered video using Canvas + MediaRecorder
  const handleExport = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    setIsExporting(true);
    setStatus("Rendering & exporting edited video...");

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: "video/webm" });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `sarvam-pro-edit-${Date.now()}.webm`;
      a.click();
      setIsExporting(false);
      setStatus("Export complete! Video downloaded.");
    };

    video.currentTime = startTime;
    video.playbackRate = speed;
    recorder.start();
    await video.play();

    const drawFrame = () => {
      if (video.paused || video.ended || video.currentTime >= endTime) {
        video.pause();
        recorder.stop();
        return;
      }
      ctx.filter = getFilterString();
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (overlayText.trim()) {
        ctx.filter = "none";
        ctx.font = `bold ${Math.max(28, canvas.width / 22)}px sans-serif`;
        ctx.fillStyle = "white";
        ctx.strokeStyle = "black";
        ctx.lineWidth = 4;
        ctx.textAlign = "center";
        ctx.strokeText(overlayText, canvas.width / 2, canvas.height - 50);
        ctx.fillText(overlayText, canvas.width / 2, canvas.height - 50);
      }
      requestAnimationFrame(drawFrame);
    };

    drawFrame();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-6 flex flex-col items-center">
      <div className="max-w-3xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-5">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-400">Pro Video Studio</h1>
          <Link href="/" className="text-sm text-zinc-400 hover:text-white">← Home</Link>
        </div>

        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-zinc-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"
        />

        {videoUrl && (
          <div className="space-y-4">
            {/* Live Preview */}
            <div className="relative rounded-xl overflow-hidden border border-zinc-800 bg-black">
              <video
                ref={videoRef}
                src={videoUrl}
                controls
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdate}
                style={{ filter: getFilterString() }}
                className="w-full max-h-[360px] object-contain"
              />
              {overlayText && (
                <div className="pointer-events-none absolute bottom-12 inset-x-0 text-center text-white font-bold text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                  {overlayText}
                </div>
              )}
            </div>

            {/* Hidden Canvas for Export */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Trim Controls */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-indigo-300">1. Trim Video (Seconds)</h2>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <label className="space-y-1">
                  <span>Start: {startTime.toFixed(1)}s</span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 10}
                    step={0.1}
                    value={startTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val < endTime) {
                        setStartTime(val);
                        if (videoRef.current) videoRef.current.currentTime = val;
                      }
                    }}
                    className="w-full accent-indigo-500"
                  />
                </label>
                <label className="space-y-1">
                  <span>End: {endTime.toFixed(1)}s</span>
                  <input
                    type="range"
                    min={0}
                    max={duration || 10}
                    step={0.1}
                    value={endTime}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val > startTime) setEndTime(val);
                    }}
                    className="w-full accent-indigo-500"
                  />
                </label>
              </div>
            </div>

            {/* Color & Filter Controls */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-indigo-300">2. Filters & Color Grading</h2>
              <div className="flex flex-wrap gap-2">
                {["none", "cinematic", "vintage", "bw"].map((p) => (
                  <button
                    key={p}
                    onClick={() => setPreset(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs capitalize border ${
                      preset === p
                        ? "bg-indigo-600 border-indigo-500 text-white"
                        : "bg-zinc-900 border-zinc-700 text-zinc-300"
                    }`}
                  >
                    {p === "bw" ? "B&W" : p}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <label>
                  Brightness ({brightness}%)
                  <input type="range" min={50} max={180} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-indigo-500" />
                </label>
                <label>
                  Contrast ({contrast}%)
                  <input type="range" min={50} max={200} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-indigo-500" />
                </label>
                <label>
                  Saturation ({saturate}%)
                  <input type="range" min={0} max={200} value={saturate} onChange={(e) => setSaturate(Number(e.target.value))} className="w-full accent-indigo-500" />
                </label>
              </div>
            </div>

            {/* Speed & Text Overlay */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-indigo-300 font-semibold">3. Speed ({speed}x)</span>
                <select
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
                >
                  <option value={0.5}>0.5x (Slow-Mo)</option>
                  <option value={1}>1x (Normal)</option>
                  <option value={1.5}>1.5x (Fast)</option>
                  <option value={2}>2x (Super Fast)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-indigo-300 font-semibold">4. Text Overlay</span>
                <input
                  type="text"
                  placeholder="Enter video caption..."
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
                />
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl font-semibold text-sm transition"
              >
                {isExporting ? "Exporting..." : "Export & Download Video"}
              </button>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-3 text-sm"
              >
                <option>Hindi</option>
                <option>Tamil</option>
                <option>Telugu</option>
                <option>Bengali</option>
                <option>Marathi</option>
              </select>
              <button
                onClick={() => setStatus(`Sarvam AI dubbing queued in ${language}...`)}
                className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition"
              >
                Auto-Dub
              </button>
            </div>
          </div>
        )}

        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-emerald-400">
          Status: {status}
        </div>
      </div>
    </div>
  );
}
