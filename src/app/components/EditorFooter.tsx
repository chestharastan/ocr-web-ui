'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface EditorFooterProps {
    wordCount: number;
    pageCount: number;
}

export const EditorFooter: React.FC<EditorFooterProps> = ({ wordCount, pageCount }) => {
    return (
        <div className="h-7 bg-white border-t border-[#e1dfdd] text-[#323130] flex items-center px-4 text-[0.7rem] justify-between z-[2000] flex-shrink-0 shadow-[0_-1px_3px_rgba(0,0,0,0.05)]">
            <div className="flex gap-6 font-bold opacity-70">
                <span>PAGE 1 OF {pageCount}</span>
                <span>{wordCount} WORDS</span>
            </div>

            <div className="flex gap-4 items-center font-bold">
                <span className="text-green-600 flex items-center gap-1.5 uppercase tracking-wider font-extrabold">
                    <Check size={12} strokeWidth={3} /> Changes Saved
                </span>
                <span className="opacity-70 dark:opacity-100 bg-slate-100 px-2 py-0.5 rounded text-[0.6rem]">100%</span>
            </div>
        </div>
    );
};
