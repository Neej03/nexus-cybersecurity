import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaLock, FaVirus, FaFish, FaNetworkWired, FaKey, FaSearch, FaBookmark, FaRegBookmark } from 'react-icons/fa';
import { useApp } from '../context/AppContext';

interface ToolCard {
  id: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
  view: string;
  tags: string[];
}

export const Tools: React.FC = () => {
  const { bookmarks, toggleBookmark, setActiveView } = useApp();
  const [search, setSearch] = useState('');

  const toolCards: ToolCard[] = [
    {
      id: 'pwd-analyzer',
      icon: <FaLock className="text-3xl text-cyber-blue" />,
      title: 'Password Strength Analyzer',
      desc: 'Verify entropy depth, calculate complexity weights, estimate crack times, and run dictionary audits.',
      view: 'pwd-analyzer',
      tags: ['Entropy', 'Complexity', 'Symmetric']
    },
    {
      id: 'malware-ml',
      icon: <FaVirus className="text-3xl text-[#FF0055]" />,
      title: 'Machine Learning Malware Classifier',
      desc: 'Static heuristic parsing evaluating structural anomaly vectors to diagnose malware family signatures.',
      view: 'malware-ml',
      tags: ['Neural Net', 'PE Parser', 'Diagnostics']
    },
    {
      id: 'phishing-detector',
      icon: <FaFish className="text-3xl text-cyber-cyan" />,
      title: 'AI Phishing Website Radar',
      desc: 'Audit SSL status flags, resolve domain registration age, inspect URLs, and calculate reputation indexes.',
      view: 'phishing-detector',
      tags: ['DNS Resolve', 'Reputation', 'Heuristics']
    },
    {
      id: 'packet-analyzer',
      icon: <FaNetworkWired className="text-3xl text-cyber-purple" />,
      title: 'Live Socket Packet Sniffer',
      desc: 'Monitor real-time interface streams, filter frame flags, map bandwidth stats, and inspect byte dumps.',
      view: 'packet-analyzer',
      tags: ['Socket sniffer', 'Wireshark', 'TCP/IP']
    },
    {
      id: 'file-encryptor',
      icon: <FaKey className="text-3xl text-emerald-400" />,
      title: 'Symmetric Crypto Crypt',
      desc: 'Encrypt local documents client-side using AES-GCM 256-bit keys and compute block hashes.',
      view: 'file-encryptor',
      tags: ['AES-GCM', 'SHA-256', 'Web Crypto']
    }
  ];

  const filteredTools = toolCards.filter(tool => 
    tool.title.toLowerCase().includes(search.toLowerCase()) || 
    tool.desc.toLowerCase().includes(search.toLowerCase()) ||
    tool.tags.some(tag => tag.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex-1 max-w-7xl mx-auto w-full p-4 space-y-8 z-10"
    >
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-cyber-border pb-6 gap-4">
        <div>
          <h2 className="text-3xl font-bold font-mono-cyber text-glow-blue text-cyber-blue">
            CYBER SECURITY WORKBENCH
          </h2>
          <p className="text-gray-400 text-sm">
            Deploy advanced algorithmic diagnostics models to evaluate, audit, and intercept security vectors.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tools & signatures..."
            className="w-full bg-[#030610] border border-cyber-border rounded-xl px-4 py-2.5 pl-10 text-white font-mono-cyber text-xs focus:outline-none focus:border-cyber-cyan"
          />
          <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
        </div>
      </div>

      {/* Grid of Tools */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-mono-cyber">
        {filteredTools.length === 0 ? (
          <div className="col-span-full text-center text-gray-500 py-12">
            No tools matched your search query.
          </div>
        ) : (
          filteredTools.map((tool) => {
            const isFav = bookmarks.includes(tool.id);
            return (
              <motion.div
                key={tool.id}
                whileHover={{ y: -6, borderColor: '#00E5FF', boxShadow: '0 0 15px rgba(0, 229, 255, 0.15)' }}
                className="glass-panel p-6 rounded-2xl border border-cyber-border text-left flex flex-col justify-between h-[230px] cursor-pointer transition-all relative group"
                onClick={() => setActiveView(tool.view)}
              >
                {/* Favorite Bookmark Pin */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBookmark(tool.id);
                  }}
                  className="absolute right-4 top-4 p-1.5 border border-cyber-border rounded bg-cyber-darkGray text-gray-400 hover:text-cyber-cyan transition-colors"
                >
                  {isFav ? <FaBookmark className="text-cyber-cyan" /> : <FaRegBookmark />}
                </button>

                <div className="space-y-3">
                  <div className="bg-cyber-darkGray p-2.5 rounded-xl border border-cyber-border inline-block">
                    {tool.icon}
                  </div>
                  <h3 className="font-bold text-white text-base leading-tight group-hover:text-cyber-cyan transition-colors">
                    {tool.title}
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">
                    {tool.desc}
                  </p>
                </div>

                {/* Tags */}
                <div className="flex gap-1.5 flex-wrap pt-2">
                  {tool.tags.map((tag) => (
                    <span 
                      key={tag} 
                      className="text-[8px] uppercase tracking-wider bg-cyber-blue bg-opacity-5 text-cyber-blue px-2 py-0.5 border border-cyber-border border-opacity-30 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};
