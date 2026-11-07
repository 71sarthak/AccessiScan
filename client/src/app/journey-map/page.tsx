"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactFlow, { 
  Background, Controls, MiniMap, 
  useNodesState, useEdgesState, MarkerType, Handle, Position
} from "reactflow";
import "reactflow/dist/style.css";
import { 
  Network, Play, Loader2, Link2, Search, Target, 
  AlertTriangle, CheckCircle2, ShieldAlert, ArrowRight
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

// Custom Node for Accessibility Pages
const PageNode = ({ data }: any) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return "border-emerald-500 bg-emerald-500/10 text-emerald-400";
    if (score >= 70) return "border-amber-500 bg-amber-500/10 text-amber-400";
    return "border-red-500 bg-red-500/10 text-red-400";
  };

  return (
    <div className={`px-4 py-3 rounded-xl border-2 backdrop-blur-md shadow-2xl min-w-[200px] ${getScoreColor(data.score)}`}>
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-zinc-500" />
      <div className="flex flex-col gap-1">
        <span className="text-[10px] uppercase font-bold tracking-wider opacity-70">PAGE</span>
        <span className="text-sm font-bold text-white truncate max-w-[180px]" title={data.url}>
          {data.title || new URL(data.url).pathname || '/'}
        </span>
        <div className="flex justify-between items-center mt-2 pt-2 border-t border-white/10">
          <span className="text-xs font-mono font-bold flex items-center gap-1">
            <Target size={12}/> Score: {data.score}%
          </span>
          <span className="text-xs font-mono flex items-center gap-1">
            <AlertTriangle size={12}/> {data.issuesCount} Issues
          </span>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-zinc-500" />
    </div>
  );
};

const nodeTypes = { pageNode: PageNode };

