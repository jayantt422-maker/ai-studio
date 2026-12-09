"use client";

import Link from "next/link";
import { Video, Image, Code, UploadCloud, Cpu } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="border-b border-slate-900 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <Cpu className="h-8 w-8 text-indigo-500" />
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
                Sarvam AI Studio
              </span>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link href="/video-studio" className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-900 transition-colors">
                <Video className="h-4 w-4" />
                <span>Video Studio</span>
              </Link>
              <Link href="/image-studio" className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-900 transition-colors">
                <Image className="h-4 w-4" />
                <span>Image Studio</span>
              </Link>
              <Link href="/app-builder" className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium hover:bg-slate-900 transition-colors">
                <Code className="h-4 w-4" />
                <span>AI Builder</span>
              </Link>
              <Link href="/publish" className="flex items-center space-x-1 px-3 py-2 rounded-md text-sm font-medium bg-indigo-600 hover:bg-indigo-700 transition-colors">
                <UploadCloud className="h-4 w-4" />
                <span>Publish</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
