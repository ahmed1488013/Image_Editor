import React, { useState } from "react";
import {
  Sparkles,
  Image as ImageIcon,
  Layers,
  Sliders,
  Cpu,
  Folder,
  ArrowRight,
  Github,
  User,
  TrendingUp,
  FileImage,
  Palette,
  Wand2,
} from "lucide-react";

export default function LandingPage({ onStart, projects, onSelectProject }) {
  const [showProfile, setShowProfile] = useState(false);

  // Dummy template presets
  const templates = [
    {
      id: "cyberpunk",
      name: "Cyberpunk Portrait",
      desc: "Neon glows, futuristic overlays & high contrast filters.",
      image:
        "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80",
      tag: "Creative",
    },
    {
      id: "minimalist",
      name: "Minimalist Magazine Cover",
      desc: "Elegant typography, clean alignments & warm tones.",
      image:
        "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=600&q=80",
      tag: "Editorial",
    },
    {
      id: "sunset",
      name: "Golden Hour Sunset",
      desc: "High dynamic range, rich warm gradients & silhouettes.",
      image:
        "https://images.unsplash.com/photo-1472214222541-d510753a8707?auto=format&fit=crop&w=600&q=80",
      tag: "Nature",
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden">
      {/* Soft Background Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-gradient-to-tr from-violet-600 to-cyan-400 p-2 rounded-xl shadow-lg shadow-violet-500/20 shrink-0">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-pulse" />
          </div>

          <div className="min-w-0">
            <span className="font-bold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              PixelCraft
            </span>

            <span className="text-xs font-semibold px-2 py-0.5 ml-1 sm:ml-2 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
              PRO
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            onClick={() => onStart(null)}
            className="hidden md:flex items-center gap-2 text-sm text-slate-300 hover:text-white transition-colors">
            Quick Editor
          </button>

          <div className="h-4 w-px bg-slate-800 hidden md:block"></div>

          <button
            onClick={() => setShowProfile(!showProfile)}
            className="relative flex items-center gap-2 bg-slate-900 border border-slate-800 hover:border-slate-700 px-2 sm:px-3 py-1.5 rounded-lg transition-all text-sm text-slate-300 hover:text-white">
            <User className="w-4 h-4 text-violet-400" />

            <span className="hidden sm:inline">Creator Profile</span>

            {showProfile && (
              <div className="absolute right-0 top-12 w-[260px] bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-2xl text-left z-50 animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-violet-500 to-cyan-400 flex items-center justify-center font-bold text-white">
                    PC
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm text-white">
                      Creative Designer
                    </h4>

                    <p className="text-xs text-slate-400">
                      Premium Plan Active
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs text-slate-400 flex justify-between">
                    <span>AI Generative Credits:</span>
                    <span className="text-cyan-400 font-semibold">
                      Unlimited
                    </span>
                  </div>

                  <div className="text-xs text-slate-400 flex justify-between">
                    <span>Saved Projects:</span>
                    <span className="text-white">{projects.length}</span>
                  </div>
                </div>
              </div>
            )}
          </button>

          <button
            onClick={() => onStart(null)}
            className="bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white px-3 sm:px-5 py-2 rounded-xl font-medium shadow-lg shadow-violet-600/20 hover:shadow-violet-600/30 transition-all flex items-center gap-2">
            <span className="hidden sm:inline">Launch App</span>

            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 md:py-20 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded-full px-4 py-1.5 mb-6 text-sm text-slate-300 hover:border-slate-700 transition-all">
          <Wand2 className="w-4 h-4 text-cyan-400 animate-spin" />
          <span>Powered by Next-Gen AI Filters & Realtime Canvas</span>
        </div>

        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight mb-6">
          The Professional Canvas <br />
          <span className="bg-gradient-to-r from-violet-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
            Reimagined for the Web
          </span>
        </h1>

        <p className="text-slate-400 text-base md:text-xl max-w-2xl mb-10 leading-relaxed">
          Experience lightning-fast image fine-tuning, dynamic vector shape
          drawing, text layers, and advanced AI utilities inside a modern,
          gorgeous browser editor.
        </p>

        {/* Main CTA Grid */}
        <div className="flex flex-col sm:flex-row gap-4 mb-16">
          <button
            onClick={() => onStart(null)}
            className="bg-white hover:bg-slate-100 text-slate-950 font-semibold px-8 py-4 rounded-2xl shadow-xl shadow-white/5 transition-all flex items-center justify-center gap-3 text-lg">
            <ImageIcon className="w-5 h-5 text-violet-600" />
            <span>Start from Scratch</span>
          </button>
          <a
            href="#templates"
            className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 font-medium px-8 py-4 rounded-2xl transition-all flex items-center justify-center gap-2 text-lg">
            <Palette className="w-5 h-5 text-cyan-400" />
            <span>Browse Presets</span>
          </a>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full text-left mb-20">
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5 text-violet-400" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">
              Layer-Based Editor
            </h3>
            <p className="text-sm text-slate-400">
              Manage image, text, vector shapes, and freehand drawing layers
              dynamically with individual visibility and opacity control.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center mb-4">
              <Sliders className="w-5 h-5 text-cyan-400" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">
              Pro Adjustments
            </h3>
            <p className="text-sm text-slate-400">
              Fine-tune brightness, contrast, saturation, exposure, and apply
              beautiful aesthetic filters instantly.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5 text-pink-400" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">
              AI-Powered Tools
            </h3>
            <p className="text-sm text-slate-400">
              Simulate background removal, smart upscaling, exposure
              enhancements, and neural style transfers with one click.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="font-bold text-lg text-white mb-2">Vector & Text</h3>
            <p className="text-sm text-slate-400">
              Create text layouts and geometric elements to design professional
              ads, social banners, or covers.
            </p>
          </div>
        </div>

        {/* Recent Saved Projects Section */}
        {projects.length > 0 && (
          <div className="w-full text-left mb-20">
            <div className="flex items-center gap-2 mb-6">
              <Folder className="w-5 h-5 text-amber-400" />
              <h2 className="text-2xl font-bold text-white">
                Your Saved Canvas Projects
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => onSelectProject(proj)}
                  className="group bg-slate-900 border border-slate-800 hover:border-violet-500/50 rounded-xl p-4 cursor-pointer transition-all flex flex-col justify-between">
                  <div className="flex items-start justify-between mb-3">
                    <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-violet-950/40 transition-colors">
                      <FileImage className="w-6 h-6 text-violet-400" />
                    </div>
                    <span className="text-xs text-slate-500">
                      {proj.layers?.length || 0} Layers
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-200 group-hover:text-white transition-colors truncate">
                      {proj.name || "Untitled Project"}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Last updated:{" "}
                      {new Date(proj.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Presets / Templates Section */}
        <div
          id="templates"
          className="w-full text-left border-t border-slate-900 pt-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-extrabold text-white">
                Kickstart with Presets
              </h2>
              <p className="text-slate-400 mt-1">
                Select a preset template to experience high-quality preloaded
                layers & filters.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {templates.map((tmpl) => (
              <div
                key={tmpl.id}
                onClick={() => onStart(tmpl)}
                className="group bg-slate-900/60 border border-slate-800 hover:border-slate-700 rounded-2xl overflow-hidden cursor-pointer transition-all transform hover:-translate-y-1 shadow-lg">
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={tmpl.image}
                    alt={tmpl.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-xs font-semibold px-2.5 py-1 rounded-full text-cyan-400 border border-slate-800">
                    {tmpl.tag}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-lg text-white group-hover:text-violet-400 transition-colors">
                    {tmpl.name}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2">{tmpl.desc}</p>
                  <div className="flex items-center gap-2 mt-4 text-xs font-semibold text-violet-400 group-hover:text-violet-300">
                    <span>Edit Preset</span>
                    <ArrowRight className="w-3 h-3 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-8 text-center text-sm text-slate-500">
        <div className="flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto gap-4">
          <p>
            © {new Date().getFullYear()} PixelCraft Studio Pro. Built for modern
            browsers.
          </p>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-300 cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-slate-300 cursor-pointer">
              Terms of Service
            </span>
            <span className="hover:text-slate-300 cursor-pointer">
              API Docs
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
