"use client";

import { useState, useEffect } from "react";
import Editor from "@monaco-editor/react";
import { Code, Play, Send, Sparkles, Layout, Globe, Copy } from "lucide-react";

export default function AppBuilder() {
  const [prompt, setPrompt] = useState("");
  const [code, setCode] = useState(`<!DOCTYPE html>
<html>
<head>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-900 text-white flex items-center justify-center min-h-screen">
    <div class="text-center">
        <h1 class="text-4xl font-bold mb-4">Your AI App Preview</h1>
        <p class="text-slate-400">Type a prompt to generate something amazing!</p>
    </div>
</body>
</html>`);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");

  const generateCode = async () => {
    if (!prompt) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        body: JSON.stringify({ prompt }),
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();
      if (data.code) {
        // Clean up markdown code blocks if present
        const cleanedCode = data.code.replace(/```html|```/g, "").trim();
        setCode(cleanedCode);
        setActiveTab("preview");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      <div className="border-b border-slate-800 bg-slate-950 p-4">
        <div className="max-w-7xl mx-auto flex items-center space-x-4">
          <div className="flex-grow relative">
            <input 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Build a modern landing page for a coffee shop with a dark theme..."
              className="w-full bg-slate-900 border border-slate-700 rounded-full py-3 px-6 pr-32 focus:ring-2 focus:ring-indigo-500 outline-none"
              onKeyDown={(e) => e.key === "Enter" && generateCode()}
            />
            <button 
              onClick={generateCode}
              disabled={generating || !prompt}
              className="absolute right-2 top-1.5 bottom-1.5 px-6 bg-indigo-600 rounded-full font-bold hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center space-x-2"
            >
              {generating ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Build</span>
            </button>
          </div>
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
            <button 
              onClick={() => setActiveTab("preview")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === "preview" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              <Layout className="h-4 w-4 inline mr-2" />
              Preview
            </button>
            <button 
              onClick={() => setActiveTab("code")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === "code" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              <Code className="h-4 w-4 inline mr-2" />
              Code
            </button>
          </div>
        </div>
      </div>

      <div className="flex-grow flex overflow-hidden">
        {activeTab === "preview" ? (
          <div className="flex-grow bg-white">
            <iframe 
              srcDoc={code}
              title="Preview"
              className="w-full h-full border-none shadow-2xl"
              sandbox="allow-scripts"
            />
          </div>
        ) : (
          <div className="flex-grow">
            <Editor
              height="100%"
              defaultLanguage="html"
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: "on",
                scrollBeyondLastLine: false,
              }}
            />
          </div>
        )}

        {/* Floating Actions */}
        <div className="fixed bottom-8 right-8 flex flex-col space-y-4">
          <button 
            className="p-4 bg-indigo-600 rounded-full shadow-lg hover:bg-indigo-700 transition-transform hover:scale-110"
            onClick={() => {
              navigator.clipboard.writeText(code);
              alert("Code copied to clipboard!");
            }}
          >
            <Copy className="h-6 w-6 text-white" />
          </button>
          <button className="p-4 bg-green-600 rounded-full shadow-lg hover:bg-green-700 transition-transform hover:scale-110">
            <Globe className="h-6 w-6 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
}
