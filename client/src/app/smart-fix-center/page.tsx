"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BrainCircuit, Zap, AlertTriangle, ShieldAlert, CheckCircle2, 
  Activity, TrendingUp, TrendingDown, Layers, Loader2, ArrowRight,
  ListChecks, Target, Sparkles, AlertCircle, ExternalLink, Code2, ChevronDown
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import DeveloperRemediationCard from "@/components/DeveloperRemediationCard";

interface Issue {
  id: string;
  impact: string;
  description: string;
  help: string;
  helpUrl?: string;
  tags: string[];
  category?: string;
}

export default function SmartFixCenter() {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<any[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string>("");

  useEffect(() => {
    const fetchReports = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("http://localhost:5000/api/reports", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        setReports(data || []);
        if (data && data.length > 0) {
          setSelectedReportId(data[0]._id);
        }
      } catch (err) {
        console.error("Failed to fetch reports:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [token]);

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center">
        <BrainCircuit className="w-16 h-16 text-zinc-600 mb-4 opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
        <p className="text-zinc-500 max-w-md">Please login to access the AI Smart Fix Center.</p>
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center">
        <div className="w-24 h-24 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center mb-6">
          <BrainCircuit size={48} />
        </div>
        <h2 className="text-3xl font-bold mb-3 text-zinc-900 dark:text-zinc-100">Smart Fix Center</h2>
        <p className="text-zinc-500 max-w-md text-lg mb-8">Run your first scan to unlock AI-powered remediation strategies and priority fix queues.</p>
        <Link href="/analyzer" className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors flex items-center gap-2">
          Run First Scan <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  const activeReport = reports.find(r => r._id === selectedReportId) || reports[0];
  const activeIndex = reports.findIndex(r => r._id === activeReport._id);
  const previousReport = activeIndex < reports.length - 1 ? reports[activeIndex + 1] : null;

  // Issues & Remediations
  const issues: Issue[] = activeReport.issues || [];
  const remediations: any[] = activeReport.remediation || [];
  
  const criticalIssues = issues.filter(i => i.impact === 'critical');
  const seriousIssues = issues.filter(i => i.impact === 'serious');
  const moderateIssues = issues.filter(i => i.impact === 'moderate');
  const minorIssues = issues.filter(i => i.impact === 'minor');

  // Quick Wins
  const quickWins = issues.filter(i => i.impact === 'moderate' || i.impact === 'minor').slice(0, 4);

  // Clustering by Tags/Categories
  const clusters = issues.reduce((acc: any, issue) => {
    const mainTag = (issue.tags && issue.tags[0]) || issue.category || 'general';
    if (!acc[mainTag]) acc[mainTag] = [];
    acc[mainTag].push(issue);
    return acc;
  }, {});

  // Progress metrics
  const scoreDiff = previousReport ? activeReport.accessibilityScore - previousReport.accessibilityScore : 0;
  
  const getReadinessStatus = (score: number) => {
    if (score >= 95) return { label: "Excellent Compliance", color: "text-emerald-500" };
    if (score >= 80) return { label: "Good", color: "text-blue-500" };
    if (score >= 60) return { label: "Needs Remediation", color: "text-yellow-500" };
    return { label: "Critical Danger", color: "text-red-500" };
  };

  const readiness = getReadinessStatus(activeReport.accessibilityScore);

  return (
    <div className="space-y-8 w-full max-w-full pb-24">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <BrainCircuit className="text-purple-500" size={32} />
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
              Smart Fix Center
            </h1>
          </div>
          <p className="text-zinc-500 text-lg">AI-powered remediation strategist for <strong className="text-zinc-700 dark:text-zinc-300">{activeReport.target}</strong></p>
        </div>

        {/* Scan Selector */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Select Scan:</label>
          <select 
            value={activeReport._id} 
            onChange={(e) => setSelectedReportId(e.target.value)}
            className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {reports.map((r, i) => (
              <option key={r._id} value={r._id}>
                {r.target ? r.target.replace(/^https?:\/\//, '').substring(0, 30) : `Report #${i+1}`} ({new Date(r.createdAt).toLocaleDateString()}) - {r.accessibilityScore}%
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* MAIN COLUMN (Actionable Fixes & Code) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Health Overview Banner */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-center gap-8 justify-between relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
             
             <div>
                <h3 className="text-zinc-500 font-medium mb-1">Accessibility Maturity</h3>
                <div className="flex items-end gap-3">
                  <span className="text-5xl font-black">{activeReport.accessibilityScore}%</span>
                  <span className={`text-xl font-bold mb-1 ${readiness.color}`}>{readiness.label}</span>
                </div>
             </div>

             <div className="flex gap-8">
               <div>
                  <div className="text-zinc-500 font-medium text-sm mb-1">Critical Blockers</div>
                  <div className="text-3xl font-bold text-red-500 flex items-center gap-2">
                    {criticalIssues.length} {criticalIssues.length > 0 && <ShieldAlert size={24} />}
                  </div>
               </div>
               <div>
                  <div className="text-zinc-500 font-medium text-sm mb-1">Total Issues</div>
                  <div className="text-3xl font-bold">{activeReport.totalIssues}</div>
               </div>
               <div>
                  <div className="text-zinc-500 font-medium text-sm mb-1">Ready Code Fixes</div>
                  <div className="text-3xl font-bold text-purple-500">{remediations.length}</div>
               </div>
             </div>
          </div>

          {/* Concrete AI Code Remediation Queue */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Code2 className="text-purple-500" size={24} />
                <h2 className="text-2xl font-bold">Smart Code Remediation Cards</h2>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full">
                {remediations.length} Actionable Fixes
              </span>
            </div>

            {remediations.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center text-zinc-500">
                <CheckCircle2 size={48} className="mx-auto mb-3 text-emerald-500 opacity-60" />
                <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200 mb-1">Zero Violations Found!</h3>
                <p className="text-sm">This webpage scored 100% or has no open remediation tasks.</p>
              </div>
            ) : (
              remediations.map((fix: any, idx: number) => (
                <DeveloperRemediationCard key={idx} fix={fix} idx={idx} />
              ))
            )}
          </div>

          {/* AI Priority Fix Queue */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Target className="text-red-500" size={24} />
                <h2 className="text-xl font-bold">Severity Breakdown & Details</h2>
              </div>
              <span className="text-sm font-medium bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-3 py-1 rounded-full">Must Fix First</span>
            </div>
            
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {issues.length === 0 ? (
                <div className="p-8 text-center text-zinc-500">
                  <CheckCircle2 size={48} className="mx-auto mb-3 text-emerald-500 opacity-50" />
                  <p>Incredible! No violations detected on this page.</p>
                </div>
              ) : (
                issues.slice(0, 8).map((issue, idx) => (
                  <div key={idx} className="p-6 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h4 className="font-bold text-base leading-tight">{issue.help}</h4>
                      <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full uppercase font-bold tracking-wider ${issue.impact === 'critical' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' : issue.impact === 'serious' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                        {issue.impact}
                      </span>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400 text-sm mb-3">{issue.description}</p>
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                      <span className="bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded font-mono">{issue.id}</span>
                      {issue.helpUrl && (
                        <a href={issue.helpUrl} target="_blank" rel="noopener noreferrer" className="text-purple-500 hover:underline flex items-center gap-1 ml-auto">
                          WCAG Spec <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* SIDEBAR COLUMN (Secondary Insights) */}
        <div className="space-y-6">
          
          {/* Quick Wins Panel */}
          <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
            <div className="flex items-center gap-3 mb-4">
              <Zap size={24} className="text-purple-200" />
              <h3 className="text-xl font-bold">Fastest Improvements</h3>
            </div>
            <p className="text-purple-100 text-sm mb-6">These adjustments require minimal effort but yield substantial compliance score gains.</p>
            
            <div className="space-y-3">
              {quickWins.length === 0 ? (
                <div className="bg-white/10 rounded-xl p-4 text-center text-sm">No quick win issues remaining!</div>
              ) : (
                quickWins.map((win, idx) => (
                  <div key={idx} className="bg-white/10 hover:bg-white/20 transition-colors rounded-xl p-4">
                    <div className="font-bold text-sm mb-1">{win.help}</div>
                    <div className="text-xs text-purple-200 font-mono">{win.id}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Historical Tracking */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 text-zinc-500 font-bold tracking-wider uppercase text-xs">
              <TrendingUp size={16} /> Progress Tracking
            </div>
            
            {previousReport ? (
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl flex items-center justify-center shrink-0 ${scoreDiff > 0 ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30' : scoreDiff < 0 ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800'}`}>
                  {scoreDiff > 0 ? <TrendingUp size={32} /> : scoreDiff < 0 ? <TrendingDown size={32} /> : <Activity size={32} />}
                </div>
                <div>
                  <div className="text-3xl font-black mb-1">
                    {scoreDiff > 0 ? '+' : ''}{scoreDiff} pts
                  </div>
                  <div className="text-sm text-zinc-500">compared to previous scan ({new Date(previousReport.createdAt).toLocaleDateString()})</div>
                </div>
              </div>
            ) : (
              <div className="text-sm text-zinc-500 p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl">
                Run another scan to unlock historical progress tracking across time.
              </div>
            )}
          </div>

          {/* Issue Clustering */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 text-zinc-500 font-bold tracking-wider uppercase text-xs">
              <Layers size={16} /> Issue Clustering
            </div>
            
            <div className="space-y-3">
              {Object.keys(clusters).length === 0 ? (
                <p className="text-xs text-zinc-500">No clusters detected.</p>
              ) : (
                Object.entries(clusters).slice(0, 6).map(([tag, tagIssues]: [string, any], idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl">
                    <div className="font-medium capitalize text-sm">{tag.replace(/-/g, ' ')}</div>
                    <div className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-bold px-3 py-1 rounded-full text-xs">
                      {tagIssues.length} issues
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
