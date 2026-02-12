'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(async () => {
    const { default: RQ, Quill } = await import('react-quill-new');

    // Register custom font sizes (pixel based)
    const Size = (Quill as any).import('attributors/style/size');
    Size.whitelist = ['8px', '9px', '10px', '11px', '12px', '13px', '14px', '16px', '18px', '20px', '24px', '30px', '32px', '36px', '48px', '60px', '72px', '96px'];
    (Quill as any).register(Size, true);

    // Register custom fonts
    const Font = (Quill as any).import('formats/font');
    Font.whitelist = ['serif', 'monospace', 'khmer-os-battambang', 'arial'];
    (Quill as any).register(Font, true);

    return ({ forwardedRef, ...props }: any) => <RQ ref={forwardedRef} {...props} />;
}, { ssr: false });

interface EditorCanvasProps {
    zoom: number;
    isFullscreen: boolean;
    resultText: string;
    setResultText: (text: string) => void;
    quillRef: React.RefObject<any>;
    modules: any;
    formats?: string[];
    pageCount: number;
    setPageCount: (count: number) => void;
    setActiveHeading: (val: string | number) => void;
    fontSize: number;
    setFontSize: (size: number) => void;
}

// ─── Pagination engine ───────────────────────────────────────────────
// Quill is one continuous editor.  We make it *look* like separate pages
// by adding margin-top to any block that would straddle a page boundary,
// pushing it onto the next page.  No content is ever hidden.
//
// KEY: we never "clear then reapply" margins.  Instead we derive each
// block's *clean* position by subtracting its known push, then compute
// the new push in a single pass.  This avoids any intermediate frame
// where margins are zero (which caused the visible jump/glitch).

/** Measure a CSS `mm` value → px inside the same rendering context. */
function mmToPx(mm: number, ctx: HTMLElement): number {
    const d = document.createElement('div');
    d.style.cssText = `height:${mm}mm;position:absolute;visibility:hidden;pointer-events:none`;
    ctx.appendChild(d);
    const px = d.offsetHeight;
    ctx.removeChild(d);
    return px;
}

function paginateEditor(editor: HTMLElement): number {
    const PAGE_H = mmToPx(297, editor);
    const MARGIN_Y = mmToPx(25, editor);
    const GAP = mmToPx(12, editor);

    const contentH = PAGE_H - 2 * MARGIN_Y;   // usable content per page
    const deadZone = 2 * MARGIN_Y + GAP;       // bottom-margin + gap + top-margin
    const cycle = contentH + deadZone;       // one full page cycle

    const blocks = Array.from(editor.children) as HTMLElement[];
    const padTop = parseFloat(getComputedStyle(editor).paddingTop) || MARGIN_Y;

    const editorRect = editor.getBoundingClientRect();
    let accOldPush = 0;
    const meas = blocks.map(b => {
        const oldPush = parseFloat(b.dataset.pgPush || '0');
        accOldPush += oldPush;

        const bRect = b.getBoundingClientRect();
        // Distance from editor's top boundary to block's top boundary
        const distFromEditorTop = bRect.top - editorRect.top;

        // Original CSS margin – stored from the first pagination run.
        const origMargin = b.dataset.pgOrig !== undefined
            ? parseFloat(b.dataset.pgOrig)
            : (parseFloat(getComputedStyle(b).marginTop) || 0);

        return {
            el: b,
            // cleanTop is distance from content-start boundary (padTop)
            cleanTop: distFromEditorTop - padTop - accOldPush,
            height: bRect.height,
            origMargin,
            oldPush,
        };
    });

    // ── Calculate & apply new pushes in one pass ──
    let newPush = 0;
    let pages = 1;

    for (const m of meas) {
        const vTop = m.cleanTop + newPush;
        const pos = ((vTop % cycle) + cycle) % cycle;
        let add = 0;

        if (pos >= contentH) {
            add = cycle - pos;                               // in dead-zone → next page
        } else if (pos + m.height > contentH) {
            // Crossed boundary. Even if it's a huge block, we push it to start on a new page.
            add = cycle - pos;
        }

        // Apply only when the push actually changed
        if (add > 0) {
            if (add !== m.oldPush) {
                m.el.style.marginTop = `${add + m.origMargin}px`;
            }
            m.el.dataset.pgPush = String(add);
            m.el.dataset.pgOrig = String(m.origMargin);
        } else if (m.oldPush > 0) {
            // No push needed any more — restore original CSS margin
            m.el.style.removeProperty('margin-top');
            delete m.el.dataset.pgPush;
            delete m.el.dataset.pgOrig;
        }

        newPush += add;
        const endPos = vTop + add + m.height;
        pages = Math.max(pages, Math.floor(endPos / cycle) + 1);
    }

    return pages;
}

// ─── Component ───────────────────────────────────────────────────────

