import { fmtUnit } from '../utils/units';

// Dimensions
const VERT_W = 260;   // SVG canvas width (rect + label area)
const VERT_H = 300;   // SVG canvas height
const VERT_RECT_W = 100; // width of the drawn rectangle
const VERT_PAD = 8;   // top/bottom padding inside SVG

const HORIZ_W = 320;  // SVG canvas width
const HORIZ_H = 110;  // SVG canvas height (rect + label area below)
const HORIZ_RECT_Y = 10;
const HORIZ_RECT_H = 60;
const HORIZ_PAD = 8;  // left/right padding inside SVG

const MIN_PX = 16; // minimum pixel size for any zone

const ZONE_COLORS = {
  spacing: '#f0f2f6',
  gap:     '#e8eaf0',
  drawer:  '#d6e4f7',
  slide:   '#f0f2f6',
  panel:   '#e8eaf0',
  drawerBox: '#d6e4f7',
};

/**
 * Scale an array of mm values into pixel sizes that fill availPx,
 * with each zone having at least MIN_PX pixels.
 */
function scaleZones(mmValues, availPx) {
  const totalMm = mmValues.reduce((a, b) => a + b, 0);
  if (totalMm === 0) return mmValues.map(() => availPx / mmValues.length);
  const clamped = mmValues.map(v => Math.max((v / totalMm) * availPx, MIN_PX));
  const totalPx = clamped.reduce((a, b) => a + b, 0);
  const scale = totalPx > availPx ? availPx / totalPx : 1;
  return clamped.map(px => px * scale);
}

export default function DrawerDiagram({ result, unit = 'mm' }) {
  if (!result) return null;

  const { verticalBreakdown, horizontalBreakdown } = result;

  // ── Vertical zones (top → bottom in visual) ─────────────────────────────
  const vZones = [];
  vZones.push({
    type: 'spacing',
    line1: 'Top spacing',
    line2: `${fmtUnit(verticalBreakdown.topSpacing, unit)} ${unit}`,
    mm: verticalBreakdown.topSpacing,
  });
  for (let i = verticalBreakdown.drawers.length - 1; i >= 0; i--) {
    const d = verticalBreakdown.drawers[i];
    vZones.push({
      type: 'drawer',
      line1: `Drawer ${d.index}`,
      line2: `${fmtUnit(d.height, unit)} ${unit}`,
      mm: d.height,
    });
    if (i > 0) {
      const gap = verticalBreakdown.spacingBetweenDrawers[i - 1];
      vZones.push({
        type: 'gap',
        line1: 'Gap',
        line2: `${fmtUnit(gap, unit)} ${unit}`,
        mm: gap,
      });
    }
  }
  vZones.push({
    type: 'spacing',
    line1: 'Bottom spacing',
    line2: `${fmtUnit(verticalBreakdown.bottomSpacing, unit)} ${unit}`,
    mm: verticalBreakdown.bottomSpacing,
  });

  const vAvail = VERT_H - VERT_PAD * 2;
  const vHeights = scaleZones(vZones.map(z => z.mm), vAvail);

  // Build rects with y positions
  let yOff = VERT_PAD;
  const vRects = vZones.map((zone, i) => {
    const h = vHeights[i];
    const y = yOff;
    yOff += h;
    return { ...zone, y, h };
  });

  // ── Horizontal zones (left → right in visual) ────────────────────────────
  const hb = horizontalBreakdown;
  const hZones = [
    { type: 'slide',     line1: 'Slide',      line2: `${fmtUnit(hb.leftSlideSpace, unit)} ${unit}`,         mm: hb.leftSlideSpace },
    { type: 'panel',     line1: 'Panel',       line2: `${fmtUnit(hb.leftSidePanelThickness, unit)} ${unit}`, mm: hb.leftSidePanelThickness },
    { type: 'drawerBox', line1: 'Drawer box',  line2: `${fmtUnit(hb.frontBackPieceLength, unit)} ${unit}`,   mm: hb.frontBackPieceLength },
    { type: 'panel',     line1: 'Panel',       line2: `${fmtUnit(hb.rightSidePanelThickness, unit)} ${unit}`,mm: hb.rightSidePanelThickness },
    { type: 'slide',     line1: 'Slide',       line2: `${fmtUnit(hb.rightSlideSpace, unit)} ${unit}`,        mm: hb.rightSlideSpace },
  ];

  const hAvail = HORIZ_W - HORIZ_PAD * 2;
  const hWidths = scaleZones(hZones.map(z => z.mm), hAvail);

  let xOff = HORIZ_PAD;
  const hRects = hZones.map((zone, i) => {
    const w = hWidths[i];
    const x = xOff;
    xOff += w;
    return { ...zone, x, w };
  });

  return (
    <section className="diagram-section">
      <h2 className="diagram-heading">Layout Diagram</h2>
      <div className="diagram-views">

        {/* Vertical cross-section */}
        <div className="diagram-view">
          <h3 className="diagram-view-title">Vertical Cross-Section</h3>
          <svg
            viewBox={`0 0 ${VERT_W} ${VERT_H}`}
            width={VERT_W}
            height={VERT_H}
            aria-label="Vertical cross-section of drawer layout"
            role="img"
          >
            {vRects.map((zone, i) => (
              <g key={i}>
                <rect
                  x={0}
                  y={zone.y}
                  width={VERT_RECT_W}
                  height={zone.h}
                  fill={ZONE_COLORS[zone.type]}
                  stroke="#bcc3d0"
                  strokeWidth="1"
                />
                {/* Witness line from rect edge to label */}
                <line
                  x1={VERT_RECT_W}
                  y1={zone.y + zone.h / 2}
                  x2={VERT_RECT_W + 10}
                  y2={zone.y + zone.h / 2}
                  stroke="#aaa"
                  strokeWidth="1"
                />
                <text
                  x={VERT_RECT_W + 14}
                  y={zone.y + zone.h / 2 - 5}
                  fontSize="10"
                  fill="#555"
                >
                  {zone.line1}
                </text>
                <text
                  x={VERT_RECT_W + 14}
                  y={zone.y + zone.h / 2 + 7}
                  fontSize="10"
                  fill="#333"
                  fontWeight="500"
                >
                  {zone.line2}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Horizontal cross-section */}
        <div className="diagram-view">
          <h3 className="diagram-view-title">Horizontal Cross-Section</h3>
          <svg
            viewBox={`0 0 ${HORIZ_W} ${HORIZ_H}`}
            width={HORIZ_W}
            height={HORIZ_H}
            aria-label="Horizontal cross-section of drawer layout"
            role="img"
          >
            {hRects.map((zone, i) => (
              <g key={i}>
                <rect
                  x={zone.x}
                  y={HORIZ_RECT_Y}
                  width={zone.w}
                  height={HORIZ_RECT_H}
                  fill={ZONE_COLORS[zone.type]}
                  stroke="#bcc3d0"
                  strokeWidth="1"
                />
                <text
                  x={zone.x + zone.w / 2}
                  y={HORIZ_RECT_Y + HORIZ_RECT_H + 14}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#555"
                >
                  {zone.line1}
                </text>
                <text
                  x={zone.x + zone.w / 2}
                  y={HORIZ_RECT_Y + HORIZ_RECT_H + 26}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#333"
                  fontWeight="500"
                >
                  {zone.line2}
                </text>
              </g>
            ))}
          </svg>
        </div>

      </div>
    </section>
  );
}
