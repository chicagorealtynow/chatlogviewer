'use client';

import { useState } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { Dashboard } from '@/components/Dashboard';
import { parseHistory } from '@/lib/parser';
import { AnalyzedConversation } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [data, setData] = useState<AnalyzedConversation[] | null>(null);

  const handleFileSelect = (content: string) => {
    // Process off-thread to avoid UI freeze if large? 
    // For now simple sync implementation as mostly fast enough for logic simple
    setTimeout(() => {
      const parsed = parseHistory(content);
      setData(parsed);
    }, 100);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30">
      <AnimatePresence mode="wait">
        {!data ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center min-h-screen p-4 overflow-hidden"
          >

            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px]" />
              <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[120px]" />
            </div>

            <div className="relative z-10 w-full max-w-2xl text-center mb-12">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-slate-200 to-purple-200">
                Unlock Your Chat History
              </h1>
              <p className="text-lg text-slate-400 max-w-lg mx-auto">
                Visualize, analyze, and rediscover your ChatGPT conversations with beautiful insights and smart categorization.
              </p>
            </div>

            <div className="relative z-10 w-full">
              <FileUpload onFileSelect={handleFileSelect} />
            </div>

            <div className="mt-16 relative z-10 flex gap-8 text-slate-500 text-sm">
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                  <span className="text-xl">📊</span>
                </div>
                <span>Smart Analytics</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                  <span className="text-xl">🔍</span>
                </div>
                <span>Deep Search</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                  <span className="text-xl">🔒</span>
                </div>
                <span>100% Private</span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="h-screen"
          >
            <Dashboard data={data} onBack={() => setData(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
