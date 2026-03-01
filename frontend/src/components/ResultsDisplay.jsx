import { Fragment } from 'react';
import { fmtUnit } from '../utils/units';

export default function ResultsDisplay({ result, warnings, errors, unit = 'mm' }) {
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
          <span className="summary-value">{fmtUnit(frontBackPieceLength, unit)} {unit}</span>
        </div>
        {drawerHeight != null ? (
          <div className="summary-card">
            <span className="summary-label">Drawer Height</span>
            <span className="summary-value">{fmtUnit(drawerHeight, unit)} {unit}</span>
          </div>
        ) : (
          <div className="summary-card">
            <span className="summary-label">Drawer Height</span>
            <span className="summary-value summary-value--varies">varies</span>
          </div>
        )}
      </div>

      <div className="breakdown">
        <h3>Horizontal Breakdown</h3>
        <table>
          <tbody>
            <tr><td>Left Slide Space</td><td>{fmtUnit(horizontalBreakdown.leftSlideSpace, unit)} {unit}</td></tr>
            <tr><td>Left Side Panel</td><td>{fmtUnit(horizontalBreakdown.leftSidePanelThickness, unit)} {unit}</td></tr>
            <tr><td>Front/Back Piece Length</td><td>{fmtUnit(horizontalBreakdown.frontBackPieceLength, unit)} {unit}</td></tr>
            <tr><td>Right Side Panel</td><td>{fmtUnit(horizontalBreakdown.rightSidePanelThickness, unit)} {unit}</td></tr>
            <tr><td>Right Slide Space</td><td>{fmtUnit(horizontalBreakdown.rightSlideSpace, unit)} {unit}</td></tr>
            <tr className="total-row"><td>Total</td><td>{fmtUnit(horizontalBreakdown.total, unit)} {unit}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="breakdown">
        <h3>Vertical Breakdown</h3>
        <table>
          <tbody>
            <tr><td>Bottom Spacing</td><td>{fmtUnit(verticalBreakdown.bottomSpacing, unit)} {unit}</td></tr>
            {verticalBreakdown.drawers.map((d, i) => (
              <Fragment key={i}>
                <tr><td>Drawer {d.index}</td><td>{fmtUnit(d.height, unit)} {unit}</td></tr>
                {i < verticalBreakdown.drawers.length - 1 && (
                  <tr>
                    <td>Gap {d.index}–{d.index + 1}</td>
                    <td>{fmtUnit(verticalBreakdown.spacingBetweenDrawers[i], unit)} {unit}</td>
                  </tr>
                )}
              </Fragment>
            ))}
            <tr><td>Top Spacing</td><td>{fmtUnit(verticalBreakdown.topSpacing, unit)} {unit}</td></tr>
            <tr className="total-row"><td>Total</td><td>{fmtUnit(verticalBreakdown.total, unit)} {unit}</td></tr>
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
              <td>{fmtUnit(frontBackPieceLength, unit)} {unit}</td>
            </tr>
            <tr>
              <td>Back piece</td>
              <td>{verticalBreakdown.drawers.length}</td>
              <td>{fmtUnit(frontBackPieceLength, unit)} {unit}</td>
            </tr>
            <tr>
              <td>Side piece</td>
              <td>{verticalBreakdown.drawers.length * 2}</td>
              <td className={result.sidePieceLength != null ? undefined : 'na-cell'}>
                {result.sidePieceLength != null
                  ? `${fmtUnit(result.sidePieceLength, unit)} ${unit}`
                  : 'N/A — depth not entered'}
              </td>
            </tr>
            {result.drawerFaces && result.drawerFaces.length > 0 && (() => {
              const groups = Object.values(
                result.drawerFaces.reduce((acc, face) => {
                  const key = `${face.faceWidth}|${face.faceHeight}`;
                  if (!acc[key]) acc[key] = { faceWidth: face.faceWidth, faceHeight: face.faceHeight, count: 0 };
                  acc[key].count++;
                  return acc;
                }, {})
              );
              return groups.map((g, i) => (
                <tr key={`face-${i}`}>
                  <td>Face</td>
                  <td>{g.count}</td>
                  <td>{fmtUnit(g.faceWidth, unit)} × {fmtUnit(g.faceHeight, unit)} {unit}</td>
                </tr>
              ));
            })()}
          </tbody>
        </table>
      </div>
    </div>
  );
}
