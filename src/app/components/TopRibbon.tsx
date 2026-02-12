'use client';

import React from 'react';
import Link from 'next/link';
import {
    ArrowLeft, Save, Maximize2, Minimize2, Check, Loader2, Download,
    ChevronLeft, ChevronRight, ChevronDown, Undo2, Redo2, Printer,
    Type, Highlighter, MessageSquarePlus, Minus, Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TopRibbonProps {
    isFullscreen: boolean;
    toggleFullscreen: () => void;
    showSaveSuccess: boolean;
    showSidebar: boolean;
    setShowSidebar: (show: boolean) => void;
    handleSave: () => Promise<void>;
    isSaving: boolean;
    fullDocxUrl: string | null;
    handleUndo: () => void;
    handleRedo: () => void;
    handlePrint: () => void;
    zoom: number;
    setZoom: (zoom: number) => void;
    isZoomOpen: boolean;
    setIsZoomOpen: (open: boolean) => void;
    isHeadingOpen: boolean;
    setIsHeadingOpen: (open: boolean) => void;
    activeHeading: string | number;
    fontSize: number;
    setFontSize: React.Dispatch<React.SetStateAction<number>>;
    quillRef: React.RefObject<any>;
}

const getHeadingLabel = (val: string | number) => {
    if (val === '') return '';
    if (val === 'Normal text' || !val) return 'Normal text';
    if (val === 'huge') return 'Title';
    if (val === 'large') return 'Subtitle';
    if (typeof val === 'number') return `Heading ${val}`;
    return val;
};

export const TopRibbon: React.FC<TopRibbonProps> = ({
    isFullscreen,
    toggleFullscreen,
    showSaveSuccess,
    showSidebar,
    setShowSidebar,
    handleSave,
    isSaving,
    fullDocxUrl,
    handleUndo,
    handleRedo,
    handlePrint,
    zoom,
    setZoom,
    isZoomOpen,
    setIsZoomOpen,
    isHeadingOpen,
    setIsHeadingOpen,
    activeHeading,
    fontSize,
    setFontSize,
    quillRef
}) => {
    return (
        <div className="bg-[#2b579a] text-white flex-shrink-0 z-[1001] shadow-md relative overflow-visible">
            <div className="h-9 flex items-center px-4 gap-6 border-b border-white/10">
                <Link href="/" className="bg-[#183d73] px-6 h-full flex items-center gap-2 font-bold text-[0.75rem] no-underline text-white hover:bg-[#1e4b8d] transition-all">
                    <ArrowLeft size={18} strokeWidth={3} />
                    <span>FILE</span>
                </Link>
                <div className="flex-1 text-center font-semibold text-[0.75rem] opacity-90 tracking-wide truncate">
                    VisionText Professional Editor
                </div>
                <div className="flex items-center gap-3">
                    <AnimatePresence>
                        {showSaveSuccess && (
                            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-green-300 text-[0.65rem] font-bold">SAVED</motion.span>
                        )}
                    </AnimatePresence>
                    <button className="p-1.5 hover:bg-white/10 rounded transition-colors" onClick={toggleFullscreen}>
                        {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                    </button>
                </div>
            </div>

            <div className="bg-white px-8 h-10 flex items-center justify-between border-b border-[#e1dfdd]">
                <div className="flex gap-6 h-full items-center">
                    <button
                        onClick={() => setShowSidebar(!showSidebar)}
                        className={`h-8 w-8 flex items-center justify-center rounded hover:bg-slate-100 transition-colors ${showSidebar ? 'text-[#2b579a] bg-slate-50' : 'text-slate-500'}`}
                    >
                        {showSidebar ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                    </button>
                    <span className="w-px h-6 bg-slate-200 ml-[-10px]"></span>
                    <span className="text-[#2b579a] border-b-[3px] border-[#2b579a] font-bold text-[0.8rem] h-full flex items-center cursor-pointer">Home</span>
                    {['Insert', 'Layout', 'References', 'Review', 'Future Work'].map(tab => (
                        <span key={tab} className="text-[#323130] text-[0.8rem] h-full flex items-center cursor-pointer border-b-[3px] border-transparent hover:border-[#edebe9] transition-colors font-medium">{tab}</span>
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={handleSave} disabled={isSaving} className="bg-[#2b579a] text-white px-4 py-1 rounded-sm text-[0.75rem] font-bold hover:bg-[#1e4b8d] flex items-center gap-2">
                        {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} />}
                        Save
                    </button>
                    {fullDocxUrl && (
                        <a href={fullDocxUrl} className="bg-[#217346] text-white px-4 py-1 rounded-sm text-[0.75rem] font-bold hover:bg-[#1a5c38] no-underline flex items-center gap-2" download>
                            <Download size={12} />
                            Export
                        </a>
                    )}
                </div>
            </div>

            <div className="bg-[#edf2fa] border-b border-[#e1dfdd] px-2 py-1 flex items-center gap-1 relative">
                <div id="custom-toolbar-head" className="flex items-center gap-0.5 !border-none !p-0 !bg-transparent">
                    <div className="ql-formats !m-0 flex items-center">
                        <button type="button" className="!p-1.5 !w-auto !h-auto hover:bg-slate-200 rounded transition-colors flex items-center justify-center translate-y-[-1px]" onClick={handleUndo}><Undo2 size={16} /></button>
                        <button type="button" className="!p-1.5 !w-auto !h-auto hover:bg-slate-200 rounded transition-colors flex items-center justify-center translate-y-[-1px]" onClick={handleRedo}><Redo2 size={16} /></button>
                        <button type="button" className="!p-1.5 !w-auto !h-auto hover:bg-slate-200 rounded transition-colors flex items-center justify-center translate-y-[-1px]" onClick={handlePrint}><Printer size={16} /></button>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    <div className="relative">
                        <div
                            className={`flex items-center px-2 py-1 hover:bg-slate-200 rounded cursor-pointer gap-1 transition-colors h-7 ${isZoomOpen ? 'bg-slate-200' : ''}`}
                            onClick={() => {
                                setIsZoomOpen(!isZoomOpen);
                                setIsHeadingOpen(false);
                            }}
                        >
                            <span className="text-[0.75rem] font-medium text-[#444] min-w-[32px] text-center">{zoom}%</span>
                            <ChevronDown size={12} className={`text-[#444] transition-transform ${isZoomOpen ? 'rotate-180' : ''}`} />
                        </div>

                        <AnimatePresence>
                            {isZoomOpen && (
                                <>
                                    <div className="fixed inset-0 z-[1999]" onClick={() => setIsZoomOpen(false)} />
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute top-full left-0 mt-1 w-24 bg-white border border-[#e1dfdd] rounded-md shadow-lg z-[2000] py-1 overflow-hidden"
                                    >
                                        {['Fit to Width', 50, 75, 100, 125, 150, 200].map((level) => (
                                            <div
                                                key={level}
                                                className={`px-3 py-1.5 text-[0.75rem] hover:bg-slate-100 cursor-pointer transition-colors flex items-center justify-between ${zoom === level || (level === 'Fit to Width' && zoom === 125) ? 'bg-blue-50 text-blue-700 font-bold' : 'text-[#444]'}`}
                                                onClick={() => {
                                                    if (level === 'Fit to Width') {
                                                        setZoom(125);
                                                    } else {
                                                        setZoom(level as number);
                                                    }
                                                    setIsZoomOpen(false);
                                                }}
                                            >
                                                <span>{typeof level === 'string' ? level : `${level}%`}</span>
                                                {(zoom === level || (level === 'Fit to Width' && zoom === 125)) && <Check size={12} />}
                                            </div>
                                        ))}
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    {/* Custom Heading Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => {
                                setIsHeadingOpen(!isHeadingOpen);
                                setIsZoomOpen(false);
                            }}
                            className={`h-7 px-3 hover:bg-slate-200 rounded text-xs font-medium transition-colors flex items-center gap-2 min-w-[120px] border border-slate-200 bg-white ${isHeadingOpen ? 'bg-slate-200' : ''}`}
                        >
                            <span>{getHeadingLabel(activeHeading)}</span>
                            <ChevronDown size={14} className={`transition-transform ${isHeadingOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {isHeadingOpen && (
                                <>
                                    <div className="fixed inset-0 z-[1999]" onClick={() => setIsHeadingOpen(false)} />
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.15 }}
                                        className="absolute top-full left-0 mt-1 bg-[#1f1f1f] rounded-lg shadow-xl border border-[#333] py-1 z-[2000] min-w-[240px] flex flex-col overflow-hidden"
                                    >
                                        {/* Normal text */}
                                        <button
                                            onClick={() => {
                                                if (quillRef.current) {
                                                    const quill = quillRef.current.getEditor();
                                                    const selection = quill.getSelection();
                                                    if (selection) {
                                                        quill.formatLine(selection.index, selection.length || 1, 'header', false);
                                                        quill.formatText(selection.index, selection.length || 1, 'size', false);
                                                    }
                                                }
                                                setIsHeadingOpen(false);
                                            }}
                                            className="w-full text-left flex items-center gap-3 text-[#e1e1e1] transition-colors"
                                        >
                                            <span className="w-4"></span>
                                            <span className="text-sm">Normal text</span>
                                        </button>

                                        {/* Title */}
                                        <button
                                            onClick={() => {
                                                if (quillRef.current) {
                                                    const quill = quillRef.current.getEditor();
                                                    const selection = quill.getSelection();
                                                    if (selection) {
                                                        quill.formatLine(selection.index, selection.length || 1, 'header', 1);
                                                        quill.formatText(selection.index, selection.length || 1, 'size', 'huge');
                                                    }
                                                }
                                                setIsHeadingOpen(false);
                                            }}
                                            className="w-full text-left flex items-center gap-3 text-white transition-colors"
                                        >
                                            <span className="w-4"></span>
                                            <span className="text-2xl font-bold">Title</span>
                                        </button>

                                        {/* Subtitle */}
                                        <button
                                            onClick={() => {
                                                if (quillRef.current) {
                                                    const quill = quillRef.current.getEditor();
                                                    const selection = quill.getSelection();
                                                    if (selection) {
                                                        quill.formatLine(selection.index, selection.length || 1, 'header', 2);
                                                        quill.formatText(selection.index, selection.length || 1, 'size', 'large');
                                                    }
                                                }
                                                setIsHeadingOpen(false);
                                            }}
                                            className="w-full text-left flex items-center gap-3 text-[#999] transition-colors"
                                        >
                                            <span className="w-4"></span>
                                            <span className="text-base font-medium">Subtitle</span>
                                        </button>

                                        <div className="h-px bg-[#333] my-1 mx-2" />

                                        {/* Heading 1 */}
                                        <button
                                            onClick={() => {
                                                if (quillRef.current) {
                                                    const quill = quillRef.current.getEditor();
                                                    const selection = quill.getSelection();
                                                    if (selection) {
                                                        quill.formatLine(selection.index, selection.length || 1, 'header', 1);
                                                    }
                                                }
                                                setIsHeadingOpen(false);
                                            }}
                                            className="w-full text-left flex items-center gap-3 text-[#e1e1e1] transition-colors"
                                        >
                                            <span className="w-4"></span>
                                            <span className="text-xl font-bold">Heading 1</span>
                                        </button>

                                        {/* Heading 2 */}
                                        <button
                                            onClick={() => {
                                                if (quillRef.current) {
                                                    const quill = quillRef.current.getEditor();
                                                    const selection = quill.getSelection();
                                                    if (selection) {
                                                        quill.formatLine(selection.index, selection.length || 1, 'header', 2);
                                                    }
                                                }
                                                setIsHeadingOpen(false);
                                            }}
                                            className="w-full text-left flex items-center gap-3 text-[#e1e1e1] transition-colors"
                                        >
                                            <span className="w-4"></span>
                                            <span className="text-lg font-semibold">Heading 2</span>
                                        </button>

                                        {/* Heading 3 */}
                                        <button
                                            onClick={() => {
                                                if (quillRef.current) {
                                                    const quill = quillRef.current.getEditor();
                                                    const selection = quill.getSelection();
                                                    if (selection) {
                                                        quill.formatLine(selection.index, selection.length || 1, 'header', 3);
                                                    }
                                                }
                                                setIsHeadingOpen(false);
                                            }}
                                            className="w-full text-left flex items-center gap-3 text-[#e1e1e1] transition-colors"
                                        >
                                            <span className="w-4"></span>
                                            <span className="text-base font-medium">Heading 3</span>
                                        </button>
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    {/* Font selector */}
                    <div className="flex items-center gap-1">
                        <select className="ql-font !w-[140px] !h-7">
                            <option value="">Sans Serif</option>
                            <option value="serif">Serif</option>
                            <option value="monospace">Monospace</option>
                            <option value="khmer-os-battambang">Khmer OS Battambang</option>
                            <option value="arial">Arial</option>
                        </select>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    <div className="flex items-center gap-0.5 bg-slate-50/50 rounded-md px-1 py-0.5 border border-transparent hover:border-slate-200 transition-all">
                        <button
                            onClick={() => {
                                const newSize = Math.max(1, fontSize - 1);
                                setFontSize(newSize);
                                if (quillRef.current) quillRef.current.getEditor().format('size', `${newSize}px`);
                            }}
                            className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-[#444] hover:text-blue-600"
                        >
                            <Minus size={14} strokeWidth={2.5} />
                        </button>
                        <input
                            type="text"
                            value={fontSize}
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                if (!isNaN(val)) {
                                    setFontSize(val);
                                    if (quillRef.current) quillRef.current.getEditor().format('size', `${val}px`);
                                }
                            }}
                            className="bg-white border border-slate-300 rounded px-1 w-9 h-6 text-center text-[0.75rem] font-bold text-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                        />
                        <button
                            onClick={() => {
                                const newSize = fontSize + 1;
                                setFontSize(newSize);
                                if (quillRef.current) quillRef.current.getEditor().format('size', `${newSize}px`);
                            }}
                            className="p-1 hover:bg-white hover:shadow-sm rounded transition-all text-[#444] hover:text-blue-600"
                        >
                            <Plus size={14} strokeWidth={2.5} />
                        </button>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    <div className="ql-formats !m-0 flex items-center">
                        <button
                            type="button"
                            className="ql-bold hover:bg-slate-200 rounded transition-colors"
                            onClick={(e) => {
                                e.preventDefault();
                                if (quillRef.current) {
                                    const quill = quillRef.current.getEditor();
                                    const format = quill.getFormat();
                                    quill.format('bold', !format.bold);
                                }
                            }}
                        ></button>
                        <button
                            type="button"
                            className="ql-italic hover:bg-slate-200 rounded transition-colors"
                            onClick={(e) => {
                                e.preventDefault();
                                if (quillRef.current) {
                                    const quill = quillRef.current.getEditor();
                                    const format = quill.getFormat();
                                    quill.format('italic', !format.italic);
                                }
                            }}
                        ></button>
                        <button
                            type="button"
                            className="ql-underline hover:bg-slate-200 rounded transition-colors"
                            onClick={(e) => {
                                e.preventDefault();
                                if (quillRef.current) {
                                    const quill = quillRef.current.getEditor();
                                    const format = quill.getFormat();
                                    quill.format('underline', !format.underline);
                                }
                            }}
                        ></button>
                        <button type="button" className="ql-color hover:bg-slate-200 rounded transition-colors">
                            <div className="flex flex-col items-center justify-center">
                                <Type size={16} />
                                <div className="w-4 h-0.5 bg-black mt-[-1px]"></div>
                            </div>
                        </button>
                        <button className="ql-background hover:bg-slate-200 rounded transition-colors">
                            <Highlighter size={16} />
                        </button>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    <div className="ql-formats !m-0 flex items-center">
                        <button className="ql-link hover:bg-slate-200 rounded transition-colors"></button>
                        <button className="hover:bg-slate-200 rounded transition-colors"><MessageSquarePlus size={16} /></button>
                        <button className="ql-image hover:bg-slate-200 rounded transition-colors"></button>
                    </div>

                    <div className="w-px h-6 bg-slate-300 mx-1"></div>

                    <div className="ql-formats !m-0 flex items-center">
                        <select className="ql-align"></select>
                        <button className="ql-list" value="ordered"></button>
                        <button className="ql-list" value="bullet"></button>
                        <button className="ql-indent" value="-1"></button>
                        <button className="ql-indent" value="+1"></button>
                        <button className="ql-clean hover:bg-slate-200 rounded transition-colors"></button>
                    </div>
                </div>
            </div>
        </div>
    );
};
