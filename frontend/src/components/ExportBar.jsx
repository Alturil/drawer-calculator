export default function ExportBar({ onDownloadJSON, onCopyCutList, copied = false }) {
  return (
    <div className="export-bar">
      <span className="export-bar-label">Export</span>
      <button className="export-btn" onClick={() => window.print()}>
        Print
      </button>
      <button className="export-btn" onClick={onDownloadJSON}>
        Download JSON
      </button>
      <button className="export-btn" onClick={onCopyCutList}>
        {copied ? 'Copied!' : 'Copy Cut List'}
      </button>
    </div>
  );
}
