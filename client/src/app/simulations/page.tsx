"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Eye, EyeOff, Keyboard, Layout, Droplets, 
  Search, Play, AlertCircle, Loader2, Maximize, ShieldCheck, MonitorPlay,
  Lightbulb, Info, CheckCircle2, BookOpen, Code2, ChevronDown, ChevronUp, Layers
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ColorBlindnessOverlay } from "../../components/simulations/ColorBlindnessOverlay";
import { LowVisionOverlay } from "../../components/simulations/LowVisionOverlay";
import { KeyboardNavOverlay } from "../../components/simulations/KeyboardNavOverlay";
import { StructureSidebar } from "../../components/simulations/StructureSidebar";

const INSIGHTS_MAP: Record<string, any> = {
  'protanopia': {
    categoryTags: ['color-contrast', 'color'],
    insight: "Users with red-blind color blindness (Protanopia) struggle to differentiate red and green hues, often confusing error and success states.",
    wcag: "WCAG 1.4.1 Use of Color",
    remediation: [
      "Never rely on color alone to convey meaning (e.g., use an 'X' icon along with red text).",
      "Ensure text contrast ratios meet 4.5:1 minimum."
    ]
  },
  'deuteranopia': {
    categoryTags: ['color-contrast', 'color'],
    insight: "Users with green-blind color blindness (Deuteranopia) have difficulty distinguishing reds, greens, browns, and oranges.",
    wcag: "WCAG 1.4.1 Use of Color",
    remediation: [
      "Use patterns or textures in charts instead of solid colors.",
      "Include text labels alongside status indicators."
    ]
  },
  'tritanopia': {
    categoryTags: ['color-contrast', 'color'],
    insight: "Users with blue-blind color blindness (Tritanopia) confuse light blues with greys, and dark purples with black.",
    wcag: "WCAG 1.4.1 Use of Color",
    remediation: [
      "Ensure interactive elements (links, buttons) don't rely purely on blue hues to be identifiable.",
      "Add underlines to links within body text."
    ]
  },
  'low-vision': {
    categoryTags: ['color-contrast', 'zoom', 'text-size'],
    insight: "Low vision users experience severe blurring, making low contrast or small typography impossible to read without extreme magnification.",
    wcag: "WCAG 1.4.3 Contrast (Minimum), WCAG 1.4.4 Resize text",
    remediation: [
      "Increase base font size to at least 16px.",
      "Ensure all UI components scale gracefully up to 200% zoom without breaking layout.",
      "Maximize contrast beyond the minimum requirements."
    ]
  },
  'keyboard': {
    categoryTags: ['keyboard', 'focus', 'tabindex'],
    insight: "Motor-impaired users or power users rely exclusively on the 'Tab' key to navigate. Missing focus states make it impossible to know where they are.",
    wcag: "WCAG 2.1.1 Keyboard, WCAG 2.4.7 Focus Visible",
    remediation: [
      "Ensure every interactive element has a highly visible `:focus-visible` outline.",
      "Verify a logical tab order (DOM sequence) that matches visual layout.",
      "Avoid using tabindex=\"-1\" on essential interactive components."
    ]
  },
  'screen-reader': {
    categoryTags: ['aria', 'forms', 'structure', 'semantics', 'alt-text', 'name-role-value'],
    insight: "Blind users rely on Screen Readers to translate visual DOM structure into spoken audio. Poor semantics lead to a confusing, broken experience.",
    wcag: "WCAG 4.1.2 Name, Role, Value, WCAG 1.3.1 Info and Relationships",
    remediation: [
      "Use native HTML elements (<button>, <nav>, <main>) over generic <div>s.",
      "Provide descriptive aria-label or alt text for all non-text content.",
      "Ensure forms have properly linked <label> elements."
    ]
  }
};

