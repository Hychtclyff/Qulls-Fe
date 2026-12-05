import { TechDecorations } from "../ui/tech-decorations";

export const BackgroundAmbience = () => (
  <div className="pointer-events-none fixed inset-0 z-0">
    <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:32px_32px] opacity-40 dark:bg-[radial-gradient(#334155_1px,transparent_1px)] dark:opacity-35" />
    <div className="absolute top-0 right-0 h-[50vw] w-[50vw] translate-x-1/3 -translate-y-1/3 rounded-full bg-blue-100/40 opacity-60 blur-[120px] dark:bg-blue-600/15" />
    <div className="absolute bottom-0 left-0 h-[40vw] w-[40vw] -translate-x-1/4 translate-y-1/4 rounded-full bg-emerald-100/30 opacity-50 blur-[100px] dark:bg-indigo-600/15" />

    <TechDecorations />
  </div>
);
