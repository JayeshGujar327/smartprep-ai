import { useRef } from "react";
import { Download, Layers, GitBranch } from "lucide-react";
import { svgToPngDataUrl } from "../../utils/diagramExport";

const TIER_STYLES = {
  input: {
    fill: "#ecfdf5",
    stroke: "#10b981",
    badge: "#047857",
    title: "#064e3b",
    sub: "#065f46",
  },
  process: {
    fill: "#eff6ff",
    stroke: "#3b82f6",
    badge: "#1d4ed8",
    title: "#1e3a8a",
    sub: "#1e40af",
  },
  control: {
    fill: "#f5f3ff",
    stroke: "#8b5cf6",
    badge: "#6d28d9",
    title: "#4c1d95",
    sub: "#5b21b6",
  },
  storage: {
    fill: "#fffbeb",
    stroke: "#f59e0b",
    badge: "#b45309",
    title: "#78350f",
    sub: "#92400e",
  },
  output: {
    fill: "#f8fafc",
    stroke: "#334155",
    badge: "#0f172a",
    title: "#0f172a",
    sub: "#475569",
  },
};

function getTierStyle(tier) {
  return TIER_STYLES[tier] || TIER_STYLES.process;
}

function truncateText(text = "", max = 30) {
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

/**
 * Compute node coordinates and SVG canvas dimensions for each layout type.
 */
function computeLayoutGeometry(diagram) {
  const nodes = diagram.nodes || [];
  const layout = diagram.layout || "flowchart";
  const count = nodes.length;

  if (layout === "layers") {
    const width = 760;
    const boxW = 540;
    const boxH = 56;
    const gapY = 34;
    const startX = (width - boxW) / 2;
    const startY = 26;

    const coords = new Map();
    nodes.forEach((n, idx) => {
      const x = startX;
      const y = startY + idx * (boxH + gapY);
      coords.set(n.id, { x, y, w: boxW, h: boxH, cx: x + boxW / 2, cy: y + boxH / 2 });
    });

    const height = startY + count * (boxH + gapY) - gapY + 28;
    return { width, height, coords };
  }

  if (layout === "cycle") {
    const width = 820;
    const height = 400;
    const boxW = 196;
    const boxH = 66;
    const cxCenter = width / 2;
    const cyCenter = height / 2;
    const rx = 250;
    const ry = 122;

    const coords = new Map();
    nodes.forEach((n, idx) => {
      const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / Math.max(1, count);
      const cx = cxCenter + rx * Math.cos(angle);
      const cy = cyCenter + ry * Math.sin(angle);
      coords.set(n.id, {
        x: cx - boxW / 2,
        y: cy - boxH / 2,
        w: boxW,
        h: boxH,
        cx,
        cy,
      });
    });

    return { width, height, coords };
  }

  // Flowchart & Architecture: Clean 1-row (<=4) or 2-row snake/grid (5-6)
  const cols = count <= 4 ? count : Math.ceil(count / 2);
  const rows = count <= 4 ? 1 : 2;
  const boxW = 188;
  const boxH = 76;
  const gapX = 56;
  const gapY = 82;
  const padX = 36;
  const padY = 40;

  const width = padX * 2 + cols * boxW + (cols - 1) * gapX;
  const height = padY * 2 + rows * boxH + (rows - 1) * gapY + 26;

  const coords = new Map();
  nodes.forEach((n, idx) => {
    const row = Math.floor(idx / cols);
    const colInRow = idx % cols;
    // Center incomplete second row cleanly
    const itemsInThisRow = row === rows - 1 ? count - row * cols : cols;
    const rowOffset = ((cols - itemsInThisRow) * (boxW + gapX)) / 2;

    const x = padX + rowOffset + colInRow * (boxW + gapX);
    const y = padY + row * (boxH + gapY);

    coords.set(n.id, { x, y, w: boxW, h: boxH, cx: x + boxW / 2, cy: y + boxH / 2 });
  });

  return { width, height, coords };
}

/**
 * Compute path + midpoint label coordinates between two positioned nodes.
 */
function buildEdgePath(fromBox, toBox, layout, edgeIndex) {
  if (layout === "layers") {
    const x = fromBox.cx;
    const y1 = fromBox.y + fromBox.h;
    const y2 = toBox.y - 4;
    return {
      d: `M ${x} ${y1} L ${x} ${y2}`,
      labelX: x + 10,
      labelY: (y1 + y2) / 2 + 3,
      alignLeft: true,
    };
  }

  const dx = toBox.cx - fromBox.cx;
  const dy = toBox.cy - fromBox.cy;

  // Same row forward (left -> right)
  if (Math.abs(dy) < 20 && dx > 0) {
    const x1 = fromBox.x + fromBox.w;
    const y1 = fromBox.cy;
    const x2 = toBox.x - 5;
    const y2 = toBox.cy;
    return {
      d: `M ${x1} ${y1} L ${x2} ${y2}`,
      labelX: (x1 + x2) / 2,
      labelY: y1 - 10,
    };
  }

  // Return/feedback arc (right -> left on same row)
  if (Math.abs(dy) < 20 && dx < 0) {
    const x1 = fromBox.cx;
    const y1 = fromBox.y + fromBox.h;
    const x2 = toBox.cx;
    const y2 = toBox.y + toBox.h + 5;
    const arcDrop = 34 + (edgeIndex % 2) * 14;
    const ctrlY = Math.max(y1, y2) + arcDrop;
    return {
      d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${ctrlY} ${x2} ${y2}`,
      labelX: (x1 + x2) / 2,
      labelY: ctrlY - 8,
    };
  }

  // Row transition or cycle curve
  const angle = Math.atan2(dy, dx);
  const startOffsetX = Math.cos(angle) * (fromBox.w * 0.42);
  const startOffsetY = Math.sin(angle) * (fromBox.h * 0.48);
  const endOffsetX = Math.cos(angle) * (toBox.w * 0.45);
  const endOffsetY = Math.sin(angle) * (toBox.h * 0.52);

  const x1 = fromBox.cx + startOffsetX;
  const y1 = fromBox.cy + startOffsetY;
  const x2 = toBox.cx - endOffsetX;
  const y2 = toBox.cy - endOffsetY;

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  // Slight curve for cycle readability
  const curveOffset = layout === "cycle" ? 18 : 0;
  const ctrlX = midX - Math.sin(angle) * curveOffset;
  const ctrlY = midY + Math.cos(angle) * curveOffset;

  return {
    d:
      layout === "cycle"
        ? `M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`
        : `M ${x1} ${y1} L ${x2} ${y2}`,
    labelX: (x1 + 2 * ctrlX + x2) / 4,
    labelY: (y1 + 2 * ctrlY + y2) / 4 - 8,
  };
}

export function DiagramRenderer({ diagram, svgRefOut }) {
  const internalRef = useRef(null);
  const svgRef = svgRefOut || internalRef;

  if (!diagram || !Array.isArray(diagram.nodes) || diagram.nodes.length === 0) {
    return null;
  }

  const { width, height, coords } = computeLayoutGeometry(diagram);

  const handleDownloadPng = async () => {
    const res = await svgToPngDataUrl(svgRef.current);
    if (!res) return;
    const link = document.createElement("a");
    link.href = res.dataUrl;
    link.download = `${diagram.title.toLowerCase().replace(/[^a-z0-9]+/g, "_")}_diagram.png`;
    link.click();
  };

  return (
    <div className="mb-6 rounded-2xl border border-indigo-200/80 bg-white shadow-xs overflow-hidden">
      {/* Diagram Header */}
      <div className="px-5 py-3.5 bg-gradient-to-r from-slate-50 via-indigo-50/60 to-blue-50/60 border-b border-indigo-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            {diagram.layout === "layers" ? (
              <Layers className="w-4 h-4" />
            ) : (
              <GitBranch className="w-4 h-4" />
            )}
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              SPPU Exam Block Diagram ({diagram.layout})
            </div>
            <h3 className="text-sm font-black text-slate-900">{diagram.title}</h3>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 transition-colors cursor-pointer shadow-2xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Save Diagram PNG</span>
        </button>
      </div>

      {/* Vector SVG Canvas */}
      <div className="p-4 overflow-x-auto bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-w-4xl mx-auto block"
          role="img"
          aria-label={diagram.title}
        >
          <defs>
            <marker
              id="sppu-arrow-solid"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#3b82f6" />
            </marker>
            <marker
              id="sppu-arrow-dashed"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
            </marker>
            <filter id="sppu-node-shadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0f172a" floodOpacity="0.08" />
            </filter>
          </defs>

          {/* Center label for cycle diagrams */}
          {diagram.layout === "cycle" && (
            <g>
              <circle
                cx={width / 2}
                cy={height / 2}
                r="52"
                fill="#f8fafc"
                stroke="#cbd5e1"
                strokeDasharray="4 4"
                strokeWidth="1.5"
              />
              <text
                x={width / 2}
                y={height / 2 - 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill="#334155"
                fontFamily="system-ui, sans-serif"
              >
                CONTINUOUS
              </text>
              <text
                x={width / 2}
                y={height / 2 + 12}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#64748b"
                fontFamily="system-ui, sans-serif"
              >
                CYCLE
              </text>
            </g>
          )}

          {/* Connecting Edges */}
          {(diagram.edges || []).map((edge, idx) => {
            const fromBox = coords.get(edge.from);
            const toBox = coords.get(edge.to);
            if (!fromBox || !toBox) return null;

            const { d, labelX, labelY, alignLeft } = buildEdgePath(
              fromBox,
              toBox,
              diagram.layout,
              idx
            );

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={edge.dashed ? "#6366f1" : "#3b82f6"}
                  strokeWidth="2.2"
                  strokeDasharray={edge.dashed ? "5 4" : undefined}
                  markerEnd={edge.dashed ? "url(#sppu-arrow-dashed)" : "url(#sppu-arrow-solid)"}
                />
                {edge.label && (
                  <g>
                    {!alignLeft && (
                      <rect
                        x={labelX - Math.min(72, edge.label.length * 3.3 + 8)}
                        y={labelY - 11}
                        width={Math.min(144, edge.label.length * 6.6 + 16)}
                        height="16"
                        rx="6"
                        fill="#ffffff"
                        stroke="#e2e8f0"
                        strokeWidth="1"
                      />
                    )}
                    <text
                      x={labelX}
                      y={labelY}
                      textAnchor={alignLeft ? "start" : "middle"}
                      fontSize="10"
                      fontWeight="700"
                      fill={edge.dashed ? "#4f46e5" : "#1d4ed8"}
                      fontFamily="system-ui, sans-serif"
                    >
                      {truncateText(edge.label, 24)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Architecture Nodes */}
          {diagram.nodes.map((node, idx) => {
            const box = coords.get(node.id);
            if (!box) return null;
            const style = getTierStyle(node.tier);

            return (
              <g key={node.id} filter="url(#sppu-node-shadow)">
                <rect
                  x={box.x}
                  y={box.y}
                  width={box.w}
                  height={box.h}
                  rx="14"
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth="2"
                />

                {/* Step Number Pill */}
                <circle cx={box.x + 16} cy={box.y + 16} r="9" fill={style.badge} />
                <text
                  x={box.x + 16}
                  y={box.y + 19.5}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#ffffff"
                  fontFamily="system-ui, sans-serif"
                >
                  {idx + 1}
                </text>

                {/* Primary Block Label */}
                <text
                  x={box.cx + 4}
                  y={box.y + (node.sublabel ? 30 : box.h / 2 + 4)}
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="800"
                  fill={style.title}
                  fontFamily="system-ui, sans-serif"
                >
                  {truncateText(node.label, diagram.layout === "layers" ? 54 : 24)}
                </text>

                {/* Sublabel / Detail */}
                {node.sublabel && (
                  <text
                    x={box.cx}
                    y={box.y + 49}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill={style.sub}
                    fontFamily="system-ui, sans-serif"
                  >
                    {truncateText(node.sublabel, diagram.layout === "layers" ? 68 : 30)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Caption */}
      {diagram.caption && (
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-[11px] font-medium text-slate-600 text-center">
          📐 {diagram.caption}
        </div>
      )}
    </div>
  );
}

export default DiagramRenderer;
