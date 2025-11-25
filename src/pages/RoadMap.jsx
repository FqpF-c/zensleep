import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const RoadMap = () => {
  const [nodes, setNodes] = useState([]);

  useEffect(() => {
    const generatedNodes = [];
    const levels = 5;
    const nodesPerLevel = [1, 2, 3, 4, 3];
    
    let nodeId = 0;
    const containerWidth = 1000;
    for (let level = 0; level < levels; level++) {
      const count = nodesPerLevel[level];
      const yPos = 100 + level * 120;
      
      for (let i = 0; i < count; i++) {
        const xPos = (containerWidth / (count + 1)) * (i + 1);
        generatedNodes.push({
          id: nodeId++,
          x: xPos,
          y: yPos,
          level,
          index: i,
          title: `Sleep Goal ${nodeId}`,
        });
      }
    }

    setNodes(generatedNodes);
  }, []);

  const getConnections = () => {
    const connections = [];
    nodes.forEach((node) => {
      if (node.level < 4) {
        const nextLevelNodes = nodes.filter(n => n.level === node.level + 1);
        nextLevelNodes.forEach((nextNode) => {
          connections.push({ from: node, to: nextNode });
        });
      }
    });
    return connections;
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Dark starry background */}
      <div className="fixed inset-0 bg-gradient-to-b from-gray-900 via-slate-900 to-black -z-10" />
      {/* Subtle animated gradient orbs */}
      <div className="fixed top-20 left-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse -z-10" />
      <div className="fixed bottom-20 right-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl animate-pulse -z-10" style={{ animationDelay: '2s' }} />
      {/* Grid pattern */}
      <div className="fixed inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30 -z-10" />
      
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
        </defs>

        {getConnections().map((conn, index) => (
          <g key={index}>
            <line
              x1={conn.from.x}
              y1={conn.from.y}
              x2={conn.to.x}
              y2={conn.to.y}
              stroke="url(#lineGradient)"
              strokeWidth="2"
              opacity="0.5"
            />
          </g>
        ))}
      </svg>

      <div className="container mx-auto px-4 pt-40 pb-16 relative">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 bg-slate-800/90 backdrop-blur-sm rounded-3xl border border-slate-700/50 p-6 shadow-2xl"
        >
          <h1 className="text-5xl font-bold text-white mb-4">Sleep Road Map</h1>
          <p className="text-xl text-white/70 mb-4">Your personalized sleep improvement journey</p>
          <div className="inline-block px-6 py-2 bg-yellow-500/20 border border-yellow-500/50 rounded-full">
            <span className="text-yellow-300 font-semibold">🚧 Work in Progress</span>
          </div>
          <p className="text-white/60 mt-4">
            This feature is currently under development. The interactive sleep pathway will allow you to customize your sleep goals and track your progress through personalized milestones.
          </p>
        </motion.div>

        <div className="relative bg-slate-800/60 backdrop-blur-sm rounded-3xl border border-slate-700/40 p-8" style={{ height: '700px' }}>
          {nodes.map((node, index) => (
            <motion.div
              key={node.id}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: index * 0.02 }}
              whileHover={{ scale: 1.1 }}
              style={{
                position: 'absolute',
                left: `${(node.x / 1000) * 100}%`,
                top: `${(node.y / 600) * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="cursor-pointer"
            >
              <div className="relative group">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center border-4 border-white/30 shadow-lg transition-shadow hover:shadow-purple-500/50">
                  <span className="text-white font-bold text-xl">{node.id + 1}</span>
                </div>
                
                <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-black/90 backdrop-blur-sm px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <span className="text-white text-sm font-medium">{node.title}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="mt-12 bg-slate-800/90 backdrop-blur-sm rounded-3xl border border-slate-700/50 p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-white mb-4">Coming Soon</h2>
          <ul className="space-y-3 text-white/70">
            <li className="flex items-start gap-3">
              <span className="text-purple-400">✨</span>
              <span>Interactive node customization - Set your own sleep goals</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400">✨</span>
              <span>Progress tracking - Visualize your journey through each milestone</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400">✨</span>
              <span>Branching paths - Choose different routes based on your lifestyle</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400">✨</span>
              <span>Achievement system - Unlock rewards as you improve</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-purple-400">✨</span>
              <span>AI-powered recommendations at each node</span>
            </li>
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default RoadMap;
