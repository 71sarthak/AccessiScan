import React from 'react';

interface LowVisionOverlayProps {
  active: boolean;
}

export function LowVisionOverlay({ active }: LowVisionOverlayProps) {
  if (!active) return null;

  return (
    <div 
      className="absolute inset-0 pointer-events-none z-10"
      style={{
        backdropFilter: "blur(4px) brightness(0.8)",
        backgroundColor: "rgba(0,0,0,0.1)",
        mixBlendMode: "multiply"
      }}
    />
  );
}
