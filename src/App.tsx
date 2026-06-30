import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { CyberGrid } from './components/CyberGrid';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Tools } from './pages/Tools';
import { Dashboard } from './pages/Dashboard';
import { PasswordAnalyzer } from './tools/PasswordAnalyzer';
import { MalwareDetector } from './tools/MalwareDetector';
import { PhishingDetector } from './tools/PhishingDetector';
import { PacketAnalyzer } from './tools/PacketAnalyzer';
import { FileEncryptor } from './tools/FileEncryptor';
import { FaShieldAlt, FaGithub, FaLinkedin, FaLock } from 'react-icons/fa';
import { AnimatePresence } from 'framer-motion';

const MainLayout: React.FC = () => {
  const { activeView, setActiveView } = useApp();

  const renderView = () => {
    switch (activeView) {
      case 'home':
        return <Home />;
      case 'tools':
        return <Tools />;
      case 'dashboard':
        return <Dashboard />;
      case 'pwd-analyzer':
        return <PasswordAnalyzer />;
      case 'malware-ml':
        return <MalwareDetector />;
      case 'phishing-detector':
        return <PhishingDetector />;
      case 'packet-analyzer':
        return <PacketAnalyzer />;
      case 'file-encryptor':
        return <FileEncryptor />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between text-gray-300 relative">
      {/* Sticky Navbar */}
      <Navbar />

      {/* Cyber Grid Particle Background */}
      <CyberGrid />

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col pt-6 px-4 sm:px-6 lg:px-8 relative z-10">
        <AnimatePresence mode="wait">
          {renderView()}
        </AnimatePresence>
      </main>

      {/* Sticky/Responsive Footer */}
      <footer className="border-t border-cyber-border bg-[#030610] py-8 z-10 font-mono-cyber text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          
          {/* Footer Logo */}
          <div className="flex items-center gap-2">
            <FaShieldAlt className="text-cyber-cyan text-lg" />
            <span className="font-bold text-white tracking-widest">
              NEXUS <span className="text-cyber-blue font-light">CYBERSECURITY</span>
            </span>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap justify-center gap-6 text-[10px] uppercase font-bold tracking-wider text-gray-500">
            <button onClick={() => setActiveView('home')} className="hover:text-cyber-cyan transition-colors">Home</button>
            <button onClick={() => setActiveView('tools')} className="hover:text-cyber-cyan transition-colors">Tools</button>
            <button onClick={() => setActiveView('dashboard')} className="hover:text-cyber-cyan transition-colors">Dashboard</button>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-cyber-cyan transition-colors">Documentation</a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-cyber-cyan transition-colors">Privacy Policy</a>
          </div>

          {/* Social icons */}
          <div className="flex gap-4 text-base text-gray-400">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="GitHub">
              <FaGithub />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="LinkedIn">
              <FaLinkedin />
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors" title="Secure Audit">
              <FaLock />
            </a>
          </div>
        </div>

        {/* copyright banner */}
        <div className="text-center text-gray-600 text-[10px] mt-6 border-t border-cyber-border border-opacity-30 pt-4 max-w-7xl mx-auto">
          © 2026 Nexus Cybersecurity Platform. All systems operational.
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
