"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type ChatMsg = { role: "user" | "ai"; text: string };

export default function VideoStudioPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);

  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturate, setSaturate] = useState<number>(100);
  const [preset, setPreset] = useState<string>("none");
  const [speed, setSpeed] = useState<number>(1);
  const [overlayText, setOverlayText] = useState<string>("");
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "ai",
      text: "Namaste! Apna video upload karein aur Hindi ya English mein command dein (jaise: 'Cinematic bana do', 'Slow-mo 0.5x karo', 'Text: Viral Video', ya 'Export karo').",
    },
  ]);

  const getFilterString = () => {
    let base = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;
    if (preset === "bw") base += " grayscale(100%)";
    if (preset === "vintage") base += " sepia(60%) contrast(110%)";
    if (preset === "cinematic") base += " contrast(125%) saturate(120%) sepia(15%)";
    return base;
  };

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideoUrl(URL.createObjectURL(file));
      setMessages((m) => [...m, { role: "ai", text: `Video load ho gaya: ${file.name}. Ab chat mein batayein kya edit karna hai!` }]);
    }
  };

  const handleExport = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    setIsExporting(true);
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
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sarvam-chat-edit-${Date.now()}.webm`;
      a.click();
      setIsExporting(false);
      setMessages((m) => [...m, { role: "ai", text: "Video export aur download ho gaya hai!" }]);
    };

    video.currentTime = startTime;
    video.playbackRate = speed;
    recorder.start();
    await video.play();

    const draw = () => {
      if (video.paused || video.ended || (endTime > 0 && video.currentTime >= endTime)) {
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
      requestAnimationFrame(draw);
    };
    draw();
  };

  const sendCommand = async (customText?: string) => {
    const msg = (customText ?? input).trim();
    if (!msg) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: msg }]);
    setLoading(true);

    try {
      const res = await fetch("/api/video-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      const act = data.actions || {};

      if (act.preset) setPreset(act.preset);
      if (typeof act.brightness === "number") setBrightness(act.brightness);
      if (typeof act.contrast === "number") setContrast(act.contrast);
      if (typeof act.saturate === "number") setSaturate(act.saturate);
      if (typeof act.speed === "number") setSpeed(act.speed);
      if (typeof act.startTime === "number") setStartTime(act.startTime);
      if (typeof act.endTime === "number") setEndTime(act.endTime);
      if (typeof act.overlayText === "string") setOverlayText(act.overlayText);

      setMessages((m) => [...m, { role: "ai", text: data.reply || "Done!" }]);

      if (act.triggerExport && videoUrl) {
        setTimeout(() => handleExport(), 300);
      }
    } catch {
      setMessages((m) => [...m, { role: "ai", text: "Network error aaya, dobara try karein." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 flex flex-col items-center">
      <div className="max-w-3xl w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold text-indigo-400">AI Chat Video Studio</h1>
          <Link href="/" className="text-sm text-zinc-400 hover:text-white">← Home</Link>
        </div>

        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="block w-full text-sm text-zinc-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"
        />

        {videoUrl && (
          <div className="relative rounded-xl overflow-hidden border border-zinc-800 bg-black">
            <video
              ref={videoRef}
              src={videoUrl}
              controls
              onLoadedMetadata={() => {
                if (videoRef.current) {
                  setDuration(videoRef.current.duration);
                  setEndTime(videoRef.current.duration);
                }
              }}
              style={{ filter: getFilterString() }}
              className="w-full max-h-[300px] object-contain"
            />
            {overlayText && (
              <div className="pointer-events-none absolute bottom-12 inset-x-0 text-center text-white font-bold text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                {overlayText}
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        {/* Quick Command Chips */}
        <div className="flex flex-wrap gap-2">
          {["Cinematic bana do", "Slow-mo 0.5x karo", "Text: Sarvam AI", "Black & White", "Reset karo", "Export karo"].map((cmd) => (
            <button
              key={cmd}
              onClick={() => sendCommand(cmd)}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-indigo-600 rounded-full text-xs transition"
            >
              {cmd}
            </button>
          ))}
        </div>

        {/* Chat Box */}
        <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 h-56 overflow-y-auto space-y-2 text-sm">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-2.5 rounded-xl max-w-[85%] ${
                m.role === "user"
                  ? "bg-indigo-600 text-white ml-auto"
                  : "bg-zinc-800 text-zinc-100 mr-auto"
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && <div className="text-xs text-zinc-400">Editing apply ho rahi hai...</div>}
        </div>

        {/* Chat Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendCommand()}
            placeholder="Hindi ya English mein command likhein..."
            className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => sendCommand()}
            disabled={loading || isExporting}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl font-semibold text-sm"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