export default function SimulationsPage() {
  const { token } = useAuth();
  const [url, setUrl] = useState("");
  const [activeUrl, setActiveUrl] = useState("");
  const [activeSimulation, setActiveSimulation] = useState<string | null>(null);
  
  // UX State
  const [insightsExpanded, setInsightsExpanded] = useState(true);

  // Screenshot Simulation States
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [screenshotData, setScreenshotData] = useState<string | null>(null);
  const [isCapturingScreenshot, setIsCapturingScreenshot] = useState(false);
  const [screenshotError, setScreenshotError] = useState<string | null>(null);
  
  // States for Screen Reader Structure
  const [structureData, setStructureData] = useState<any>(null);
  const [isLoadingStructure, setIsLoadingStructure] = useState(false);
  const [structureError, setStructureError] = useState<string | null>(null);

  // States for Real Scan Data
  const [allReports, setAllReports] = useState<any[]>([]);
  const [activeReport, setActiveReport] = useState<any | null>(null);

  useEffect(() => {
    if (token) {
      fetch("http://localhost:5000/api/reports", {
        headers: { "Authorization": `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAllReports(data);
      })
      .catch(err => console.error("Failed to fetch reports:", err));
    }
  }, [token]);

  const handleLoadUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    const targetUrl = url.startsWith('http') ? url : `https://${url}`;
    setActiveUrl(targetUrl);
    setActiveSimulation(null);
    setStructureData(null);
    setStructureError(null);
    setInsightsExpanded(true);
    
    const matchedReport = allReports.find(r => r.target === targetUrl || targetUrl.includes(r.target));
    setActiveReport(matchedReport || null);

    if (!isLiveMode) {
      captureScreenshot(targetUrl);
    }
  };

  const captureScreenshot = async (targetUrl: string) => {
    setIsCapturingScreenshot(true);
    setScreenshotData(null);
    setScreenshotError(null);
    try {
      const res = await fetch("http://localhost:5000/api/simulations/screenshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });
      if (!res.ok) throw new Error("Failed to capture screenshot");
      const data = await res.json();
      setScreenshotData(data.screenshotBase64);
    } catch (error: any) {
      console.error("Screenshot error:", error);
      setScreenshotError(error.message);
    } finally {
      setIsCapturingScreenshot(false);
    }
  };

  useEffect(() => {
    if (!isLiveMode && activeUrl && !screenshotData && !isCapturingScreenshot && !screenshotError) {
      captureScreenshot(activeUrl);
    }
  }, [isLiveMode, activeUrl]);

  useEffect(() => {
    if (activeSimulation === "screen-reader" && activeUrl && !structureData) {
      const fetchStructure = async () => {
        setIsLoadingStructure(true);
        setStructureError(null);
        try {
          const res = await fetch("http://localhost:5000/api/simulations/structure", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: activeUrl }),
          });
          
          if (!res.ok) throw new Error("Failed to extract structure");
          const data = await res.json();
          setStructureData(data);
        } catch (error: any) {
          console.error("Structure extraction error:", error);
          setStructureError(error.message);
        } finally {
          setIsLoadingStructure(false);
        }
      };
      fetchStructure();
    }
  }, [activeSimulation, activeUrl, structureData]);

  const toggleSimulation = (simId: string) => {
    if (!activeUrl) return;
    setActiveSimulation(prev => {
      if (prev !== simId) {
        setInsightsExpanded(true); // Auto-expand insights when switching modes
      }
      return prev === simId ? null : simId;
    });
  };

  const simulationCards = [
    { id: 'protanopia', icon: Droplets, title: "Protanopia", desc: "Red-blind color blindness simulation.", color: "text-red-400" },
    { id: 'deuteranopia', icon: Droplets, title: "Deuteranopia", desc: "Green-blind color blindness simulation.", color: "text-green-400" },
    { id: 'tritanopia', icon: Droplets, title: "Tritanopia", desc: "Blue-blind color blindness simulation.", color: "text-blue-400" },
    { id: 'low-vision', icon: EyeOff, title: "Low Vision", desc: "Simulates blurred vision and reduced brightness.", color: "text-amber-400" },
    { id: 'keyboard', icon: Keyboard, title: "Keyboard Navigation", desc: "Experience reliance on the Tab key.", color: "text-purple-400" },
    { id: 'screen-reader', icon: Layout, title: "Screen Reader Structure", desc: "View the underlying semantic DOM tree.", color: "text-emerald-400" },
  ];

  const currentInsight = activeSimulation ? INSIGHTS_MAP[activeSimulation] : null;
  const realIssues = currentInsight && activeReport?.issues 
    ? activeReport.issues.filter((issue: any) => 
        issue.tags.some((tag: string) => currentInsight.categoryTags.includes(tag)) ||
        currentInsight.categoryTags.includes(issue.category)
      ).slice(0, 4) 
    : [];

  return (
    // Note: We use min-h-screen and allow natural scrolling. The fixed layout constraint is removed.
    <div className="flex flex-col min-h-screen space-y-6 pb-24 w-full">
      
      {/* Header & URL Input */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-[#121214] border border-zinc-800 p-6 rounded-2xl shadow-xl shrink-0 gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Eye className="text-purple-500" size={32} />
            Empathy Simulator
          </h1>
          <p className="text-sm text-zinc-400 mt-2">Experience accessibility barriers natively before exploring remediation.</p>
        </div>

        <form onSubmit={handleLoadUrl} className="flex gap-3 w-full md:max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Enter a website URL (e.g., https://example.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-black border border-zinc-800 text-white rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-base shadow-inner"
            />
          </div>
          <button 
            type="submit"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl text-base font-bold transition-transform active:scale-95 flex items-center gap-2 shadow-lg"
          >
            <Play size={18} /> Load Experience
          </button>
        </form>
      </div>

      {/* Hero Section: Controls & Massive Preview */}
      <div className="flex flex-col lg:flex-row gap-6 w-full">
        
        {/* Left Controls Sidebar */}
        <div className="w-full lg:w-[320px] shrink-0 bg-[#121214] border border-zinc-800 rounded-2xl p-5 shadow-xl flex flex-col h-max">
          <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Layers size={14} /> Simulation Modes
          </h2>
          
          <div className="space-y-3">
            {simulationCards.map((sim) => (
              <button
                key={sim.id}
                onClick={() => toggleSimulation(sim.id)}
                disabled={!activeUrl}
                className={`w-full text-left p-4 rounded-xl border transition-all duration-300 group
                  ${!activeUrl ? 'opacity-50 cursor-not-allowed border-zinc-800/50 bg-black' : 
                    activeSimulation === sim.id 
                      ? 'border-purple-500 bg-purple-500/10 shadow-[0_0_20px_rgba(168,85,247,0.15)] scale-[1.02]' 
                      : 'border-zinc-800 bg-black hover:border-zinc-600 hover:bg-zinc-900'
                  }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${activeSimulation === sim.id ? 'bg-purple-500/20' : 'bg-zinc-900 group-hover:bg-zinc-800'}`}>
                    <sim.icon size={18} className={activeSimulation === sim.id ? 'text-purple-400' : sim.color} />
                  </div>
                  <span className={`font-bold text-sm ${activeSimulation === sim.id ? 'text-purple-100' : 'text-zinc-300'}`}>
                    {sim.title}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed ml-11">{sim.desc}</p>
              </button>
            ))}
          </div>

          {!activeUrl && (
            <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl flex gap-3 text-blue-400 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p>Load a website to activate the empathy engine.</p>
            </div>
          )}
        </div>

        {/* Right Hero Preview Window */}
        <div className="flex-1 bg-black border border-zinc-800 rounded-2xl overflow-hidden relative flex flex-col shadow-2xl min-h-[600px] lg:h-[80vh]">
          
          {/* Iframe Header Banner */}
          {activeUrl && (
            <div className="bg-zinc-900 border-b border-zinc-800 p-3 flex items-center justify-between text-sm text-zinc-400 shrink-0 flex-wrap gap-4 z-10">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                <span className="text-zinc-200 font-mono tracking-wide">{activeUrl}</span>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="flex bg-black rounded-lg p-1 border border-zinc-800">
                  <button 
                    onClick={() => setIsLiveMode(false)}
                    className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition-all ${!isLiveMode ? 'bg-purple-600 text-white font-bold' : 'hover:text-white'}`}
                  >
                    <ShieldCheck size={14} /> Screenshot Mode
                  </button>
                  <button 
                    onClick={() => setIsLiveMode(true)}
                    className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition-all ${isLiveMode ? 'bg-blue-600 text-white font-bold' : 'hover:text-white'}`}
                  >
                    <MonitorPlay size={14} /> Live Mode
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Actual Visual Preview */}
          <div className="flex-1 relative bg-zinc-50 overflow-hidden overflow-y-auto custom-scrollbar">
            <ColorBlindnessOverlay />
            
            {activeUrl ? (
              <>
                {isCapturingScreenshot ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-zinc-400 z-10">
                    <Loader2 size={64} className="animate-spin text-purple-500 mb-6" />
                    <p className="font-bold text-xl text-white">Rendering Engine Active...</p>
                    <p className="text-base mt-2 max-w-md text-center">Bypassing iframe restrictions and generating a pixel-perfect empathy simulation.</p>
                  </div>
                ) : screenshotError && !isLiveMode ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-red-400 p-8 text-center z-10">
                    <AlertCircle size={64} className="mb-6" />
                    <p className="font-bold text-2xl">Capture Failed</p>
                    <p className="text-base mt-3 max-w-md text-zinc-400">{screenshotError}</p>
                    <button 
                      onClick={() => captureScreenshot(activeUrl)}
                      className="mt-6 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
                    >
                      Retry Connection
                    </button>
                  </div>
                ) : (
                  <>
                    {!isLiveMode && screenshotData ? (
                      <img 
                        src={`data:image/png;base64,${screenshotData}`}
                        alt="Simulated Website Screenshot"
                        className="w-full h-auto min-h-full object-top block"
                        style={{
                          filter: 
                            activeSimulation === 'protanopia' ? 'url(#protanopia)' :
                            activeSimulation === 'deuteranopia' ? 'url(#deuteranopia)' :
                            activeSimulation === 'tritanopia' ? 'url(#tritanopia)' : 'none',
                          transform: activeSimulation === 'low-vision' ? 'scale(1.1)' : 'none',
                          transformOrigin: 'top left',
                          transition: 'all 0.5s ease'
                        }}
                      />
                    ) : isLiveMode ? (
                      <iframe
                        src={activeUrl}
                        title="Accessibility Simulation Preview"
                        sandbox="allow-same-origin allow-scripts allow-forms"
                        className="w-full h-full border-0 absolute inset-0"
                        style={{
                          filter: 
                            activeSimulation === 'protanopia' ? 'url(#protanopia)' :
                            activeSimulation === 'deuteranopia' ? 'url(#deuteranopia)' :
                            activeSimulation === 'tritanopia' ? 'url(#tritanopia)' : 'none',
                          transform: activeSimulation === 'low-vision' ? 'scale(1.1)' : 'none',
                          transformOrigin: 'top left',
                          transition: 'all 0.5s ease'
                        }}
                      />
                    ) : null}
                  </>
                )}
                
                <LowVisionOverlay active={activeSimulation === 'low-vision'} />
                <KeyboardNavOverlay active={activeSimulation === 'keyboard'} />
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-950 text-zinc-600">
                <Maximize size={64} className="mb-6 opacity-10" />
                <p className="font-medium text-xl">Awaiting Target URL</p>
                <p className="text-sm mt-2 opacity-50">Immersive preview will render here.</p>
              </div>
            )}
          </div>
          
          {/* Internal Sidebar for Screen Reader Structure */}
          <AnimatePresence>
            {activeSimulation === 'screen-reader' && activeUrl && (
              <StructureSidebar structure={structureData} isLoading={isLoadingStructure} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* SECTION 2: Remediation Insights Panel (Below Preview) */}
      <AnimatePresence>
        {activeSimulation && currentInsight && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="w-full bg-[#121214] border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl"
          >
            {/* Collapsible Header */}
            <button 
              onClick={() => setInsightsExpanded(!insightsExpanded)}
              className="w-full p-5 flex items-center justify-between bg-zinc-900/50 hover:bg-zinc-800/80 transition-colors border-b border-zinc-800"
            >
              <div className="flex items-center gap-3">
                <div className="bg-purple-500/20 p-2 rounded-lg text-purple-400">
                  <Lightbulb size={20} />
                </div>
                <h2 className="text-xl font-bold text-white tracking-wide">Accessibility Insights & Remediation</h2>
                <span className="bg-zinc-800 text-zinc-400 text-xs px-2 py-1 rounded-full font-mono uppercase">
                  Mode: {simulationCards.find(s => s.id === activeSimulation)?.title}
                </span>
              </div>
              <div className="text-zinc-500 p-2 bg-black rounded-full hover:text-white transition-colors">
                {insightsExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
            </button>

            {/* Expandable Content */}
            <AnimatePresence>
              {insightsExpanded && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-8 flex flex-col xl:flex-row gap-12">
                    
                    {/* Left Column: Educational Strategy */}
                    <div className={`flex flex-col space-y-6 ${activeReport ? 'xl:w-1/3 xl:border-r border-zinc-800 xl:pr-12' : 'w-full max-w-5xl mx-auto'}`}>
                      <div>
                        <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                          <Info size={16} /> Empathy Insight
                        </div>
                        <p className="text-zinc-300 text-base leading-relaxed p-4 bg-zinc-900 rounded-xl border border-zinc-800/50">{currentInsight.insight}</p>
                      </div>

                      <div>
                        <div className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                          <BookOpen size={16} /> Strategy Guidelines
                        </div>
                        <ul className="space-y-3">
                          {currentInsight.remediation.map((rec: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-3 text-base text-zinc-400">
                              <CheckCircle2 size={20} className="text-emerald-500 shrink-0 mt-0.5" />
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="text-sm font-medium text-purple-400/80 mt-4 bg-purple-500/10 inline-block px-4 py-2 rounded-lg border border-purple-500/20">
                        Target Standard: {currentInsight.wcag}
                      </div>
                    </div>

                    {/* Right Column: Real Scan Code Snippets (Conditional) */}
                    {activeReport && (
                      <div className="xl:w-2/3 flex flex-col">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <Code2 className="text-emerald-400" size={28} />
                            <h3 className="text-2xl font-bold text-white flex items-center gap-3">
                              Live Source Code Violations
                              <span className="bg-emerald-500/20 text-emerald-400 text-xs px-3 py-1 rounded-full uppercase tracking-widest font-bold">Real Scan Data</span>
                            </h3>
                          </div>
                        </div>

                        {realIssues.length > 0 ? (
                          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                            {realIssues.map((issue: any, idx: number) => (
                              <div key={idx} className="bg-black border border-zinc-800 rounded-2xl p-5 flex flex-col gap-3 relative group hover:border-zinc-700 transition-colors shadow-lg">
                                <div className="flex items-start justify-between">
                                  <h4 className="font-bold text-zinc-100 text-base leading-tight pr-4">{issue.help}</h4>
                                  <span className={`shrink-0 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${issue.impact === 'critical' || issue.impact === 'serious' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                                    {issue.impact}
                                  </span>
                                </div>
                                <p className="text-sm text-zinc-500 line-clamp-2">{issue.description}</p>
                                
                                {issue.affectedElements && issue.affectedElements.length > 0 && (
                                  <div className="mt-auto pt-3">
                                    <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800/80 overflow-x-auto relative">
                                      <div className="text-[10px] text-zinc-600 font-mono absolute top-2 right-3 uppercase font-bold tracking-widest">DOM Target</div>
                                      <code className="text-xs text-emerald-400/90 font-mono whitespace-nowrap block mt-2">
                                        {issue.affectedElements[0].html}
                                      </code>
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="flex-1 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-zinc-500 p-12 bg-black/50">
                            <CheckCircle2 size={48} className="mb-4 text-emerald-500/50" />
                            <p className="text-lg font-bold text-zinc-300">Perfect Score!</p>
                            <p className="text-sm text-center mt-2 max-w-md">No real Axe Core violations were detected matching this simulation mode on your latest scan.</p>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
