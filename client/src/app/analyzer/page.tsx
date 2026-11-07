"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Loader2, AlertCircle, ShieldAlert, AlertTriangle, 
  CheckCircle2, Activity, Clock, Link as LinkIcon, Download,
  Image as ImageIcon, UploadCloud, Eye, EyeOff, Layers, MousePointer2, BrainCircuit, Sparkles, Lightbulb, Copy, Code2, ChevronDown, ChevronUp, TrendingUp, BookOpen, Keyboard
} from "lucide-react";
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend 
} from "recharts";
import DeveloperRemediationCard from "@/components/DeveloperRemediationCard";
import { useAuth } from "@/contexts/AuthContext";
import { API_URL } from "@/utils/api";

interface Issue {
  id: string;
  impact: string;
  description: string;
  help: string;
  helpUrl?: string;
  tags: string[];
  category: string;
  affectedElements: { page?: string; html: string; target: string[] }[];
}

interface AnalyzeResponse {
  score?: number;
  totalIssues?: number;
  pagesScanned?: number;
  duration: string;
  totalElementsAnalyzed?: number;
  categorizedIssues?: { critical: number; serious: number; moderate: number; minor: number; };
  categoryScores?: any;
  insights?: { type: string; text: string }[];
  issues?: Issue[];
  remediation?: any[];
  aiData?: {
    aiScore: number;
    confidence: number;
    readabilityScore: number;
    visualComplexity: string;
    cognitiveLoad: string;
    intelligentRisks: any[];
  };
  lighthouse?: {
    performance: number;
    seo: number;
    bestPractices: number;
    metrics: { lcp: number; fcp: number; speedIndex: number; tti: number; tbt: number; cls: number; };
    audits: { seo: any[]; bestPractices: any[]; };
  };
  lighthouseRemediation?: any[];
  keyboardData?: any;
}

