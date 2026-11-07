"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Plus, Trash2, Copy, CheckCircle2, AlertCircle, Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { API_URL } from "@/utils/api";
import Link from "next/link";

export default function SettingsPage() {
  const { user, token, isLoading } = useAuth();
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [newlyGeneratedToken, setNewlyGeneratedToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && token) {
      setLoading(true);
      fetchKeys();
    }
  }, [user, token]);

  const fetchKeys = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/keys`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setApiKeys(data);
      } else {
        setError(`Failed to fetch keys: ${res.statusText}`);
      }
    } catch (err: any) {
      console.error("Network Error: Failed to fetch from backend", err);
      setError("Network Error: Could not connect to the backend server.");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/keys`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: newKeyName })
      });
      
      if (res.ok) {
        const data = await res.json();
        setApiKeys([...apiKeys, data.key]);
        setNewlyGeneratedToken(data.token);
        setShowGenerateModal(false);
        setNewKeyName("");
      } else {
        setError(`Failed to generate key: ${res.statusText}`);
      }
    } catch (err: any) {
      console.error("Network Error: Failed to fetch from backend", err);
      setError("Network Error: Could not connect to the backend server.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (!confirm("Are you sure you want to revoke this key? Any extension using it will lose access immediately.")) return;
    
    try {
      const res = await fetch(`${API_URL}/auth/keys/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      
      if (res.ok) {
        setApiKeys(apiKeys.filter(k => k._id !== id));
      } else {
        setError(`Failed to revoke key: ${res.statusText}`);
      }
    } catch (err: any) {
      console.error("Network Error: Failed to fetch from backend", err);
      setError("Network Error: Could not connect to the backend server.");
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2000);
  };

  if (isLoading || loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={48} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto my-24 p-8 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-center space-y-4">
        <Key className="mx-auto text-purple-500" size={48} />
        <h2 className="text-2xl font-bold">Sign In Required</h2>
        <p className="text-zinc-500 text-sm">
          You need an account to generate Personal Access Tokens for the browser extension and developer settings.
        </p>
        <Link
          href="/"
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
        >
          <LogIn size={18} /> Sign In from Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-24">
      <div>
        <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-500">
          Developer Settings
        </h1>
        <p className="text-zinc-500 mt-2">Manage your Personal Access Tokens for the AccessiGen Browser Extension.</p>
      </div>

      {error && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="text-red-500 shrink-0" size={24} />
          <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
        </motion.div>
      )}

      {newlyGeneratedToken && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <CheckCircle2 size={20} />
            <h3>Token Generated Successfully!</h3>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Please copy this token now. For security purposes, it will never be displayed again.
          </p>
          <div className="flex items-center gap-2">
            <input 
              type="text" 
              readOnly 
              value={newlyGeneratedToken} 
              className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 font-mono text-sm focus:outline-none"
            />
            <button 
              onClick={() => handleCopy(newlyGeneratedToken)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl transition-colors font-medium flex items-center gap-2 shrink-0"
            >
              {copiedToken ? <CheckCircle2 size={18} /> : <Copy size={18} />}
              {copiedToken ? "Copied" : "Copy"}
            </button>
          </div>
        </motion.div>
      )}

      <div className="bg-white dark:bg-zinc-900/50 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Personal Access Tokens</h2>
            <p className="text-sm text-zinc-500">Tokens allow the Chrome extension to authenticate directly against your account.</p>
          </div>
          <button 
            onClick={() => setShowGenerateModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-xl flex items-center gap-2 transition-all shadow-md shadow-purple-500/20"
          >
            <Plus size={18} /> Generate New Token
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Created On</th>
                <th className="px-6 py-4 font-medium">Last Used</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
              {apiKeys.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                    <Key size={32} className="mx-auto mb-3 opacity-30" />
                    <p>No Personal Access Tokens found.</p>
                  </td>
                </tr>
              ) : (
                apiKeys.map((key) => (
                  <tr key={key._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium">{key.name}</td>
                    <td className="px-6 py-4 text-zinc-500">
                      {new Date(key.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-zinc-500">
                      {key.lastUsedAt ? new Date(key.lastUsedAt).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleRevokeKey(key._id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-3 py-1.5 rounded-lg transition-colors font-medium flex items-center gap-2 ml-auto"
                      >
                        <Trash2 size={14} /> Revoke
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Modal */}
      <AnimatePresence>
        {showGenerateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl"
            >
              <div className="p-6 border-b border-zinc-200 dark:border-zinc-800">
                <h3 className="text-xl font-bold">Generate Access Token</h3>
                <p className="text-sm text-zinc-500 mt-1">Provide a recognizable name for this token.</p>
              </div>
              <form onSubmit={handleGenerateKey} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Token Name</label>
                  <input 
                    type="text" 
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="e.g. Chrome Extension Laptop"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    required
                    autoFocus
                  />
                </div>
                
                <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-500 p-4 rounded-xl flex gap-3 text-sm border border-amber-200 dark:border-amber-900/50">
                  <AlertCircle size={20} className="shrink-0 mt-0.5" />
                  <p>Anyone with this token can scan websites and save reports under your account.</p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    type="button" 
                    onClick={() => setShowGenerateModal(false)}
                    className="flex-1 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white px-4 py-3 rounded-xl transition-colors font-bold"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={isGenerating || !newKeyName.trim()}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-3 rounded-xl transition-colors font-bold flex justify-center items-center gap-2 disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 size={18} className="animate-spin" /> : "Generate"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
