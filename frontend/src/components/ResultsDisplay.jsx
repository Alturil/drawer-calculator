import { Fragment } from 'react';

function fmt(n) {
  return typeof n === 'number' ? n.toFixed(1) : n;
}

export default function ResultsDisplay({ result, warnings, errors }) {
  if (errors && errors.length > 0) {
    return (
      <div className="results results--error">
        <h2>Errors</h2>
        <ul className="message-list">
          {errors.map((e, i) => <li key={i}>{e}</li>)}
        </ul>
      </div>
    );
  }

  if (!result) return null;

  const { frontBackPieceLength, drawerHeight, horizontalBreakdown, verticalBreakdown } = result;

  return (
    <div className="results">
      <h2>Results</h2>

      {warnings && warnings.length > 0 && (
        <div className="warnings">
          <h3>Warnings</h3>
          <ul className="message-list">
            {warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      <div className="summary-grid">
        <div className="summary-card">
          <span className="summary-label">Front/Back Piece Length</span>
          <span className="summary-value">{fmt(frontBackPieceLength)} mm</span>
        </div>
        <div className="summary-card">
          <span className="summary-label">Drawer Height</span>
          <span className="summary-value">{fmt(drawerHeight)} mm</span>
        </div>
      </div>

      <div className="breakdown">
        <h3>Horizontal Breakdown</h3>
        <table>
          <tbody>
            <tr><td>Left Slide Space</td><td>{fmt(horizontalBreakdown.leftSlideSpace)} mm</td></tr>
            <tr><td>Left Side Panel</td><td>{fmt(horizontalBreakdown.leftSidePanelThickness)} mm</td></tr>
            <tr><td>Front/Back Piece Length</td><td>{fmt(horizontalBreakdown.frontBackPieceLength)} mm</td></tr>
            <tr><td>Right Side Panel</td><td>{fmt(horizontalBreakdown.rightSidePanelThickness)} mm</td></tr>
            <tr><td>Right Slide Space</td><td>{fmt(horizontalBreakdown.rightSlideSpace)} mm</td></tr>
            <tr className="total-row"><td>Total</td><td>{fmt(horizontalBreakdown.total)} mm</td></tr>
          </tbody>
        </table>
      </div>

      <div className="breakdown">
        <h3>Vertical Breakdown</h3>
        <table>
          <tbody>
            <tr><td>Bottom Spacing</td><td>{fmt(verticalBreakdown.bottomSpacing)} mm</td></tr>
            {verticalBreakdown.drawers.map((d, i) => (
              <Fragment key={i}>
                <tr><td>Drawer {d.index}</td><td>{fmt(d.height)} mm</td></tr>
                {i < verticalBreakdown.drawers.length - 1 && (
                  <tr>
                    <td>Gap {d.index}–{d.index + 1}</td>
                    <td>{fmt(verticalBreakdown.spacingBetweenDrawers[i])} mm</td>
                  </tr>
                )}
              </Fragment>
            ))}
            <tr><td>Top Spacing</td><td>{fmt(verticalBreakdown.topSpacing)} mm</td></tr>
            <tr className="total-row"><td>Total</td><td>{fmt(verticalBreakdown.total)} mm</td></tr>
          </tbody>
        </table>
      </div>

      <div className="breakdown cut-list">
        <h3>Cut List</h3>
        <table>
          <thead>
            <tr>
              <th>Piece</th>
              <th>Qty</th>
              <th>Length</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Front piece</td>
              <td>{verticalBreakdown.drawers.length}</td>
              <td>{fmt(frontBackPieceLength)} mm</td>
            </tr>
            <tr>
              <td>Back piece</td>
              <td>{verticalBreakdown.drawers.length}</td>
              <td>{fmt(frontBackPieceLength)} mm</td>
            </tr>
            <tr>
              <td>Side piece</td>
              <td>{verticalBreakdown.drawers.length * 2}</td>
              <td className="na-cell">N/A — depth not entered</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
