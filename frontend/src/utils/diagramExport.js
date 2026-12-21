/**
 * Serialize an SVG DOM element into a PNG data URL (high-DPI 2x) for PNG/PDF export.
 */
export async function svgToPngDataUrl(svgEl) {
  if (!svgEl) return null;
  const clone = svgEl.cloneNode(true);
  const viewBox = svgEl.getAttribute("viewBox")?.split(/\s+/).map(Number);
  const width = viewBox?.[2] || svgEl.clientWidth || 860;
  const height = viewBox?.[3] || svgEl.clientHeight || 360;

  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));

  const xml = new XMLSerializer().serializeToString(clone);
  const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });

    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, width, height);

    return {
      dataUrl: canvas.toDataURL("image/png"),
      width,
      height,
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}
