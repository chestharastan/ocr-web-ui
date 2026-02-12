'use client';

import React from 'react';
import {
    Image as ImageIcon, Crosshair, List, ChevronDown,
    ZoomIn, ZoomOut, Maximize2, RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SidebarProps {
    showSidebar: boolean;
    isSourceRefOpen: boolean;
    setIsSourceRefOpen: (open: boolean) => void;
    isDetectionOpen: boolean;
    setIsDetectionOpen: (open: boolean) => void;
    isOutlineOpen: boolean;
    setIsOutlineOpen: (open: boolean) => void;
    sourceZoom: number;
    setSourceZoom: React.Dispatch<React.SetStateAction<number>>;
    sourcePan: { x: number, y: number };
    setSourcePan: React.Dispatch<React.SetStateAction<{ x: number, y: number }>>;
    detZoom: number;
    setDetZoom: React.Dispatch<React.SetStateAction<number>>;
    detPan: { x: number, y: number };
    setDetPan: React.Dispatch<React.SetStateAction<{ x: number, y: number }>>;
    fullImageUrl: string | null;
    processedImageUrl: string | null;
    handleMouseDown: (e: React.MouseEvent) => void;
    handleMouseMove: (type: 'source' | 'det') => (e: React.MouseEvent) => void;
    handleMouseUp: () => void;
    handleWheel: (type: 'source' | 'det') => (e: React.WheelEvent) => void;
    resetView: (type: 'source' | 'det') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
    showSidebar,
    isSourceRefOpen,
    setIsSourceRefOpen,
    isDetectionOpen,
    setIsDetectionOpen,
    isOutlineOpen,
    setIsOutlineOpen,
    sourceZoom,
    setSourceZoom,
    sourcePan,
    setSourcePan,
    detZoom,
    setDetZoom,
    detPan,
    setDetPan,
    fullImageUrl,
    processedImageUrl,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    handleWheel,
    resetView
}) => {
    return (
        <AnimatePresence>
            {showSidebar && (
                <motion.aside
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 450, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="bg-white border-r border-[#e1dfdd] flex flex-col shadow-sm z-50 overflow-hidden relative"
                >
                    <div className="h-10 border-b border-[#e1dfdd] px-4 flex items-center bg-slate-50 flex-shrink-0">
                        <span className="text-[0.65rem] font-bold text-slate-400 uppercase tracking-widest">Navigation & Tools</span>
                    </div>

                    <div className="flex flex-col flex-1 overflow-y-auto custom-scrollbar">
                        {/* DROPDOWN 1: SOURCE REFERENCE */}
                        <div className="border-b border-[#f1f1f1]">
                            <button
                                onClick={() => setIsSourceRefOpen(!isSourceRefOpen)}
                                className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <ImageIcon size={18} className={isSourceRefOpen ? 'text-[#2b579a]' : 'text-slate-400'} />
                                    <span className={`text-[0.8rem] font-bold ${isSourceRefOpen ? 'text-slate-800' : 'text-slate-600'}`}>Source Reference</span>
                                </div>
                                <motion.div animate={{ rotate: isSourceRefOpen ? 0 : -90 }}><ChevronDown size={18} className="text-slate-400" /></motion.div>
                            </button>
                            <AnimatePresence>
                                {isSourceRefOpen && (
                                    <motion.div initial={{ height: 0 }} animate={{ height: 350 }} exit={{ height: 0 }} className="overflow-hidden bg-slate-100 flex flex-col border-t border-[#e1dfdd]">
                                        <div className="h-8 px-2 flex items-center justify-end gap-1 bg-white/80 border-b border-[#e1dfdd]">
                                            <button onClick={() => setSourceZoom(Math.max(0.2, sourceZoom - 0.2))} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Zoom Out"><ZoomOut size={14} /></button>
                                            <button onClick={() => setSourceZoom(Math.min(5, sourceZoom + 0.2))} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Zoom In"><ZoomIn size={14} /></button>
                                            <button onClick={() => { setSourceZoom(1.4); setSourcePan({ x: 0, y: 0 }); }} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Fit to View"><Maximize2 size={14} /></button>
                                            <button onClick={() => resetView('source')} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Reset"><RotateCcw size={14} /></button>
                                        </div>
                                        <div className="flex-1 relative cursor-grab active:cursor-grabbing pattern-dots select-none overflow-hidden"
                                            onMouseDown={handleMouseDown} onMouseMove={handleMouseMove('source')} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel('source')}>
                                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: `translate(${sourcePan.x}px, ${sourcePan.y}px) scale(${sourceZoom})` }}>
                                                {fullImageUrl ? <img src={fullImageUrl} className="max-w-[95%] max-h-[95%] shadow-lg bg-white object-contain" alt="Source" draggable={false} /> : <div className="text-slate-400 text-xs text-center px-4"><ImageIcon size={24} className="mx-auto mb-2 opacity-30" /> NO SOURCE IMAGE</div>}
                                            </div>
                                            <div className="absolute bottom-2 left-2 bg-black/40 text-[0.55rem] text-white px-2 py-0.5 rounded-full">Pan & Wheel Zoom</div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* DROPDOWN 2: DETECTION PREVIEW */}
                        <div className="border-b border-[#f1f1f1]">
                            <button
                                onClick={() => setIsDetectionOpen(!isDetectionOpen)}
                                className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <Crosshair size={18} className={isDetectionOpen ? 'text-[#217346]' : 'text-slate-400'} />
                                    <span className={`text-[0.8rem] font-bold ${isDetectionOpen ? 'text-slate-800' : 'text-slate-600'}`}>Detection Preview</span>
                                </div>
                                <motion.div animate={{ rotate: isDetectionOpen ? 0 : -90 }}><ChevronDown size={18} className="text-slate-400" /></motion.div>
                            </button>
                            <AnimatePresence>
                                {isDetectionOpen && (
                                    <motion.div initial={{ height: 0 }} animate={{ height: 350 }} exit={{ height: 0 }} className="overflow-hidden bg-slate-100 flex flex-col border-t border-[#e1dfdd]">
                                        <div className="h-8 px-2 flex items-center justify-end gap-1 bg-white/80 border-b border-[#e1dfdd]">
                                            <button onClick={() => setDetZoom(Math.max(0.2, detZoom - 0.2))} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Zoom Out"><ZoomOut size={14} /></button>
                                            <button onClick={() => setDetZoom(Math.min(5, detZoom + 0.2))} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Zoom In"><ZoomIn size={14} /></button>
                                            <button onClick={() => { setDetZoom(1.4); setDetPan({ x: 0, y: 0 }); }} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Fit to View"><Maximize2 size={14} /></button>
                                            <button onClick={() => resetView('det')} className="p-1 hover:bg-slate-200 rounded text-slate-500" title="Reset"><RotateCcw size={14} /></button>
                                        </div>
                                        <div className="flex-1 relative cursor-grab active:cursor-grabbing pattern-dots select-none overflow-hidden"
                                            onMouseDown={handleMouseDown} onMouseMove={handleMouseMove('det')} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} onWheel={handleWheel('det')}>
                                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ transform: `translate(${detPan.x}px, ${detPan.y}px) scale(${detZoom})` }}>
                                                {processedImageUrl ? <img src={processedImageUrl} className="max-w-[95%] max-h-[95%] shadow-lg bg-white border-2 border-green-500/20 object-contain" alt="Detection" draggable={false} /> : <div className="text-slate-400 text-xs text-center px-4"><Crosshair size={24} className="mx-auto mb-2 opacity-30" /> NO DETECTION PREVIEW</div>}
                                            </div>
                                            <div className="absolute bottom-2 left-2 bg-green-600/60 text-[0.55rem] text-white px-2 py-0.5 rounded-full">OCR Detection Layers</div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* DROPDOWN 3: DOCUMENT OUTLINE */}
                        <div className="border-b border-[#f1f1f1]">
                            <button
                                onClick={() => setIsOutlineOpen(!isOutlineOpen)}
                                className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <List size={18} className={isOutlineOpen ? 'text-[#e67e22]' : 'text-slate-400'} />
                                    <span className={`text-[0.8rem] font-bold ${isOutlineOpen ? 'text-slate-800' : 'text-slate-600'}`}>Document Outline</span>
                                </div>
                                <motion.div animate={{ rotate: isOutlineOpen ? 0 : -90 }}><ChevronDown size={18} className="text-slate-400" /></motion.div>
                            </button>
                            <AnimatePresence>
                                {isOutlineOpen && (
                                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden bg-slate-50 border-t border-[#e1dfdd]">
                                        <div className="p-6 text-center">
                                            <div className="text-[0.65rem] font-bold uppercase tracking-widest text-slate-400 mb-2">Structure Analysis</div>
                                            <p className="text-[0.7rem] text-slate-500 leading-relaxed italic px-4">
                                                Your document's headings and structural elements will be automatically indexed here for quick navigation.
                                            </p>
                                            <div className="mt-4 flex flex-col gap-2">
                                                {[1, 2, 3].map(i => (
                                                    <div key={i} className="h-2 bg-slate-200 rounded-full w-full animate-pulse opacity-50" style={{ width: `${80 - (i * 15)}%`, margin: '0 auto' }}></div>
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
};
