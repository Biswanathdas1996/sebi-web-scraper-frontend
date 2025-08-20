import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Node {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'start' | 'agent' | 'finalization' | 'end' | 'data-source' | 'data-output';
  label: string;
  description?: string;
  color: string;
}

interface Connection {
  from: string;
  to: string;
  type: 'success' | 'error' | 'data';
  color: string;
  animated?: boolean;
}

const AnimatedWorkflowDiagram: React.FC = () => {
  const [activeFlow, setActiveFlow] = useState<string[]>([]);
  const [showStats, setShowStats] = useState(true);

  const nodes: Node[] = [
    // Start Node
    { id: 'start', x: 120, y: 280, width: 110, height: 110, type: 'start', label: 'START', color: '#22C55E' },
    
    // Processing Agents - Better vertical spacing
    { id: 'web-scraper', x: 350, y: 150, width: 240, height: 140, type: 'agent', 
      label: 'Web Scraping Agent', description: '• Document URLS\n• Document Links\n• Metadata Collection', color: '#3B82F6' },
    { id: 'doc-processor', x: 350, y: 340, width: 240, height: 140, type: 'agent',
      label: 'Document Processing Agent', description: '• OCR Processing\n• Text Extraction\n• Content Validation', color: '#3B82F6' },
    { id: 'analyzer', x: 350, y: 530, width: 240, height: 140, type: 'agent',
      label: 'Analysis Agent', description: '• Document Classification\n• AI-Powered Analysis\n• Intelligent Extraction', color: '#3B82F6' },
    
    // Decision Points - Better positioned
    { id: 'files-downloaded', x: 680, y: 190, width: 140, height: 80, type: 'agent', 
      label: 'Files Downloaded?', color: '#F97316' },
    { id: 'text-extracted', x: 680, y: 380, width: 140, height: 80, type: 'agent',
      label: 'Text Extracted?', color: '#F97316' },
    
    // Finalization - Centered better
    { id: 'finalize', x: 880, y: 410, width: 240, height: 140, type: 'finalization',
      label: 'Finalize & Report', description: '• Generate Reports\n• Compile Results\n• Cleanup', color: '#A855F7' },
    
    // Task Allocation Central Hub
    { id: 'task-allocation', x: 1180, y: 420, width: 180, height: 100, type: 'finalization',
      label: 'Task Allocation', description: 'Distribution Hub', color: '#EC4899' },
    
    // Team Allocation Boxes - Larger and more spaced
    { id: 'finance-team', x: 1450, y: 150, width: 180, height: 80, type: 'data-output',
      label: 'Finance', description: 'Financial Compliance', color: '#10B981' },
    { id: 'executive-team', x: 1450, y: 250, width: 180, height: 80, type: 'data-output',
      label: 'Executive', description: 'Strategic Oversight', color: '#3B82F6' },
    { id: 'operations-team', x: 1450, y: 350, width: 180, height: 80, type: 'data-output',
      label: 'Operations', description: 'Implementation', color: '#F59E0B' },
    { id: 'risk-team', x: 1450, y: 450, width: 180, height: 80, type: 'data-output',
      label: 'Risk Management', description: 'Risk Assessment', color: '#EF4444' },
    { id: 'legal-team', x: 1450, y: 550, width: 180, height: 80, type: 'data-output',
      label: 'Legal & Compliance', description: 'Regulatory Review', color: '#8B5CF6' },
    
    // End Node
    { id: 'end', x: 1700, y: 370, width: 110, height: 110, type: 'end', label: 'END', color: '#22C55E' },
    
    // Data Sources - Left side, better spacing
    { id: 'sebi-website', x: 60, y: 100, width: 140, height: 80, type: 'data-source', 
      label: 'SEBI Website', color: '#64748B' },
    { id: 'pdf-files', x: 60, y: 700, width: 140, height: 80, type: 'data-source',
      label: 'PDF Files', color: '#64748B' },
    
    // Data Outputs - Right side, better spacing
    { id: 'json-results', x: 680, y: 600, width: 140, height: 80, type: 'data-output',
      label: 'JSON Results', color: '#64748B' },
    { id: 'final-report', x: 1050, y: 700, width: 140, height: 80, type: 'data-output',
      label: 'Final Report', color: '#64748B' }
  ];

  const connections: Connection[] = [
    // Main flow
    { from: 'start', to: 'web-scraper', type: 'success', color: '#22C55E', animated: true },
    { from: 'web-scraper', to: 'files-downloaded', type: 'success', color: '#22C55E', animated: true },
    { from: 'files-downloaded', to: 'doc-processor', type: 'success', color: '#22C55E', animated: true },
    { from: 'doc-processor', to: 'text-extracted', type: 'success', color: '#22C55E', animated: true },
    { from: 'text-extracted', to: 'analyzer', type: 'success', color: '#22C55E', animated: true },
    { from: 'analyzer', to: 'finalize', type: 'success', color: '#22C55E', animated: true },
    { from: 'finalize', to: 'task-allocation', type: 'success', color: '#22C55E', animated: true },
    
    // Task allocation to teams
    { from: 'task-allocation', to: 'finance-team', type: 'data', color: '#10B981' },
    { from: 'task-allocation', to: 'executive-team', type: 'data', color: '#3B82F6' },
    { from: 'task-allocation', to: 'operations-team', type: 'data', color: '#F59E0B' },
    { from: 'task-allocation', to: 'risk-team', type: 'data', color: '#EF4444' },
    { from: 'task-allocation', to: 'legal-team', type: 'data', color: '#8B5CF6' },
    
    // Teams to end
    { from: 'finance-team', to: 'end', type: 'success', color: '#10B981' },
    { from: 'executive-team', to: 'end', type: 'success', color: '#3B82F6' },
    { from: 'operations-team', to: 'end', type: 'success', color: '#F59E0B' },
    { from: 'risk-team', to: 'end', type: 'success', color: '#EF4444' },
    { from: 'legal-team', to: 'end', type: 'success', color: '#8B5CF6' },
    
    // Data sources
    { from: 'sebi-website', to: 'web-scraper', type: 'data', color: '#94A3B8' },
    { from: 'pdf-files', to: 'doc-processor', type: 'data', color: '#94A3B8' },
    
    // Data outputs
    { from: 'analyzer', to: 'json-results', type: 'data', color: '#94A3B8' },
    { from: 'finalize', to: 'final-report', type: 'data', color: '#94A3B8' }
  ];

  // Animate flow periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const successPath = ['start', 'web-scraper', 'files-downloaded', 'doc-processor', 'text-extracted', 'analyzer', 'finalize', 'task-allocation', 'finance-team', 'executive-team', 'operations-team', 'risk-team', 'legal-team', 'end'];
      setActiveFlow([]);
      
      successPath.forEach((nodeId, index) => {
        setTimeout(() => {
          setActiveFlow(prev => [...prev, nodeId]);
        }, index * 800);
      });
      
      setTimeout(() => {
        setActiveFlow([]);
      }, successPath.length * 800 + 2000);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const renderNode = (node: Node) => {
    const isActive = activeFlow.includes(node.id);
    const isCircular = node.type === 'start' || node.type === 'end';
    
    return (
      <motion.g
        key={node.id}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ 
          scale: isActive ? 1.05 : 1, 
          opacity: 1 
        }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {/* Node Background/Glow Effect */}
        {isActive && (
          <motion.rect
            x={node.x - 5}
            y={node.y - 5}
            width={node.width + 10}
            height={node.height + 10}
            rx={isCircular ? (node.width + 10) / 2 : 12}
            fill="rgba(59, 130, 246, 0.2)"
            className="animate-pulse"
          />
        )}
        
        {/* Node Shape with Gradient */}
        <motion.rect
          x={node.x}
          y={node.y}
          width={node.width}
          height={node.height}
          rx={isCircular ? node.width / 2 : 12}
          fill={`url(#gradient-${node.id})`}
          stroke={isActive ? '#3B82F6' : '#E2E8F0'}
          strokeWidth={isActive ? 2 : 1}
          className="drop-shadow-lg"
        />
        
        {/* Gradient Definition for Each Node */}
        <defs>
          <linearGradient id={`gradient-${node.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={node.color} stopOpacity="1" />
            <stop offset="100%" stopColor={node.color} stopOpacity="0.8" />
          </linearGradient>
        </defs>
        
        {/* Node Icon Background */}
        {node.type === 'agent' && (
          <circle
            cx={node.x + 20}
            cy={node.y + 25}
            r="12"
            fill="rgba(255, 255, 255, 0.2)"
          />
        )}
        
        {/* Node Label */}
        <text
          x={node.x + node.width / 2}
          y={node.y + (node.description ? 35 : node.height / 2)}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-white font-bold text-sm drop-shadow-sm"
          style={{ 
            fontSize: isCircular ? '14px' : '13px',
            fontWeight: '600'
          }}
        >
          {node.label}
        </text>
        
        {/* Node Description with Better Spacing */}
        {node.description && (
          <text
            x={node.x + node.width / 2}
            y={node.y + 60}
            textAnchor="middle"
            className="fill-white/90 text-xs"
          >
            {node.description.split('\n').map((line, i) => (
              <tspan 
                key={i} 
                x={node.x + node.width / 2} 
                dy={i === 0 ? 0 : 16}
                className="font-medium"
              >
                {line}
              </tspan>
            ))}
          </text>
        )}
        
        {/* Status Indicator for Active Nodes */}
        {isActive && (
          <motion.circle
            cx={node.x + node.width - 15}
            cy={node.y + 15}
            r="6"
            fill="#10B981"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </motion.g>
    );
  };

  const renderConnection = (connection: Connection) => {
    const fromNode = nodes.find(n => n.id === connection.from);
    const toNode = nodes.find(n => n.id === connection.to);
    
    if (!fromNode || !toNode) return null;
    
    // Calculate connection points from node edges
    const fromX = fromNode.x + fromNode.width;
    const fromY = fromNode.y + fromNode.height / 2;
    const toX = toNode.x;
    const toY = toNode.y + toNode.height / 2;
    
    // Create curved path for better aesthetics
    const controlX1 = fromX + (toX - fromX) * 0.3;
    const controlY1 = fromY;
    const controlX2 = fromX + (toX - fromX) * 0.7;
    const controlY2 = toY;
    
    const pathData = `M ${fromX} ${fromY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${toX} ${toY}`;
    
    const isActive = activeFlow.includes(connection.from) && activeFlow.includes(connection.to);
    
    // Get connection color based on type
    const getConnectionColor = () => {
      switch (connection.type) {
        case 'success': return isActive ? '#10B981' : '#6B7280';
        case 'error': return '#EF4444';
        case 'data': return '#8B5CF6';
        default: return connection.color;
      }
    };
    
    return (
      <motion.g key={`${connection.from}-${connection.to}`}>
        {/* Connection Path */}
        <motion.path
          d={pathData}
          stroke={getConnectionColor()}
          strokeWidth={isActive ? 3 : 2}
          strokeDasharray={connection.type === 'error' ? '8,4' : connection.type === 'data' ? '4,2' : 'none'}
          fill="none"
          markerEnd="url(#arrowhead)"
          opacity={isActive ? 1 : 0.6}
          animate={{
            strokeWidth: isActive ? 3 : 2,
            opacity: isActive ? 1 : 0.6
          }}
          transition={{ duration: 0.3 }}
        />
        
        {/* Animated Flow Particles - Simplified */}
        {isActive && connection.animated && (
          <motion.circle
            r={5}
            fill="#10B981"
            className="drop-shadow-sm"
            initial={{ 
              cx: fromX, 
              cy: fromY,
              opacity: 0 
            }}
            animate={{ 
              cx: toX, 
              cy: toY,
              opacity: [0, 1, 1, 0]
            }}
            transition={{ 
              duration: 1.5, 
              ease: "easeInOut",
              repeat: Infinity,
              repeatDelay: 1
            }}
          />
        )}
      </motion.g>
    );
  };

  return (
    <div className="w-full overflow-hidden">
      {/* Modern Header with Glassmorphism */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-r from-indigo-50 via-white to-emerald-50 dark:from-slate-900 dark:via-slate-800 dark:to-emerald-950 p-8 rounded-t-2xl backdrop-blur-sm"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 via-transparent to-emerald-400/10 rounded-t-2xl" />
        <div className="relative text-center">
          <motion.h2 
            className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-emerald-600 bg-clip-text text-transparent mb-3"
            animate={{ backgroundPosition: ['0%', '100%'] }}
            transition={{ duration: 3, repeat: Infinity, repeatType: 'reverse' }}
          >
            LangGraph SEBI Document Processing Workflow
          </motion.h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg font-medium">Multi-Agent System Architecture</p>
        </div>
      </motion.div>
      
      {/* Modern Legend with Cards */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm px-8 py-6 border-x border-slate-200">
        <div className="flex flex-wrap justify-center gap-6 text-sm">
          {[
            { color: 'bg-gradient-to-r from-green-400 to-green-500', label: 'Start/End Nodes' },
            { color: 'bg-gradient-to-r from-blue-400 to-blue-500', label: 'Processing Agents' },
            { color: 'bg-gradient-to-r from-orange-400 to-orange-500', label: 'Decision Points' },
            { color: 'bg-gradient-to-r from-purple-400 to-purple-500', label: 'Finalization' },
            { color: 'bg-gradient-to-r from-slate-400 to-slate-500', label: 'Data Sources/Outputs' }
          ].map((item, index) => (
            <motion.div 
              key={item.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 px-4 py-2 bg-white/60 dark:bg-slate-800/60 rounded-full backdrop-blur-sm border border-slate-200/50 shadow-sm hover:shadow-md transition-all"
            >
              <div className={`w-4 h-4 ${item.color} rounded-full shadow-sm`}></div>
              <span className="font-medium text-slate-700 dark:text-slate-300">{item.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
      
      {/* Main Diagram Container */}
      <div className="bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 px-8 py-6 border-x border-slate-200 min-h-[900px] flex items-center justify-center">
        <div className="w-full max-w-7xl">
          <svg width="1800" height="900" viewBox="0 0 1800 900" className="w-full h-auto">
            {/* Background Pattern */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1" opacity="0.3"/>
              </pattern>
              <linearGradient id="flowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.8"/>
                <stop offset="50%" stopColor="#8B5CF6" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.8"/>
              </linearGradient>
              <marker
                id="arrowhead"
                markerWidth="12"
                markerHeight="8"
                refX="11"
                refY="4"
                orient="auto"
                className="fill-slate-600"
              >
                <polygon points="0 0, 12 4, 0 8" className="drop-shadow-sm" />
              </marker>
            </defs>
            
            <rect width="100%" height="100%" fill="url(#grid)" />
            
            {/* Render Connections First */}
            {connections.map(renderConnection)}
            
            {/* Render Nodes */}
            {nodes.map(renderNode)}
          </svg>
        </div>
      </div>
      
      {/* Bottom Section with Statistics */}
      <div className="bg-gradient-to-r from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 p-8 rounded-b-2xl border-x border-b border-slate-200">
        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl border border-slate-200/50 shadow-sm">
                  <h3 className="font-bold text-blue-600 dark:text-blue-400 mb-4 text-lg">Processing Agents</h3>
                  <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <li>• Web Scraping Agent</li>
                    <li>• Document Processing Agent</li>
                    <li>• Analysis Agent</li>
                  </ul>
                </div>
                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl border border-slate-200/50 shadow-sm">
                  <h3 className="font-bold text-purple-600 dark:text-purple-400 mb-4 text-lg">System Features</h3>
                  <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <li>• Multi-Agent Coordination</li>
                    <li>• Error Handling</li>
                    <li>• State Persistence</li>
                  </ul>
                </div>
                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl border border-slate-200/50 shadow-sm">
                  <h3 className="font-bold text-emerald-600 dark:text-emerald-400 mb-4 text-lg">Monitoring</h3>
                  <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <li>• LangSmith Integration</li>
                    <li>• Real-time Tracking</li>
                    <li>• Performance Metrics</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Modern Controls */}
        <div className="flex justify-center">
          <motion.button
            onClick={() => setShowStats(!showStats)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all backdrop-blur-sm border border-white/20"
          >
            {showStats ? 'Hide Statistics' : 'Show Statistics'}
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default AnimatedWorkflowDiagram;