import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import type { UserRole } from '../context/AppContext';
import { FaShieldAlt, FaBell, FaUserShield, FaSignInAlt, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar: React.FC = () => {
  const { 
    activeView, 
    setActiveView, 
    notifications, 
    markAllNotificationsRead, 
    clearNotifications,
    user,
    login,
    logout
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // Login Form states
  const [usernameInput, setUsernameInput] = useState('');
  const [roleInput, setRoleInput] = useState<UserRole>('User');

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!usernameInput) return;
    login(usernameInput, roleInput);
    setAuthOpen(false);
    setUsernameInput('');
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'tools', label: 'Tools' },
    { id: 'dashboard', label: 'Dashboard' },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-cyber-border bg-[#050816] bg-opacity-70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            onClick={() => setActiveView('home')} 
            className="flex items-center gap-2 cursor-pointer group"
          >
            <FaShieldAlt className="text-cyber-cyan text-2xl group-hover:rotate-12 transition-transform duration-300" />
            <span className="font-mono-cyber text-lg font-bold text-white tracking-widest flex items-center gap-1.5">
              NEXUS <span className="text-cyber-blue font-light">CYBERSECURITY</span>
            </span>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => setActiveView(link.id)}
                className={`font-mono-cyber text-xs uppercase tracking-widest font-semibold transition-all relative py-1 ${
                  activeView === link.id || (link.id === 'tools' && ['pwd-analyzer', 'malware-ml', 'phishing-detector', 'packet-analyzer', 'file-encryptor'].includes(activeView))
                    ? 'text-cyber-cyan'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {link.label}
                {(activeView === link.id || (link.id === 'tools' && ['pwd-analyzer', 'malware-ml', 'phishing-detector', 'packet-analyzer', 'file-encryptor'].includes(activeView))) && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute bottom-0 left-0 w-full h-[2px] bg-cyber-cyan shadow-neon-cyan"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Controls (Bell + Profile) */}
          <div className="hidden md:flex items-center gap-4">
            {/* Notification Center */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg border border-cyber-border bg-cyber-darkGray text-gray-400 hover:text-white transition-all hover:border-cyber-blue"
              >
                <FaBell className="text-lg" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#FF0055] text-white text-[9px] font-bold w-5 h-5 flex items-center justify-center rounded-full animate-pulse border border-[#050816]">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2.5 w-[330px] glass-panel border border-cyber-border rounded-xl shadow-lg p-4 font-mono-cyber z-50 text-xs"
                  >
                    <div className="flex justify-between items-center border-b border-cyber-border pb-2 mb-3">
                      <span className="font-bold text-cyber-blue">ALERTS CONSOLE</span>
                      <div className="flex gap-2">
                        <button 
                          onClick={markAllNotificationsRead}
                          className="text-[10px] text-cyber-cyan hover:underline"
                        >
                          ACK ALL
                        </button>
                        <button 
                          onClick={clearNotifications}
                          className="text-[10px] text-red-400 hover:underline"
                        >
                          FLUSH
                        </button>
                      </div>
                    </div>

                    <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1">
                      {notifications.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">No events logged in the interface</p>
                      ) : (
                        notifications.map((n) => (
                          <div 
                            key={n.id} 
                            className={`p-2 border rounded bg-cyber-darkGray bg-opacity-25 flex flex-col gap-0.5 border-l-4 ${
                              n.type === 'danger' ? 'border-l-red-500 border-red-950 bg-red-950 bg-opacity-10' :
                              n.type === 'warning' ? 'border-l-amber-500 border-amber-950' :
                              n.type === 'success' ? 'border-l-emerald-500 border-emerald-950' :
                              'border-l-cyber-blue border-cyber-border'
                            } ${!n.read ? 'bg-opacity-50 font-bold' : 'opacity-70'}`}
                          >
                            <span className="text-[10px] text-white">{n.title}</span>
                            <p className="text-gray-400 text-[10px] font-normal leading-normal">{n.message}</p>
                            <span className="text-[8px] text-gray-500 self-end mt-0.5">{n.timestamp}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile/Auth Button */}
            {user.isLoggedIn ? (
              <div className="flex items-center gap-3">
                <div className="text-right font-mono-cyber">
                  <div className="text-xs text-white font-bold">{user.username}</div>
                  <div className="text-[9px] text-cyber-cyan uppercase tracking-wider flex items-center justify-end gap-1">
                    <FaUserShield /> {user.role}
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-lg border border-red-900 bg-red-950 bg-opacity-20 text-red-400 hover:bg-red-500 hover:text-black transition-all"
                  title="Disconnect Console"
                >
                  <FaSignOutAlt className="text-lg" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="px-4 py-2 border border-cyber-cyan rounded-lg bg-cyan-950 bg-opacity-10 text-cyber-cyan hover:bg-cyber-cyan hover:text-black font-semibold font-mono-cyber text-xs flex items-center gap-1.5 shadow-sm transition-all"
              >
                <FaSignInAlt /> SECURITY LOGIN
              </button>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="md:hidden flex items-center gap-3">
            {/* Bell on Mobile */}
            <button
              onClick={() => { setNotifOpen(!notifOpen); setMobileOpen(false); }}
              className="relative p-1.5 rounded-lg border border-cyber-border text-gray-400"
            >
              <FaBell />
              {unreadCount > 0 && <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full" />}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-lg border border-cyber-border text-gray-400"
            >
              {mobileOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-cyber-border bg-[#050816] font-mono-cyber text-xs uppercase px-4 py-3 space-y-3"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => { setActiveView(link.id); setMobileOpen(false); }}
                className={`block w-full text-left py-2 font-bold ${
                  activeView === link.id ? 'text-cyber-cyan' : 'text-gray-400'
                }`}
              >
                {link.label}
              </button>
            ))}
            
            <div className="border-t border-cyber-border pt-3 flex justify-between items-center">
              {user.isLoggedIn ? (
                <div className="flex items-center justify-between w-full">
                  <div>
                    <p className="text-white font-bold">{user.username}</p>
                    <p className="text-[9px] text-cyber-blue font-light">{user.role} ACCESS</p>
                  </div>
                  <button
                    onClick={() => { logout(); setMobileOpen(false); }}
                    className="px-3 py-1.5 border border-red-900 bg-red-950 bg-opacity-20 text-red-400 rounded"
                  >
                    LOGOUT
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => { setAuthOpen(true); setMobileOpen(false); }}
                  className="w-full py-2 bg-cyber-cyan text-black font-bold rounded text-center"
                >
                  SECURE AUTHENTICATION
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Modal overlay */}
      <AnimatePresence>
        {authOpen && (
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
              className="glass-panel border border-cyber-cyan rounded-2xl w-full max-w-sm p-6 font-mono-cyber relative"
            >
              <button
                onClick={() => setAuthOpen(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-white"
              >
                <FaTimes />
              </button>

              <h3 className="text-cyber-cyan font-bold text-lg mb-4 text-glow-blue uppercase flex items-center gap-2">
                <FaUserShield /> SECURE PLATFORM LOGIN
              </h3>

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1.5 uppercase">Operator Tag</label>
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Enter operator name..."
                    className="w-full bg-[#030610] border border-cyber-border rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyber-cyan"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1.5 uppercase">Access Clearance</label>
                  <select
                    value={roleInput}
                    onChange={(e) => setRoleInput(e.target.value as UserRole)}
                    className="w-full bg-cyber-darkGray border border-cyber-border rounded-lg px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="User">User (Standard Audit)</option>
                    <option value="Admin">Admin (Full Privilege)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-cyber-cyan text-black font-bold uppercase rounded-lg shadow-neon-cyan transition-all"
                >
                  INITIALIZE CONSOLE
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
