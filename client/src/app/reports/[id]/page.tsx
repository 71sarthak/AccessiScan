"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Loader2, ShieldAlert, AlertTriangle, CheckCircle2, Activity, Clock, Link as LinkIcon, Download, BrainCircuit, Sparkles, Zap, Lightbulb, Copy, Code2
} from "lucide-react";
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend 
} from "recharts";
import DeveloperRemediationCard from "@/components/DeveloperRemediationCard";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function ReportDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`http://localhost:5000/api/reports/${id}`)
      .then(res => {
        if (!res.ok) throw new Error("Report not found");
        return res.json();
      })
      .then(data => {
        setReport(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setDownloading(true);
    
    try {
      // Small delay to ensure any animations are finished
      await new Promise((resolve) => setTimeout(resolve, 500));
      
      const canvas = await html2canvas(reportRef.current, {
        scale: 2, // High resolution
        useCORS: true,
        logging: false,
        backgroundColor: '#09090b', // dark zinc-950 background
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`AccessiGen-Report-${report.target.substring(0, 20)}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
        <ShieldAlert className="text-red-500" size={48} />
        <h2 className="text-xl font-bold">Error loading report</h2>
        <p className="text-zinc-500">{error}</p>
      </div>
    );
  }

  const pieData = [
    { name: "Critical", value: report.categorizedIssues.critical, color: "#ef4444" },
    { name: "Serious", value: report.categorizedIssues.serious, color: "#f97316" },
    { name: "Moderate", value: report.categorizedIssues.moderate, color: "#eab308" },
    { name: "Minor", value: report.categorizedIssues.minor, color: "#3b82f6" },
  ].filter(d => d.value > 0);

  const barData = Object.entries(report.categoryScores || {})
    .map(([key, val]) => ({ category: key, count: val as number }))
    .filter(d => d.count > 0);

  const getScoreStroke = (score: number) => {
    if (score >= 90) return 'stroke-emerald-500';
    if (score >= 70) return 'stroke-yellow-500';
    return 'stroke-red-500';
  };

  return (
    <div ref={reportRef} className="space-y-8 w-full max-w-full overflow-x-hidden pb-12 bg-zinc-50 dark:bg-[#09090b]">
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight truncate max-w-2xl">
            {report.target}
          </h1>
          <p className="text-zinc-500 mt-2 flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${report.scanType === 'url' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'}`}>
              {report.scanType} Scan
            </span>
            • Scanned on {new Date(report.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <span className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg"><Clock size={16}/> {report.scanDuration}s</span>
          {report.scanType === 'url' && <span className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg"><LinkIcon size={16}/> {report.pagesScanned} Pages</span>}
          <span className="flex items-center gap-2 text-sm text-zinc-500 bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-lg"><Activity size={16}/> {report.totalElementsAnalyzed?.toLocaleString() || 0} Elements</span>
          <button 
            onClick={handleDownloadPDF} 
            disabled={downloading}
            className="flex items-center gap-2 text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-bold transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50"
            data-html2canvas-ignore="true"
          >
            {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {downloading ? "Generating PDF..." : "Export PDF"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5" />
          <h3 className="text-lg font-semibold mb-6 z-10 w-full text-left">Overall Score</h3>
          <div className="relative w-56 h-56 flex items-center justify-center z-10">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="112" cy="112" r="100" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="16" fill="none" />
              <circle 
                cx="112" cy="112" r="100" 
                className={`${getScoreStroke(report.accessibilityScore)} transition-all duration-1000 ease-out`}
                strokeWidth="16" fill="none" 
                strokeDasharray={`${2 * Math.PI * 100}`} 
                strokeDashoffset={`${2 * Math.PI * 100 * (1 - report.accessibilityScore / 100)}`}
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className={`text-6xl font-extrabold ${report.accessibilityScore >= 90 ? 'text-emerald-500' : report.accessibilityScore >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>{report.accessibilityScore}</span>
              <span className="text-lg font-bold text-zinc-400 mt-1">Grade: {report.accessibilityGrade}</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white p-6 rounded-2xl shadow-lg shadow-indigo-500/20 lg:col-span-2 relative overflow-hidden flex flex-col">
          <div className="absolute -right-10 -top-10 opacity-10"><BrainCircuit size={200} /></div>
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm"><BrainCircuit size={24} className="text-white" /></div>
            <h3 className="text-xl font-bold">AI Insights from Database</h3>
          </div>
          <div className="space-y-3 relative z-10 flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {report.insights.map((insight: any, idx: number) => (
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
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-500">No issues to display</div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold mb-2">Category Breakdown</h3>
          <div className="flex-1 w-full">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="category" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip cursor={{ fill: '#27272a', opacity: 0.4 }} contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]}>
                    {barData.map((entry, index) => <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#8b5cf6'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-zinc-500">No category data to display</div>
            )}
          </div>
        </div>
      </div>

            <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
          <h3 className="text-xl font-bold">Historical Issue Report ({report.totalIssues} Violations)</h3>
        </div>
        <div className="overflow-x-auto w-full max-h-[600px] overflow-y-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-zinc-100 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-sm">
                <th className="px-6 py-4 font-medium whitespace-nowrap">Issue ID</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Severity</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Category</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {report.issues.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-zinc-500">No violations detected in this historical scan.</td></tr>
              ) : (
                report.issues.map((issue: any) => (
                  <tr key={issue.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-sm">{issue.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                        ${issue.impact === 'critical' ? 'text-red-500 bg-red-100 dark:bg-red-900/30' : ''}
                        ${issue.impact === 'serious' ? 'text-orange-500 bg-orange-100 dark:bg-orange-900/30' : ''}
                        ${issue.impact === 'moderate' ? 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' : ''}
                        ${issue.impact === 'minor' ? 'text-blue-500 bg-blue-100 dark:bg-blue-900/30' : ''}
                      `}>{issue.impact}</span>
                    </td>
                    <td className="px-6 py-4"><span className="text-xs bg-zinc-200 dark:bg-zinc-800 px-2 py-1 rounded font-medium">{issue.category}</span></td>
                    <td className="px-6 py-4 text-sm min-w-[250px]">
                      <p className="font-medium mb-1">{issue.help}</p>
                      <p className="text-zinc-500 text-xs">{issue.description}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>      {/* AI Accessibility Remediation Panel */}
      {report.remediation && report.remediation.length > 0 && (
        <div className="mt-12 space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <BrainCircuit size={32} className="text-purple-500" />
            <div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">AI Accessibility Remediation Report</h2>
              <p className="text-sm text-zinc-500">Developer-ready code fixes generated by our intelligent engine.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6" data-html2canvas-ignore="false">
            {report.remediation.map((fix: any, idx: number) => (
              <DeveloperRemediationCard key={idx} fix={fix} idx={idx} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
