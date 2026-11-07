"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, Loader2, Sparkles, ArrowRight, Zap, ChevronDown, ChevronUp } from "lucide-react";
import Link from "next/link";
import DeveloperRemediationCard from "@/components/DeveloperRemediationCard";

export default function AISuggestionsPage() {
  const [reportsWithRemediation, setReportsWithRemediation] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const [expandedLighthouse, setExpandedLighthouse] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/reports");
      const data = await res.json();
      
      const reportsArray = Array.isArray(data) ? data : data.reports || data.data || [];
      const remediationReports = reportsArray.filter((r: any) => (r.remediation && r.remediation.length > 0) || (r.lighthouseRemediation && r.lighthouseRemediation.length > 0));
      setReportsWithRemediation(remediationReports);
    } catch (err) {
      console.error("Error fetching AI reports:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={48} />
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full max-w-full overflow-x-hidden pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500 flex items-center gap-3">
            <Sparkles size={36} className="text-purple-500"/> Smart Accessibility Assistant
          </h1>
          <p className="text-zinc-500 mt-2">AI-powered code remediation, intelligent suggestions, and copy-paste accessibility fixes.</p>
        </div>
      </div>

      {reportsWithRemediation.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-16 rounded-2xl text-center flex flex-col items-center justify-center">
          <BrainCircuit size={64} className="text-zinc-700 opacity-30 mb-6" />
          <h2 className="text-2xl font-bold mb-2">No Remediation Data Available</h2>
          <p className="text-zinc-500 max-w-md">
            Run an accessibility scan to generate intelligent remediation code blocks and fixes for your website.
          </p>
          <Link href="/analyzer" className="mt-8 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-bold transition-colors">
            Start a Scan
          </Link>
        </div>
      ) : (
        <div className="space-y-12">
          {reportsWithRemediation.map((report) => (
            <motion.div 
              key={report._id} 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <div>
                  <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{report.target}</h2>
                  <p className="text-zinc-500 mt-1">Generated {new Date(report.createdAt).toLocaleDateString()}</p>
                </div>
                <Link href={`/reports/${report._id}`} className="flex items-center gap-2 text-sm bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 hover:bg-purple-200 dark:hover:bg-purple-900/50 px-4 py-2 rounded-lg font-bold transition-colors">
                  View Full Report <ArrowRight size={16} />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {report.remediation?.map((fix: any, idx: number) => (
                  <DeveloperRemediationCard key={`a11y-${report._id}-${idx}`} fix={fix} idx={idx} />
                ))}
              </div>

              {report.lighthouseRemediation && report.lighthouseRemediation.length > 0 && (
                <div className="mt-8 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-900/30">
                  <button
                    onClick={() => setExpandedLighthouse(prev => ({ ...prev, [report._id]: !prev[report._id] }))}
                    className="w-full flex items-center justify-between p-6 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Zap size={24} className="text-zinc-500" />
                      <div className="text-left">
                        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">Optional Optimization Tips (Lighthouse)</h3>
                        <p className="text-sm text-zinc-500">Performance and SEO insights for this scan.</p>
                      </div>
                    </div>
                    {expandedLighthouse[report._id] ? <ChevronUp size={24} className="text-zinc-400" /> : <ChevronDown size={24} className="text-zinc-400" />}
                  </button>
                  <AnimatePresence>
                    {expandedLighthouse[report._id] && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-zinc-200 dark:border-zinc-800"
                      >
                        <div className="p-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {report.lighthouseRemediation.map((insight: any, idx: number) => (
                              <div key={`lh-${report._id}-${idx}`} className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl shadow-sm hover:border-yellow-500/30 transition-colors flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-bold text-zinc-900 dark:text-zinc-100">{insight.title}</h4>
                                  <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase shrink-0 ml-2 ${insight.category === 'Performance' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                                    {insight.category}
                                  </span>
                                </div>
                                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4 flex-1">{insight.description}</p>
                                <div className="flex items-center justify-between mt-auto">
                                  <span className={`text-xs font-semibold ${insight.priority === 'High' ? 'text-red-500' : 'text-yellow-500'}`}>Priority: {insight.priority}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
