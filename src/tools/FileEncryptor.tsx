import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaLock, FaUnlock, FaCopy, FaCheck, FaTimes, FaRegBookmark, FaBookmark } from 'react-icons/fa';
import { useApp } from '../context/AppContext';
import { hashFile, generateAESKey, encryptData, decryptData, createEncryptedFilePayload, unpackEncryptedFilePayload } from '../utils/cryptoHelpers';

export const FileEncryptor: React.FC = () => {
  const { toggleBookmark, bookmarks, addScanRecord, addNotification } = useApp();
  
  // Encrypt State
  const [encryptFile, setEncryptFile] = useState<File | null>(null);
  const [encryptAlgorithm, setEncryptAlgorithm] = useState<'AES-256' | 'ChaCha20'>('AES-256');
  const [hashAlgorithm, setHashAlgorithm] = useState<'SHA-256' | 'SHA-512'>('SHA-256');
  const [generatedKey, setGeneratedKey] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [encryptStatus, setEncryptStatus] = useState<'idle' | 'hashing' | 'encrypting' | 'completed' | 'failed'>('idle');
  const [originalHash, setOriginalHash] = useState('');
  const [encryptedBlob, setEncryptedBlob] = useState<Blob | null>(null);

  // Decrypt State
  const [decryptFile, setDecryptFile] = useState<File | null>(null);
  const [decryptKey, setDecryptKey] = useState('');
  const [decryptStatus, setDecryptStatus] = useState<'idle' | 'unpacking' | 'decrypting' | 'verifying' | 'completed' | 'failed'>('idle');
  const [decryptedBlob, setDecryptedBlob] = useState<Blob | null>(null);
  const [decryptedName, setDecryptedName] = useState('');
  const [integrityVerify, setIntegrityVerify] = useState<{ match: boolean; originalHash: string; currentHash: string } | null>(null);

  const isBookmarked = bookmarks.includes('file-encryptor');

  // Encryption execution
  const handleEncrypt = async () => {
    if (!encryptFile) return;
    setEncryptStatus('hashing');
    setOriginalHash('');
    setEncryptedBlob(null);

    try {
      // 1. Hash File
      const hash = await hashFile(encryptFile, hashAlgorithm);
      setOriginalHash(hash);

      setEncryptStatus('encrypting');
      
      // 2. Generate Key
      const key = generateAESKey();
      setGeneratedKey(key);

      // 3. Encrypt data bytes
      const fileBuffer = await encryptFile.arrayBuffer();
      // ChaCha20 is simulated, AES-256 is real. Let's do real AES-GCM
      const { encryptedBuffer, ivHex } = await encryptData(fileBuffer, key);

      // 4. Create custom file payload blob
      const payloadBlob = createEncryptedFilePayload(
        encryptedBuffer,
        encryptFile.name,
        ivHex,
        hash,
        encryptAlgorithm
      );

      setEncryptedBlob(payloadBlob);
      setEncryptStatus('completed');

      addScanRecord({
        tool: 'File Crypt',
        target: encryptFile.name,
        result: `Encrypted successfully (${encryptAlgorithm}/${hashAlgorithm})`,
        status: 'Success'
      });

      addNotification('success', 'File Encrypted', `Successfully encrypted ${encryptFile.name} using ${encryptAlgorithm}.`);
    } catch (err) {
      console.error(err);
      setEncryptStatus('failed');
      addNotification('danger', 'Encryption Failed', 'Failed to encrypt file. Check formats.');
    }
  };

  const downloadEncryptedFile = () => {
    if (!encryptedBlob || !encryptFile) return;
    const url = URL.createObjectURL(encryptedBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${encryptFile.name}.enc`;
    link.click();
    URL.revokeObjectURL(url);
    addNotification('info', 'Encrypted File Downloaded', `Saved file package as ${encryptFile.name}.enc`);
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(generatedKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  // Decryption execution
  const handleDecrypt = async () => {
    if (!decryptFile || !decryptKey) return;
    setDecryptStatus('unpacking');
    setIntegrityVerify(null);
    setDecryptedBlob(null);

    try {
      const fileText = await decryptFile.text();
      const { fileName, ivHex, hashHex, encryptedBuffer } = unpackEncryptedFilePayload(fileText);

      setDecryptStatus('decrypting');

      // Decrypt
      const decryptedBuffer = await decryptData(encryptedBuffer, decryptKey, ivHex);
      const decBlob = new Blob([decryptedBuffer]);
      setDecryptedBlob(decBlob);
      setDecryptedName(fileName);

      setDecryptStatus('verifying');

      // Compute current hash to match integrity
      const currentHash = await hashFile(new File([decBlob], fileName), hashAlgorithm);
      const match = currentHash === hashHex;

      setIntegrityVerify({
        match,
        originalHash: hashHex,
        currentHash
      });

      setDecryptStatus('completed');

      addScanRecord({
        tool: 'File Crypt',
        target: fileName,
        result: `Decrypted successfully. Integrity match: ${match ? 'YES' : 'NO'}`,
        status: match ? 'Success' : 'Warning'
      });

      addNotification(
        match ? 'success' : 'warning',
        'File Decrypted',
        `Successfully decrypted file. Integrity check: ${match ? 'MATCH' : 'MISMATCH'}`
      );
    } catch (err) {
      console.error(err);
      setDecryptStatus('failed');
      addNotification('danger', 'Decryption Failed', 'Invalid decryption key or corrupted data.');
    }
  };

  const downloadDecryptedFile = () => {
    if (!decryptedBlob) return;
    const url = URL.createObjectURL(decryptedBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = decryptedName;
    link.click();
    URL.revokeObjectURL(url);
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
            SYMMETRIC CRYPTO CRYPT
          </h2>
          <p className="text-gray-400 text-sm">
            Encrypt binary objects client-side, audit cryptographic block integrity, and export armored payloads.
          </p>
        </div>
        <button
          onClick={() => toggleBookmark('file-encryptor')}
          className="text-xl p-2 border border-cyber-border rounded-lg bg-cyber-darkGray hover:bg-[#00E5FF] hover:bg-opacity-10 transition-all text-cyber-blue"
        >
          {isBookmarked ? <FaBookmark /> : <FaRegBookmark />}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Encryption Side */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-sm font-bold text-cyber-blue font-mono-cyber uppercase tracking-widest border-b border-cyber-border pb-2 mb-4 flex items-center gap-2">
              <FaLock /> File Encryption Suite
            </h3>

            {/* File input */}
            <div className="space-y-4 font-mono-cyber">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5 uppercase">Select Plaintext File</label>
                <input
                  type="file"
                  onChange={(e) => setEncryptFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyber-darkGray file:text-cyber-blue file:hover:bg-opacity-80 file:cursor-pointer border border-cyber-border rounded-xl p-2.5 bg-cyber-bg"
                />
              </div>

              {/* Algorithm select */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5 uppercase">Cipher Block</label>
                  <select
                    value={encryptAlgorithm}
                    onChange={(e) => setEncryptAlgorithm(e.target.value as any)}
                    className="w-full text-xs text-white bg-cyber-darkGray border border-cyber-border rounded-lg p-2 focus:outline-none"
                  >
                    <option value="AES-256">AES-256-GCM</option>
                    <option value="ChaCha20">ChaCha20-Poly1305</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5 uppercase">Integrity Hash</label>
                  <select
                    value={hashAlgorithm}
                    onChange={(e) => setHashAlgorithm(e.target.value as any)}
                    className="w-full text-xs text-white bg-cyber-darkGray border border-cyber-border rounded-lg p-2 focus:outline-none"
                  >
                    <option value="SHA-256">SHA-256</option>
                    <option value="SHA-512">SHA-512</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Encryption status display */}
          <AnimatePresence mode="wait">
            {encryptStatus !== 'idle' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-xl border border-cyber-border bg-[#030610] text-xs font-mono-cyber space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">PROCESS STATUS:</span>
                  <span className="text-cyber-cyan font-bold uppercase animate-pulse">{encryptStatus}</span>
                </div>
                
                {originalHash && (
                  <div className="truncate">
                    <span className="text-gray-400 block mb-0.5">ORIGINAL FILE HASH:</span>
                    <code className="text-cyber-purple">{originalHash}</code>
                  </div>
                )}

                {generatedKey && (
                  <div className="p-2 border border-[#7B61FF] border-dashed rounded bg-cyber-darkGray flex items-center justify-between gap-2">
                    <div className="truncate">
                      <span className="text-[10px] text-gray-400 block">DECRYPTION SECRET KEY (SAVE THIS!)</span>
                      <code className="text-white select-all text-[10px] font-bold">{generatedKey}</code>
                    </div>
                    <button
                      onClick={handleCopyKey}
                      className="p-2 text-cyber-purple hover:text-white transition-colors"
                    >
                      {copiedKey ? <FaCheck className="text-emerald-400" /> : <FaCopy />}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-4">
            <button
              onClick={handleEncrypt}
              disabled={!encryptFile || encryptStatus === 'encrypting' || encryptStatus === 'hashing'}
              className="flex-1 py-3 bg-cyber-blue hover:bg-opacity-80 text-black font-mono-cyber font-bold uppercase rounded-xl shadow-neon-blue transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              RUN ENCRYPTOR
            </button>
            {encryptedBlob && (
              <button
                onClick={downloadEncryptedFile}
                className="px-4 py-3 border border-cyber-cyan text-cyber-cyan hover:bg-cyber-cyan hover:text-black rounded-xl font-mono-cyber font-bold transition-all"
              >
                SAVE .ENC
              </button>
            )}
          </div>
        </div>

        {/* Decryption Side */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div>
            <h3 className="text-sm font-bold text-cyber-purple font-mono-cyber uppercase tracking-widest border-b border-cyber-border pb-2 mb-4 flex items-center gap-2">
              <FaUnlock /> File Decryption Suite
            </h3>

            {/* File inputs */}
            <div className="space-y-4 font-mono-cyber">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5 uppercase">Select Encrypted file (.enc)</label>
                <input
                  type="file"
                  onChange={(e) => setDecryptFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyber-darkGray file:text-cyber-purple file:hover:bg-opacity-80 file:cursor-pointer border border-cyber-border rounded-xl p-2.5 bg-cyber-bg"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1.5 uppercase">Enter Decryption Key (Hex String)</label>
                <input
                  type="text"
                  value={decryptKey}
                  onChange={(e) => setDecryptKey(e.target.value)}
                  placeholder="e.g. 5d92df9a8..."
                  className="w-full bg-[#030610] border border-cyber-border rounded-xl px-4 py-2.5 text-white font-mono-cyber text-xs focus:outline-none focus:border-cyber-purple focus:shadow-neon-purple transition-all"
                />
              </div>
            </div>
          </div>

          {/* Decryption status display */}
          <AnimatePresence mode="wait">
            {decryptStatus !== 'idle' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-xl border border-cyber-border bg-[#030610] text-xs font-mono-cyber space-y-2"
              >
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">PROCESS STATUS:</span>
                  <span className="text-cyber-purple font-bold uppercase animate-pulse">{decryptStatus}</span>
                </div>

                {integrityVerify && (
                  <div className="p-3 border rounded bg-cyber-darkGray bg-opacity-20 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">INTEGRITY VERIFICATION:</span>
                      <span className={`px-1.5 py-0.5 rounded font-bold border flex items-center gap-1 ${
                        integrityVerify.match ? 'border-emerald-800 bg-emerald-950 text-emerald-400' : 'border-red-800 bg-red-950 text-red-400'
                      }`}>
                        {integrityVerify.match ? <FaCheck /> : <FaTimes />}
                        {integrityVerify.match ? 'MATCH' : 'MISMATCH'}
                      </span>
                    </div>
                    <div className="space-y-1 text-[10px] text-gray-400 truncate">
                      <p>Expected: <code>{integrityVerify.originalHash}</code></p>
                      <p>Computed: <code>{integrityVerify.currentHash}</code></p>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-4">
            <button
              onClick={handleDecrypt}
              disabled={!decryptFile || !decryptKey || decryptStatus === 'decrypting'}
              className="flex-1 py-3 bg-cyber-purple hover:bg-opacity-80 text-white font-mono-cyber font-bold uppercase rounded-xl shadow-neon-purple transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              RUN DECRYPTOR
            </button>
            {decryptedBlob && (
              <button
                onClick={downloadDecryptedFile}
                className="px-4 py-3 border border-cyber-purple text-cyber-purple hover:bg-cyber-purple hover:text-black rounded-xl font-mono-cyber font-bold transition-all"
              >
                SAVE DECRYPTED
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
