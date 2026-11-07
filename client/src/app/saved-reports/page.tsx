"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Filter, Loader2, Trash2, ArrowRight, Calendar, ArrowDownUp, BarChart2, FileText, Download } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function ReportsPage() {
  const router = useRouter();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, user, isLoading: isAuthLoading } = useAuth();
  
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Comparison State
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  useEffect(() => {
    if (isAuthLoading) return;
    
    if (token) {
      fetchReports();
    } else {
      setLoading(false);
    }
  }, [token, isAuthLoading]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/reports", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteReport = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this report?")) return;
    
    try {
      await fetch(`http://localhost:5000/api/reports/${id}`, { 
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      setReports(reports.filter(r => r._id !== id));
      setSelectedForCompare(selectedForCompare.filter(compareId => compareId !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    setDownloadingId(id);
    try {
      const res = await fetch(`http://localhost:5000/api/reports/${id}/download`, {
        method: "GET",
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (!res.ok) throw new Error("Failed to download PDF");
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `AccessiGen-Report-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download error:", err);
      alert("Failed to download PDF report. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSelectCompare = (id: string) => {
    if (selectedForCompare.includes(id)) {
      setSelectedForCompare(selectedForCompare.filter(compareId => compareId !== id));
    } else {
      if (selectedForCompare.length < 2) {
        setSelectedForCompare([...selectedForCompare, id]);
      } else {
        alert("You can only compare 2 reports at a time.");
      }
    }
  };

  const filteredAndSortedReports = reports
    .filter(r => {
      const matchesSearch = r.target.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterType === "all" || r.scanType === filterType;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === "highest") return b.accessibilityScore - a.accessibilityScore;
      if (sortBy === "lowest") return a.accessibilityScore - b.accessibilityScore;
      return 0;
    });

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center">
        <FileText className="w-16 h-16 text-zinc-600 mb-4 opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Login Required</h2>
        <p className="text-zinc-500 max-w-md">Please login or create an account to view and manage your saved reports.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full max-w-full overflow-x-hidden pb-24 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
            Saved Reports
          </h1>
          <p className="text-zinc-500 mt-1">Access, manage, and compare your historical accessibility scans.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search URLs or image names..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
          />
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative w-full md:w-48">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm appearance-none"
            >
              <option value="all">All Types</option>
              <option value="url">URL Scans</option>
              <option value="image">Image Scans</option>
            </select>
          </div>
          <div className="relative w-full md:w-48">
            <ArrowDownUp className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm appearance-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highest">Highest Score</option>
              <option value="lowest">Lowest Score</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden relative">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-sm">
                <th className="px-6 py-4 font-medium w-12">Compare</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Target</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Type</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Score</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Issues</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap">Date</th>
                <th className="px-6 py-4 font-medium whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filteredAndSortedReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center text-zinc-500">
                      <Search size={48} className="mb-4 text-zinc-700 opacity-50" />
                      <p className="text-lg font-medium">No accessibility reports found.</p>
                      <p className="text-sm mt-1">Try adjusting your filters or run a new scan.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAndSortedReports.map((report) => (
                  <tr key={report._id} className={`hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group cursor-pointer ${selectedForCompare.includes(report._id) ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''}`} onClick={() => router.push(`/reports/${report._id}`)}>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <input 
                        type="checkbox" 
                        className="w-5 h-5 rounded border-zinc-300 dark:border-zinc-700 text-blue-500 focus:ring-blue-500 dark:bg-zinc-900 cursor-pointer"
                        checked={selectedForCompare.includes(report._id)}
                        onChange={() => handleSelectCompare(report._id)}
                      />
                    </td>
                    <td className="px-6 py-4 font-medium">
                      <span className="hover:text-blue-500 transition-colors block truncate max-w-[250px]">
                        {report.target}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs px-2 py-1 rounded-full uppercase font-bold tracking-wider ${report.scanType === 'url' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'}`}>
                        {report.scanType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold text-lg ${report.accessibilityScore >= 90 ? 'text-emerald-500' : report.accessibilityScore >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>
                          {report.accessibilityScore}
                        </span>
                        <span className="text-xs text-zinc-500 font-medium">({report.accessibilityGrade})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-500 font-medium">
                      {report.totalIssues}
                    </td>
                    <td className="px-6 py-4 text-zinc-500 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} />
                        {new Date(report.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={(e) => handleDownload(report._id, e)} disabled={downloadingId === report._id} className="p-2 text-zinc-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50" title="Export PDF">
                          {downloadingId === report._id ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
                        </button>
                        <button onClick={(e) => deleteReport(report._id, e)} className="p-2 text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete">
                          <Trash2 size={18} />
                        </button>
                        <span className="p-2 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors" title="View Details">
                          <ArrowRight size={18} />
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Floating Action Button for Compare */}
      <AnimatePresence>
        {selectedForCompare.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-indigo-600 text-white px-6 py-4 rounded-full shadow-2xl flex items-center gap-6"
          >
            <div className="flex items-center gap-3">
              <BarChart2 size={24} />
              <span className="font-bold">{selectedForCompare.length} Selected</span>
            </div>
            <button 
              onClick={() => router.push(`/reports/compare?id1=${selectedForCompare[0]}&id2=${selectedForCompare[1]}`)}
              disabled={selectedForCompare.length !== 2}
              className={`px-6 py-2 rounded-full font-bold transition-all ${selectedForCompare.length === 2 ? 'bg-white text-indigo-600 hover:bg-zinc-100 hover:scale-105 shadow-lg' : 'bg-indigo-500 text-indigo-300 cursor-not-allowed'}`}
            >
              Compare Reports
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
