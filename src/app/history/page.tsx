'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, FileText, Download, Trash2, ChevronRight, Loader2, Edit3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useRouter } from 'next/navigation';

interface HistoryItem {
  id: number;
  job_id: string;
  name: string;
  date: string;
  size: number;
  path: string;
  text?: string;
}

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/ocr/history`);
      setHistory(response.data);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (filename: string) => {
    window.open(`${API_BASE}/ocr/doc/${filename}`, '_blank');
  };

  const deleteRecord = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      await axios.delete(`${API_BASE}/ocr/history/by-job/${jobId}`);
      setHistory(prev => prev.filter(item => item.job_id !== jobId));
    } catch (err) {
      console.error('Failed to delete record:', err);
      alert('Failed to delete history record.');
    }
  };

  const openInEditor = (item: HistoryItem) => {
    // Save to localStorage to simulate the OCR flow
    localStorage.setItem('ocr_result_text', item.text || '');
    localStorage.setItem('ocr_docx_url', `/api/v1/ocr/doc/${item.path}`);
    localStorage.setItem('ocr_image_url', `/api/v1/ocr/result/${item.job_id}/image`);
    localStorage.setItem('ocr_history_id', String(item.id));
    router.push(`/doc/${item.job_id}`);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredHistory = history.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-50 py-16 px-5">
      <div className="max-w-[900px] mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex-1">
            <Link href="/" className="flex items-center gap-2 text-slate-500 no-underline font-semibold mb-6 transition-colors hover:text-indigo-500 w-fit">
              <ArrowLeft size={18} />
              <span>Back to OCR</span>
            </Link>
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                <Clock size={32} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-800 mb-1">Recent Documents</h1>
                <p className="text-slate-500">Manage, edit, and download your previous OCR conversions</p>
              </div>
            </div>
          </div>

          <div className="relative group">
            <div className={`flex items-center bg-white rounded-full px-4 h-12 gap-3 border transition-all duration-300 min-w-[280px] shadow-sm ${searchQuery ? 'border-indigo-500 ring-4 ring-indigo-500/10' : 'border-slate-200 hover:border-slate-300'}`}>
              <FileText size={18} className={searchQuery ? 'text-indigo-500' : 'text-slate-400'} />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-[0.9rem] font-medium text-slate-700 w-full placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[32px] border border-slate-200 shadow-sm">
            <Loader2 className="animate-spin text-indigo-500 mb-4" size={48} />
            <p className="text-slate-500 font-medium">Loading your documents...</p>
          </div>
        ) : (
          <section className="flex flex-col gap-4">
            <AnimatePresence mode="popLayout">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((doc, idx) => (
                  <motion.div
                    key={doc.id}
                    layout
                    className="bg-white p-5 px-6 rounded-[22px] border border-slate-200 flex items-center gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:border-indigo-500 hover:shadow-indigo-500/5 group"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300">
                      <FileText size={24} />
                    </div>
                    <div className="flex-1 min-w-0 cursor-pointer" onClick={() => openInEditor(doc)}>
                      <h3 className="text-lg font-bold text-slate-800 mb-1 truncate">{doc.name}</h3>
                      <div className="flex items-center gap-2 text-slate-400 text-[0.85rem] font-medium">
                        <span>{doc.date}</span>
                        <span className="font-bold text-slate-300">•</span>
                        <span>{formatSize(doc.size)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 md:gap-3">
                      <button
                        className="w-10 h-10 rounded-xl border-none flex items-center justify-center cursor-pointer transition-all bg-indigo-50 text-indigo-600 hover:bg-indigo-500 hover:text-white hover:scale-110 shadow-sm"
                        title="Edit in Document Editor"
                        onClick={() => openInEditor(doc)}
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        className="w-10 h-10 rounded-xl border-none flex items-center justify-center cursor-pointer transition-all bg-green-50 text-green-600 hover:bg-green-500 hover:text-white hover:scale-110 shadow-sm"
                        title="Download DOCX"
                        onClick={() => downloadFile(doc.path)}
                      >
                        <Download size={18} />
                      </button>
                      <button
                        className="w-10 h-10 rounded-xl border-none flex items-center justify-center cursor-pointer transition-all bg-red-50 text-red-500 hover:bg-red-500 hover:text-white hover:scale-110 shadow-sm"
                        title="Delete Record"
                        onClick={() => deleteRecord(doc.job_id)}
                      >
                        <Trash2 size={18} />
                      </button>
                      <div className="ml-1 hidden md:block">
                        <ChevronRight className="text-slate-300 group-hover:text-indigo-400 transition-colors" size={20} />
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <motion.div
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[32px] border border-slate-200 shadow-sm"
                >
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <FileText size={40} className="text-slate-200" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                    {searchQuery ? `No results for "${searchQuery}"` : "No documents found"}
                  </h3>
                  <p className="text-slate-500 mb-8 max-w-xs">
                    {searchQuery ? "Try searching for a different name or clear the search." : "Start by uploading an image on the main page to see your history here."}
                  </p>
                  {!searchQuery && (
                    <Link href="/" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold no-underline hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-600/20">
                      Process New Image
                    </Link>
                  )}
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      Clear Search
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        )}
      </div>
    </main>
  );
}
