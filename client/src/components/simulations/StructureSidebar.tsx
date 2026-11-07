import React from 'react';
import { motion } from 'framer-motion';
import { Type, Map, MousePointer2, Image as ImageIcon } from 'lucide-react';

interface StructureSidebarProps {
  structure: {
    headings: any[];
    landmarks: any[];
    interactive: any[];
    images: any[];
  } | null;
  isLoading: boolean;
}

export function StructureSidebar({ structure, isLoading }: StructureSidebarProps) {
  if (isLoading) {
    return (
      <div className="w-80 bg-zinc-900 border-l border-zinc-800 p-6 overflow-y-auto flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-zinc-500">
          <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          <p className="text-sm font-medium">Extracting Accessibility Tree...</p>
        </div>
      </div>
    );
  }

  if (!structure) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="w-96 bg-[#121214] border-l border-zinc-800 p-6 overflow-y-auto shrink-0 custom-scrollbar"
    >
      <h3 className="text-lg font-bold text-white mb-6">Screen Reader Structure</h3>

      {/* Headings */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-zinc-400 mb-3 border-b border-zinc-800 pb-2">
          <Type size={16} />
          <h4 className="text-xs font-bold uppercase tracking-wider">Heading Hierarchy</h4>
        </div>
        <div className="space-y-2">
          {structure.headings.length === 0 ? (
            <p className="text-xs text-zinc-600 italic">No headings found.</p>
          ) : (
            structure.headings.map((h, i) => (
              <div 
                key={i} 
                className="text-xs flex items-start gap-2"
                style={{ paddingLeft: `${(parseInt(h.tag.replace('h', '')) - 1) * 12}px` }}
              >
                <span className="text-purple-400 font-mono font-bold shrink-0">{h.tag}</span>
                <span className="text-zinc-300 truncate" title={h.text}>{h.text}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Landmarks */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-zinc-400 mb-3 border-b border-zinc-800 pb-2">
          <Map size={16} />
          <h4 className="text-xs font-bold uppercase tracking-wider">Landmarks</h4>
        </div>
        <div className="flex flex-wrap gap-2">
          {structure.landmarks.length === 0 ? (
            <p className="text-xs text-zinc-600 italic">No landmarks found.</p>
          ) : (
            structure.landmarks.map((l, i) => (
              <span key={i} className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-1 rounded border border-zinc-700">
                <span className="text-emerald-400 font-bold mr-1">{l.role}</span>
                {l.label && <span className="text-zinc-500">"{l.label}"</span>}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Interactive Elements */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-zinc-400 mb-3 border-b border-zinc-800 pb-2">
          <MousePointer2 size={16} />
          <h4 className="text-xs font-bold uppercase tracking-wider">Interactive Elements</h4>
        </div>
        <div className="space-y-2">
          {structure.interactive.length === 0 ? (
            <p className="text-xs text-zinc-600 italic">No interactive elements found.</p>
          ) : (
            structure.interactive.map((int, i) => (
              <div key={i} className="text-[11px] bg-zinc-900 border border-zinc-800 p-2 rounded flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-blue-400 font-mono font-bold">{int.type}</span>
                </div>
                <span className="text-zinc-300 truncate" title={int.text}>{int.text}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Images */}
      <div>
        <div className="flex items-center gap-2 text-zinc-400 mb-3 border-b border-zinc-800 pb-2">
          <ImageIcon size={16} />
          <h4 className="text-xs font-bold uppercase tracking-wider">Image Alt Text</h4>
        </div>
        <div className="space-y-2">
          {structure.images.length === 0 ? (
            <p className="text-xs text-zinc-600 italic">No images found.</p>
          ) : (
            structure.images.map((img, i) => (
              <div key={i} className="text-[11px] flex gap-2 items-start border-l-2 border-zinc-700 pl-2">
                <span className="text-amber-400 font-mono shrink-0">{img.tag}</span>
                <span className="text-zinc-400 italic">{img.alt}</span>
              </div>
            ))
          )}
        </div>
      </div>

    </motion.div>
  );
}
