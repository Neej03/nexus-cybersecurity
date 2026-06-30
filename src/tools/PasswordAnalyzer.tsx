import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaLock, FaUnlock, FaShieldAlt, FaLightbulb, FaInfoCircle, FaRegBookmark, FaBookmark } from 'react-icons/fa';
import { useApp } from '../context/AppContext';

// Simple list of commonly hacked/weak passwords
const COMMON_PASSWORDS = [
  '123456', 'password', '123456789', '12345', '12345678', 'qwerty',
  '111111', 'letmein1', 'password123', 'admin', 'welcome', 'security'
];

export const PasswordAnalyzer: React.FC = () => {
  const { toggleBookmark, bookmarks, addScanRecord, addNotification } = useApp();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [entropy, setEntropy] = useState(0);
  const [crackTime, setCrackTime] = useState('');
  const [feedback, setFeedback] = useState<string[]>([]);
  const [score, setScore] = useState(0); // 0 to 100
  const isBookmarked = bookmarks.includes('pwd-analyzer');

  useEffect(() => {
    analyzePassword(password);
  }, [password]);

  const analyzePassword = (pwd: string) => {
    if (!pwd) {
      setEntropy(0);
      setCrackTime('0 seconds');
      setFeedback(['Please enter a password to analyze.']);
      setScore(0);
      return;
    }

    let poolSize = 0;
    const requirements = {
      lower: /[a-z]/.test(pwd),
      upper: /[A-Z]/.test(pwd),
      numbers: /[0-9]/.test(pwd),
      symbols: /[^a-zA-Z0-9]/.test(pwd),
    };

    if (requirements.lower) poolSize += 26;
    if (requirements.upper) poolSize += 26;
    if (requirements.numbers) poolSize += 10;
    if (requirements.symbols) poolSize += 33; // standard keyboard symbols

    // Entropy formula: E = L * log2(R)
    const ent = pwd.length * Math.log2(poolSize || 1);
    setEntropy(Math.round(ent * 10) / 10);

    // Calculate score (0-100) based on entropy
    // ~80+ bits entropy is considered cryptographically strong
    let calcScore = Math.min(100, Math.round((ent / 80) * 100));
    
    // Check if it's common
    const isCommon = COMMON_PASSWORDS.includes(pwd.toLowerCase());
    if (isCommon) {
      calcScore = Math.min(15, calcScore);
    }
    setScore(calcScore);

    // Crack time estimation (assuming 10 billion guesses/second)
    const guessesPerSec = 1e10; 
    const totalGuesses = Math.pow(poolSize, pwd.length);
    const secondsToCrack = totalGuesses / guessesPerSec;

    setCrackTime(formatTime(secondsToCrack));

    // Dynamic suggestions
    const suggestions: string[] = [];
    if (isCommon) {
      suggestions.push('⚠️ Reused or common password! This is in database wordlists.');
    }
    if (pwd.length < 12) {
      suggestions.push('Increase length (at least 12-16 characters recommended).');
    }
    if (!requirements.upper) {
      suggestions.push('Add uppercase letters (A-Z).');
    }
    if (!requirements.lower) {
      suggestions.push('Add lowercase letters (a-z).');
    }
    if (!requirements.numbers) {
      suggestions.push('Add numbers (0-9).');
    }
    if (!requirements.symbols) {
      suggestions.push('Add special symbols (e.g. @, #, $, %).');
    }

    if (suggestions.length === 0 && calcScore >= 80) {
      suggestions.push('✨ Excellent password! Meets all enterprise security parameters.');
    }

    setFeedback(suggestions);
  };

  const formatTime = (seconds: number): string => {
    if (seconds < 1) return 'Instantly';
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    const minutes = seconds / 60;
    if (minutes < 60) return `${Math.round(minutes)} minutes`;
    const hours = minutes / 60;
    if (hours < 24) return `${Math.round(hours)} hours`;
    const days = hours / 24;
    if (days < 365) return `${Math.round(days)} days`;
    const years = days / 365;
    if (years < 1000) return `${Math.round(years)} years`;
    if (years < 1e6) return `${Math.round(years / 1000)}k years`;
    if (years < 1e9) return `${Math.round(years / 1e6)} million years`;
    return `${Math.round(years / 1e9)} billion years`;
  };

  const getStrengthColor = () => {
    if (score < 30) return '#EF4444'; // Red
    if (score < 55) return '#F97316'; // Orange
    if (score < 75) return '#EAB308'; // Yellow
    return '#10B981'; // Green
  };

  const getStrengthText = () => {
    if (score < 30) return 'DANGER: CRITICAL WEAKNESS';
    if (score < 55) return 'WARNING: COMPROMISABLE';
    if (score < 75) return 'MODERATE: VIABLE PROTOCOL';
    return 'SECURED: MAXIMUM INTEGRITY';
  };

  const handleSaveScan = () => {
    if (!password) return;
    addScanRecord({
      tool: 'Password Strength',
      target: password.replace(/./g, '*'),
      result: `Score: ${score}%, Entropy: ${entropy} bits`,
      status: score >= 75 ? 'Safe' : score >= 55 ? 'Warning' : 'Danger'
    });
    addNotification('info', 'Password Logged', 'Password analysis result logged to history.');
  };

  // Radial Gauge Calculations
  const radius = 60;
  const stroke = 10;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex-1 max-w-5xl mx-auto w-full p-4 space-y-6 z-10"
    >
      <div className="flex justify-between items-center border-b border-cyber-border pb-4">
        <div>
          <h2 className="text-3xl font-bold font-mono-cyber text-glow-blue text-cyber-blue">
            PASSWORD ENTROPY ANALYZER
          </h2>
          <p className="text-gray-400 text-sm">
            Evaluate key space density, compute cryptographic complexity, and measure crack resistance.
          </p>
        </div>
        <button
          onClick={() => toggleBookmark('pwd-analyzer')}
          className="text-xl p-2 border border-cyber-border rounded-lg bg-cyber-darkGray hover:bg-[#00E5FF] hover:bg-opacity-10 transition-all text-cyber-blue"
        >
          {isBookmarked ? <FaBookmark /> : <FaRegBookmark />}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Input Column */}
        <div className="md:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <label className="block text-sm font-mono-cyber text-gray-300 font-bold uppercase tracking-wider">
              Enter Cryptographic Key / Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Type password string..."
                className="w-full bg-[#030610] border border-cyber-border rounded-xl px-4 py-3.5 pr-12 text-white font-mono-cyber text-lg focus:outline-none focus:border-cyber-cyan focus:shadow-neon-blue transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-cyber-cyan transition-colors"
              >
                {showPassword ? <FaUnlock className="text-lg" /> : <FaLock className="text-lg" />}
              </button>
            </div>

            {/* Simulated Live Checklist */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono-cyber pt-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${password.length >= 12 ? 'bg-cyber-cyan animate-pulse' : 'bg-red-500'}`} />
                <span>LENGTH &ge; 12 ({password.length})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${/[A-Z]/.test(password) ? 'bg-cyber-cyan animate-pulse' : 'bg-red-500'}`} />
                <span>UPPERCASE (A-Z)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${/[a-z]/.test(password) ? 'bg-cyber-cyan animate-pulse' : 'bg-red-500'}`} />
                <span>LOWERCASE (a-z)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${/[0-9]/.test(password) ? 'bg-cyber-cyan animate-pulse' : 'bg-red-500'}`} />
                <span>NUMERALS (0-9)</span>
              </div>
              <div className="flex items-center gap-2 col-span-2">
                <span className={`w-2 h-2 rounded-full ${/[^a-zA-Z0-9]/.test(password) ? 'bg-cyber-cyan animate-pulse' : 'bg-red-500'}`} />
                <span>SPECIAL SYMBOLS (!, @, #, etc.)</span>
              </div>
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <button
              onClick={handleSaveScan}
              disabled={!password}
              className="flex-1 py-3 border border-cyber-cyan rounded-xl bg-cyan-950 bg-opacity-20 text-cyber-cyan hover:bg-cyber-cyan hover:text-black font-semibold transition-all disabled:opacity-30 disabled:pointer-events-none font-mono-cyber uppercase"
            >
              Log Results to History
            </button>
          </div>
        </div>

        {/* Meter Column */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
          <h3 className="font-mono-cyber font-bold text-gray-400 text-xs tracking-wider uppercase">
            STRENGTH DIAL
          </h3>
          
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG circular progress */}
            <svg className="w-full h-full gauge-svg">
              <circle
                stroke="rgba(0, 229, 255, 0.05)"
                fill="transparent"
                strokeWidth={stroke}
                r={normalizedRadius}
                cx={radius}
                cy={radius}
              />
              <circle
                stroke={getStrengthColor()}
                fill="transparent"
                strokeWidth={stroke}
                strokeDasharray={circumference + ' ' + circumference}
                style={{ strokeDashoffset }}
                strokeLinecap="round"
                r={normalizedRadius}
                cx={radius}
                cy={radius}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute flex flex-col justify-center items-center">
              <span className="text-3xl font-mono-cyber font-bold" style={{ color: getStrengthColor() }}>
                {score}%
              </span>
              <span className="text-[10px] text-gray-400 uppercase tracking-widest font-mono-cyber">
                SECURITY
              </span>
            </div>
          </div>

          <div className="w-full space-y-1">
            <p className="text-xs font-mono-cyber font-semibold uppercase tracking-wider" style={{ color: getStrengthColor() }}>
              {getStrengthText()}
            </p>
            <div className="h-1.5 w-full bg-cyber-darkGray rounded-full overflow-hidden border border-cyber-border">
              <motion.div
                className="h-full rounded-full"
                animate={{ width: `${score}%`, backgroundColor: getStrengthColor() }}
                transition={{ duration: 0.4 }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono-cyber">
        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 border border-cyber-border rounded-lg bg-cyber-darkGray text-cyber-blue text-xl">
            <FaShieldAlt />
          </div>
          <div>
            <p className="text-xs text-gray-400">KEY ENTROPY</p>
            <p className="text-xl font-bold text-white text-glow-blue">{entropy} <span className="text-xs text-cyber-blue">bits</span></p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 border border-cyber-border rounded-lg bg-cyber-darkGray text-cyber-cyan text-xl">
            <FaInfoCircle />
          </div>
          <div>
            <p className="text-xs text-gray-400">CRACK TIME ESTIMATE</p>
            <p className="text-lg font-bold text-cyber-cyan truncate max-w-[220px]" title={crackTime}>{crackTime}</p>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-xl flex items-center gap-4">
          <div className="p-3 border border-cyber-border rounded-lg bg-cyber-darkGray text-cyber-purple text-xl">
            <FaLightbulb />
          </div>
          <div>
            <p className="text-xs text-gray-400">DICTIONARY MATCH</p>
            <p className="text-xl font-bold text-cyber-purple">
              {COMMON_PASSWORDS.includes(password.toLowerCase()) ? 'DETECTED' : 'CLEAR'}
            </p>
          </div>
        </div>
      </div>

      {/* Checklist Suggestions */}
      <div className="glass-panel-purple p-6 rounded-2xl font-mono-cyber">
        <h3 className="text-cyber-purple font-bold text-sm tracking-wider uppercase flex items-center gap-2 mb-4">
          <FaLightbulb /> AUDIT RECOMMENDATIONS
        </h3>
        <div className="space-y-2">
          {feedback.map((item, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-sm text-gray-300">
              <span className="text-cyber-purple mt-1">&raquo;</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
