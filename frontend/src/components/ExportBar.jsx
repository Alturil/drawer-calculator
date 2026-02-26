export default function ExportBar({ onDownloadJSON }) {
  return (
    <div className="export-bar">
      <span className="export-bar-label">Export</span>
      <button className="export-btn" onClick={() => window.print()}>
        Print
      </button>
      <button className="export-btn" onClick={onDownloadJSON}>
        Download JSON
      </button>
    </div>
  );
}
