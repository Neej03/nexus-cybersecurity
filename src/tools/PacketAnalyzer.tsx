import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlay, FaPause, FaFilter, FaListUl, FaSearchPlus, FaTimes, FaRegBookmark, FaBookmark } from 'react-icons/fa';
import { generatePacket } from '../utils/packetGenerator';
import type { NetworkPacket } from '../utils/packetGenerator';
import { useApp } from '../context/AppContext';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const PacketAnalyzer: React.FC = () => {
  const { toggleBookmark, bookmarks, addNotification } = useApp();
  const [packets, setPackets] = useState<NetworkPacket[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [filter, setFilter] = useState<string>('ALL');
  const [selectedPacket, setSelectedPacket] = useState<NetworkPacket | null>(null);
  
  // Real-time Traffic stats
  const [trafficTimeline, setTrafficTimeline] = useState<number[]>([12, 19, 3, 5, 2, 3, 10, 15, 8, 12]);
  const [timelineLabels, setTimelineLabels] = useState<string[]>([]);
  
  const isBookmarked = bookmarks.includes('packet-analyzer');
  const captureIntervalRef = useRef<any>(null);

  // Initialize labels
  useEffect(() => {
    const labels = [];
    for (let i = 9; i >= 0; i--) {
      const d = new Date(Date.now() - i * 3000);
      labels.push(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`);
    }
    setTimelineLabels(labels);
    
    // Seed some initial packets
    const seeds = Array.from({ length: 15 }, () => generatePacket());
    setPackets(seeds);
  }, []);

  // Handle Capture Loop
  useEffect(() => {
    if (isCapturing) {
      captureIntervalRef.current = setInterval(() => {
        const newPacket = generatePacket();
        setPackets(prev => [newPacket, ...prev].slice(0, 100)); // Cap at 100
        
        // Append traffic stats
        setTrafficTimeline(prev => [...prev.slice(1), Math.floor(Math.random() * 20) + 5]);
        const d = new Date();
        const timeLabel = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
        setTimelineLabels(prev => [...prev.slice(1), timeLabel]);

        // Dynamic alert notification on block
        if (newPacket.status === 'Blocked') {
          addNotification('danger', 'Malicious Packet Intercepted', `Blocked connection vector from ${newPacket.source} targeting port ${newPacket.port}.`);
        }
      }, 1000);
    } else {
      if (captureIntervalRef.current) {
        clearInterval(captureIntervalRef.current);
      }
    }

    return () => {
      if (captureIntervalRef.current) clearInterval(captureIntervalRef.current);
    };
  }, [isCapturing]);

  const toggleCapture = () => {
    setIsCapturing(!isCapturing);
    addNotification('info', isCapturing ? 'Capture Stopped' : 'Capture Started', isCapturing ? 'Stopped listening on interface eth0.' : 'Monitoring socket streams on network interface eth0.');
  };

  const clearPackets = () => {
    setPackets([]);
  };

  // Filtered Packet List
  const filteredPackets = packets.filter(p => {
    if (filter === 'ALL') return true;
    return p.protocol === filter;
  });

  // Analytics Helpers
  const getProtocolCounts = () => {
    const counts = { TCP: 0, UDP: 0, HTTP: 0, HTTPS: 0, ICMP: 0 };
    packets.forEach(p => {
      if (p.protocol in counts) {
        counts[p.protocol]++;
      }
    });
    return counts;
  };

  const getTopTalkers = () => {
    const ips: Record<string, number> = {};
    packets.forEach(p => {
      ips[p.source] = (ips[p.source] || 0) + 1;
    });
    
    // Sort and return top 5
    return Object.entries(ips)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  };

  // Chart: Protocol Distribution
  const getProtocolChartData = () => {
    const counts = getProtocolCounts();
    return {
      labels: ['TCP', 'UDP', 'HTTP', 'HTTPS', 'ICMP'],
      datasets: [
        {
          data: [counts.TCP, counts.UDP, counts.HTTP, counts.HTTPS, counts.ICMP],
          backgroundColor: ['#7B61FF', '#00E5FF', '#00FFD1', '#EF4444', '#F59E0B'],
          borderColor: 'rgba(5, 8, 22, 0.8)',
          borderWidth: 2
        }
      ]
    };
  };

  // Chart: Traffic Timeline (Line)
  const getTrafficChartData = () => {
    return {
      labels: timelineLabels,
      datasets: [
        {
          fill: true,
          label: 'Packets / Sec',
          data: trafficTimeline,
          borderColor: '#00E5FF',
          backgroundColor: 'rgba(0, 229, 255, 0.08)',
          tension: 0.4,
          pointRadius: 1.5
        }
      ]
    };
  };

  // Chart: Top Talkers (Bar)
  const getTalkersChartData = () => {
    const talkers = getTopTalkers();
    return {
      labels: talkers.map(t => t[0]),
      datasets: [
        {
          label: 'Frames Exchanged',
          data: talkers.map(t => t[1]),
          backgroundColor: 'rgba(123, 97, 255, 0.5)',
          borderColor: '#7B61FF',
          borderWidth: 1.5
        }
      ]
    };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex-1 max-w-6xl mx-auto w-full p-4 space-y-6 z-10"
    >
      <div className="flex justify-between items-center border-b border-cyber-border pb-4">
        <div>
          <h2 className="text-3xl font-bold font-mono-cyber text-glow-blue text-cyber-blue">
            LIVE SOCKET PACKET SNIFFER
          </h2>
          <p className="text-gray-400 text-sm">
            Monitor real-time interface frames, analyze handshake payloads, and audit IP headers dynamically.
          </p>
        </div>
        <button
          onClick={() => toggleBookmark('packet-analyzer')}
          className="text-xl p-2 border border-cyber-border rounded-lg bg-cyber-darkGray hover:bg-[#00E5FF] hover:bg-opacity-10 transition-all text-cyber-blue"
        >
          {isBookmarked ? <FaBookmark /> : <FaRegBookmark />}
        </button>
      </div>

      {/* Control Panel Bar */}
      <div className="glass-panel p-4 rounded-xl flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={toggleCapture}
            className={`px-5 py-2.5 rounded-lg font-mono-cyber font-bold flex items-center gap-2 transition-all ${
              isCapturing
                ? 'bg-amber-500 hover:bg-amber-600 text-black shadow-md shadow-amber-900'
                : 'bg-cyber-cyan hover:bg-opacity-80 text-black shadow-neon-cyan'
            }`}
          >
            {isCapturing ? <FaPause /> : <FaPlay />}
            {isCapturing ? 'HALT CAPTURE' : 'START INTERFACING'}
          </button>

          <button
            onClick={clearPackets}
            className="px-4 py-2.5 border border-cyber-border rounded-lg text-gray-300 hover:bg-cyber-darkGray font-mono-cyber text-xs transition-colors"
          >
            FLUSH STREAM
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500 font-mono-cyber flex items-center gap-1.5 mr-2">
            <FaFilter /> FILTER RULE:
          </span>
          {['ALL', 'TCP', 'UDP', 'HTTP', 'HTTPS', 'ICMP'].map((proto) => (
            <button
              key={proto}
              onClick={() => setFilter(proto)}
              className={`px-3 py-1.5 border rounded-md font-mono-cyber text-xs transition-all ${
                filter === proto
                  ? 'border-cyber-blue bg-cyber-blue bg-opacity-20 text-cyber-blue font-bold shadow-sm shadow-cyan-950'
                  : 'border-cyber-border text-gray-400 hover:bg-cyber-darkGray'
              }`}
            >
              {proto}
            </button>
          ))}
        </div>
      </div>

      {/* Live Stream Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table Column */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-4 flex flex-col h-[480px]">
          <h3 className="text-xs font-bold text-gray-400 tracking-wider font-mono-cyber uppercase mb-3 flex items-center gap-2">
            <FaListUl /> Captured Frames Buffer ({filteredPackets.length} listed)
          </h3>
          <div className="flex-1 overflow-auto border border-cyber-border rounded-xl bg-cyber-bg">
            <table className="w-full text-left font-mono-cyber text-xs">
              <thead className="sticky top-0 bg-[#070b1e] border-b border-cyber-border text-cyber-cyan uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3">Time</th>
                  <th className="p-3">Src IP</th>
                  <th className="p-3">Dst IP</th>
                  <th className="p-3">Proto</th>
                  <th className="p-3 text-right">Port</th>
                  <th className="p-3 text-right">Size</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border">
                {filteredPackets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-600">
                      No network activity packets in queue. Click "Start Interfacing" to capture frames.
                    </td>
                  </tr>
                ) : (
                  filteredPackets.map((p) => (
                    <tr
                      key={p.id}
                      className={`hover:bg-cyber-darkGray hover:bg-opacity-40 cursor-pointer transition-colors ${
                        p.status === 'Blocked'
                          ? 'text-red-400 bg-red-950 bg-opacity-10'
                          : p.status === 'Flagged'
                          ? 'text-amber-400 bg-amber-950 bg-opacity-10'
                          : 'text-gray-300'
                      }`}
                      onClick={() => setSelectedPacket(p)}
                    >
                      <td className="p-3">{p.time}</td>
                      <td className="p-3 truncate max-w-[95px]" title={p.source}>{p.source}</td>
                      <td className="p-3 truncate max-w-[95px]" title={p.destination}>{p.destination}</td>
                      <td className="p-3 font-bold text-cyber-purple">{p.protocol}</td>
                      <td className="p-3 text-right">{p.port || '-'}</td>
                      <td className="p-3 text-right text-gray-400">{p.size} B</td>
                      <td className="p-3 text-center">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                          p.status === 'Blocked'
                            ? 'border-red-800 bg-red-950 bg-opacity-30'
                            : p.status === 'Flagged'
                            ? 'border-amber-800 bg-amber-950 bg-opacity-30'
                            : 'border-emerald-800 bg-emerald-950 bg-opacity-30 text-emerald-400'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPacket(p);
                          }}
                          className="p-1 text-cyber-blue hover:text-cyber-cyan transition-colors"
                        >
                          <FaSearchPlus />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts Column */}
        <div className="space-y-6 flex flex-col justify-between h-[480px]">
          {/* Traffic Line Chart */}
          <div className="glass-panel p-4 rounded-xl flex-1 flex flex-col justify-between">
            <h4 className="text-[10px] font-bold text-gray-400 tracking-wider font-mono-cyber uppercase mb-1">
              BANDWIDTH INTENSITY (PACKETS/S)
            </h4>
            <div className="h-28">
              <Line
                data={getTrafficChartData()}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { display: false },
                    y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 8, family: 'Share Tech Mono' } } }
                  }
                }}
              />
            </div>
          </div>

          {/* Protocols Doughnut */}
          <div className="glass-panel p-4 rounded-xl flex-1 flex flex-col justify-between">
            <h4 className="text-[10px] font-bold text-gray-400 tracking-wider font-mono-cyber uppercase mb-1">
              PROTOCOL FREQUENCY BREAKDOWN
            </h4>
            <div className="h-28 w-full flex items-center justify-center">
              <Doughnut
                data={getProtocolChartData()}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                      labels: { color: 'rgba(255, 255, 255, 0.6)', font: { size: 8, family: 'Share Tech Mono' } }
                    }
                  }
                }}
              />
            </div>
          </div>

          {/* Top Talkers Bar */}
          <div className="glass-panel p-4 rounded-xl flex-1 flex flex-col justify-between">
            <h4 className="text-[10px] font-bold text-gray-400 tracking-wider font-mono-cyber uppercase mb-1">
              TOP TRAFFIC SOURCES (TALKERS)
            </h4>
            <div className="h-28">
              <Bar
                data={getTalkersChartData()}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 7, family: 'Share Tech Mono' } } },
                    y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 8, family: 'Share Tech Mono' } } }
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Packet Inspection Modal overlay */}
      <AnimatePresence>
        {selectedPacket && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#030610] bg-opacity-80 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="glass-panel border border-cyber-blue rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-4 border-b border-cyber-border bg-[#070b1e] flex justify-between items-center">
                <div className="font-mono-cyber">
                  <h4 className="text-cyber-blue font-bold text-sm tracking-wide">
                    FRAME ANALYSIS CORE #{selectedPacket.id}
                  </h4>
                  <p className="text-[10px] text-gray-400">Timestamp: {selectedPacket.time}</p>
                </div>
                <button
                  onClick={() => setSelectedPacket(null)}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto space-y-5 font-mono-cyber text-xs text-gray-300">
                {/* Protocol Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-cyber-darkGray bg-opacity-30 p-3 rounded-lg border border-cyber-border">
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase">Protocol</span>
                    <span className="text-white font-bold">{selectedPacket.protocol}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase">Target Port</span>
                    <span className="text-white font-bold">{selectedPacket.port || '-'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase">Frame Size</span>
                    <span className="text-white font-bold">{selectedPacket.size} Bytes</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-500 block uppercase">Verdict</span>
                    <span className={`font-bold ${
                      selectedPacket.status === 'Blocked' ? 'text-red-400' : selectedPacket.status === 'Flagged' ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {selectedPacket.status}
                    </span>
                  </div>
                </div>

                {/* Routing headers */}
                <div className="space-y-2">
                  <h5 className="font-bold text-gray-400 border-b border-cyber-border pb-1">LAYER 3 HEADER (IP ADDRESSING)</h5>
                  <p>Source IP Address: <span className="text-white">{selectedPacket.source}</span></p>
                  <p>Destination IP Address: <span className="text-white">{selectedPacket.destination}</span></p>
                  <p>Payload Information: <span className="text-cyber-cyan font-bold">{selectedPacket.info}</span></p>
                </div>

                {/* Hex dump view */}
                <div className="space-y-2">
                  <h5 className="font-bold text-gray-400 border-b border-cyber-border pb-1">SOCKET PAYLOAD DUMP (HEX / ASCII)</h5>
                  <pre className="p-3 bg-[#030610] border border-cyber-border rounded-lg text-emerald-500 overflow-x-auto text-[10px] leading-relaxed select-text">
                    {selectedPacket.hex}
                  </pre>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
