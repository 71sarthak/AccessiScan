"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, LayoutDashboard, History, FileText, ArrowUpRight, TrendingUp, Loader2, Zap, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "@/contexts/AuthContext";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { token, user } = useAuth();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    
    fetch("http://localhost:5000/api/dashboard/stats", {
      headers: { "Authorization": `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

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
        <LayoutDashboard className="w-16 h-16 text-zinc-600 mb-4 opacity-50" />
        <h2 className="text-2xl font-bold mb-2">Login Required</h2>
        <p className="text-zinc-500 max-w-md">Please login or create an account to view your personalized dashboard and historical scan data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 w-full max-w-full overflow-x-hidden pb-12">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
          Platform Overview
        </h1>
        <p className="text-zinc-500 mt-1">Real-time database-driven analytics and historical scans.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-zinc-500 font-medium">Total Scans</h3>
            <Activity className="text-blue-500" size={20} />
          </div>
          <p className="text-4xl font-bold">{stats?.totalScans || 0}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-zinc-500 font-medium">Avg Accessibility</h3>
            <LayoutDashboard className="text-indigo-500" size={20} />
          </div>
          <p className={`text-4xl font-bold ${(stats?.averageScore || 0) >= 90 ? 'text-emerald-500' : (stats?.averageScore || 0) >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>{stats?.averageScore || 0}</p>
        </div>
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-zinc-500 font-medium">Saved Reports</h3>
            <FileText className="text-purple-500" size={20} />
          </div>
          <p className="text-4xl font-bold">{stats?.totalScans || 0}</p>
          <Link href="/saved-reports" className="text-sm text-blue-500 hover:underline mt-2 inline-block">View all →</Link>
        </div>
        <div className="bg-indigo-600 p-6 rounded-2xl flex flex-col justify-center items-center text-center text-white relative overflow-hidden group hover:bg-indigo-700 transition-colors cursor-pointer">
          <Link href="/analyzer" className="absolute inset-0 z-10"></Link>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          <div className="bg-white/20 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
            <ArrowUpRight size={24} />
          </div>
          <h3 className="font-bold text-lg">Run New Scan</h3>
          <p className="text-indigo-100 text-sm mt-1">Jump to the real-time analyzer</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 p-4 bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <div className="text-sm text-zinc-500 font-medium flex items-center gap-2">
          <Zap size={16} /> Advanced Insights (Lighthouse)
        </div>
        <div className="flex items-center gap-6 text-sm font-bold">
          <span className="text-zinc-500">Performance: <span className={`${(stats?.averagePerformance || 0) >= 90 ? 'text-emerald-500' : (stats?.averagePerformance || 0) >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>{stats?.averagePerformance || 0}</span></span>
          <span className="text-zinc-500">SEO: <span className={`${(stats?.averageSeo || 0) >= 90 ? 'text-emerald-500' : (stats?.averageSeo || 0) >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>{stats?.averageSeo || 0}</span></span>
          <span className="text-zinc-500">Best Practices: <span className={`${(stats?.averageBestPractices || 0) >= 90 ? 'text-emerald-500' : (stats?.averageBestPractices || 0) >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>{stats?.averageBestPractices || 0}</span></span>
        </div>
      </div>

      {stats?.totalScans > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp className="text-emerald-500" size={20}/>
              <h3 className="text-xl font-bold">Recent Scan Trends</h3>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} dy={8} />
                  <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }} />
                  <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Score (%)" />
                  <Line type="monotone" dataKey="issues" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Violations Count" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-6">
              <History className="text-blue-500" size={20}/>
              <h3 className="text-xl font-bold">Recent Scans</h3>
            </div>
            <div className="space-y-4">
              {stats.recentScans.map((scan: any) => (
                <Link href={`/reports/${scan._id}`} key={scan._id} className="block p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:border-blue-500/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="truncate max-w-[150px] md:max-w-[200px]">
                      <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">{scan.target}</p>
                      <p className="text-xs text-zinc-500 uppercase mt-1">{scan.scanType}</p>
                    </div>
                    <div className={`text-xl font-bold ${scan.accessibilityScore >= 90 ? 'text-emerald-500' : scan.accessibilityScore >= 70 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {scan.accessibilityScore}
                    </div>
                  </div>
                </Link>
              ))}
              <Link href="/saved-reports" className="block text-center text-sm text-zinc-500 hover:text-blue-500 transition-colors pt-2">
                View All Reports
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
