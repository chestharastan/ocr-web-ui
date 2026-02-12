import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Upload, FileText, Download, Image as ImageIcon, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
      setResult(null);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_BASE}/ocr`, formData);
      setResult(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || 'Failed to process image. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1>VisionText</h1>
        <p className="subtitle">High-precision Khmer OCR with Instant Document Conversion</p>
      </motion.header>

      <motion.section
        className="glass upload-section"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div
          className={`drop-zone ${isDragging ? 'dragging' : ''}`}
          onClick={() => fileInputRef.current.click()}
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            hidden
            accept="image/*"
          />
          {preview ? (
            <img src={preview} alt="Preview" className="preview-img" style={{ maxHeight: '200px', objectFit: 'contain' }} />
          ) : (
            <>
              <Upload size={48} />
              <div>
                <p style={{ fontSize: '1.2rem', fontWeight: 600 }}>Drop your image here</p>
                <p style={{ color: 'var(--text-muted)' }}>Supports PNG, JPG, JPEG, WEBP</p>
              </div>
            </>
          )}
        </div>

        <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            className="button"
            onClick={handleUpload}
            disabled={!file || loading}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            {loading ? <Loader2 className="animate-spin" /> : <FileText size={20} />}
            {loading ? 'Processing...' : 'Start OCR'}
          </button>

          {file && !loading && (
            <button
              className="button"
              style={{ background: 'transparent', border: '1px solid var(--border)' }}
              onClick={() => { setFile(null); setPreview(null); setResult(null); }}
            >
              Clear
            </button>
          )}
        </div>
      </motion.section>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass card"
            style={{ borderColor: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <AlertCircle />
              <p>{error}</p>
            </div>
          </motion.div>
        )}

        {result && (
          <motion.div
            className="results-grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="glass card">
              <div className="card-header">
                <span className="card-title">
                  <ImageIcon size={16} style={{ marginRight: '8px' }} />
                  Visual Result
                </span>
                {result.image_url && (
                  <a
                    href={`http://127.0.0.1:8000${result.image_url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="download-btn"
                  >
                    <Download size={14} /> View Full
                  </a>
                )}
              </div>
              <img
                src={result.image_url ? `http://127.0.0.1:8000${result.image_url}` : preview}
                alt="OCR Result"
                className="preview-img"
              />
            </div>

            <div className="glass card">
              <div className="card-header">
                <span className="card-title">
                  <FileText size={16} style={{ marginRight: '8px' }} />
                  Extracted Text
                </span>
                <a
                  href={`http://127.0.0.1:8000${result.docx_url}`}
                  className="download-btn"
                  download
                >
                  <Download size={14} /> Download DOCX
                </a>
              </div>
              <div className="text-area">
                {result.text}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer style={{ marginTop: 'auto', padding: '40px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
        &copy; 2026 VisionText OCR Engine. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
