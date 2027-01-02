import FileIcon from '@/src/shared/ui/FileIcon';

/** Pictogramme PDF (voir FileIcon). */
export default function PdfIcon({ width = 32 }: { width?: number }) {
  return <FileIcon kind="pdf" width={width} />;
}
