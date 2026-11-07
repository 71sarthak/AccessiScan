"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, TrendingUp, TrendingDown, Minus, Activity, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

function CompareContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const id1 = searchParams.get("id1");
  const id2 = searchParams.get("id2");

  const [report1, setReport1] = useState<any>(null);
  const [report2, setReport2] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id1 || !id2) {
      setError("Please select two valid reports to compare.");
      setLoading(false);
      return;
    }
    fetchReports(id1, id2);
  }, [id1, id2]);

  const fetchReports = async (id1: string, id2: string) => {
    try {
      const [res1, res2] = await Promise.all([
        fetch(`http://localhost:5000/api/reports/${id1}`),
        fetch(`http://localhost:5000/api/reports/${id2}`)
      ]);

      if (!res1.ok || !res2.ok) throw new Error("Failed to fetch one or more reports.");

      const [data1, data2] = await Promise.all([res1.json(), res2.json()]);
      
      // Sort chronologically. report1 is older, report2 is newer
      if (new Date(data1.createdAt) > new Date(data2.createdAt)) {
        setReport1(data2);
        setReport2(data1);
      } else {
        setReport1(data1);
        setReport2(data2);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    );
  }

  if (error || !report1 || !report2) {
    return (
      <div className="flex h-[80vh] items-center justify-center flex-col gap-4">
        <ShieldAlert className="text-red-500" size={48} />
        <h2 className="text-xl font-bold">Comparison Error</h2>
        <p className="text-zinc-500">{error}</p>
        <button onClick={() => router.push("/reports")} className="text-blue-500 hover:underline">Return to Reports</button>
      </div>
    );
  }

  const scoreDelta = report2.accessibilityScore - report1.accessibilityScore;
  const issuesDelta = report2.totalIssues - report1.totalIssues;

  const MetricDelta = ({ label, oldVal, newVal, isScore = false }: any) => {
    const delta = newVal - oldVal;
    let icon, color;
    
    if (delta > 0) {
      icon = isScore ? <TrendingUp size={16} /> : <TrendingDown size={16} />;
      color = isScore ? "text-emerald-500" : "text-red-500";
    } else if (delta < 0) {
      icon = isScore ? <TrendingDown size={16} /> : <TrendingUp size={16} />;
      color = isScore ? "text-red-500" : "text-emerald-500";
    } else {
      icon = <Minus size={16} />;
      color = "text-zinc-500";
    }

    return (
      <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl">
        <h3 className="text-sm font-medium text-zinc-500 mb-4">{label}</h3>
        <div className="flex items-end justify-between">
          <div className="flex gap-8">
            <div>
              <p className="text-xs text-zinc-500 mb-1">Old</p>
              <p className="text-2xl font-bold text-zinc-400">{oldVal}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-1">New</p>
              <p className="text-2xl font-bold">{newVal}</p>
            </div>
          </div>
          <div className={`flex items-center gap-1 font-bold ${color}`}>
            {icon} {Math.abs(delta)}
          </div>
        </div>
      </div>
    );
  };

  const pieData1 = [
    { name: "Critical", value: report1.categorizedIssues.critical, color: "#ef4444" },
    { name: "Serious", value: report1.categorizedIssues.serious, color: "#f97316" },
    { name: "Moderate", value: report1.categorizedIssues.moderate, color: "#eab308" },
    { name: "Minor", value: report1.categorizedIssues.minor, color: "#3b82f6" },
  ].filter(d => d.value > 0);

  const pieData2 = [
    { name: "Critical", value: report2.categorizedIssues.critical, color: "#ef4444" },
    { name: "Serious", value: report2.categorizedIssues.serious, color: "#f97316" },
    { name: "Moderate", value: report2.categorizedIssues.moderate, color: "#eab308" },
    { name: "Minor", value: report2.categorizedIssues.minor, color: "#3b82f6" },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-8 w-full max-w-full overflow-x-hidden pb-12">
      <Link href="/reports" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-blue-500 transition-colors">
        <ArrowLeft size={16} /> Back to Reports
      </Link>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-500">
            Report Comparison
          </h1>
          <p className="text-zinc-500 mt-1">Comparing {report1.target} over time.</p>
        </div>
        <div className="text-right text-sm text-zinc-500">
          <p>Report 1: {new Date(report1.createdAt).toLocaleDateString()}</p>
          <p>Report 2: {new Date(report2.createdAt).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricDelta label="Accessibility Score" oldVal={report1.accessibilityScore} newVal={report2.accessibilityScore} isScore={true} />
        <MetricDelta label="Total Issues" oldVal={report1.totalIssues} newVal={report2.totalIssues} isScore={false} />
        <MetricDelta label="Critical Issues" oldVal={report1.categorizedIssues.critical} newVal={report2.categorizedIssues.critical} isScore={false} />
        <MetricDelta label="Serious Issues" oldVal={report1.categorizedIssues.serious} newVal={report2.categorizedIssues.serious} isScore={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Old Report Pie Chart */}
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold mb-2">Old Severity Distribution</h3>
          <div className="flex-1 w-full">
            {pieData1.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData1} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                    {pieData1.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />)}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="w-full h-full flex items-center justify-center text-zinc-500">No issues</div>}
          </div>
        </div>

        {/* New Report Pie Chart */}
        <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-6 rounded-2xl h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold mb-2">New Severity Distribution</h3>
          <div className="flex-1 w-full">
            {pieData2.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData2} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                    {pieData2.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(0,0,0,0)" />)}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="w-full h-full flex items-center justify-center text-zinc-500">No issues</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-blue-500" size={48} />
      </div>
    }>
      <CompareContent />
    </Suspense>
  );
}
