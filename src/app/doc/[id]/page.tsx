'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';
import '../editor.css';
import { useParams } from 'next/navigation';

// Import Components
import { TopRibbon } from '../../components/TopRibbon';
import { Sidebar } from '../../components/Sidebar';
import { EditorCanvas } from '../../components/EditorCanvas';
import { EditorFooter } from '../../components/EditorFooter';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export default function DocEditorPage() {
    const params = useParams();
    const urlId = params?.id as string;

    const [resultText, setResultText] = useState<string>('');
    const [docxUrl, setDocxUrl] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [historyId, setHistoryId] = useState<string | null>(urlId || null);
    const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
    const [isSaving, setIsSaving] = useState(false);
    const [showSaveSuccess, setShowSaveSuccess] = useState(false);

    // Sidebar States
    const [showSidebar, setShowSidebar] = useState(false);
    const [isSourceRefOpen, setIsSourceRefOpen] = useState(false);
    const [isDetectionOpen, setIsDetectionOpen] = useState(false);
    const [isOutlineOpen, setIsOutlineOpen] = useState(false);

    // Toolbar States
    const [fontSize, setFontSize] = useState(11);
    const [zoom, setZoom] = useState(100);
    const [isZoomOpen, setIsZoomOpen] = useState(false);
    const [activeHeading, setActiveHeading] = useState<string | number>('Normal text');
    const [isHeadingOpen, setIsHeadingOpen] = useState(false);
    const [pageCount, setPageCount] = useState(1);

    // Interaction States
    const [isDragging, setIsDragging] = useState(false);

    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

    // Source Reference View State
    const [sourceZoom, setSourceZoom] = useState(1);
    const [sourcePan, setSourcePan] = useState({ x: 0, y: 0 });

    // Detection Preview View State
    const [detZoom, setDetZoom] = useState(1);
    const [detPan, setDetPan] = useState({ x: 0, y: 0 });

    const editorRef = useRef<HTMLDivElement>(null);
    const quillRef = useRef<any>(null);

    // --- Toolbar Handlers ---
    const handleUndo = () => {
        if (quillRef.current) {
            quillRef.current.getEditor().history.undo();
        }
    };

    const handleRedo = () => {
        if (quillRef.current) {
            quillRef.current.getEditor().history.redo();
        }
    };

    const handlePrint = () => {
        window.print();
    };

    // Initial Load
    useEffect(() => {
        const fetchDocument = async () => {
            if (urlId) {
                try {
                    let item;
                    // Check if urlId looks like a UUID (typical job_id)
                    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(urlId);

                    if (isUuid) {
                        const response = await axios.get(`${API_BASE}/ocr/history/by-job/${urlId}`);
                        item = response.data;
                    } else {
                        // Fallback/Backward compatibility for integer IDs
                        const response = await axios.get(`${API_BASE}/ocr/history`);
                        const allHistory = response.data;
                        item = allHistory.find((h: any) => String(h.id) === String(urlId));
                    }

                    if (item) {
                        setResultText(item.text || '');
                        setHistoryId(String(item.id));
                        if (item.job_id) {
                            setImageUrl(`/api/v1/ocr/result/${item.job_id}/image`);
                            setDocxUrl(`/api/v1/ocr/result/${item.job_id}/docx`);
                        }
                    }
                } catch (err) {
                    console.error("Failed to fetch document by URL ID:", err);
                }
            } else {
                // Fallback to localStorage if no URL ID
                const savedText = localStorage.getItem('ocr_result_text');
                const savedDocx = localStorage.getItem('ocr_docx_url');
                const savedImage = localStorage.getItem('ocr_image_url');
                const savedHistoryId = localStorage.getItem('ocr_history_id');

                if (savedText) setResultText(savedText);
                if (savedDocx) setDocxUrl(savedDocx);
                if (savedImage) setImageUrl(savedImage);
                if (savedHistoryId) setHistoryId(savedHistoryId);
            }
        };

        fetchDocument();

        // Close all Quill toolbar dropdowns on mount/refresh
        const closeAllDropdowns = () => {
            const pickers = document.querySelectorAll('.ql-picker');
            pickers.forEach((picker) => {
                picker.classList.remove('ql-expanded');
            });
        };

        closeAllDropdowns();
        const timer = setTimeout(closeAllDropdowns, 100);
        return () => clearTimeout(timer);
    }, [urlId]);

    const toggleFullscreen = () => {
        if (!editorRef.current) return;
        if (!document.fullscreenElement) {
            editorRef.current.requestFullscreen().catch(() => { });
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const handleSave = async () => {
        const id = historyId || urlId;
        if (!id) return;
        setIsSaving(true);
        try {
            await axios.put(`${API_BASE}/ocr/history/${id}`, { text: resultText });
            setShowSaveSuccess(true);
            setTimeout(() => setShowSaveSuccess(false), 3000);
        } catch (err) {
            console.error(err);
        } finally {
            setIsSaving(false);
        }
    };

    // --- Interaction Logic Factory ---
    const handleWheel = (type: 'source' | 'det') => (e: React.WheelEvent) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        if (type === 'source') {
            setSourceZoom(prev => Math.min(5, Math.max(0.2, prev + delta)));
        } else {
            setDetZoom(prev => Math.min(5, Math.max(0.2, prev + delta)));
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setLastMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (type: 'source' | 'det') => (e: React.MouseEvent) => {
        if (!isDragging) return;
        const dx = e.clientX - lastMousePos.x;
        const dy = e.clientY - lastMousePos.y;
        if (type === 'source') {
            setSourcePan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
        } else {
            setDetPan(prev => ({ x: prev.x + dx, y: prev.y + dy }));
        }
        setLastMousePos({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => setIsDragging(false);

    const resetView = (type: 'source' | 'det') => {
        if (type === 'source') {
            setSourceZoom(1);
            setSourcePan({ x: 0, y: 0 });
        } else {
            setDetZoom(1);
            setDetPan({ x: 0, y: 0 });
        }
    };

    const modules = useMemo(() => ({
        toolbar: '#custom-toolbar-head',
        history: {
            delay: 1000,
            maxStack: 100,
            userOnly: true
        }
    }), []);

    const formats = [
        'header', 'font', 'size',
        'bold', 'italic', 'underline', 'strike',
        'color', 'background',
        'script',
        'list', 'indent',
        'link', 'image', 'video',
        'align'
    ];

    const fullDocxUrl = useMemo(() => {
        if (!docxUrl) return null;
        if (docxUrl.startsWith('http')) return docxUrl;
        return `http://127.0.0.1:8000${docxUrl}`;
    }, [docxUrl]);

    const fullImageUrl = useMemo(() => {
        if (!imageUrl) return null;
        if (imageUrl.startsWith('http')) return imageUrl;
        return `http://127.0.0.1:8000${imageUrl}`;
    }, [imageUrl]);

    const processedImageUrl = useMemo(() => {
        if (!imageUrl) return null;
        const base = imageUrl.startsWith('http') ? imageUrl : `http://127.0.0.1:8000${imageUrl}`;
        return `${base}?type=processed`;
    }, [imageUrl]);

    const wordCount = useMemo(() => {
        return resultText.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
    }, [resultText]);

    return (
        <main className="h-screen w-full bg-[#f3f2f1] flex flex-col font-sans overflow-hidden">
            <div
                ref={editorRef}
                className={`flex-1 min-h-0 flex flex-col bg-[#f3f2f1] relative ${isFullscreen ? 'fixed inset-0 z-[1000]' : ''}`}
            >
                <TopRibbon
                    isFullscreen={isFullscreen}
                    toggleFullscreen={toggleFullscreen}
                    showSaveSuccess={showSaveSuccess}
                    showSidebar={showSidebar}
                    setShowSidebar={setShowSidebar}
                    handleSave={handleSave}
                    isSaving={isSaving}
                    fullDocxUrl={fullDocxUrl}
                    handleUndo={handleUndo}
                    handleRedo={handleRedo}
                    handlePrint={handlePrint}
                    zoom={zoom}
                    setZoom={setZoom}
                    isZoomOpen={isZoomOpen}
                    setIsZoomOpen={setIsZoomOpen}
                    isHeadingOpen={isHeadingOpen}
                    setIsHeadingOpen={setIsHeadingOpen}
                    activeHeading={activeHeading}
                    fontSize={fontSize}
                    setFontSize={setFontSize}
                    quillRef={quillRef}
                />

                <div className="flex-1 min-h-0 flex overflow-hidden">
                    <Sidebar
                        showSidebar={showSidebar}
                        isSourceRefOpen={isSourceRefOpen}
                        setIsSourceRefOpen={setIsSourceRefOpen}
                        isDetectionOpen={isDetectionOpen}
                        setIsDetectionOpen={setIsDetectionOpen}
                        isOutlineOpen={isOutlineOpen}
                        setIsOutlineOpen={setIsOutlineOpen}
                        sourceZoom={sourceZoom}
                        setSourceZoom={setSourceZoom}
                        sourcePan={sourcePan}
                        setSourcePan={setSourcePan}
                        detZoom={detZoom}
                        setDetZoom={setDetZoom}
                        detPan={detPan}
                        setDetPan={setDetPan}
                        fullImageUrl={fullImageUrl}
                        processedImageUrl={processedImageUrl}
                        handleMouseDown={handleMouseDown}
                        handleMouseMove={handleMouseMove}
                        handleMouseUp={handleMouseUp}
                        handleWheel={handleWheel}
                        resetView={resetView}
                    />

                    <div className="flex-1 min-h-0 flex flex-col relative bg-[#f3f2f1]">
                        <button
                            onClick={() => setShowSidebar(!showSidebar)}
                            className={`fixed top-1/2 -translate-y-1/2 z-[2001] bg-white border border-[#e1dfdd] shadow-lg rounded-full w-8 h-20 flex items-center justify-center text-[#2b579a] hover:bg-indigo-50 transition-all ${showSidebar ? 'left-[434px]' : 'left-0 hover:left-2'}`}
                            style={{ transition: 'left 0.3s ease, background-color 0.2s' }}
                        >
                            {showSidebar ? (
                                <ChevronLeft size={24} strokeWidth={3} className="text-[#2b579a] group-hover:opacity-80" />
                            ) : (
                                <ChevronRight size={26} strokeWidth={3} className="text-[#2b579a] group-hover:opacity-80" />
                            )}
                        </button>

                        <EditorCanvas
                            zoom={zoom}
                            isFullscreen={isFullscreen}
                            resultText={resultText}
                            setResultText={setResultText}
                            quillRef={quillRef}
                            modules={modules}
                            formats={formats}
                            pageCount={pageCount}
                            setPageCount={setPageCount}
                            setActiveHeading={setActiveHeading}
                            fontSize={fontSize}
                            setFontSize={setFontSize}
                        />
                    </div>
                </div>

                <EditorFooter wordCount={wordCount} pageCount={pageCount} />
            </div>
        </main >
    );
}
