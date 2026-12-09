import Link from "next/link";
import { Video, Image, Code, Zap, Globe, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center py-20">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6">
          The Ultimate <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
            AI Creative & Dev Studio
          </span>
        </h1>
        <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10">
          Create videos, edit images, build websites, and publish—all in one place. Powered by Sarvam AI for the Indian creative ecosystem.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/video-studio" className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-full font-bold text-lg transition-all transform hover:scale-105">
            Get Started
          </Link>
          <Link href="/app-builder" className="px-8 py-3 bg-slate-800 hover:bg-slate-700 rounded-full font-bold text-lg transition-all border border-slate-700">
            Try AI Builder
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 py-12">
        <FeatureCard 
          icon={<Video className="h-8 w-8 text-blue-500" />}
          title="Video Studio"
          description="Edit videos with FFmpeg and auto-dub using Sarvam AI Dubbing API into 12+ Indian languages."
          href="/video-studio"
        />
        <FeatureCard 
          icon={<Image className="h-8 w-8 text-green-500" />}
          title="Image Studio"
          description="AI image generation, background removal, and professional filters for your creative assets."
          href="/image-studio"
        />
        <FeatureCard 
          icon={<Code className="h-8 w-8 text-purple-500" />}
          title="AI App Builder"
          description="Prompt-to-code with Sarvam-105B. Generate landing pages and web apps in seconds."
          href="/app-builder"
        />
        <FeatureCard 
          icon={<Globe className="h-8 w-8 text-orange-500" />}
          title="One-Click Publish"
          description="Deploy your creations to Vercel or GitHub Pages instantly with zero configuration."
          href="/publish"
        />
      </div>

      {/* Stats Section */}
      <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-12 text-center my-20">
        <h2 className="text-3xl font-bold mb-8">Why Choose Sarvam AI Studio?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-4">
            <Zap className="h-10 w-10 text-yellow-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Lightning Fast</h3>
            <p className="text-slate-400">Optimized workflows for quick content creation and development.</p>
          </div>
          <div className="p-4">
            <Sparkles className="h-10 w-10 text-indigo-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Multi-Lingual</h3>
            <p className="text-slate-400">Deep support for Hindi and 12+ Indian regional languages via Sarvam AI.</p>
          </div>
          <div className="p-4">
            <Globe className="h-10 w-10 text-cyan-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Cloud Ready</h3>
            <p className="text-slate-400">Integrated deployment tools to take your ideas live instantly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, href }: { icon: React.ReactNode, title: string, description: string, href: string }) {
  return (
    <Link href={href} className="group p-8 bg-slate-900/40 border border-slate-800 rounded-2xl hover:border-indigo-500/50 hover:bg-slate-900/60 transition-all">
      <div className="mb-4 transform group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="text-xl font-bold mb-2 group-hover:text-indigo-400 transition-colors">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </Link>
  );
}
