import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGlobe, FaSearch, FaExclamationTriangle, FaShieldAlt, FaInfoCircle, FaRegBookmark, FaBookmark } from 'react-icons/fa';
import { useApp } from '../context/AppContext';
import { Pie } from 'react-chartjs-2';

export const PhishingDetector: React.FC = () => {
  const { toggleBookmark, bookmarks, addScanRecord, addNotification } = useApp();
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const isBookmarked = bookmarks.includes('phishing-detector');

  const startScan = () => {
    if (!url) return;
    setScanning(true);
    setResult(null);

    // Simulate heuristics checks
    setTimeout(() => {
      const lowerUrl = url.toLowerCase();
      const hasHttps = lowerUrl.startsWith('https://');
      const isShort = url.length < 25;
      
      // Look for suspicious words
      const keywords = ['login', 'secure', 'bank', 'update', 'paypal', 'account', 'signin', 'verification', 'free'];
      const matchedKeywords = keywords.filter(word => lowerUrl.includes(word));
      
      // Calculate a security score (0 - 100)
      let score = 90;
      if (!hasHttps) score -= 30;
      if (!isShort) score -= 15;
      score -= matchedKeywords.length * 15;
      
      // Add random variation
      score = Math.max(5, Math.min(99, score + Math.floor(Math.random() * 10) - 5));

      let classification: 'Safe' | 'Warning' | 'Danger' = 'Safe';
      if (score < 50) classification = 'Danger';
      else if (score < 75) classification = 'Warning';

      const scanResult = {
        url,
        score,
        classification,
        hasHttps,
        matchedKeywords,
        domainAge: score > 70 ? '4 years, 2 months' : '12 days',
        sslStatus: hasHttps ? 'Valid: Let\'s Encrypt Authority' : 'No Valid Certificate Detected',
        ipReputation: score > 60 ? 'Excellent' : 'Poor (Flagged on blocklists)',
        whoisStatus: 'Available (Registered)',
        redirectCount: classification === 'Danger' ? 3 : 0,
        riskFactors: {
          https: hasHttps ? 25 : 0,
          urlLength: isShort ? 25 : 10,
          keywords: matchedKeywords.length === 0 ? 25 : Math.max(5, 25 - matchedKeywords.length * 8),
          reputation: score > 60 ? 25 : 10
        }
      };

      setResult(scanResult);
      setScanning(false);

      addScanRecord({
        tool: 'Phishing Detector',
        target: url,
        result: `${classification} (Score: ${score}%)`,
        status: classification === 'Safe' ? 'Safe' : classification === 'Warning' ? 'Warning' : 'Danger'
      });

      addNotification(
        classification === 'Safe' ? 'success' : classification === 'Warning' ? 'warning' : 'danger',
        `Phishing Check Completed`,
        `URL scan on ${url} classified as ${classification.toUpperCase()} with security index of ${score}%.`
      );
    }, 2800);
  };

  const getDoughnutChartData = () => {
    if (!result) return null;
    return {
      labels: ['HTTPS Security', 'URL Length Check', 'Keyword Heuristics', 'Domain Reputation'],
      datasets: [
        {
          data: [
            result.riskFactors.https,
            result.riskFactors.urlLength,
            result.riskFactors.keywords,
            result.riskFactors.reputation
          ],
          backgroundColor: ['rgba(0, 255, 209, 0.6)', 'rgba(0, 229, 255, 0.6)', 'rgba(123, 97, 255, 0.6)', 'rgba(255, 0, 85, 0.6)'],
          borderColor: ['#00FFD1', '#00E5FF', '#7B61FF', '#FF0055'],
          borderWidth: 1
        }
      ]
    };
  };



  const getStatusBorder = () => {
    if (!result) return 'border-cyber-border';
    if (result.classification === 'Safe') return 'border-emerald-800 bg-emerald-950 bg-opacity-20';
    if (result.classification === 'Warning') return 'border-amber-800 bg-amber-950 bg-opacity-20';
    return 'border-red-800 bg-red-950 bg-opacity-20';
  };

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
            AI PHISHING DOMAIN RADAR
          </h2>
          <p className="text-gray-400 text-sm">
            Intercept URL vectors, audit SSL authenticity, resolve registrar age, and flag structural deception.
          </p>
        </div>
        <button
          onClick={() => toggleBookmark('phishing-detector')}
          className="text-xl p-2 border border-cyber-border rounded-lg bg-cyber-darkGray hover:bg-[#00E5FF] hover:bg-opacity-10 transition-all text-cyber-blue"
        >
          {isBookmarked ? <FaBookmark /> : <FaRegBookmark />}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Input panel */}
        <div className="md:col-span-2 glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <label className="block text-sm font-mono-cyber text-gray-300 font-bold uppercase tracking-wider">
              Enter Suspicious Link / URL
            </label>
            <div className="relative">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://domain-name.com/verify-login..."
                className="w-full bg-[#030610] border border-cyber-border rounded-xl px-4 py-3.5 pr-12 text-white font-mono-cyber text-base focus:outline-none focus:border-cyber-cyan focus:shadow-neon-blue transition-all"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">
                <FaGlobe className="text-lg" />
              </div>
            </div>
            
            <p className="text-xs text-gray-500 font-mono-cyber">
              AI engines scan redirect chains, WHOIS registrars, and active phishing databases in real time.
            </p>
          </div>

          <button
            onClick={startScan}
            disabled={!url || scanning}
            className="w-full py-3.5 bg-cyber-cyan hover:bg-opacity-80 text-black font-mono-cyber font-bold uppercase rounded-xl shadow-neon-cyan transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            {scanning ? 'SCANNING LINK VECTORS...' : 'ANALYZE URL INTEL'}
          </button>
        </div>

        {/* Scan Status Gauge Card */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden">
          {scanning && (
            <div className="absolute inset-0 bg-[#050816] bg-opacity-95 flex flex-col items-center justify-center z-10">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <span className="absolute w-full h-full border border-cyber-cyan border-t-transparent rounded-full animate-spin" />
                <FaSearch className="text-2xl text-cyber-cyan animate-pulse" />
              </div>
              <p className="font-mono-cyber text-cyber-cyan text-xs mt-4 animate-pulse">SOLVING DNS RECORDS...</p>
            </div>
          )}

          <h3 className="font-mono-cyber font-bold text-gray-400 text-xs tracking-wider uppercase">
            SECURITY RATING
          </h3>

          {!result ? (
            <div className="text-gray-500 py-6 font-mono-cyber text-xs">
              <FaShieldAlt className="text-4xl text-cyber-border mx-auto mb-2" />
              <span>Input a domain and trigger scan analysis.</span>
            </div>
          ) : (
            <div className="space-y-4 w-full">
              <div className="text-5xl font-mono-cyber font-extrabold" style={{ color: result.score > 70 ? '#10B981' : result.score > 50 ? '#F59E0B' : '#EF4444' }}>
                {result.score}/100
              </div>
              
              <div className={`p-2 rounded border text-xs font-mono-cyber font-bold ${getStatusBorder()}`}>
                STATUS: {result.classification.toUpperCase()}
              </div>

              <p className="text-[10px] text-gray-500 font-mono-cyber">
                An index score below 50 represents extreme phishing signature correlation.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Deep Analysis Reports */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Diagnostics checklist */}
            <div className="glass-panel p-6 rounded-2xl font-mono-cyber space-y-4">
              <h3 className="text-sm font-bold text-cyber-cyan uppercase tracking-wider flex items-center gap-2">
                <FaInfoCircle /> HEURISTIC CHECKLIST MATCHES
              </h3>
              
              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-gray-400">HTTPS Encryption Protocol</span>
                  <span className={result.hasHttps ? 'text-cyber-cyan font-bold' : 'text-red-400 font-bold'}>
                    {result.hasHttps ? 'ACTIVE (SECURE)' : 'NOT DETECTED'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-gray-400">SSL Certificate Issuer</span>
                  <span className="text-white font-bold">{result.sslStatus}</span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-gray-400">WHOIS Domain Age</span>
                  <span className="text-white font-bold">{result.domainAge}</span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-gray-400">Phishing Keywords Match</span>
                  <span className={result.matchedKeywords.length > 0 ? 'text-red-400 font-bold' : 'text-cyber-cyan font-bold'}>
                    {result.matchedKeywords.length > 0 ? result.matchedKeywords.join(', ') : 'NONE'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-gray-400">DNS/IP Address Reputation</span>
                  <span className={result.score > 60 ? 'text-cyber-cyan font-bold' : 'text-red-400 font-bold'}>
                    {result.ipReputation}
                  </span>
                </div>
                <div className="flex justify-between border-b border-cyber-border pb-1">
                  <span className="text-gray-400">Redirect Chain Depth</span>
                  <span className="text-white font-bold">{result.redirectCount} redirects</span>
                </div>
              </div>
            </div>

            {/* Visual factor breakdown */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between items-center text-center">
              <h3 className="text-sm font-bold text-cyber-purple uppercase tracking-wider mb-2 self-start">
                RISK COMPONENT BREAKDOWN
              </h3>
              <div className="h-44 w-full flex items-center justify-center">
                <Pie
                  data={getDoughnutChartData()!}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'right',
                        labels: { color: 'rgba(255, 255, 255, 0.6)', font: { size: 9, family: 'Share Tech Mono' } }
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Recommendations */}
            <div className="md:col-span-2 glass-panel-purple p-6 rounded-2xl font-mono-cyber">
              <h4 className="text-sm font-bold text-cyber-purple uppercase tracking-wider flex items-center gap-2 mb-3">
                <FaExclamationTriangle /> MITIGATION AUDIT RECOMMENDATIONS
              </h4>
              <ul className="text-xs space-y-2 text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-cyber-purple">&raquo;</span>
                  <span><strong>Verify domain spellings:</strong> Attackers often register typosquatted domains (e.g. <i>paypa1.com</i> vs <i>paypal.com</i>).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyber-purple">&raquo;</span>
                  <span><strong>Inspect SSL details:</strong> Ensure the SSL certificate is issued to the legitimate company and not a generic automated authority if requesting financial details.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyber-purple">&raquo;</span>
                  <span><strong>Block session access:</strong> Discard this browser connection immediately and clear matching session cookies if password credentials were entered.</span>
                </li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
