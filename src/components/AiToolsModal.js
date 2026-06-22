import React, { useState } from 'react';
import { Cpu, X, Sparkles, Wand2, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';

export default function AiToolsModal({ isOpen, onClose, onApply, hasSelectedLayer }) {
  const [processing, setProcessing] = useState(false);
  const [activeFeature, setActiveFeature] = useState(null);
  const [progress, setProgress] = useState(0);

  const aiFeatures = [
    {
      id: 'bg-remover',
      title: 'AI Background Remover',
      desc: 'Isolate subjects and cleanly remove complex backgrounds with intelligent edge-detection.',
      badge: 'Popular',
      color: 'from-pink-500 to-rose-500'
    },
    {
      id: 'enhancer',
      title: 'AI Smart Enhancer',
      desc: 'Optimizes dynamic exposure, balances highlights, and scales saturation curve to professional standards.',
      badge: 'Auto',
      color: 'from-violet-500 to-indigo-500'
    },
    {
      id: 'upscale',
      title: 'AI Super Resolution (1.5x)',
      desc: 'Upscale the selected layer size and density without losing crisp vector or pixel fidelity.',
      badge: 'HD',
      color: 'from-cyan-500 to-blue-500'
    },
    {
      id: 'style-transfer',
      title: 'Neural Style Transfer',
      desc: 'Apply cinematic color grading and artistic atmospheric shifts to make images pop.',
      badge: 'Creative',
      color: 'from-amber-500 to-orange-500'
    }
  ];

  const handleTrigger = (featureId) => {
    if (!hasSelectedLayer) return;
    setActiveFeature(featureId);
    setProcessing(true);
    setProgress(10);

    // Simulate realistic AI generation progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            onApply(featureId);
            setProcessing(false);
          }, 400);
          return 100;
        }
        return prev + 15;
      });
    }, 200);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-violet-950/20 to-cyan-950/20">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-violet-500/10 rounded-lg">
              <Cpu className="w-5 h-5 text-violet-400 animate-spin" />
            </div>
            <div>
              <h3 className="font-bold text-white">AI Creative Suite</h3>
              <p className="text-xs text-slate-400">One-click neural enhancements</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-4">
          {!hasSelectedLayer && (
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-300 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">No layer selected!</span> Please select an image or element layer in the right-hand panel before launching AI tools.
              </div>
            </div>
          )}

          {processing ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="relative mb-6">
                <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-violet-500 animate-spin"></div>
                <Sparkles className="w-6 h-6 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
              </div>
              <h4 className="font-bold text-white text-lg mb-1">
                {aiFeatures.find(f => f.id === activeFeature)?.title}
              </h4>
              <p className="text-xs text-slate-400 max-w-xs mb-4">
                Analyzing pixels and applying convolutional neural network models...
              </p>
              <div className="w-full max-w-xs bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-violet-500 to-cyan-400 h-full transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs font-mono text-slate-400 mt-2">{progress}%</span>
            </div>
          ) : (
            <div className="space-y-3">
              {aiFeatures.map((feat) => (
                <div 
                  key={feat.id}
                  onClick={() => hasSelectedLayer && handleTrigger(feat.id)}
                  className={`group p-4 rounded-xl border text-left transition-all ${hasSelectedLayer ? 'bg-slate-900 border-slate-800 hover:border-violet-500/50 hover:bg-slate-950/50 cursor-pointer' : 'bg-slate-900/40 border-slate-900 opacity-50 cursor-not-allowed'}`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full bg-gradient-to-tr ${feat.color}`} />
                      <h4 className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors">
                        {feat.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full uppercase">
                      {feat.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
          <span>Powered by Simulated WASM-Neural API</span>
          <span className="text-cyan-400 font-semibold">Ready to Process</span>
        </div>
      </div>
    </div>
  );
}