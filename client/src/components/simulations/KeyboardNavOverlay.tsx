import React from 'react';

interface KeyboardNavOverlayProps {
  active: boolean;
}

export function KeyboardNavOverlay({ active }: KeyboardNavOverlayProps) {
  if (!active) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-10 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-purple-500/50 p-6 rounded-2xl shadow-2xl max-w-md text-center">
        <div className="w-16 h-16 bg-purple-500/20 text-purple-400 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/></svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">Keyboard Navigation Active</h3>
        <p className="text-sm text-zinc-400">
          In a true environment, you would use the <kbd className="bg-zinc-800 text-zinc-200 px-2 py-1 rounded border border-zinc-700 text-xs">Tab</kbd> key to navigate through focusable elements. 
          <br/><br/>
          (Due to iframe security restrictions, injecting physical focus rings into external cross-origin sites from this dashboard is not permitted by browsers. Use the actual website to test true keyboard navigation.)
        </p>
      </div>
    </div>
  );
}
