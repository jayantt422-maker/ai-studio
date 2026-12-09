"use client";

import { useState } from "react";
import { Image as ImageIcon, Upload, Download, Sparkles, Trash2, Sliders } from "lucide-react";

export default function ImageStudio() {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => setImage(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const generateImage = async () => {
    if (!prompt) return;
    setGenerating(true);
    // Using Pollinations AI for free image generation
    const encodedPrompt = encodeURIComponent(prompt);
    const imageUrl = `https://pollinations.ai/p/${encodedPrompt}?width=1024&height=1024&seed=${Math.floor(Math.random() * 1000000)}`;
    
    // Pre-fetch to show loading
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      setImage(imageUrl);
      setGenerating(false);
    };
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-green-500/20 rounded-xl">
          <ImageIcon className="h-8 w-8 text-green-500" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Image Studio</h1>
          <p className="text-slate-400">AI Generation & Creative Editing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Workspace */}
        <div className="lg:col-span-2 space-y-6">
          <div className="aspect-square bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-center overflow-hidden relative">
            {image ? (
              <img src={image} alt="Creative" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center p-12">
                <ImageIcon className="h-16 w-16 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-500 mb-6">Start by uploading or generating an image</p>
                <label className="px-6 py-3 bg-slate-800 rounded-full cursor-pointer hover:bg-slate-700 transition-colors">
                  <Upload className="h-4 w-4 inline mr-2" />
                  Upload Image
                  <input type="file" className="hidden" onChange={handleUpload} accept="image/*" />
                </label>
              </div>
            )}
            {generating && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-20">
                <div className="text-center">
                  <div className="animate-pulse mb-4">
                    <Sparkles className="h-12 w-12 text-indigo-400 mx-auto" />
                  </div>
                  <p className="text-white font-medium">AI is dreaming up your image...</p>
                </div>
              </div>
            )}
          </div>

          {image && (
            <div className="flex justify-between items-center bg-slate-900/50 p-4 rounded-xl border border-slate-800">
              <div className="flex space-x-2">
                <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors" title="Remove Background">
                  <Trash2 className="h-5 w-5 text-red-400" />
                </button>
                <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors" title="Settings">
                  <Sliders className="h-5 w-5 text-slate-400" />
                </button>
              </div>
              <button className="px-4 py-2 bg-green-600 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center space-x-2">
                <Download className="h-4 w-4" />
                <span>Export Image</span>
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="font-bold mb-4 flex items-center space-x-2 text-indigo-400">
              <Sparkles className="h-4 w-4" />
              <span>AI Prompt Generator</span>
            </h3>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic cyber-city in India with neon lights and flying rickshaws, highly detailed, 4k..."
              className="w-full h-32 bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
            <button 
              onClick={generateImage}
              disabled={generating || !prompt}
              className="w-full mt-4 py-3 bg-indigo-600 rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              Generate Image
            </button>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
            <h3 className="font-bold mb-4">Quick Styles</h3>
            <div className="grid grid-cols-2 gap-3">
              <StyleButton label="Cinematic" />
              <StyleButton label="Cyberpunk" />
              <StyleButton label="Oil Painting" />
              <StyleButton label="3D Render" />
              <StyleButton label="Anime" />
              <StyleButton label="Photorealistic" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StyleButton({ label }: { label: string }) {
  return (
    <button className="py-2 px-3 bg-slate-800 border border-slate-700 rounded-lg text-xs hover:border-indigo-500 transition-all">
      {label}
    </button>
  );
}
