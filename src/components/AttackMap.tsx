import React, { useEffect, useRef, useState } from 'react';

interface AttackRecord {
  id: string;
  time: string;
  source: string;
  sourceFlag: string;
  target: string;
  targetFlag: string;
  protocol: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
}

const ATTACK_TYPES = [
  { type: 'Brute Force Attack', protocol: 'SSH (22)', severity: 'medium' },
  { type: 'SQL Injection', protocol: 'HTTP (80)', severity: 'high' },
  { type: 'Port Scan Detection', protocol: 'TCP', severity: 'low' },
  { type: 'XSS Attempt', protocol: 'HTTPS (443)', severity: 'medium' },
  { type: 'DDoS Amplification', protocol: 'UDP (53)', severity: 'high' },
  { type: 'Ransomware Beacon', protocol: 'TCP (4444)', severity: 'high' }
];

const COUNTRIES = [
  { name: 'United States', code: 'US', x: 230, y: 150 },
  { name: 'Germany', code: 'DE', x: 500, y: 120 },
  { name: 'China', code: 'CN', x: 740, y: 160 },
  { name: 'Russia', code: 'RU', x: 680, y: 100 },
  { name: 'Brazil', code: 'BR', x: 340, y: 270 },
  { name: 'Australia', code: 'AU', x: 840, y: 310 },
  { name: 'South Africa', code: 'ZA', x: 540, y: 300 },
  { name: 'India', code: 'IN', x: 670, y: 190 },
  { name: 'United Kingdom', code: 'GB', x: 470, y: 110 },
  { name: 'Japan', code: 'JP', x: 800, y: 140 }
];

