# VisionText: Khmer OCR web app (frontend)

Next.js frontend for the Khmer OCR system. Drag in a photo or scan of a Khmer document, see the detected text, fix it in a rich-text editor, and download it as a Word file.

Backend: [ocr-web-api](https://github.com/chestharastan/ocr-web-api) (FastAPI + PaddleOCR).

<!-- Add a screenshot or GIF here: upload → result → editor -->
<!-- ![VisionText demo](public/demo.gif) -->

## Features

- **Upload:** drag-and-drop or click to pick an image
- **Result view:** original image next to the image with detected text boxes
- **Editor (`/doc`):** edit the recognised text in a Word-style editor (React Quill), then download the `.docx`
- **History (`/history`):** reopen, edit or delete past documents

## Tech

Next.js 16 · React 19 · TypeScript · Tailwind CSS · Framer Motion · React Quill · Axios · Lucide icons

## Run locally

Start the backend first (see [ocr-web-api](https://github.com/chestharastan/ocr-web-api)), so the API is at `http://127.0.0.1:8000`.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The API address is set as `API_BASE` at the top of `src/app/page.tsx`, `src/app/history/page.tsx` and `src/app/doc/page.tsx`. Change it there if your backend runs somewhere else.

## Pages

```
src/app/
├── page.tsx           # upload + OCR result
├── doc/page.tsx       # rich-text editor + .docx download
├── doc/[id]/page.tsx  # open a saved document
├── history/page.tsx   # past documents
└── components/        # TopRibbon, Sidebar, EditorCanvas, EditorFooter
```
