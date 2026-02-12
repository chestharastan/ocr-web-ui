'use client';

import React, { useState, useRef, ChangeEvent } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { Upload, X, ArrowRight, Loader2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function Home() {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const validFiles = Array.from(newFiles).filter(file => file.type.startsWith('image/'));
    if (validFiles.length === 0) {
      setError('Please select valid image files.');
      return;
    }
    setFiles(prev => [...prev, ...validFiles]);
    const newPreviews = validFiles.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
    setError(null);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    URL.revokeObjectURL(previews[index]);
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    // Reset input value to allow selecting same file again
    if (e.target) e.target.value = '';
  };

  const startOCR = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);

    try {
      console.log(`Starting parallel OCR for ${files.length} files...`);

      // Map files to OCR promises for parallel execution (Fast!)
      const ocrPromises = files.map(async (file, index) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await axios.post(`${API_BASE}/ocr`, formData);
        console.log(`OCR response for file ${index + 1}:`, response.data);
        return response.data;
      });

      const results = await Promise.all(ocrPromises);

      let unifiedText = '';
      let lastDocx = null;
      let lastId = null;

      results.forEach((res) => {
        unifiedText += (unifiedText ? '\n\n' : '') + (res.text || '');
        if (res.docx_url) lastDocx = res.docx_url;
        if (res.id) lastId = res.id;
      });

      if (!unifiedText && files.length > 0) {
        throw new Error('No text was successfully extracted.');
      }

      // Save results to localStorage to be picked up by the /doc page
      localStorage.setItem('ocr_result_text', unifiedText);
      localStorage.setItem('ocr_docx_url', lastDocx || '');
      localStorage.setItem('ocr_image_url', results[0]?.image_url || '');
      localStorage.setItem('ocr_history_id', lastId ? String(lastId) : '');

      console.log('Redirecting to document...');
      if (lastId) {
        // Use job_id for "encrypted" looking URL if available, otherwise fallback to id
        const redirectId = results[results.length - 1]?.job_id || lastId;
        router.push(`/doc/${redirectId}`);
      } else {
        router.push('/doc');
      }
    } catch (err: any) {
      console.error('OCR Error:', err);
      const msg = err.response?.data?.detail || err.message || 'OCR failed. Please check your backend connection.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-slate-50 px-5 py-16">
      <div className="max-w-[1000px] mx-auto">
        <div className="flex justify-end mb-8">
          <Link
            href="/history"
            className="flex items-center gap-2 bg-white text-indigo-600 px-5 py-2.5 rounded-xl no-underline font-semibold text-[0.9rem] border border-slate-200 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-500"
          >
            <Clock size={18} />
            <span>Recent Documents</span>
          </Link>
        </div>

        <header className="text-center mb-12">
          <h1 className="text-5xl md:text-7xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] animate-text bg-clip-text text-transparent mb-4 tracking-tighter">
            VisionText
          </h1>
          <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-medium">Instantly convert images to professional documents with high precision</p>
        </header>

        <div className="p-8 md:p-12 rounded-[32px] border border-black/5 bg-white shadow-2xl overflow-hidden relative">
          {/* Decorative background blur */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-50 -z-10"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-100 rounded-full blur-3xl opacity-50 -z-10"></div>

          <div
            className={`border-4 border-dashed rounded-3xl py-16 md:py-24 px-10 text-center cursor-pointer transition-all duration-300 ${isDragging
              ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01]'
              : 'border-slate-200 bg-slate-50/30 hover:border-indigo-400 hover:bg-slate-50/80 hover:scale-[1.01]'
              }`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFiles(e.dataTransfer.files); }}
          >
            <input type="file" ref={fileInputRef} onChange={handleFileChange} hidden accept="image/*" multiple />
            <Upload size={64} className={`mx-auto mb-6 transition-colors ${isDragging ? 'text-indigo-600' : 'text-indigo-400'}`} />
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Select or Drop Images</h2>
            <p className="text-slate-400 font-medium">Supports PNG, JPG, JPEG, WEBP</p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 px-6 py-4 rounded-2xl mt-8 text-center font-semibold border border-red-100 animate-pulse">
              {error}
            </div>
          )}

          {previews.length > 0 && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-6 mt-12">
              <AnimatePresence>
                {previews.map((src, idx) => (
                  <motion.div
                    key={src}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 border-slate-100 group shadow-md"
                    initial={{ scale: 0.8, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.8, opacity: 0, y: 20 }}
                  >
                    <img src={src} alt="Upload" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
                    <button
                      className="absolute top-3 right-3 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-red-600 shadow-lg z-10"
                      onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
                    >
                      <X size={18} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-12">
            {previews.length > 0 && (
              <button
                className="bg-slate-100 text-slate-600 px-8 py-4 rounded-2xl font-bold border-none cursor-pointer hover:bg-slate-200 transition-all active:scale-95 px-10"
                onClick={() => { setFiles([]); setPreviews([]); }}
              >
                Clear All
              </button>
            )}
            <button
              className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 border-none cursor-pointer text-lg shadow-xl shadow-indigo-600/20 disabled:opacity-50 disabled:shadow-none hover:-translate-y-1 hover:shadow-indigo-600/30 transition-all active:scale-95 disabled:pointer-events-none"
              disabled={files.length === 0 || loading}
              onClick={startOCR}
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <Loader2 className="animate-spin" />
                  <span>Processing...</span>
                </div>
              ) : (
                <>
                  <span>Start OCR Processing</span>
                  <ArrowRight size={22} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      <style jsx global>{`
        @keyframes text {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-text {
          animation: text 5s ease infinite;
        }
      `}</style>
    </main>
  );
}