export const AttackMap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [attacksLog, setAttacksLog] = useState<AttackRecord[]>([]);

  useEffect(() => {
    // Generate initial logs
    const initialLogs: AttackRecord[] = Array.from({ length: 5 }, () => generateAttackRecord());
    setAttacksLog(initialLogs);

    // Keep adding new attacks to state
    const interval = setInterval(() => {
      setAttacksLog(prev => [generateAttackRecord(), ...prev].slice(0, 10));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  function generateAttackRecord(): AttackRecord {
    const source = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
    let target = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
    while (target.code === source.code) {
      target = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
    }
    const attackType = ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)];
    
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    return {
      id: Math.random().toString(36).substring(2, 9).toUpperCase(),
      time,
      source: source.name,
      sourceFlag: source.code,
      target: target.name,
      targetFlag: target.code,
      protocol: attackType.protocol,
      type: attackType.type,
      severity: attackType.severity as 'low' | 'medium' | 'high'
    };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const width = (canvas.width = 900);
    const height = (canvas.height = 420);

    // Dynamic active animations
    interface MapArc {
      id: string;
      sx: number;
      sy: number;
      tx: number;
      ty: number;
      progress: number;
      speed: number;
      color: string;
    }
    const activeArcs: MapArc[] = [];

    // Map base dots representing land
    const dots: { x: number; y: number }[] = [];
    const seedDots = () => {
      // Procedurally seed land mass dots to draw a futuristic dotted world map
      // This creates a cool sci-fi display
      for (let i = 0; i < 350; i++) {
        // Simple shape matching typical continent coordinates
        const x = Math.random() * width;
        const y = Math.random() * height;
        
        let isLand = false;
        // North America
        if (x > 80 && x < 280 && y > 80 && y < 200) isLand = true;
        // South America
        if (x > 260 && x < 380 && y > 200 && y < 380) isLand = true;
        // Africa
        if (x > 460 && x < 580 && y > 180 && y < 350) isLand = true;
        // Europe/Asia
        if (x > 420 && x < 850 && y > 60 && y < 220) isLand = true;
        // Australia
        if (x > 760 && x < 880 && y > 270 && y < 370) isLand = true;

        if (isLand) {
          dots.push({ x, y });
        }
      }
    };
    seedDots();

    const triggerVisualAttack = (srcCode: string, tgtCode: string) => {
      const src = COUNTRIES.find(c => c.code === srcCode);
      const tgt = COUNTRIES.find(c => c.code === tgtCode);
      if (!src || !tgt) return;

      activeArcs.push({
        id: Math.random().toString(),
        sx: src.x,
        sy: src.y,
        tx: tgt.x,
        ty: tgt.y,
        progress: 0,
        speed: 0.015 + Math.random() * 0.01,
        color: getRandomColor()
      });
    };

    const getRandomColor = () => {
      const colors = ['#00E5FF', '#00FFD1', '#7B61FF', '#FF0055'];
      return colors[Math.floor(Math.random() * colors.length)];
    };

    // Watch the log state and add arcs when log updates
    if (attacksLog.length > 0) {
      const latest = attacksLog[0];
      triggerVisualAttack(latest.sourceFlag, latest.targetFlag);
    }

    const drawMap = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw country land dots
      ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
      dots.forEach(dot => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw main nodes
      COUNTRIES.forEach(c => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 229, 255, 0.4)';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(c.x, c.y, 8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 229, 255, 0.15)';
        ctx.stroke();

        // Label
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '8px Share Tech Mono';
        ctx.fillText(c.code, c.x - 5, c.y - 10);
      });

      // Update and draw arcs
      for (let i = activeArcs.length - 1; i >= 0; i--) {
        const arc = activeArcs[i];
        arc.progress += arc.speed;

        if (arc.progress >= 1) {
          // Draw impact splash
          ctx.beginPath();
          ctx.arc(arc.tx, arc.ty, 15 * (arc.progress - 1 + 1), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 229, 255, ${1 - arc.progress})`;
          ctx.lineWidth = 1;
          ctx.stroke();
          
          if (arc.progress >= 1.2) {
            activeArcs.splice(i, 1);
            continue;
          }
        }

        // Draw bezier arc
        const midX = (arc.sx + arc.tx) / 2;
        const midY = (arc.sy + arc.ty) / 2 - 50; // Curve height

        ctx.beginPath();
        ctx.moveTo(arc.sx, arc.sy);
        ctx.quadraticCurveTo(midX, midY, arc.tx, arc.ty);
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = Math.min(1, (1 - arc.progress) * 2);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Draw traveling particle
        if (arc.progress < 1) {
          const t = arc.progress;
          // Bezier interpolation formula
          const px = (1 - t) * (1 - t) * arc.sx + 2 * (1 - t) * t * midX + t * t * arc.tx;
          const py = (1 - t) * (1 - t) * arc.sy + 2 * (1 - t) * t * midY + t * t * arc.ty;

          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowBlur = 8;
          ctx.shadowColor = arc.color;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      animationId = requestAnimationFrame(drawMap);
    };

    drawMap();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [attacksLog]);

  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row gap-6 relative overflow-hidden">
      {/* Visual map */}
      <div className="flex-1 flex flex-col items-center">
        <h3 className="self-start text-lg font-semibold font-mono-cyber text-cyber-blue flex items-center gap-2 mb-2">
          <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
          GLOBAL THREAT INTELLIGENCE FEED
        </h3>
        <div className="relative border border-cyber-border rounded-xl bg-cyber-bg p-2 overflow-hidden w-full max-w-[900px]">
          <canvas ref={canvasRef} className="w-full h-auto aspect-[15/7]" />
        </div>
      </div>

      {/* Terminal log panel */}
      <div className="w-full md:w-[320px] flex flex-col h-[320px] md:h-[400px]">
        <h4 className="text-sm font-semibold font-mono-cyber text-gray-400 mb-2 border-b border-cyber-border pb-1">
          LIVE ALERTS LOGGER
        </h4>
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono-cyber text-xs">
          {attacksLog.map((log) => (
            <div
              key={log.id}
              className={`p-2 border rounded bg-opacity-20 flex flex-col gap-0.5 transition-all duration-300 ${
                log.severity === 'high'
                  ? 'border-red-900 bg-red-950 text-red-400 shadow-sm shadow-red-950'
                  : log.severity === 'medium'
                  ? 'border-purple-900 bg-purple-950 text-purple-400'
                  : 'border-cyber-border bg-cyber-darkGray text-cyber-cyan'
              }`}
            >
              <div className="flex justify-between font-bold">
                <span>[{log.time}] {log.id}</span>
                <span className="uppercase text-[10px] tracking-wider border px-1 rounded scale-90 border-current">
                  {log.severity}
                </span>
              </div>
              <p className="font-semibold text-white">{log.type}</p>
              <div className="flex justify-between text-gray-400 text-[10px]">
                <span>{log.source} ({log.sourceFlag}) → {log.target} ({log.targetFlag})</span>
                <span className="text-current font-bold">{log.protocol}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