export const EditorCanvas: React.FC<EditorCanvasProps> = ({
    zoom,
    isFullscreen,
    resultText,
    setResultText,
    quillRef,
    modules,
    formats,
    pageCount,
    setPageCount,
    setActiveHeading,
    fontSize,
    setFontSize,
}) => {
    const scale = zoom / 100;
    const running = React.useRef(false);

    // Track formatting and snappy pagination
    React.useEffect(() => {
        const checkQuill = () => {
            if (quillRef.current) {
                const quill = quillRef.current.getEditor();
                if (!quill) return;

                const runPagination = () => {
                    const ed = document.querySelector('.ql-editor') as HTMLElement;
                    if (ed) {
                        const pages = paginateEditor(ed);
                        if (pages !== pageCount) setPageCount(pages);
                    }
                };

                const updateChanges = () => {
                    // Update toolbar label
                    const range = quill.getSelection();
                    if (range) {
                        const formats = quill.getFormat(range);
                        if (formats.header === undefined && formats.size === undefined && range.length > 0) {
                            setActiveHeading('');
                        } else if (formats.header) {
                            setActiveHeading(formats.header);
                        } else if (formats.size) {
                            setActiveHeading(formats.size);
                        } else {
                            setActiveHeading('Normal text');
                        }

                        if (formats.size) {
                            const sizeVal = parseInt(formats.size);
                            if (!isNaN(sizeVal)) setFontSize(sizeVal);
                        }
                    }

                    // Trigger pagination
                    runPagination();
                };

                quill.on('selection-change', updateChanges);
                quill.on('text-change', updateChanges);

                // Initial check
                updateChanges();

                return () => {
                    quill.off('selection-change', updateChanges);
                    quill.off('text-change', updateChanges);
                };
            }
        };

        // Poll for quillRef.current if it's not ready yet
        const timer = setInterval(() => {
            const cleanup = checkQuill();
            if (cleanup) clearInterval(timer);
        }, 100);
        return () => clearInterval(timer);
    }, [quillRef, setActiveHeading, setFontSize, pageCount, setPageCount]);

    // Independent ResizeObserver for layout-driven changes (like zoom)
    React.useEffect(() => {
        const run = () => {
            if (running.current) return;
            running.current = true;
            const ed = document.querySelector('.ql-editor') as HTMLElement;
            if (ed) {
                const pages = paginateEditor(ed);
                if (pages !== pageCount) setPageCount(pages);
            }
            running.current = false;
        };
        const ed = document.querySelector('.ql-editor') as HTMLElement;
        const ro = new ResizeObserver(run);
        if (ed) ro.observe(ed);
        return () => ro.disconnect();
    }, [pageCount, setPageCount, zoom]);

    // Expose Quill instance on container for toolbar access
    React.useEffect(() => {
        if (quillRef.current) {
            const quill = quillRef.current.getEditor();
            const container = document.querySelector('.ql-container');
            if (container && quill) {
                (container as any).__quill = quill;
            }
        }
    }, [quillRef, resultText]);

    const GAP_MM = 12;
    const totalMm = pageCount * 297 + (pageCount - 1) * GAP_MM;

    return (
        <div className="flex-1 min-h-0 overflow-auto bg-[#f3f2f1] custom-scrollbar flex flex-col items-center">
            <div
                className="flex flex-col items-center p-12 min-h-full transition-all duration-300"
                style={{ zoom: scale }}
            >
                <div
                    className="relative"
                    style={{
                        width: isFullscreen ? '100%' : '210mm',
                        minHeight: `${totalMm}mm`,
                    }}
                >
                    {/* 1. Visual page sheets */}
                    <div className="absolute inset-0 pointer-events-none z-0 flex flex-col items-center">
                        {Array.from({ length: pageCount }).map((_, i) => (
                            <div
                                key={i}
                                className="bg-white shadow-[0_12px_40px_rgba(0,0,0,0.12)] border border-[#e1dfdd]"
                                style={{
                                    width: '100%',
                                    height: '297mm',
                                    marginBottom: i < pageCount - 1 ? `${GAP_MM}mm` : 0,
                                }}
                            />
                        ))}
                    </div>

                    {/* 2. Editor — content flows across pages via pagination margins */}
                    <div className="relative z-10 w-full">
                        <ReactQuill
                            forwardedRef={quillRef}
                            theme="snow"
                            value={resultText}
                            onChange={setResultText}
                            modules={modules}
                            formats={formats}
                            placeholder="Start typing your document..."
                        />
                    </div>

                    {/* 3. Page-gap separators (visual only — content is pushed away) */}
                    <div className="absolute inset-0 pointer-events-none z-20">
                        {Array.from({ length: pageCount - 1 }).map((_, i) => (
                            <div
                                key={i}
                                className="w-[120%] absolute left-[-10%]"
                                style={{
                                    top: `${(i + 1) * 297 + i * GAP_MM}mm`,
                                    height: `${GAP_MM}mm`,
                                    background: '#f3f2f1',
                                }}
                            >
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-full border-t border-[#e1dfdd]" />
                                    <div className="absolute flex items-center gap-2">
                                        <div className="h-px w-32 bg-gradient-to-r from-transparent to-[#c8c6c4]" />
                                        <span className="bg-[#f3f2f1] text-[#a19f9d] text-[11px] px-3 font-semibold uppercase tracking-widest border border-[#e1dfdd] rounded-full py-0.5">
                                            Page {i + 1} End
                                        </span>
                                        <div className="h-px w-32 bg-gradient-to-l from-transparent to-[#c8c6c4]" />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="h-24 w-full pointer-events-none" />
            </div>
        </div>
    );
};
