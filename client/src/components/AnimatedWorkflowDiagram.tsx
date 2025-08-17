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
    { id: 'start', x: 120, y: 180, width: 80, height: 80, type: 'start', label: 'START', color: '#22C55E' },
    
    // Processing Agents
    { id: 'web-scraper', x: 340, y: 140, width: 180, height: 100, type: 'agent', 
      label: 'Web Scraping Agent', description: '• Document URLS\n• Document Links\n• Metadata Collection', color: '#3B82F6' },
    { id: 'doc-processor', x: 340, y: 270, width: 180, height: 100, type: 'agent',
      label: 'Document Processing Agent', description: '• OCR Processing\n• Text Extraction\n• Content Validation', color: '#3B82F6' },
    { id: 'analyzer', x: 340, y: 400, width: 180, height: 100, type: 'agent',
      label: 'Analysis Agent', description: '• Document Classification\n• AI-Powered Analysis\n• Intelligent Extraction', color: '#3B82F6' },
    
    // Decision Points (orange)
    { id: 'files-downloaded', x: 570, y: 160, width: 100, height: 60, type: 'agent', 
      label: 'Files Downloaded?', color: '#F97316' },
    { id: 'text-extracted', x: 570, y: 290, width: 100, height: 60, type: 'agent',
      label: 'Text Extracted?', color: '#F97316' },
    
    // Finalization
    { id: 'finalize', x: 790, y: 320, width: 180, height: 100, type: 'finalization',
      label: 'Finalize & Report', description: '• Generate Reports\n• Compile Results\n• Cleanup', color: '#A855F7' },
    
    // End Node
    { id: 'end', x: 930, y: 360, width: 60, height: 60, type: 'end', label: 'END', color: '#22C55E' },
    
    // Data Sources
    { id: 'sebi-website', x: 120, y: 280, width: 100, height: 60, type: 'data-source', 
      label: 'SEBI Website', color: '#64748B' },
    { id: 'pdf-files', x: 120, y: 420, width: 100, height: 60, type: 'data-source',
      label: 'PDF Files', color: '#64748B' },
    
    // Data Outputs
    { id: 'json-results', x: 570, y: 540, width: 100, height: 60, type: 'data-output',
      label: 'JSON Results', color: '#64748B' },
    { id: 'final-report', x: 790, y: 540, width: 100, height: 60, type: 'data-output',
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
    { from: 'finalize', to: 'end', type: 'success', color: '#22C55E', animated: true },
    
    // Data sources
    { from: 'sebi-website', to: 'web-scraper', type: 'data', color: '#94A3B8' },
    { from: 'pdf-files', to: 'doc-processor', type: 'data', color: '#94A3B8' },
    
    // Data outputs
    { from: 'analyzer', to: 'json-results', type: 'data', color: '#94A3B8' },
    { from: 'finalize', to: 'final-report', type: 'data', color: '#94A3B8' },
    
    // Error paths
    { from: 'files-downloaded', to: 'web-scraper', type: 'error', color: '#EF4444' },
    { from: 'text-extracted', to: 'doc-processor', type: 'error', color: '#EF4444' }
  ];

  // Animate flow periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const successPath = ['start', 'web-scraper', 'files-downloaded', 'doc-processor', 'text-extracted', 'analyzer', 'finalize', 'end'];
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
    
    return (
      <motion.g
        key={node.id}
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ 
          scale: isActive ? 1.1 : 1, 
          opacity: 1 
        }}
        transition={{ duration: 0.3 }}
      >
        {/* Node Shape */}
        <motion.rect
          x={node.x}
          y={node.y}
          width={node.width}
          height={node.height}
          rx={node.type === 'start' || node.type === 'end' ? node.width / 2 : 8}
          fill={node.color}
          stroke={isActive ? '#FBBF24' : 'transparent'}
          strokeWidth={isActive ? 3 : 0}
          className="drop-shadow-md"
          animate={{
            boxShadow: isActive ? '0 0 20px rgba(251, 191, 36, 0.5)' : '0 0 0px transparent'
          }}
        />
        
        {/* Node Label */}
        <text
          x={node.x + node.width / 2}
          y={node.y + (node.description ? 25 : node.height / 2)}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-white font-semibold text-sm"
          style={{ fontSize: node.type === 'start' || node.type === 'end' ? '12px' : '11px' }}
        >
          {node.label}
        </text>
        
        {/* Node Description */}
        {node.description && (
          <text
            x={node.x + node.width / 2}
            y={node.y + 45}
            textAnchor="middle"
            className="fill-white text-xs"
          >
            {node.description.split('\n').map((line, i) => (
              <tspan key={i} x={node.x + node.width / 2} dy={i === 0 ? 0 : 12}>
                {line}
              </tspan>
            ))}
          </text>
        )}
      </motion.g>
    );
  };

  const renderConnection = (connection: Connection) => {
    const fromNode = nodes.find(n => n.id === connection.from);
    const toNode = nodes.find(n => n.id === connection.to);
    
    if (!fromNode || !toNode) return null;
    
    const fromX = fromNode.x + fromNode.width / 2;
    const fromY = fromNode.y + fromNode.height / 2;
    const toX = toNode.x + toNode.width / 2;
    const toY = toNode.y + toNode.height / 2;
    
    const isActive = activeFlow.includes(connection.from) && activeFlow.includes(connection.to);
    
    return (
      <motion.g key={`${connection.from}-${connection.to}`}>
        {/* Connection Line */}
        <motion.line
          x1={fromX}
          y1={fromY}
          x2={toX}
          y2={toY}
          stroke={connection.color}
          strokeWidth={isActive ? 3 : 2}
          strokeDasharray={connection.type === 'error' ? '5,5' : 'none'}
          markerEnd="url(#arrowhead)"
          animate={{
            strokeWidth: isActive ? 4 : 2,
            opacity: isActive ? 1 : 0.7
          }}
        />
        
        {/* Animated Flow Dot */}
        {isActive && (
          <motion.circle
            r={4}
            fill="#FBBF24"
            initial={{ x: fromX, y: fromY }}
            animate={{ x: toX, y: toY }}
            transition={{ duration: 1, ease: "easeInOut" }}
          />
        )}
      </motion.g>
    );
  };

  return (
    <div className="w-full bg-gradient-to-br from-slate-50 to-white p-6 rounded-lg shadow-lg">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          LangGraph SEBI Document Processing Workflow
        </h2>
        <p className="text-slate-600 italic">Multi-Agent System Architecture</p>
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 mb-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>Start/End Nodes</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span>Processing Agents</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-500 rounded"></div>
          <span>Decision Points</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-purple-500 rounded"></div>
          <span>Finalization</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-slate-500 rounded"></div>
          <span>Data Sources/Outputs</span>
        </div>
      </div>
      
      <div className="flex gap-6">
        {/* Main Diagram */}
        <div className="flex-1">
          <svg width="1050" height="620" viewBox="0 0 1050 620" className="w-full h-auto">
            {/* Arrow Marker Definition */}
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill="#64748B"
                />
              </marker>
            </defs>
            
            {/* Render Connections First */}
            {connections.map(renderConnection)}
            
            {/* Render Nodes */}
            {nodes.map(renderNode)}
            
            {/* Path Labels */}
            <text x="400" y="630" textAnchor="middle" className="fill-red-600 text-xs font-semibold">
              ERROR PATHS
            </text>
            <text x="650" y="630" textAnchor="middle" className="fill-blue-600 text-xs font-semibold">
              DATA FLOW
            </text>
            <text x="500" y="650" textAnchor="middle" className="fill-green-600 text-xs font-semibold">
              SUCCESS PATH
            </text>
            <text x="750" y="650" textAnchor="middle" className="fill-red-600 text-xs font-semibold">
              ERROR PATHS
            </text>
            <text x="900" y="650" textAnchor="middle" className="fill-blue-600 text-xs font-semibold">
              DATA FLOW
            </text>
          </svg>
        </div>
        
        {/* Workflow Statistics Panel */}
        <AnimatePresence>
          {showStats && (
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="w-64 bg-blue-50 p-4 rounded-lg"
            >
              <h3 className="font-semibold text-blue-800 mb-3">Workflow Statistics</h3>
              <ul className="space-y-2 text-sm text-blue-700">
                <li>• Total Processing Agents: 3</li>
                <li>• Data Sources: 2</li>
                <li>• Output Nodes: SUCCESS PATH: 4</li>
                <li>• Decision Points: 2</li>
                <li>• Error Handling: Graceful Degradation</li>
                <li>• State Persistence: LangGraph Checkpointer</li>
                <li>• Monitoring: LangSmith Integration</li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Controls */}
      <div className="flex justify-center gap-4 mt-6">
        <button
          onClick={() => setShowStats(!showStats)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          {showStats ? 'Hide' : 'Show'} Statistics
        </button>
      </div>
    </div>
  );
};

export default AnimatedWorkflowDiagram;