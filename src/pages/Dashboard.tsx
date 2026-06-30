import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaShieldAlt, FaFileMedical, FaKey, FaGlobe, FaNetworkWired, FaTools, FaTrash, FaUserLock, FaHdd } from 'react-icons/fa';
import { useApp } from '../context/AppContext';
import { AttackMap } from '../components/AttackMap';
import { Line, Bar } from 'react-chartjs-2';

// Count-up helper component
const AnimatedCounter: React.FC<{ value: number; duration?: number }> = ({ value, duration = 1.5 }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;

    const totalMiliseconds = duration * 1000;
    const incrementTime = Math.abs(Math.floor(totalMiliseconds / end));
    
    // Cap step increment to avoid browser locks for huge numbers
    const step = Math.max(1, Math.floor(end / 100));

    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, Math.max(10, incrementTime));

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{count.toLocaleString()}</span>;
};

export const Dashboard: React.FC = () => {
  const { scanHistory, clearHistory, user, addNotification } = useApp();

  // Dynamic statistics
  const [stats, setStats] = useState({
    threatsBlocked: 14842,
    filesScanned: 98241,
    passwordChecks: 5234,
    phishingAnalyzed: 3110,
    packetsCaptured: 1245690
  });

  // Slowly tick up stats during session
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        threatsBlocked: prev.threatsBlocked + Math.floor(Math.random() * 2),
        filesScanned: prev.filesScanned + Math.floor(Math.random() * 3),
        passwordChecks: prev.passwordChecks + Math.floor(Math.random() * 1),
        phishingAnalyzed: prev.phishingAnalyzed + Math.floor(Math.random() * 1),
        packetsCaptured: prev.packetsCaptured + Math.floor(Math.random() * 150) + 20
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleAdminAction = (actionName: string) => {
    addNotification('success', 'Admin Command Verified', `Executed console override: ${actionName}`);
  };

  const statCards = [
    { label: 'Threats Blocked', value: stats.threatsBlocked, icon: <FaShieldAlt className="text-red-400 text-2xl" />, border: 'border-red-900 bg-red-950 bg-opacity-5' },
    { label: 'Files Scanned', value: stats.filesScanned, icon: <FaFileMedical className="text-cyber-cyan text-2xl" />, border: 'border-emerald-900 bg-emerald-950 bg-opacity-5' },
    { label: 'Password Checks', value: stats.passwordChecks, icon: <FaKey className="text-amber-400 text-2xl" />, border: 'border-amber-900 bg-amber-950 bg-opacity-5' },
    { label: 'Phishing URLs Analyzed', value: stats.phishingAnalyzed, icon: <FaGlobe className="text-cyber-blue text-2xl" />, border: 'border-cyan-900 bg-cyan-950 bg-opacity-5' },
    { label: 'Network Packets Captured', value: stats.packetsCaptured, icon: <FaNetworkWired className="text-cyber-purple text-2xl" />, border: 'border-purple-900 bg-purple-950 bg-opacity-5' }
  ];

  // Chart: Threat Trends over hours
  const getThreatTrendsData = () => {
    return {
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
      datasets: [
        {
          label: 'Hourly Attacks Blocked',
          data: [1420, 1890, 2400, 3100, 2800, 3900],
          borderColor: '#00E5FF',
          backgroundColor: 'rgba(0, 229, 255, 0.05)',
          fill: true,
          tension: 0.3
        }
      ]
    };
  };

  // Chart: Attack Sources geography
  const getAttackSourcesData = () => {
    return {
      labels: ['Russia', 'United States', 'China', 'Germany', 'Brazil'],
      datasets: [
        {
          label: 'Traffic Origin Weight',
          data: [820, 560, 490, 320, 210],
          backgroundColor: ['rgba(255, 0, 85, 0.6)', 'rgba(0, 229, 255, 0.6)', 'rgba(123, 97, 255, 0.6)', 'rgba(0, 255, 209, 0.6)', 'rgba(245, 158, 11, 0.6)'],
          borderWidth: 0
        }
      ]
    };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex-1 max-w-7xl mx-auto w-full p-4 space-y-8 z-10"
    >
      {/* Dashboard Title */}
      <div className="flex justify-between items-center border-b border-cyber-border pb-4">
        <div>
          <h2 className="text-3xl font-bold font-mono-cyber text-glow-blue text-cyber-blue">
            SECURITY OPERATIONS CENTER (SOC)
          </h2>
          <p className="text-gray-400 text-sm">
            Live telemetry, attack logs, and core firewall statistics.
          </p>
        </div>
        <div className="text-right font-mono-cyber text-xs border border-cyber-border bg-cyber-darkGray px-3 py-1.5 rounded-lg text-gray-400">
          STATUS: <span className="text-cyber-cyan font-bold">ONLINE</span> | ACCESS: <span className="text-cyber-purple font-bold">{user.role}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 font-mono-cyber">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            className={`p-4 rounded-xl border flex flex-col justify-between h-28 glass-panel hover:border-cyber-cyan transition-all duration-300 ${card.border}`}
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">{card.label}</span>
              {card.icon}
            </div>
            <div className="text-2xl font-bold text-white text-glow-blue">
              <AnimatedCounter value={card.value} />
            </div>
          </div>
        ))}
      </div>

      {/* Global Map Feed */}
      <AttackMap />

      {/* Admin Panel (Privileged views) */}
      {user.role === 'Admin' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel border border-[#7B61FF] p-6 rounded-2xl font-mono-cyber space-y-4"
        >
          <div className="flex justify-between items-center border-b border-cyber-border pb-2">
            <h3 className="text-sm font-bold text-cyber-purple uppercase tracking-widest flex items-center gap-2">
              <FaUserLock /> PRIVILEGED ADMIN OPERATIONS CONTROL
            </h3>
            <span className="bg-[#7B61FF] text-black text-[9px] font-bold px-2 py-0.5 rounded">SUDO ACTIVE</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => handleAdminAction('FLUSH FIREWALL CACHE')}
              className="py-3 border border-red-900 bg-red-950 bg-opacity-20 text-red-400 hover:bg-red-900 hover:text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <FaTrash /> FLUSH FIREWALL CACHE
            </button>
            <button
              onClick={() => handleAdminAction('BACKUP SECURITY ARCHIVES')}
              className="py-3 border border-cyber-border bg-cyber-darkGray text-white hover:bg-white hover:text-black rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <FaHdd /> BACKUP SECURITY ARCHIVES
            </button>
            <button
              onClick={() => handleAdminAction('UPDATE THREAT INTEL DATABASE')}
              className="py-3 border border-cyber-cyan bg-cyan-950 bg-opacity-20 text-cyber-cyan hover:bg-cyber-cyan hover:text-black rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <FaShieldAlt /> SYNC THREAT DICTIONARIES
            </button>
          </div>
        </motion.div>
      )}

      {/* Analytics Charts & Scan Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono-cyber">
        {/* Threat Trend Chart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <h3 className="text-sm font-bold text-cyber-blue uppercase tracking-wider mb-4 flex items-center gap-2">
            <FaNetworkWired /> Threat Vector Intensity (Daily)
          </h3>
          <div className="h-64">
            <Line
              data={getThreatTrendsData()}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.4)', font: { family: 'Share Tech Mono' } } },
                  y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { family: 'Share Tech Mono' } } }
                }
              }}
            />
          </div>
        </div>

        {/* Origin breakdown chart */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <h3 className="text-sm font-bold text-cyber-purple uppercase tracking-wider mb-4 flex items-center gap-2">
            <FaGlobe /> Attack Origin Ratios
          </h3>
          <div className="h-64">
            <Bar
              data={getAttackSourcesData()}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.4)', font: { family: 'Share Tech Mono' } } },
                  y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.4)', font: { family: 'Share Tech Mono' } } }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Recent Scan History */}
      <div className="glass-panel p-6 rounded-2xl font-mono-cyber text-xs">
        <div className="flex justify-between items-center border-b border-cyber-border pb-3 mb-4">
          <h3 className="text-sm font-bold text-cyber-cyan uppercase tracking-wider flex items-center gap-2">
            <FaTools /> SECURE SCAN LOGS HISTORY
          </h3>
          <button
            onClick={clearHistory}
            className="text-[10px] text-red-400 border border-red-900 px-2 py-1 rounded hover:bg-red-950 hover:bg-opacity-40 transition-colors"
          >
            CLEAR LOGS
          </button>
        </div>

        <div className="overflow-x-auto border border-cyber-border rounded-xl bg-cyber-bg max-h-60">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-[#070b1e] border-b border-cyber-border text-cyber-cyan font-bold uppercase text-[10px]">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">Tool Domain</th>
                <th className="p-3">Target Payload</th>
                <th className="p-3">Audit Details</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyber-border">
              {scanHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-600">
                    Audit log queue is empty.
                  </td>
                </tr>
              ) : (
                scanHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-cyber-darkGray hover:bg-opacity-20 text-gray-300">
                    <td className="p-3 text-gray-500">{item.timestamp}</td>
                    <td className="p-3 font-bold text-cyber-purple">{item.tool}</td>
                    <td className="p-3 truncate max-w-[150px]">{item.target}</td>
                    <td className="p-3 truncate max-w-[200px]">{item.result}</td>
                    <td className="p-3 text-center">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        item.status === 'Safe' || item.status === 'Success'
                          ? 'border-emerald-800 bg-emerald-950 text-emerald-400'
                          : item.status === 'Warning' || item.status === 'Suspicious'
                          ? 'border-amber-800 bg-amber-950 text-amber-400'
                          : 'border-red-800 bg-red-950 text-red-400'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};