export default function AnalyzerPage() {
  const { token } = useAuth();
  const [engineMode, setEngineMode] = useState<"axe" | "ai">("axe");
  const [scanMode, setScanMode] = useState<"url" | "image">("url");
  const [showLighthouse, setShowLighthouse] = useState<boolean>(false);
  
  // URL State
  const [url, setUrl] = useState("");
  const [deepScan, setDeepScan] = useState(false);
  
  // Image State
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [simulationMode, setSimulationMode] = useState<string>("none");

  // Shared State
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AnalyzeResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUrlAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    setLoading(true); setError(null); setResults(null);
    const targetUrl = url.startsWith('http') ? url : `https://${url}`;
    const headers: any = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    
    try {
      const endpoint = engineMode === "ai" ? `${API_URL}/analyze-ai` : `${API_URL}/analyze`;
      const response = await fetch(endpoint, {
        method: "POST", headers,
        body: JSON.stringify({ url: targetUrl, deepScan }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to analyze URL");
      setResults(data);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleImageAnalyze = async () => {
    if (!selectedImage) return;
    setLoading(true); setError(null); setResults(null);
    const formData = new FormData();
    formData.append("image", selectedImage);
    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const response = await fetch(`${API_URL}/analyze-image`, {
        method: "POST", headers, body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to analyze Image");
      setResults(data);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults(null);
    }
  };

  const getFilterStyle = () => {
    switch (simulationMode) {
      case "blur": return { filter: "blur(4px)" };
      case "grayscale": return { filter: "grayscale(100%)" };
      case "protanopia": return { filter: "url(#protanopia)" };
      case "deuteranopia": return { filter: "url(#deuteranopia)" };
      case "tritanopia": return { filter: "url(#tritanopia)" };
      case "dyslexia": return { fontFamily: "'Comic Sans MS', cursive, sans-serif", letterSpacing: "2px" }; 
      default: return {};
    }
  };

  const pieData = results?.categorizedIssues ? [
    { name: "Critical", value: results.categorizedIssues.critical, color: "#ef4444" },
    { name: "Serious", value: results.categorizedIssues.serious, color: "#f97316" },
    { name: "Moderate", value: results.categorizedIssues.moderate, color: "#eab308" },
    { name: "Minor", value: results.categorizedIssues.minor, color: "#3b82f6" },
  ].filter(d => d.value > 0) : [];

  const barData = results?.categoryScores ? Object.entries(results.categoryScores)
    .map(([key, val]) => ({ category: key, count: val as number }))
    .filter(d => d.count > 0) : [];

  const getScoreStroke = (score: number) => {
    if (score >= 90) return 'stroke-emerald-500 text-emerald-500';
    if (score >= 70) return 'stroke-yellow-500 text-yellow-500';
    return 'stroke-red-500 text-red-500';
  };

  const getMetricStatus = (metric: string, value: number) => {
    switch (metric) {
      case 'lcp': return value <= 2500 ? 'text-emerald-500' : value <= 4000 ? 'text-yellow-500' : 'text-red-500';
      case 'tbt': return value <= 200 ? 'text-emerald-500' : value <= 600 ? 'text-yellow-500' : 'text-red-500';
      case 'cls': return value <= 0.1 ? 'text-emerald-500' : value <= 0.25 ? 'text-yellow-500' : 'text-red-500';
      default: return 'text-zinc-500';
    }
  };

  return (
    <div className="space-y-8 w-full max-w-full overflow-x-hidden pb-12">
      <svg className="hidden">
        <defs>
          <filter id="protanopia">
            <feColorMatrix type="matrix" values="0.567, 0.433, 0, 0, 0  0.558, 0.442, 0, 0, 0  0, 0.242, 0.758, 0, 0  0, 0, 0, 1, 0" />
          </filter>
          <filter id="deuteranopia">
            <feColorMatrix type="matrix" values="0.625, 0.375, 0, 0, 0  0.7, 0.3, 0, 0, 0  0, 0.3, 0.7, 0, 0  0, 0, 0, 1, 0" />
          </filter>
          <filter id="tritanopia">
            <feColorMatrix type="matrix" values="0.95, 0.05, 0, 0, 0  0, 0.433, 0.567, 0, 0  0, 0.475, 0.525, 0, 0  0, 0, 0, 1, 0" />
          </filter>
        </defs>
      </svg>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div className="flex-1">
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500 mb-6">
            Multi-Engine Analysis
          </h1>
          
          <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1.5 shadow-inner w-full md:w-max">
            <button 
              onClick={() => { setEngineMode("axe"); setResults(null); setError(null); }}
              className={`flex-1 flex items-center justify-center gap-2 px-8 py-3 rounded-lg font-bold transition-all ${engineMode === 'axe' ? 'bg-white dark:bg-zinc-800 text-blue-500 shadow-md' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
            >
              <Activity size={20}/> Axe Core Engine
            </button>
            <button 
              onClick={() => { setEngineMode("ai"); setResults(null); setError(null); }}
              className={`flex-1 flex items-center justify-center gap-2 px-8 py-3 rounded-lg font-bold transition-all ${engineMode === 'ai' ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}
            >
              <BrainCircuit size={20}/> AI Intelligence Engine
            </button>
          </div>
        </div>
        
        {engineMode === 'axe' && (
          <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1 shadow-sm shrink-0">
            <button onClick={() => { setScanMode("url"); setResults(null); setError(null); }} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${scanMode === 'url' ? 'bg-white dark:bg-zinc-800 text-blue-500 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}>
              <LinkIcon size={18}/> URL Scan
            </button>
            <button onClick={() => { setScanMode("image"); setResults(null); setError(null); }} className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-all ${scanMode === 'image' ? 'bg-white dark:bg-zinc-800 text-purple-500 shadow-sm' : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'}`}>
              <ImageIcon size={18}/> Visual Scan
            </button>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait">
        {scanMode === "url" || engineMode === "ai" ? (
          <motion.form key="url-form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} onSubmit={handleUrlAnalyze} className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                <input type="text" placeholder="https://example.com" value={url} onChange={(e) => setUrl(e.target.value)} className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-lg" disabled={loading} />
              </div>
              <button type="submit" disabled={loading || !url} className={`${engineMode === 'ai' ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/20'} text-white px-8 py-4 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 text-lg whitespace-nowrap shadow-lg disabled:opacity-50`}>
                {loading ? <Loader2 className="animate-spin" size={24} /> : (engineMode === 'ai' ? "Run AI Model" : "Run Axe Core")}
              </button>
            </div>
            {engineMode === 'axe' && (
              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input type="checkbox" className="sr-only" checked={deepScan} onChange={(e) => setDeepScan(e.target.checked)} disabled={loading} />
                    <div className={`block w-14 h-8 rounded-full transition-colors ${deepScan ? 'bg-blue-500' : 'bg-zinc-300 dark:bg-zinc-700'}`}></div>
                    <div className={`absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${deepScan ? 'translate-x-6' : ''}`}></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium text-sm group-hover:text-blue-400 transition-colors">Deep Scan (Multi-Page)</span>
                    <span className="text-xs text-zinc-500">Crawls internal links up to 5 pages</span>
                  </div>
                </label>
              </div>
            )}
          </motion.form>
        ) : (
          <motion.div key="img-form" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl shadow-sm space-y-6">
            {!previewUrl ? (
              <div className="border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl p-12 flex flex-col items-center justify-center text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/10 transition-colors" onClick={() => fileInputRef.current?.click()}>
                <div className="p-4 bg-purple-100 dark:bg-purple-900/30 rounded-full text-purple-600 dark:text-purple-400 mb-4">
                  <UploadCloud size={40} />
                </div>
                <h3 className="text-xl font-bold mb-2">Upload Visual Asset</h3>
                <p className="text-zinc-500 text-sm max-w-md">Drag and drop your screenshot or design mockup here, or click to browse. Supports PNG, JPG, WEBP.</p>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row gap-8">
                <div className="flex-1 space-y-4">
                  <div className="relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black flex items-center justify-center min-h-[400px]">
                    <img src={previewUrl} alt="Preview" className="max-w-full max-h-[500px] object-contain transition-all duration-300" style={getFilterStyle()} />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-sm font-bold text-zinc-500 w-full mb-1">Interactive Simulations:</span>
                    {['none', 'blur', 'grayscale', 'protanopia', 'deuteranopia', 'tritanopia', 'dyslexia'].map((mode) => (
                      <button key={mode} onClick={() => setSimulationMode(mode)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${simulationMode === mode ? 'bg-purple-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'}`}>{mode}</button>
                    ))}
                  </div>
                </div>
                <div className="w-full lg:w-72 flex flex-col gap-4">
                  <button onClick={handleImageAnalyze} disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-4 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 text-lg shadow-lg shadow-purple-500/20">
                    {loading ? <Loader2 className="animate-spin" size={24} /> : "Analyze Visuals"}
                  </button>
                  <button onClick={() => { setPreviewUrl(null); setSelectedImage(null); setResults(null); }} className="w-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 px-6 py-4 rounded-xl font-medium transition-colors">
                    Upload Different Image
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-200 dark:border-red-900/50 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle size={20} />
            <p>{error}</p>
          </motion.div>
        )}

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center py-24 text-zinc-500 space-y-6">
            <div className="relative">
              <Loader2 className={`animate-spin ${engineMode === 'ai' ? 'text-purple-500' : 'text-blue-500'} relative z-10`} size={64} />
              <div className={`absolute inset-0 blur-xl ${engineMode === 'ai' ? 'bg-purple-500/30' : 'bg-blue-500/30'} rounded-full animate-pulse`}></div>
            </div>
            <div className="text-center">
              <p className="text-xl font-medium text-zinc-900 dark:text-zinc-100">Running {engineMode === 'ai' ? 'AI Inference Model' : 'Axe Core Analysis'}</p>
              <p className="text-sm mt-1">Please wait...</p>
            </div>
          </motion.div>
        )}

        {/* AI MODEL RESULTS VIEW */}
        {results?.aiData && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <BrainCircuit className="text-purple-500" size={32} />
                <h2 className="text-2xl font-bold">AI Intelligence Report</h2>
              </div>
              <div className="flex flex-wrap gap-4">
                <span className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg"><Clock size={16}/> {results.duration}s</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white p-6 rounded-2xl flex flex-col justify-between shadow-lg relative overflow-hidden">
                <div className="absolute -right-4 -bottom-4 opacity-10"><BrainCircuit size={100} /></div>
                <div>
                  <h3 className="text-sm font-medium text-purple-200 uppercase tracking-widest mb-1">AI Acc. Score</h3>
                  <div className="text-6xl font-extrabold">{results.aiData.aiScore}</div>
                </div>
                <div className="text-sm mt-4 text-purple-100 bg-black/20 p-2 rounded-lg inline-flex items-center w-max gap-2">
                  <Activity size={16} /> Confidence: {results.aiData.confidence}%
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2"><Sparkles size={16} /> Visual Complexity</h3>
                <div className="text-3xl font-extrabold text-zinc-800 dark:text-zinc-100">{results.aiData.visualComplexity}</div>
                <p className="text-sm text-zinc-500 mt-2">Predicted structural density impact on navigation.</p>
              </div>

              <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2"><BrainCircuit size={16} /> Cognitive Load</h3>
                <div className="text-3xl font-extrabold text-zinc-800 dark:text-zinc-100">{results.aiData.cognitiveLoad}</div>
                <p className="text-sm text-zinc-500 mt-2">Layout predictability and semantic clarity.</p>
              </div>

              <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2"><BookOpen size={16} /> Readability</h3>
                <div className="text-3xl font-extrabold text-zinc-800 dark:text-zinc-100">{results.aiData.readabilityScore}/100</div>
                <p className="text-sm text-zinc-500 mt-2">Estimated text parsing efficiency.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between">
                <h3 className="text-xl font-bold flex items-center gap-3">
                  <Lightbulb className="text-amber-500" />
                  Intelligent Risk Predictions
                </h3>
                <span className="bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold px-3 py-1 rounded-full text-sm">
                  {results.aiData.intelligentRisks.length} Risks Detected
                </span>
              </div>
              <div className="p-6 space-y-6">
                {results.aiData.intelligentRisks.map((risk, idx) => (
                  <div key={idx} className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 bg-zinc-50/50 dark:bg-black hover:border-purple-500/50 transition-colors">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{risk.riskTitle}</h4>
                      <span className={`text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded-full ${risk.severity === 'Critical' ? 'bg-red-500/10 text-red-500' : risk.severity === 'Serious' ? 'bg-orange-500/10 text-orange-500' : 'bg-blue-500/10 text-blue-500'}`}>
                        {risk.severity} Risk
                      </span>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-zinc-100 dark:bg-zinc-900 p-4 rounded-lg">
                        <div className="text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2">AI Prediction</div>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300">{risk.prediction}</p>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-900/10 border border-purple-100 dark:border-purple-900/30 p-4 rounded-lg">
                        <div className="text-xs text-purple-600 dark:text-purple-400 font-bold uppercase tracking-wider mb-2">Remediation Strategy</div>
                        <p className="text-sm text-zinc-700 dark:text-zinc-300">{risk.remediation}</p>
                      </div>
                    </div>
                  </div>
                ))}
                {results.aiData.intelligentRisks.length === 0 && (
                  <div className="text-center text-zinc-500 py-12">No significant accessibility risks detected by the AI.</div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* AXE CORE RESULTS DASHBOARD */}
        {results?.score !== undefined && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h2 className="text-2xl font-bold">Analytics Report</h2>
              <div className="flex flex-wrap gap-4">
                <span className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg"><Clock size={16}/> {results.duration}s</span>
                <span className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg"><Activity size={16}/> {results.totalElementsAnalyzed?.toLocaleString()} Elements</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5" />
                <h3 className="text-lg font-semibold mb-6 z-10 w-full text-left">{scanMode === 'url' ? 'Accessibility Score' : 'Visual Score'}</h3>
                <div className="relative w-56 h-56 flex items-center justify-center z-10">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="112" cy="112" r="100" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="16" fill="none" />
                    <circle cx="112" cy="112" r="100" className={`${getScoreStroke(results.score).split(' ')[0]} transition-all duration-1000 ease-out`} strokeWidth="16" fill="none" strokeDasharray={`${2 * Math.PI * 100}`} strokeDashoffset={`${2 * Math.PI * 100 * (1 - results.score / 100)}`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className={`text-6xl font-extrabold ${getScoreStroke(results.score).split(' ')[1]}`}>{results.score}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6 rounded-2xl shadow-lg shadow-indigo-500/20 lg:col-span-2 relative overflow-hidden flex flex-col">
                <div className="absolute -right-10 -top-10 opacity-10"><BrainCircuit size={200} /></div>
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm"><BrainCircuit size={24} className="text-white" /></div>
                  <h3 className="text-xl font-bold">Programmatic AI Insights</h3>
                </div>
                <div className="space-y-3 relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  {results.insights?.map((insight, idx) => (
                    <div key={idx} className="bg-white/10 backdrop-blur-sm border border-white/20 p-4 rounded-xl flex items-start gap-3">
                      {insight.type === 'danger' && <ShieldAlert className="text-red-300 shrink-0" size={20} />}
                      {insight.type === 'warning' && <AlertTriangle className="text-yellow-300 shrink-0" size={20} />}
                      {insight.type === 'success' && <CheckCircle2 className="text-emerald-300 shrink-0" size={20} />}
                      <p className="font-medium text-indigo-50">{insight.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl h-[400px] flex flex-col">
                <h3 className="text-lg font-semibold mb-2">Severity Distribution</h3>
                <div className="flex-1 w-full">
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pieData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                          {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />)}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }} />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <div className="w-full h-full flex items-center justify-center text-zinc-500">No issues</div>}
                </div>
              </div>

              <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl h-[400px] flex flex-col">
                <h3 className="text-lg font-semibold mb-2">{scanMode === 'url' ? 'WCAG Categories' : 'Visual Categories'}</h3>
                <div className="flex-1 w-full">
                  {barData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis dataKey="category" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip cursor={{ fill: '#27272a', opacity: 0.4 }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }} />
                        <Bar dataKey="count" fill={scanMode === 'url' ? "#3b82f6" : "#8b5cf6"} radius={[6, 6, 0, 0]}>
                          {barData.map((entry, index) => <Cell key={`cell-${index}`} fill={index % 2 === 0 ? (scanMode==='url'?'#3b82f6':'#a855f7') : (scanMode==='url'?'#8b5cf6':'#c084fc')} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <div className="w-full h-full flex items-center justify-center text-zinc-500">No data</div>}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
                <h3 className="text-xl font-bold">Comprehensive Issue Report ({results.totalIssues} Violations)</h3>
              </div>
              <div className="overflow-x-auto w-full max-h-[600px] overflow-y-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-sm">
                      <th className="px-6 py-4 font-medium whitespace-nowrap">Issue ID</th>
                      <th className="px-6 py-4 font-medium whitespace-nowrap">Severity</th>
                      <th className="px-6 py-4 font-medium whitespace-nowrap">Category</th>
                      <th className="px-6 py-4 font-medium whitespace-nowrap">Recommendation</th>
                      <th className="px-6 py-4 font-medium whitespace-nowrap">Target</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {results.issues?.map((issue, idx) => (
                      <tr key={idx} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono text-xs bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-700 dark:text-zinc-300 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                            {issue.id}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${issue.impact === 'critical' ? 'bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20' : issue.impact === 'serious' ? 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-500/20' : issue.impact === 'moderate' ? 'bg-yellow-50 dark:bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/20' : 'bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-500/20'}`}>
                            {issue.impact.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-600 dark:text-zinc-400 capitalize">{issue.category.replace(/-/g, ' ')}</td>
                        <td className="px-6 py-4 max-w-md">
                          <p className="text-sm font-medium mb-1 truncate">{issue.help}</p>
                          <p className="text-xs text-zinc-500 truncate">{issue.description}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            {issue.affectedElements.slice(0, 2).map((el, eIdx) => (
                              <code key={eIdx} className="text-[10px] bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-600 dark:text-zinc-400 truncate max-w-[200px]" title={el.target[0]}>{el.target[0]}</code>
                            ))}
                            {issue.affectedElements.length > 2 && (
                              <span className="text-[10px] text-zinc-500 font-medium">+{issue.affectedElements.length - 2} more elements</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* KEYBOARD ACCESSIBILITY REPORT */}
            {results.keyboardData && (
              <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm mt-8">
                <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                  <h3 className="text-xl font-bold flex items-center gap-3">
                    <Keyboard className="text-blue-500" />
                    Keyboard Accessibility Report
                  </h3>
                  <div className={`px-4 py-1.5 rounded-full font-bold text-sm border ${results.keyboardData.keyboardScore >= 90 ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20' : results.keyboardData.keyboardScore >= 70 ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/20' : 'bg-red-50 text-red-600 border-red-200 dark:bg-red-500/10 dark:border-red-500/20'}`}>
                    Score: {results.keyboardData.keyboardScore}/100
                  </div>
                </div>
                
                <div className="p-6 grid grid-cols-2 md:grid-cols-5 gap-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-black/50">
                  <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Focusable Elements</div>
                    <div className="text-2xl font-bold text-zinc-900 dark:text-white">{results.keyboardData.focusableElements}</div>
                  </div>
                  <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Skip Links</div>
                    <div className={`text-2xl font-bold ${results.keyboardData.skipLinkPresent ? 'text-emerald-500' : 'text-red-500'}`}>
                      {results.keyboardData.skipLinkPresent ? 'Present' : 'Missing'}
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Focus Trap Risk</div>
                    <div className={`text-2xl font-bold ${results.keyboardData.focusTrapRisk === 'Low' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {results.keyboardData.focusTrapRisk}
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Tab Complexity</div>
                    <div className={`text-2xl font-bold ${results.keyboardData.tabComplexity === 'High' ? 'text-orange-500' : 'text-zinc-900 dark:text-white'}`}>
                      {results.keyboardData.tabComplexity}
                    </div>
                  </div>
                  <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <div className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">Outline Violations</div>
                    <div className={`text-2xl font-bold ${results.keyboardData.focusIndicatorIssues > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                      {results.keyboardData.focusIndicatorIssues}
                    </div>
                  </div>
                </div>

                {results.keyboardData.findings.length > 0 ? (
                  <div className="p-6 space-y-4">
                    {results.keyboardData.findings.map((finding: any, idx: number) => (
                      <div key={idx} className="flex gap-4 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors">
                        <div className="shrink-0 mt-1">
                          <AlertTriangle className={finding.severity === 'Critical' ? 'text-red-500' : finding.severity === 'Serious' ? 'text-orange-500' : 'text-yellow-500'} size={24} />
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-bold text-lg">{finding.title}</h4>
                            <span className="text-xs uppercase font-bold tracking-widest text-zinc-500">{finding.severity}</span>
                          </div>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">{finding.description}</p>
                          <div className="bg-blue-50 dark:bg-blue-900/10 text-blue-700 dark:text-blue-300 text-sm p-3 rounded-lg border border-blue-100 dark:border-blue-900/30">
                            <strong>Recommendation:</strong> {finding.recommendation}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center text-zinc-500">
                    <CheckCircle2 size={48} className="mx-auto mb-4 text-emerald-500 opacity-50" />
                    <p>No keyboard accessibility issues detected.</p>
                  </div>
                )}
              </div>
            )}

            {results.remediation && results.remediation.length > 0 && (
              <div className="mt-8 bg-zinc-950 rounded-2xl border border-zinc-800 p-6 shadow-2xl relative overflow-hidden">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-emerald-500/10 rounded-xl"><Code2 className="text-emerald-500" /></div>
                  <h3 className="text-2xl font-bold text-white">Actionable Developer Fixes</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  {results.remediation.map((fix, index) => <DeveloperRemediationCard key={index} fix={fix} idx={index} />)}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
