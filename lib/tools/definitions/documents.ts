import type { ToolDefinition } from "../types";

export const DOCUMENT_TOOLS: ToolDefinition[] = [
  {
    slug: "pdf-merge",
    name: "PDF Merge",
    shortDescription:
      "Combine multiple PDF files into one document locally in your browser without uploading.",
    category: "documents",
    keywords: ["merge pdf", "combine pdf", "join pdf", "pdf binder"],
    componentKey: "pdf-tool",
    config: { action: "merge" },
    relatedSlugs: ["pdf-split", "pdf-page-extractor", "image-to-pdf"],
    privacyNote:
      "Files are processed locally on your device using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
    featured: true,
  },
  {
    slug: "pdf-split",
    name: "PDF Split",
    shortDescription:
      "Split a PDF into individual page files or custom page ranges right in your browser.",
    category: "documents",
    keywords: ["split pdf", "separate pdf pages", "cut pdf"],
    componentKey: "pdf-tool",
    config: { action: "split" },
    relatedSlugs: ["pdf-merge", "pdf-page-extractor", "pdf-rotator"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "pdf-compressor",
    name: "PDF Compression",
    shortDescription:
      "Rewrite PDF object streams and optionally rasterize pages to reduce file size locally.",
    category: "documents",
    keywords: ["compress pdf", "reduce pdf size", "shrink pdf", "optimize pdf"],
    componentKey: "pdf-tool",
    config: { action: "compress" },
    relatedSlugs: ["image-compressor", "pdf-merge", "pdf-to-image"],
    privacyNote: "Processed locally in your browser. Files are never uploaded.",
    disclaimer:
      "Lossless stream optimization works best on unoptimized PDFs. Optional raster compression reduces file size further for scanned PDFs but turns selectable text into images.",
    badge: "Local Browser",
  },
  {
    slug: "pdf-page-extractor",
    name: "PDF Page Extraction",
    shortDescription:
      "Select specific page numbers or ranges (e.g., 1,3-5) and save them as a new PDF.",
    category: "documents",
    keywords: ["extract pdf pages", "remove pdf pages", "keep pages"],
    componentKey: "pdf-tool",
    config: { action: "extract" },
    relatedSlugs: ["pdf-split", "pdf-merge", "pdf-rotator"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "pdf-rotator",
    name: "PDF Rotation",
    shortDescription:
      "Rotate all or selected PDF pages by 90°, 180°, or 270° and download the fixed file.",
    category: "documents",
    keywords: ["rotate pdf", "turn pdf page", "fix upside down pdf"],
    componentKey: "pdf-tool",
    config: { action: "rotate" },
    relatedSlugs: ["pdf-merge", "pdf-page-extractor", "pdf-split"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "image-to-pdf",
    name: "Image to PDF",
    shortDescription:
      "Convert one or more JPG/PNG/WebP images into a single clean PDF document locally.",
    category: "documents",
    keywords: ["jpg to pdf", "png to pdf", "photos to pdf", "scan to pdf"],
    componentKey: "pdf-tool",
    config: { action: "images-to-pdf" },
    relatedSlugs: ["pdf-to-image", "pdf-merge", "image-compressor"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "pdf-to-image",
    name: "PDF to Image",
    shortDescription:
      "Convert PDF pages into PNG or JPEG images locally using PDF.js canvas rendering.",
    category: "documents",
    keywords: ["convert pdf to images", "pdf to jpg", "pdf to png", "render pdf"],
    componentKey: "pdf-to-image",
    relatedSlugs: ["image-to-pdf", "pdf-split", "image-compressor"],
    privacyNote: "Rendered locally in your browser using a self-hosted PDF.js worker.",
    badge: "Local Browser",
  },
  {
    slug: "image-compressor",
    name: "Image Compression",
    shortDescription:
      "Shrink JPEG or WebP image file sizes with adjustable quality and instant size comparison.",
    category: "documents",
    keywords: ["compress image", "reduce jpg size", "shrink photo", "optimize webp"],
    componentKey: "image-tool",
    config: { action: "compress" },
    relatedSlugs: ["image-resizer", "image-format-converter", "image-to-pdf"],
    privacyNote:
      "Processed locally using HTML5 Canvas. Your images are not uploaded by this tool. Keep backup copies of originals.",
    badge: "Local Browser",
    featured: true,
  },
  {
    slug: "image-resizer",
    name: "Image Resize",
    shortDescription:
      "Resize photos to exact pixel dimensions with optional aspect-ratio lock locally.",
    category: "documents",
    keywords: ["resize photo", "change image dimensions", "scale image"],
    componentKey: "image-tool",
    config: { action: "resize" },
    relatedSlugs: ["image-compressor", "image-cropper", "image-format-converter"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "image-cropper",
    name: "Image Crop",
    shortDescription:
      "Crop images by custom rectangle or presets (1:1, 16:9, 4:3, passport ratio) locally.",
    category: "documents",
    keywords: ["crop photo", "trim image", "square crop"],
    componentKey: "image-tool",
    config: { action: "crop" },
    relatedSlugs: ["image-resizer", "image-compressor", "image-format-converter"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "image-format-converter",
    name: "Image Format Conversion",
    shortDescription: "Convert images between PNG, JPEG, and WebP locally with quality controls.",
    category: "documents",
    keywords: ["png to jpg", "webp to png", "jpg to webp", "convert image"],
    componentKey: "image-tool",
    config: { action: "convert" },
    relatedSlugs: ["image-compressor", "image-resizer", "image-to-pdf"],
    privacyNote:
      "Processed locally in your browser using pdf-lib. Our tool code does not upload files. Always keep a backup copy of your original files.",
    badge: "Local Browser",
  },
  {
    slug: "word-counter",
    name: "Word Counter",
    shortDescription:
      "Count words, sentences, paragraphs, lines, reading time, and speaking time live.",
    category: "documents",
    secondaryCategories: ["writing"],
    keywords: ["count words", "essay word count", "reading time"],
    componentKey: "text-counter",
    config: { focus: "words" },
    relatedSlugs: ["character-counter", "readability-checker", "text-cleanup"],
  },
  {
    slug: "character-counter",
    name: "Character Counter",
    shortDescription:
      "Track characters with and without spaces alongside common social/SEO character limits.",
    category: "documents",
    secondaryCategories: ["writing"],
    keywords: ["char count", "letter count", "meta description length"],
    componentKey: "text-counter",
    config: { focus: "chars" },
    relatedSlugs: ["word-counter", "text-case-converter", "text-cleanup"],
  },
  {
    slug: "duplicate-line-remover",
    name: "Duplicate Line Remover",
    shortDescription:
      "Remove duplicate lines from lists or logs with case-sensitivity and sorting options.",
    category: "documents",
    keywords: ["deduplicate lines", "unique lines", "remove duplicates"],
    componentKey: "text-transform",
    config: { mode: "dedupe" },
    relatedSlugs: ["text-cleanup", "text-diff-tool", "text-case-converter"],
  },
  {
    slug: "text-cleanup",
    name: "Text Cleanup",
    shortDescription:
      "Strip extra whitespace, blank lines, smart quotes, HTML tags, or line breaks in one click.",
    category: "documents",
    keywords: ["clean text", "remove extra spaces", "strip blank lines", "normalize text"],
    componentKey: "text-transform",
    config: { mode: "cleanup" },
    relatedSlugs: ["duplicate-line-remover", "text-formatter", "text-case-converter"],
  },
  {
    slug: "text-case-converter",
    name: "Text Case Converter",
    shortDescription:
      "Convert text between UPPER, lower, Title, Sentence, camelCase, PascalCase, snake_case, and kebab-case.",
    category: "documents",
    keywords: ["uppercase", "lowercase", "title case", "camelcase", "snake_case"],
    componentKey: "text-transform",
    config: { mode: "case" },
    relatedSlugs: ["text-cleanup", "word-counter", "text-formatter"],
  },
];
