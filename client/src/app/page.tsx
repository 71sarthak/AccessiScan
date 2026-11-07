"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Zap, Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl space-y-6"
      >
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
          Make the Web Accessible for Everyone
        </h1>
        <p className="text-xl text-zinc-600 dark:text-zinc-400">
          AI-powered accessibility analysis, real-time simulations, and automated code suggestions to ensure your application meets global standards.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Link
            href="/analyzer"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-medium transition-transform hover:scale-105"
          >
            Start Scanning <ArrowRight size={20} />
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-2 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white px-8 py-4 rounded-full font-medium transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mt-12">
        {[
          { title: "Deep AI Analysis", desc: "Scan pages with state-of-the-art vision and code models.", icon: Activity },
          { title: "WCAG Compliance", desc: "Ensure you meet WCAG 2.1 AA and AAA requirements.", icon: ShieldCheck },
          { title: "Auto Fixes", desc: "Get ready-to-use code snippets to fix accessibility bugs.", icon: Zap },
        ].map((feature, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-8 rounded-2xl shadow-sm text-left hover:border-blue-500/50 transition-colors"
          >
            <feature.icon className="w-10 h-10 text-blue-500 mb-4" />
            <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
            <p className="text-zinc-500 dark:text-zinc-400">{feature.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