export default function JourneyMapPage() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  
  const { token } = useAuth();
  
  // Historical scans containing journey graphs
  const [scans, setScans] = useState<any[]>([]);

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
    if (!token) return;
    try {
      const res = await fetch("http://localhost:5000/api/reports", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      // Only keep scans that have a journeyGraph
      const deepScans = data.filter((scan: any) => scan.journeyGraph && scan.journeyGraph.nodes.length > 0);
      setScans(deepScans);
      
      if (deepScans.length > 0) {
        loadGraph(deepScans[0].journeyGraph, deepScans[0].accessibilityScore);
      }
    } catch (err) {
      console.error("Failed to load scans", err);
    }
  };

  const loadGraph = (graph: any, parentScore: number = 0) => {
    if (!graph || !graph.nodes) return;

    // Layout nodes in a simple grid/tree for visual purposes
    // A robust app would use d3-dag or similar, but we'll approximate here
    const newNodes = graph.nodes.map((node: any, idx: number) => {
      // Very basic layout calculation
      const x = (idx % 3) * 300;
      const y = Math.floor(idx / 3) * 150;
      
      // If we don't have individual node scores, we use the parent score or calculate from issues
      const calculatedScore = node.issuesCount === 0 ? 100 : Math.max(0, 100 - (node.issuesCount * 2));

      return {
        id: node.id,
        type: 'pageNode',
        position: { x, y },
        data: { 
          url: node.url, 
          title: node.title,
          issuesCount: node.issuesCount,
          score: calculatedScore
        }
      };
    });

        // Ensure all edges link to valid nodes that exist in graph.nodes
    const validNodeIds = new Set(graph.nodes.map((n: any) => n.id));
    
    // Auto-link secondary nodes to root node if edges are empty
    let edgesToRender = graph.edges || [];
    if (edgesToRender.length === 0 && graph.nodes.length > 1) {
      const rootId = graph.nodes[0].id;
      edgesToRender = graph.nodes.slice(1).map((n: any) => ({
        source: rootId,
        target: n.id
      }));
    }

    const newEdges = edgesToRender
      .filter((edge: any) => validNodeIds.has(edge.source) && validNodeIds.has(edge.target))
      .map((edge: any, idx: number) => ({
        id: `e-${idx}`,
        source: edge.source,
        target: edge.target,
        animated: true,
        style: { stroke: '#a855f7', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#a855f7' }
      }));

    setNodes(newNodes);
    setEdges(newEdges);
    setSelectedNode(null);
  };

  const handleDeepScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    const targetUrl = url.startsWith('http') ? url : `https://${url}`;
    setIsScanning(true);
    setNodes([]);
    setEdges([]);

    try {
      const headers: any = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch("http://localhost:5000/api/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify({ url: targetUrl, deepScan: true }),
      });

      if (!res.ok) throw new Error("Scan failed");
      const data = await res.json();
      
      if (data.journeyGraph) {
        loadGraph(data.journeyGraph);
      }
      
      // Refresh historical list
      fetchScans();
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const onNodeClick = useCallback((event: any, node: any) => {
    setSelectedNode(node);
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] space-y-4">
      {/* Top Navigation & Scanner */}
      <div className="flex items-center justify-between bg-[#121214] border border-zinc-800 p-4 rounded-2xl shadow-sm shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Network className="text-purple-500" />
            Deep Scan Journey Engine
          </h1>
          <p className="text-xs text-zinc-500 mt-1">Multi-page crawler visualization & accessibility heatmap.</p>
        </div>

        <form onSubmit={handleDeepScan} className="flex gap-2 w-full max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Enter a website URL for Deep Scanning..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm"
              disabled={isScanning}
            />
          </div>
          <button 
            type="submit"
            disabled={isScanning}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-600/50 text-white px-6 py-2 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            {isScanning ? (
              <><Loader2 size={16} className="animate-spin" /> Crawling Engine Active...</>
            ) : (
              <><Play size={16} /> Run Deep Scan</>
            )}
          </button>
        </form>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden">
        
        {/* Left Sidebar: Historical Scans */}
        <div className="w-64 bg-[#121214] border border-zinc-800 rounded-2xl p-4 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 border-b border-zinc-800 pb-2">Completed Deep Scans</h2>
          <div className="space-y-2">
            {scans.length === 0 ? (
              <p className="text-xs text-zinc-600 italic">No deep scans found. Run a scan to build a map.</p>
            ) : (
              scans.map((scan) => (
                <button
                  key={scan._id}
                  onClick={() => loadGraph(scan.journeyGraph, scan.accessibilityScore)}
                  className="w-full text-left p-3 rounded-lg border border-zinc-800 hover:border-purple-500/50 bg-zinc-900 transition-colors group"
                >
                  <p className="text-sm font-bold text-zinc-200 truncate group-hover:text-purple-400 transition-colors">
                    {new URL(scan.target).hostname}
                  </p>
                  <div className="flex items-center justify-between mt-2 text-xs text-zinc-500">
                    <span>{scan.journeyGraph?.nodes?.length || 0} Pages</span>
                    <span className={scan.accessibilityScore >= 90 ? 'text-emerald-400' : 'text-amber-400'}>
                      {scan.accessibilityScore}%
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Center: React Flow Canvas */}
        <div className="flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl relative overflow-hidden">
          {nodes.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600 z-10 pointer-events-none">
              <Network size={48} className="mb-4 opacity-20" />
              <p className="font-medium">Crawler Engine Idle</p>
              <p className="text-sm mt-2 opacity-50">Run a Deep Scan to visualize the architecture.</p>
            </div>
          ) : (
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              className="bg-zinc-950"
            >
              <Background color="#27272a" gap={16} />
              <Controls className="bg-zinc-900 border-zinc-800 fill-white" />
              <MiniMap 
                nodeColor={(node: any) => {
                  if (node.data.score >= 90) return '#10b981';
                  if (node.data.score >= 70) return '#f59e0b';
                  return '#ef4444';
                }}
                maskColor="rgba(0, 0, 0, 0.7)"
                className="bg-zinc-900"
              />
            </ReactFlow>
          )}
        </div>

        {/* Right Sidebar: Page Intelligence */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-80 bg-[#121214] border border-zinc-800 rounded-2xl p-6 flex flex-col shrink-0 overflow-y-auto"
            >
              <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-6 border-b border-zinc-800 pb-2">Page Intelligence</h2>
              
              <div className="mb-6">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block mb-1">Target Path</span>
                <p className="text-sm text-zinc-200 font-mono break-all bg-zinc-900 p-2 rounded border border-zinc-800">
                  {selectedNode.data.url}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block mb-2">Health</span>
                  <div className={`text-3xl font-bold ${selectedNode.data.score >= 90 ? 'text-emerald-400' : selectedNode.data.score >= 70 ? 'text-amber-400' : 'text-red-400'}`}>
                    {selectedNode.data.score}%
                  </div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block mb-2">Issues</span>
                  <div className="text-3xl font-bold text-white">
                    {selectedNode.data.issuesCount}
                  </div>
                </div>
              </div>

              <div className="space-y-3 mt-auto">
                <button className="w-full bg-zinc-800 hover:bg-zinc-700 text-white p-3 rounded-lg text-sm font-bold transition-colors flex items-center justify-between group">
                  <span className="flex items-center gap-2"><AlertTriangle size={16} className="text-amber-400"/> View Issues</span>
                  <ArrowRight size={16} className="text-zinc-500 group-hover:text-white transition-colors"/>
                </button>
                <Link href="/simulations" className="w-full bg-purple-600/10 border border-purple-500/30 hover:bg-purple-600/20 text-purple-400 p-3 rounded-lg text-sm font-bold transition-colors flex items-center justify-between group block">
                  <span className="flex items-center gap-2"><Target size={16}/> Launch Simulation</span>
                  <ArrowRight size={16} className="text-purple-500 group-hover:text-purple-400 transition-colors"/>
                </Link>
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}

