'use client';
import { useState, useCallback, useRef } from 'react';

async function computeHashFromBuffer(data: ArrayBuffer, algo: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(algo, data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function computeHash(text: string, algo: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  return computeHashFromBuffer(data.buffer as ArrayBuffer, algo);
}

const ALGORITHMS = [
  { name: 'MD5', algo: 'MD5', note: '(not available in Web Crypto)' },
  { name: 'SHA-1', algo: 'SHA-1' },
  { name: 'SHA-256', algo: 'SHA-256' },
  { name: 'SHA-384', algo: 'SHA-384' },
  { name: 'SHA-512', algo: 'SHA-512' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

type Mode = 'text' | 'file';

export default function Home() {
  const [mode, setMode] = useState<Mode>('text');
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<number>(0);
  const [hashing, setHashing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateHashes = useCallback(async (text: string) => {
    setInput(text);
    if (!text) { setHashes({}); return; }
    const results: Record<string, string> = {};
    for (const { name, algo } of ALGORITHMS) {
      if (algo === 'MD5') {
        results[name] = 'Use SHA-256+ for security';
        continue;
      }
      try {
        results[name] = await computeHash(text, algo);
      } catch { results[name] = 'Error'; }
    }
    setHashes(results);
  }, []);

  const hashFile = useCallback(async (file: File) => {
    setFileName(file.name);
    setFileSize(file.size);
    setHashing(true);
    setHashes({});
    try {
      const buffer = await file.arrayBuffer();
      const results: Record<string, string> = {};
      for (const { name, algo } of ALGORITHMS) {
        if (algo === 'MD5') {
          results[name] = 'Use SHA-256+ for security';
          continue;
        }
        try {
          results[name] = await computeHashFromBuffer(buffer, algo);
        } catch { results[name] = 'Error'; }
      }
      setHashes(results);
    } finally {
      setHashing(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      setMode('file');
      hashFile(file);
    }
  }, [hashFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) hashFile(file);
  }, [hashFile]);

  const copy = (text: string, name: string) => {
    navigator.clipboard.writeText(text);
    setCopied(name);
    setTimeout(() => setCopied(''), 2000);
  };

  const clearFile = () => {
    setFileName(null);
    setFileSize(0);
    setHashes({});
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div
      className="min-h-screen bg-[#0a0a0a] text-white p-6"
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      {dragOver && (
        <div className="fixed inset-0 bg-blue-500/10 border-4 border-dashed border-blue-500 z-50 flex items-center justify-center pointer-events-none">
          <div className="text-2xl font-bold text-blue-400">Drop file to hash</div>
        </div>
      )}
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">HashGen</h1>
        <p className="text-gray-400 mb-6">Instant hash generation using Web Crypto API. All computation happens in your browser.</p>

        {/* Mode Toggle */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => { setMode('text'); clearFile(); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              mode === 'text' ? 'bg-blue-600 text-white' : 'bg-[#111] border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            Text Input
          </button>
          <button
            onClick={() => { setMode('file'); setInput(''); setHashes({}); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              mode === 'file' ? 'bg-blue-600 text-white' : 'bg-[#111] border border-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            File Hash
          </button>
        </div>

        {mode === 'text' ? (
          <textarea
            className="w-full h-32 bg-[#111] border border-gray-800 rounded-xl p-4 text-white font-mono text-sm focus:outline-none focus:border-blue-500 resize-none mb-6"
            placeholder="Type or paste text to hash..."
            value={input}
            onChange={e => generateHashes(e.target.value)}
          />
        ) : (
          <div className="mb-6">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full h-40 bg-[#111] border-2 border-dashed border-gray-700 hover:border-blue-500 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors"
            >
              {hashing ? (
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-gray-400 text-sm">Hashing {fileName}...</p>
                </div>
              ) : fileName ? (
                <div className="text-center">
                  <div className="text-3xl mb-2">📄</div>
                  <p className="text-white font-medium">{fileName}</p>
                  <p className="text-gray-500 text-sm">{formatFileSize(fileSize)}</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); clearFile(); }}
                    className="mt-2 text-xs text-red-400 hover:text-red-300 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-3xl mb-2">📁</div>
                  <p className="text-gray-400">Drop a file here or click to browse</p>
                  <p className="text-gray-600 text-xs mt-1">Any file type supported</p>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>
        )}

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
