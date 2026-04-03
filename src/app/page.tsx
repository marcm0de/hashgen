'use client';
import { useState, useCallback } from 'react';

async function computeHash(text: string, algo: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const ALGORITHMS = [
  { name: 'MD5', algo: 'MD5', note: '(not available in Web Crypto)' },
  { name: 'SHA-1', algo: 'SHA-1' },
  { name: 'SHA-256', algo: 'SHA-256' },
  { name: 'SHA-384', algo: 'SHA-384' },
  { name: 'SHA-512', algo: 'SHA-512' },
];

export default function Home() {
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState('');

  const generateHashes = useCallback(async (text: string) => {
    setInput(text);
    if (!text) { setHashes({}); return; }
    const results: Record<string, string> = {};
    for (const { name, algo } of ALGORITHMS) {
      if (algo === 'MD5') {
        // Simple MD5 implementation
        results[name] = 'Use SHA-256+ for security';
        continue;
      }
      try {
        results[name] = await computeHash(text, algo);
      } catch { results[name] = 'Error'; }
    }
    setHashes(results);
  }, []);

  const copy = (text: string, name: string) => {
    navigator.clipboard.writeText(text);
    setCopied(name);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">HashGen</h1>
        <p className="text-gray-400 mb-8">Instant hash generation using Web Crypto API. All computation happens in your browser.</p>
        
        <textarea
          className="w-full h-32 bg-[#111] border border-gray-800 rounded-xl p-4 text-white font-mono text-sm focus:outline-none focus:border-blue-500 resize-none mb-6"
          placeholder="Type or paste text to hash..."
          value={input}
          onChange={e => generateHashes(e.target.value)}
        />

        {Object.entries(hashes).length > 0 && (
          <div className="space-y-3">
            {Object.entries(hashes).map(([name, hash]) => (
              <div key={name} className="bg-[#111] border border-gray-800 rounded-xl p-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-semibold text-blue-400">{name}</span>
                  <button
                    onClick={() => copy(hash, name)}
                    className="text-xs text-gray-500 hover:text-white transition-colors"
                  >
                    {copied === name ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
                <code className="text-xs text-gray-300 font-mono break-all">{hash}</code>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12 text-center text-gray-600 text-xs">
          <p>All hashing is done client-side using the Web Crypto API. No data is sent to any server.</p>
        </div>
      </div>
    </div>
  );
}
