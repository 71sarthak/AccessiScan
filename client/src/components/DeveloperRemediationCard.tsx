"use client";

import { useState } from "react";
import { Highlight, themes } from "prism-react-renderer";
import { motion, AnimatePresence } from "framer-motion";
import { 
  AlertTriangle, CheckCircle2, Copy, Code2, 
  ChevronDown, Maximize2, X, Info
} from "lucide-react";
import { formatHtml } from "@/utils/formatHtml";

interface DeveloperRemediationCardProps {
  fix: any;
  idx: number;
}

export default function DeveloperRemediationCard({ fix, idx }: DeveloperRemediationCardProps) {
  const [copiedContext, setCopiedContext] = useState<string | null>(null);
  const [showFullContext, setShowFullContext] = useState(false);

  const handleCopy = (text: string, contextId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedContext(contextId);
    setTimeout(() => setCopiedContext(null), 2000);
  };

  const formattedBefore = formatHtml(fix.currentCode);
  const formattedAfter = formatHtml(fix.fixedCode);
  const formattedParent = fix.domContext?.parentHTML ? formatHtml(fix.domContext.parentHTML) : null;
  const formattedSibling = fix.domContext?.siblingHTML ? formatHtml(fix.domContext.siblingHTML) : null;

  // Custom theme loosely based on NightOwl but tinted for our zinc/purple glassmorphism
  const customTheme = {
    plain: {
      color: "#d6deeb",
      backgroundColor: "transparent",
    },
    styles: [
      { types: ["changed"], style: { color: "rgb(162, 191, 252)", fontStyle: "italic" } },
      { types: ["deleted"], style: { color: "rgba(239, 83, 80, 0.56)", fontStyle: "italic" } },
      { types: ["inserted", "attr-name"], style: { color: "rgb(173, 219, 103)", fontStyle: "italic" } },
      { types: ["comment"], style: { color: "rgb(99, 119, 119)", fontStyle: "italic" } },
      { types: ["string", "url"], style: { color: "rgb(1ecc8d)" } },
      { types: ["variable"], style: { color: "rgb(214, 222, 235)" } },
      { types: ["number"], style: { color: "rgb(247, 140, 108)" } },
      { types: ["builtin", "char", "constant", "function"], style: { color: "rgb(130, 170, 255)" } },
      { types: ["punctuation"], style: { color: "rgb(199, 146, 234)" } },
      { types: ["selector", "doctype"], style: { color: "rgb(199, 146, 234)", fontStyle: "italic" } },
      { types: ["class-name"], style: { color: "rgb(255, 203, 139)" } },
      { types: ["tag", "operator", "keyword"], style: { color: "rgb(127, 219, 202)" } },
      { types: ["boolean"], style: { color: "rgb(255, 88, 116)" } },
      { types: ["property"], style: { color: "rgb(128, 203, 196)" } },
      { types: ["namespace"], style: { color: "rgb(178, 204, 214)" } }
    ],
  };

  const CodeBlock = ({ code, language = "html" }: { code: string, language?: string }) => (
    <Highlight theme={customTheme as any} code={code} language={language}>
      {({ className, style, tokens, getLineProps, getTokenProps }) => (
        <pre className={`${className} text-xs md:text-sm font-mono overflow-x-auto`} style={{ ...style, backgroundColor: 'transparent' }}>
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })}>
              <span className="inline-block w-6 text-zinc-600 select-none opacity-50">{i + 1}</span>
              {line.map((token, key) => (
                <span key={key} {...getTokenProps({ token })} />
              ))}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );

  return (
    <>
      <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden flex flex-col lg:flex-row mb-6">
        
        {/* Left: Issue Details */}
        <div className="p-6 lg:w-1/3 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
          <div className="flex justify-between items-start mb-4">
            <span className={`px-2 py-1 text-xs font-bold rounded-md uppercase
              ${fix.severity === 'Critical' || fix.severity === 'High' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400' : 
                fix.severity === 'Medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400' : 
                'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400'}`}>
              {fix.severity} Priority
            </span>
            {fix.scoreImpact && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-md">
                {fix.scoreImpact}
              </span>
            )}
          </div>
          
          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 mb-3">{fix.issueTitle}</h3>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">{fix.explanation}</p>
          
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Affected Users</p>
              <p className="text-sm text-zinc-800 dark:text-zinc-300">{fix.affectedUsers}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Target Selector</p>
              <code className="text-xs bg-zinc-200 dark:bg-zinc-800 text-purple-600 dark:text-purple-400 px-2 py-1 rounded font-mono break-all">{fix.selector}</code>
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Implementation Guide</p>
              <p className="text-sm text-zinc-800 dark:text-zinc-300 bg-blue-50 dark:bg-blue-950/30 p-3 rounded-lg border border-blue-100 dark:border-blue-900/50">
                {fix.implementation}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Code Block UI */}
        <div className="p-0 lg:w-2/3 flex flex-col bg-[#1e1e1e]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#252525]">
            <div className="flex space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
            </div>
            {fix.domContext && (
              <button 
                onClick={() => setShowFullContext(true)}
                className="text-xs font-bold flex items-center gap-2 bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 px-3 py-1.5 rounded transition-colors"
              >
                <Maximize2 size={12}/> Full Context
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 flex-1 divide-y md:divide-y-0 md:divide-x divide-white/10">
            {/* Before Tab */}
            <div className="flex flex-col h-full bg-[#1e1e1e]">
              <div className="flex items-center justify-between bg-red-500/10 text-red-400 text-xs font-bold px-4 py-2 border-b border-white/5">
                <div className="flex items-center gap-2"><AlertTriangle size={14} /> Current Code</div>
                <button onClick={() => handleCopy(fix.currentCode, `before-${idx}`)} className="hover:text-white transition-colors">
                  {copiedContext === `before-${idx}` ? <CheckCircle2 size={14} className="text-emerald-400"/> : <Copy size={14}/>}
                </button>
              </div>
              <div className="p-4 overflow-auto flex-1 custom-scrollbar">
                <CodeBlock code={formattedBefore} />
              </div>
            </div>

            {/* After Tab */}
            <div className="flex flex-col h-full bg-[#1e1e1e]">
              <div className="flex items-center justify-between bg-emerald-500/10 text-emerald-400 text-xs font-bold px-4 py-2 border-b border-white/5">
                <div className="flex items-center gap-2"><CheckCircle2 size={14} /> Remediation Fix</div>
                <button onClick={() => handleCopy(fix.fixedCode, `after-${idx}`)} className="hover:text-white transition-colors">
                  {copiedContext === `after-${idx}` ? <CheckCircle2 size={14} className="text-emerald-400"/> : <Copy size={14}/>}
                </button>
              </div>
              <div className="p-4 overflow-auto flex-1 custom-scrollbar">
                <CodeBlock code={formattedAfter} />
              </div>
            </div>
          </div>

          {/* Secondary Collapsible DOM Context */}
          {fix.domContext && (
            <div className="border-t border-white/10 bg-[#1a1a1a]">
              <details className="group">
                <summary className="flex items-center gap-2 px-4 py-3 cursor-pointer text-xs font-bold text-zinc-400 hover:text-white transition-colors list-none [&::-webkit-details-marker]:hidden select-none bg-[#252525]">
                  <ChevronDown size={16} className="group-open:rotate-180 transition-transform" />
                  <Code2 size={16} className="text-purple-400" /> 
                  <span>Developer DOM Context</span>
                </summary>
                
                <div className="p-4 md:p-6 border-t border-white/5 flex flex-col gap-6">
                  {formattedParent && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Parent Container</span>
                        <button onClick={() => handleCopy(fix.domContext.parentHTML, `parent-${idx}`)} className="text-zinc-500 hover:text-white transition-colors">
                          {copiedContext === `parent-${idx}` ? <CheckCircle2 size={14} className="text-emerald-400"/> : <Copy size={14}/>}
                        </button>
                      </div>
                      <div className="bg-black/30 rounded-lg p-4 border border-white/5 overflow-x-auto custom-scrollbar">
                        <CodeBlock code={formattedParent} />
                      </div>
                    </div>
                  )}
                  
                  {formattedSibling && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Adjacent Sibling</span>
                        <button onClick={() => handleCopy(fix.domContext.siblingHTML, `sibling-${idx}`)} className="text-zinc-500 hover:text-white transition-colors">
                          {copiedContext === `sibling-${idx}` ? <CheckCircle2 size={14} className="text-emerald-400"/> : <Copy size={14}/>}
                        </button>
                      </div>
                      <div className="bg-black/30 rounded-lg p-4 border border-white/5 overflow-x-auto custom-scrollbar">
                        <CodeBlock code={formattedSibling} />
                      </div>
                    </div>
                  )}

                  {fix.domContext.computedStyles && (
                    <div>
                      <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3 block">Extracted Computed Styles</span>
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(fix.domContext.computedStyles).map(([key, val]) => {
                          const strVal = String(val);
                          // Generate color swatch if it looks like a color
                          const isColor = key.toLowerCase().includes('color') || strVal.startsWith('rgb') || strVal.startsWith('#');
                          return (
                            <div key={key} className="flex items-center text-xs bg-black/40 text-zinc-300 px-3 py-1.5 rounded-md border border-white/10">
                              <span className="text-purple-400 mr-2">{key}:</span>
                              {isColor && (
                                <span className="w-3 h-3 rounded-full mr-1.5 border border-white/20" style={{ backgroundColor: strVal }}></span>
                              )}
                              <span className="font-mono text-[11px]">{strVal}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </details>
            </div>
          )}
        </div>
      </div>

      {/* Full Context Modal */}
      <AnimatePresence>
        {showFullContext && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-[#1e1e1e] border border-white/10 shadow-2xl rounded-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#252525]">
                <div className="flex items-center gap-3">
                  <Code2 className="text-purple-400" />
                  <h3 className="text-lg font-bold text-white">Full Developer Context</h3>
                </div>
                <button 
                  onClick={() => setShowFullContext(false)}
                  className="text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 custom-scrollbar">
                
                {/* Left: Info & Styles */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-blue-500/10 border border-blue-500/20 p-5 rounded-xl">
                    <h4 className="flex items-center gap-2 text-blue-400 font-bold mb-2">
                      <Info size={18} /> Accessibility Context
                    </h4>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {fix.explanation}
                    </p>
                    <div className="mt-4 p-3 bg-black/30 rounded border border-white/5">
                      <p className="text-xs text-zinc-500 mb-1">Target Selector</p>
                      <code className="text-xs text-purple-300 break-all">{fix.selector}</code>
                    </div>
                  </div>

                  {fix.domContext?.computedStyles && (
                    <div className="bg-[#252525] border border-white/5 p-5 rounded-xl">
                      <h4 className="text-zinc-300 font-bold mb-4 text-sm uppercase tracking-wider">Live DOM Styles</h4>
                      <div className="space-y-3">
                        {Object.entries(fix.domContext.computedStyles).map(([key, val]) => {
                          const strVal = String(val);
                          const isColor = key.toLowerCase().includes('color') || strVal.startsWith('rgb') || strVal.startsWith('#');
                          return (
                            <div key={key} className="flex flex-col border-b border-white/5 pb-2 last:border-0 last:pb-0">
                              <span className="text-xs text-zinc-500">{key}</span>
                              <div className="flex items-center mt-1">
                                {isColor && <span className="w-4 h-4 rounded-full mr-2 border border-white/20" style={{ backgroundColor: strVal }}></span>}
                                <span className="font-mono text-sm text-zinc-200">{strVal}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: DOM Trees */}
                <div className="lg:col-span-2 space-y-6">
                  {formattedParent && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-zinc-400 font-bold text-sm">Parent Structure</h4>
                        <button onClick={() => handleCopy(fix.domContext.parentHTML, `modal-parent-${idx}`)} className="text-xs flex items-center gap-1 text-zinc-500 hover:text-white transition-colors">
                          {copiedContext === `modal-parent-${idx}` ? <CheckCircle2 size={12} className="text-emerald-400"/> : <Copy size={12}/>} Copy
                        </button>
                      </div>
                      <div className="bg-black/50 border border-white/10 rounded-xl p-5 overflow-x-auto custom-scrollbar">
                        <CodeBlock code={formattedParent} />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-red-400 font-bold text-sm">Failing Element</h4>
                      <button onClick={() => handleCopy(fix.currentCode, `modal-current-${idx}`)} className="text-xs flex items-center gap-1 text-zinc-500 hover:text-white transition-colors">
                        {copiedContext === `modal-current-${idx}` ? <CheckCircle2 size={12} className="text-emerald-400"/> : <Copy size={12}/>} Copy
                      </button>
                    </div>
                    <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-5 overflow-x-auto custom-scrollbar relative">
                      {/* Highlight indicator */}
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
                      <CodeBlock code={formattedBefore} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-emerald-400 font-bold text-sm">Remediation Fix</h4>
                      <button onClick={() => handleCopy(fix.fixedCode, `modal-fixed-${idx}`)} className="text-xs flex items-center gap-1 text-zinc-500 hover:text-white transition-colors">
                        {copiedContext === `modal-fixed-${idx}` ? <CheckCircle2 size={12} className="text-emerald-400"/> : <Copy size={12}/>} Copy
                      </button>
                    </div>
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-5 overflow-x-auto custom-scrollbar relative">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div>
                      <CodeBlock code={formattedAfter} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
