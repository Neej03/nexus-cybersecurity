import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTerminal, FaCodeBranch, FaBookOpen, FaBrain, FaFingerprint, FaNetworkWired, FaKey, FaShieldAlt, FaRocket, FaLaptopCode, FaCloud } from 'react-icons/fa';
import { useApp } from '../context/AppContext';

export const Home: React.FC = () => {
  const { setActiveView } = useApp();
  const [faqActive, setFaqActive] = useState<number | null>(null);
  
  // Contact state
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactForm({ name: '', email: '', subject: '', message: '' });
    }, 4000);
  };

  const featureCards = [
    { icon: <FaBrain />, title: 'AI Threat Intel', desc: 'Predict and isolate advanced persistent threat vectors automatically.' },
    { icon: <FaFingerprint />, title: 'Machine Learning', desc: 'Neural static heuristics mapping malware structure families.' },
    { icon: <FaNetworkWired />, title: 'Real-time Intercepts', desc: 'Continuous Ethernet interface packet sniffing and headers logging.' },
    { icon: <FaKey />, title: 'Symmetric Crypts', desc: 'End-to-end client-side AES-GCM 256-bit secure key generation.' },
    { icon: <FaShieldAlt />, title: 'Security Auditing', desc: 'Thorough entropy scans checking character key space density.' },
    { icon: <FaRocket />, title: 'Ultra Fast Scans', desc: 'Optimized JS engines parsing payload logs asynchronously.' },
    { icon: <FaLaptopCode />, title: 'Cross-platform Ready', desc: 'Fully responsive glassmorphic SOC console design.' },
    { icon: <FaCloud />, title: 'Cloud Telemetry', desc: 'Modular microservice architecture built for enterprise scale.' }
  ];

  const testimonials = [
    { name: 'Dr. Evelyn Vance', role: 'Security Researcher', rating: 5, review: '"The client-side entropy and AES crypt suites are outstandingly quick. The user experience is state-of-the-art."', avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80' },
    { name: 'Kaelen Miller', role: 'Ethical Hacker', rating: 5, review: '"Having an interactive socket packet sniffer and ML analyzer in one dashboard is a game-changer for SOC analysts."', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' },
    { name: 'Marcus Vance', role: 'Senior SOC Analyst', rating: 5, review: '"Beautiful, futuristic aesthetic. The visual World Attack Map provides high quality intelligence telemetry."', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80' }
  ];

  const faqData = [
    { q: 'How does malware detection work?', a: 'Our ML tool processes static metadata characteristics (PE header size, imports list, API hook sequence, entropy level) and passes it to an embedded neural network vector model to output suspicious probabilities.' },
    { q: 'Is client-side file encryption secure?', a: 'Absolutely. It uses Web Crypto APIs. File contents are encrypted symmetrically using AES-256-GCM. The key never travels to a server—all processing happens locally in your sandbox.' },
    { q: 'Does phishing detection use AI?', a: 'Yes. The algorithm matches certificate trust signatures, registrar domain age parameters, and compares suspicious URL keyword ratios against common phishing vectors.' },
    { q: 'Can I analyze network packets live?', a: 'Yes. The sniffer hooks simulated packet feeds from your gateway sockets, filtering standard HTTP/HTTPS/UDP/TCP/ICMP frames and compiling traffic charts in real time.' },
    { q: 'Are my uploaded files stored on servers?', a: 'No files are ever uploaded or saved. All operations—including ML malware scanning, AES hashing, and encryption—are handled purely client-side within browser RAM.' }
  ];

  return (
    <div className="flex-1 w-full space-y-24 pb-16 z-10 relative">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 flex flex-col lg:flex-row items-center justify-between gap-12 min-h-[75vh]">
        {/* Hero Text */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 space-y-6 text-left max-w-xl"
        >
          <div className="inline-flex items-center gap-2 border border-[#00E5FF] border-opacity-30 px-3 py-1.5 rounded-full bg-cyber-blue bg-opacity-5 text-xs text-cyber-blue font-mono-cyber font-semibold tracking-wider">
            <FaTerminal /> AGENT CONSOLE v2.6 ACTIVE
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold font-mono-cyber tracking-tight text-white leading-tight">
            NEXUS <span className="text-cyber-cyan text-glow-cyan">CYBERSECURITY</span>
          </h1>

          <p className="text-gray-400 text-lg leading-relaxed">
            AI-Powered Security Suite for Password Analysis, Malware Detection, Phishing Detection, Network Monitoring, and File Encryption.
          </p>

          <div className="flex flex-wrap gap-4 font-mono-cyber text-xs">
            <button
              onClick={() => setActiveView('tools')}
              className="px-6 py-3.5 bg-cyber-cyan hover:bg-opacity-80 text-black font-bold uppercase rounded-xl shadow-neon-cyan transition-all"
            >
              Explore Audit Tools
            </button>
            
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3.5 border border-cyber-border rounded-xl hover:bg-cyber-darkGray text-white font-semibold transition-all flex items-center gap-1.5"
            >
              <FaCodeBranch /> GitHub
            </a>

            <button
              onClick={() => setActiveView('dashboard')}
              className="px-6 py-3.5 border border-cyber-blue text-cyber-blue rounded-xl hover:bg-cyber-blue hover:bg-opacity-10 transition-all flex items-center gap-1.5"
            >
              <FaBookOpen /> Command Dashboard
            </button>
          </div>
        </motion.div>

        {/* Hero Vector Graphic */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex-1 flex justify-center items-center relative w-full max-w-[480px]"
        >
          {/* Animated Glowing HUD Graphic */}
          <div className="w-80 h-80 relative flex items-center justify-center">
            {/* Outer spinning grid circles */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 25, ease: "linear" }}
              className="absolute w-full h-full border border-cyber-blue border-opacity-20 border-dashed rounded-full"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
              className="absolute w-[80%] h-[80%] border border-cyber-purple border-opacity-20 border-dashed rounded-full"
            />

            {/* Shield and Lock Floating Vector */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="z-10 bg-cyber-darkGray bg-opacity-70 border border-cyber-cyan p-8 rounded-full shadow-neon-cyan relative flex items-center justify-center"
            >
              <FaShieldAlt className="text-6xl text-cyber-cyan animate-pulse" />
              <FaKey className="absolute bottom-4 right-4 text-2xl text-cyber-purple animate-bounce" />
            </motion.div>

            {/* Orbiting Satellite Dots */}
            <div className="absolute w-[50%] h-[50%] animate-spin duration-5000">
              <span className="absolute top-0 left-0 w-3 h-3 bg-cyber-cyan rounded-full shadow-neon-cyan animate-ping" />
            </div>
            <div className="absolute w-[90%] h-[90%] animate-spin duration-7000">
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-cyber-blue rounded-full shadow-neon-blue animate-ping" />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-mono-cyber text-white">
            ENTERPRISE DEPLOYED CORE UTILITIES
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Harness modular algorithmic modules providing deep heuristics intelligence audit arrays.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-mono-cyber">
          {featureCards.map((feat, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -5, borderColor: '#00FFD1', boxShadow: '0 0 15px rgba(0, 255, 209, 0.2)' }}
              className="glass-panel p-5 rounded-2xl border border-cyber-border text-left space-y-3 cursor-pointer transition-all"
            >
              <div className="text-2xl text-cyber-cyan bg-cyber-darkGray p-3 border border-cyber-border rounded-xl inline-block">
                {feat.icon}
              </div>
              <h3 className="font-bold text-white text-sm">{feat.title}</h3>
              <p className="text-xs text-gray-400 leading-relaxed">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-mono-cyber text-white">
            OPERATIONAL FEEDBACK
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Read field audit diagnostics validated by verified operations staff.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono-cyber">
          {testimonials.map((test, idx) => (
            <div key={idx} className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-cyber-border text-left space-y-4">
              <p className="text-xs text-gray-300 italic leading-relaxed">{test.review}</p>
              
              <div className="flex items-center gap-3">
                <img src={test.avatar} alt={test.name} className="w-10 h-10 rounded-full object-cover border border-cyber-purple" />
                <div>
                  <h4 className="text-xs font-bold text-white">{test.name}</h4>
                  <p className="text-[10px] text-cyber-blue">{test.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-mono-cyber text-white">
            TECHNICAL DIRECTIVES FAQ
          </h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">
            Resolve common platform query directives.
          </p>
        </div>

        <div className="space-y-4 font-mono-cyber">
          {faqData.map((faq, idx) => {
            const isOpen = faqActive === idx;
            return (
              <div key={idx} className="border border-cyber-border rounded-xl overflow-hidden glass-panel">
                <button
                  onClick={() => setFaqActive(isOpen ? null : idx)}
                  className="w-full p-4 flex justify-between items-center text-left text-xs uppercase font-bold text-white hover:text-cyber-cyan transition-colors"
                >
                  <span>{faq.q}</span>
                  <span className="text-cyber-cyan">{isOpen ? '[-]' : '[+]'}</span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-cyber-border bg-[#030610] bg-opacity-40 p-4 text-xs text-gray-400 leading-relaxed"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold font-mono-cyber text-white">
            ESTABLISH SECURE LINK
          </h2>
          <p className="text-gray-500 text-sm">
            Transmit telemetry packets directly to operations headquarters.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
          {contactSubmitted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#050816] bg-opacity-95 flex flex-col items-center justify-center font-mono-cyber text-center z-10 p-4"
            >
              <FaShieldAlt className="text-5xl text-cyber-cyan animate-pulse mb-4" />
              <h3 className="text-lg font-bold text-white">TELEMETRY PACKET TRANSMITTED</h3>
              <p className="text-xs text-gray-400 mt-1">Status: Encoded & Routing (Hash cleared)</p>
            </motion.div>
          )}

          <form onSubmit={handleContactSubmit} className="space-y-4 font-mono-cyber text-xs text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-400 mb-1.5 uppercase">Agent Identifier Name</label>
                <input
                  type="text"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="e.g. Operator Alpha"
                  className="w-full bg-[#030610] border border-cyber-border rounded-lg p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1.5 uppercase">Comms Email Address</label>
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="name@nexus.cyber"
                  className="w-full bg-[#030610] border border-cyber-border rounded-lg p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 mb-1.5 uppercase">Transmission Subject</label>
              <input
                type="text"
                required
                value={contactForm.subject}
                onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                placeholder="Secure audit payload query..."
                className="w-full bg-[#030610] border border-cyber-border rounded-lg p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1.5 uppercase">Payload Message Details</label>
              <textarea
                required
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Begin transmission payload..."
                className="w-full bg-[#030610] border border-cyber-border rounded-lg p-2.5 text-white focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-cyber-cyan hover:bg-opacity-80 text-black font-bold uppercase rounded-lg shadow-neon-cyan transition-all"
            >
              TRANSMIT PACKET
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
