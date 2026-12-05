import { Plus } from 'lucide-react';

export const TechDecorations = () => (
  <div
    className="pointer-events-none absolute inset-0 overflow-hidden"
    aria-hidden="true"
  >
    {/* Top-Right Faceted SAO Crystal */}
    <div className="absolute -top-10 -right-10 h-[360px] w-[360px] opacity-40 sm:h-[460px] sm:w-[460px]">
      <svg viewBox="0 0 240 240" className="h-full w-full">
        <defs>
          <linearGradient id="sao-crystal-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0.03" />
          </linearGradient>
        </defs>
        {/* Outer Diamond Crystal */}
        <polygon
          points="120,16 204,120 120,224 36,120"
          fill="url(#sao-crystal-a)"
          stroke="#60a5fa"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        {/* Inner Facets */}
        <polygon
          points="120,42 178,120 120,198 62,120"
          fill="none"
          stroke="#818cf8"
          strokeOpacity="0.25"
          strokeWidth="0.8"
        />
        <line x1="120" y1="16" x2="120" y2="224" stroke="#60a5fa" strokeOpacity="0.2" strokeWidth="0.8" />
        <line x1="36" y1="120" x2="204" y2="120" stroke="#60a5fa" strokeOpacity="0.2" strokeWidth="0.8" />
      </svg>
    </div>

    {/* Bottom-Left Faceted SAO Crystal + HUD Ring */}
    <div className="absolute -bottom-14 -left-14 h-[320px] w-[320px] opacity-35 sm:h-[400px] sm:w-[400px]">
      <svg viewBox="0 0 240 240" className="h-full w-full">
        <defs>
          <linearGradient id="sao-crystal-b" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <circle
          cx="120"
          cy="120"
          r="94"
          fill="none"
          stroke="#94a3b8"
          strokeOpacity="0.28"
          strokeWidth="0.8"
          strokeDasharray="4 6"
        />
        <polygon
          points="120,30 190,120 120,210 50,120"
          fill="url(#sao-crystal-b)"
          stroke="#3b82f6"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
        <polygon
          points="120,60 162,120 120,180 78,120"
          fill="none"
          stroke="#10b981"
          strokeOpacity="0.25"
          strokeWidth="0.8"
        />
      </svg>
    </div>

    {/* Subtle Edge Crystal Shards (visible in outer margins & card gaps) */}
    <svg
      viewBox="0 0 32 32"
      className="absolute top-[18%] left-2.5 h-5 w-5 text-blue-500/35 animate-pulse"
    >
      <polygon points="16,2 28,16 16,30 4,16" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.2" />
    </svg>
    <svg
      viewBox="0 0 32 32"
      className="absolute right-3 bottom-[22%] h-4 w-4 text-indigo-500/35"
    >
      <polygon points="16,2 28,16 16,30 4,16" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.2" />
    </svg>

    {/* Minimal HUD Crosshairs */}
    <div className="absolute top-6 left-6 text-slate-400/50">
      <Plus size={16} strokeWidth={1} />
    </div>
    <div className="absolute right-6 bottom-6 text-slate-400/50">
      <Plus size={16} strokeWidth={1} />
    </div>
  </div>
);
