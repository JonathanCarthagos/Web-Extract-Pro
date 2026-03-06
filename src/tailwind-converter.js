/**
 * Tailwind CSS Converter
 * Maps computed CSS property values to Tailwind utility classes.
 */
(function () {
  if (typeof window !== "undefined" && window.__TailwindConverter) return;
  const TailwindConverter = (() => {
  function pxToRem(px) {
    return parseFloat(px) / 16;
  }

  function parsePx(val) {
    if (!val) return null;
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  }

  const SPACING_MAP = {
    "0px": "0", "1px": "px", "2px": "0.5", "4px": "1", "6px": "1.5",
    "8px": "2", "10px": "2.5", "12px": "3", "14px": "3.5", "16px": "4",
    "20px": "5", "24px": "6", "28px": "7", "32px": "8", "36px": "9",
    "40px": "10", "44px": "11", "48px": "12", "56px": "14", "64px": "16",
    "72px": "18", "80px": "20", "96px": "24",
    "112px": "28", "128px": "32", "144px": "36", "160px": "40",
    "176px": "44", "192px": "48", "208px": "52", "224px": "56",
    "240px": "60", "256px": "64", "288px": "72", "320px": "80", "384px": "96",
  };

  const SIZE_MAP = {
    ...SPACING_MAP,
    "auto": "auto",
    "100%": "full",
    "100vw": "screen",
    "100vh": "screen",
    "min-content": "min",
    "max-content": "max",
    "fit-content": "fit",
    "50%": "1/2", "33.3333%": "1/3", "66.6667%": "2/3",
    "25%": "1/4", "75%": "3/4", "20%": "1/5", "40%": "2/5", "60%": "3/5", "80%": "4/5",
  };

  const FONT_SIZE_MAP = {
    "12px": "text-xs", "14px": "text-sm", "16px": "text-base",
    "18px": "text-lg", "20px": "text-xl", "24px": "text-2xl",
    "30px": "text-3xl", "36px": "text-4xl", "48px": "text-5xl",
    "60px": "text-6xl", "72px": "text-7xl", "96px": "text-8xl", "128px": "text-9xl",
  };

  const FONT_WEIGHT_MAP = {
    "100": "font-thin", "200": "font-extralight", "300": "font-light",
    "400": "font-normal", "500": "font-medium", "600": "font-semibold",
    "700": "font-bold", "800": "font-extrabold", "900": "font-black",
  };

  const LINE_HEIGHT_MAP = {
    "1": "leading-none", "1.25": "leading-tight", "1.375": "leading-snug",
    "1.5": "leading-normal", "1.625": "leading-relaxed", "2": "leading-loose",
  };

  const BORDER_RADIUS_MAP = {
    "0px": "rounded-none", "2px": "rounded-sm", "4px": "rounded",
    "6px": "rounded-md", "8px": "rounded-lg", "12px": "rounded-xl",
    "16px": "rounded-2xl", "24px": "rounded-3xl", "9999px": "rounded-full",
  };

  function rgbToHex(rgb) {
    const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) return null;
    const [, r, g, b] = match.map(Number);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }

  const TAILWIND_COLORS = {
    "#000000": "black", "#ffffff": "white",
    "#f8fafc": "slate-50", "#f1f5f9": "slate-100", "#e2e8f0": "slate-200",
    "#cbd5e1": "slate-300", "#94a3b8": "slate-400", "#64748b": "slate-500",
    "#475569": "slate-600", "#334155": "slate-700", "#1e293b": "slate-800",
    "#0f172a": "slate-900", "#020617": "slate-950",
    "#f9fafb": "gray-50", "#f3f4f6": "gray-100", "#e5e7eb": "gray-200",
    "#d1d5db": "gray-300", "#9ca3af": "gray-400", "#6b7280": "gray-500",
    "#4b5563": "gray-600", "#374151": "gray-700", "#1f2937": "gray-800",
    "#111827": "gray-900", "#030712": "gray-950",
    "#fafafa": "neutral-50", "#f5f5f5": "neutral-100", "#e5e5e5": "neutral-200",
    "#d4d4d4": "neutral-300", "#a3a3a3": "neutral-400", "#737373": "neutral-500",
    "#525252": "neutral-600", "#404040": "neutral-700", "#262626": "neutral-800",
    "#171717": "neutral-900", "#0a0a0a": "neutral-950",
    "#fef2f2": "red-50", "#fee2e2": "red-100", "#fecaca": "red-200",
    "#fca5a5": "red-300", "#f87171": "red-400", "#ef4444": "red-500",
    "#dc2626": "red-600", "#b91c1c": "red-700", "#991b1b": "red-800",
    "#7f1d1d": "red-900",
    "#fff7ed": "orange-50", "#ffedd5": "orange-100", "#fed7aa": "orange-200",
    "#fdba74": "orange-300", "#fb923c": "orange-400", "#f97316": "orange-500",
    "#ea580c": "orange-600", "#c2410c": "orange-700", "#9a3412": "orange-800",
    "#7c2d12": "orange-900",
    "#fefce8": "yellow-50", "#fef9c3": "yellow-100", "#fef08a": "yellow-200",
    "#fde047": "yellow-300", "#facc15": "yellow-400", "#eab308": "yellow-500",
    "#ca8a04": "yellow-600", "#a16207": "yellow-700", "#854d0e": "yellow-800",
    "#713f12": "yellow-900",
    "#f0fdf4": "green-50", "#dcfce7": "green-100", "#bbf7d0": "green-200",
    "#86efac": "green-300", "#4ade80": "green-400", "#22c55e": "green-500",
    "#16a34a": "green-600", "#15803d": "green-700", "#166534": "green-800",
    "#14532d": "green-900",
    "#eff6ff": "blue-50", "#dbeafe": "blue-100", "#bfdbfe": "blue-200",
    "#93c5fd": "blue-300", "#60a5fa": "blue-400", "#3b82f6": "blue-500",
    "#2563eb": "blue-600", "#1d4ed8": "blue-700", "#1e40af": "blue-800",
    "#1e3a8a": "blue-900",
    "#eef2ff": "indigo-50", "#e0e7ff": "indigo-100", "#c7d2fe": "indigo-200",
    "#a5b4fc": "indigo-300", "#818cf8": "indigo-400", "#6366f1": "indigo-500",
    "#4f46e5": "indigo-600", "#4338ca": "indigo-700", "#3730a3": "indigo-800",
    "#312e81": "indigo-900",
    "#f5f3ff": "violet-50", "#ede9fe": "violet-100", "#ddd6fe": "violet-200",
    "#c4b5fd": "violet-300", "#a78bfa": "violet-400", "#8b5cf6": "violet-500",
    "#7c3aed": "violet-600", "#6d28d9": "violet-700", "#5b21b6": "violet-800",
    "#4c1d95": "violet-900",
    "#fdf2f8": "pink-50", "#fce7f3": "pink-100", "#fbcfe8": "pink-200",
    "#f9a8d4": "pink-300", "#f472b6": "pink-400", "#ec4899": "pink-500",
    "#db2777": "pink-600", "#be185d": "pink-700", "#9d174d": "pink-800",
    "#831843": "pink-900",
  };

  function findClosestColor(hex) {
    if (!hex) return null;
    const lower = hex.toLowerCase();
    if (TAILWIND_COLORS[lower]) return TAILWIND_COLORS[lower];

    let closest = null;
    let minDist = Infinity;
    const r1 = parseInt(lower.slice(1, 3), 16);
    const g1 = parseInt(lower.slice(3, 5), 16);
    const b1 = parseInt(lower.slice(5, 7), 16);

    for (const [colorHex, name] of Object.entries(TAILWIND_COLORS)) {
      const r2 = parseInt(colorHex.slice(1, 3), 16);
      const g2 = parseInt(colorHex.slice(3, 5), 16);
      const b2 = parseInt(colorHex.slice(5, 7), 16);
      const dist = Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
      if (dist < minDist) { minDist = dist; closest = name; }
    }
    return minDist < 30 ? closest : null;
  }

  function colorClass(prefix, value) {
    if (!value || value === "rgba(0, 0, 0, 0)" || value === "transparent") {
      return prefix === "bg" ? "bg-transparent" : null;
    }
    const alphaMatch = value.match(/rgba\(\d+,\s*\d+,\s*\d+,\s*([\d.]+)\)/);
    const hex = rgbToHex(value);
    const twColor = findClosestColor(hex);
    if (twColor) {
      let cls = `${prefix}-${twColor}`;
      if (alphaMatch && parseFloat(alphaMatch[1]) < 1) {
        const opacity = Math.round(parseFloat(alphaMatch[1]) * 100);
        cls += `/${opacity}`;
      }
      return cls;
    }
    if (hex) return `${prefix}-[${hex}]`;
    return `${prefix}-[${value}]`;
  }

  function spacingClass(prefix, value) {
    if (!value || value === "0px") {
      if (prefix.startsWith("m") || prefix.startsWith("p")) return `${prefix}-0`;
      return null;
    }
    const neg = parseFloat(value) < 0;
    const abs = neg ? Math.abs(parseFloat(value)) + "px" : value;
    const mapped = SPACING_MAP[abs];
    const sign = neg ? "-" : "";
    if (mapped) return `${sign}${prefix}-${mapped}`;
    return `${prefix}-[${value}]`;
  }

  function sizeClass(prefix, value) {
    if (!value || value === "auto") return null;
    const mapped = SIZE_MAP[value];
    if (mapped) return `${prefix}-${mapped}`;
    return `${prefix}-[${value}]`;
  }

  function convertStyles(styles) {
    const classes = [];

    if (styles["display"]) {
      const map = {
        "flex": "flex", "inline-flex": "inline-flex",
        "grid": "grid", "inline-grid": "inline-grid",
        "block": "block", "inline-block": "inline-block",
        "inline": "inline", "none": "hidden",
        "table": "table", "table-row": "table-row", "table-cell": "table-cell",
      };
      if (map[styles["display"]]) classes.push(map[styles["display"]]);
    }

    if (styles["position"]) {
      const map = { "relative": "relative", "absolute": "absolute", "fixed": "fixed", "sticky": "sticky" };
      if (map[styles["position"]]) classes.push(map[styles["position"]]);
    }

    ["top", "right", "bottom", "left"].forEach((dir) => {
      if (styles[dir] && styles[dir] !== "auto") {
        classes.push(spacingClass(dir, styles[dir]) || `${dir}-[${styles[dir]}]`);
      }
    });

    if (styles["z-index"] && styles["z-index"] !== "auto") {
      const z = styles["z-index"];
      const zMap = { "0": "z-0", "10": "z-10", "20": "z-20", "30": "z-30", "40": "z-40", "50": "z-50" };
      classes.push(zMap[z] || `z-[${z}]`);
    }

    if (styles["flex-direction"]) {
      const map = { "row": "flex-row", "row-reverse": "flex-row-reverse", "column": "flex-col", "column-reverse": "flex-col-reverse" };
      if (map[styles["flex-direction"]]) classes.push(map[styles["flex-direction"]]);
    }
    if (styles["flex-wrap"]) {
      const map = { "wrap": "flex-wrap", "wrap-reverse": "flex-wrap-reverse", "nowrap": "flex-nowrap" };
      if (map[styles["flex-wrap"]]) classes.push(map[styles["flex-wrap"]]);
    }
    if (styles["justify-content"]) {
      const map = {
        "flex-start": "justify-start", "flex-end": "justify-end", "center": "justify-center",
        "space-between": "justify-between", "space-around": "justify-around", "space-evenly": "justify-evenly",
      };
      if (map[styles["justify-content"]]) classes.push(map[styles["justify-content"]]);
    }
    if (styles["align-items"]) {
      const map = {
        "flex-start": "items-start", "flex-end": "items-end", "center": "items-center",
        "baseline": "items-baseline", "stretch": "items-stretch",
      };
      if (map[styles["align-items"]]) classes.push(map[styles["align-items"]]);
    }
    if (styles["align-self"]) {
      const map = {
        "flex-start": "self-start", "flex-end": "self-end", "center": "self-center",
        "stretch": "self-stretch", "auto": "self-auto",
      };
      if (map[styles["align-self"]]) classes.push(map[styles["align-self"]]);
    }

    if (styles["flex-grow"] && styles["flex-grow"] !== "0") {
      classes.push(styles["flex-grow"] === "1" ? "grow" : `grow-[${styles["flex-grow"]}]`);
    }
    if (styles["flex-shrink"] && styles["flex-shrink"] !== "1") {
      classes.push(styles["flex-shrink"] === "0" ? "shrink-0" : `shrink-[${styles["flex-shrink"]}]`);
    }

    if (styles["gap"]) {
      const cls = spacingClass("gap", styles["gap"]);
      if (cls) classes.push(cls);
    }
    if (styles["row-gap"] && !styles["gap"]) {
      const cls = spacingClass("gap-y", styles["row-gap"]);
      if (cls) classes.push(cls);
    }
    if (styles["column-gap"] && !styles["gap"]) {
      const cls = spacingClass("gap-x", styles["column-gap"]);
      if (cls) classes.push(cls);
    }

    if (styles["width"]) { const c = sizeClass("w", styles["width"]); if (c) classes.push(c); }
    if (styles["height"]) { const c = sizeClass("h", styles["height"]); if (c) classes.push(c); }
    if (styles["min-width"]) { const c = sizeClass("min-w", styles["min-width"]); if (c) classes.push(c); }
    if (styles["max-width"]) { const c = sizeClass("max-w", styles["max-width"]); if (c) classes.push(c); }
    if (styles["min-height"]) { const c = sizeClass("min-h", styles["min-height"]); if (c) classes.push(c); }
    if (styles["max-height"]) { const c = sizeClass("max-h", styles["max-height"]); if (c) classes.push(c); }

    if (styles["margin"]) {
      const parts = styles["margin"].split(" ").map((s) => s.trim()).filter(Boolean);
      if (parts.length === 1) {
        classes.push(spacingClass("m", parts[0]));
      } else if (parts.length === 2) {
        classes.push(spacingClass("my", parts[0]));
        classes.push(spacingClass("mx", parts[1]));
      } else if (parts.length === 4) {
        if (parts[0] !== "0px") classes.push(spacingClass("mt", parts[0]));
        if (parts[1] !== "0px") classes.push(spacingClass("mr", parts[1]));
        if (parts[2] !== "0px") classes.push(spacingClass("mb", parts[2]));
        if (parts[3] !== "0px") classes.push(spacingClass("ml", parts[3]));
      }
    }

    if (styles["padding"]) {
      const parts = styles["padding"].split(" ").map((s) => s.trim()).filter(Boolean);
      if (parts.length === 1) {
        classes.push(spacingClass("p", parts[0]));
      } else if (parts.length === 2) {
        classes.push(spacingClass("py", parts[0]));
        classes.push(spacingClass("px", parts[1]));
      } else if (parts.length === 4) {
        if (parts[0] !== "0px") classes.push(spacingClass("pt", parts[0]));
        if (parts[1] !== "0px") classes.push(spacingClass("pr", parts[1]));
        if (parts[2] !== "0px") classes.push(spacingClass("pb", parts[2]));
        if (parts[3] !== "0px") classes.push(spacingClass("pl", parts[3]));
      }
    }

    if (styles["border"]) {
      const borderParts = styles["border"].split(" ");
      const bw = borderParts[0];
      const bs = borderParts[1];
      const bc = borderParts.slice(2).join(" ");
      if (bw === "1px") classes.push("border");
      else if (bw === "2px") classes.push("border-2");
      else if (bw === "4px") classes.push("border-4");
      else if (bw === "8px") classes.push("border-8");
      else if (bw !== "0px") classes.push(`border-[${bw}]`);
      if (bc) { const c = colorClass("border", bc); if (c) classes.push(c); }
      if (bs && bs !== "solid") {
        const bsMap = { "dashed": "border-dashed", "dotted": "border-dotted", "double": "border-double", "none": "border-none" };
        if (bsMap[bs]) classes.push(bsMap[bs]);
      }
    }

    if (styles["border-radius"]) {
      const br = styles["border-radius"];
      const mapped = BORDER_RADIUS_MAP[br];
      if (mapped) classes.push(mapped);
      else classes.push(`rounded-[${br}]`);
    }

    if (styles["background-color"]) {
      const c = colorClass("bg", styles["background-color"]);
      if (c) classes.push(c);
    }

    if (styles["color"]) {
      const c = colorClass("text", styles["color"]);
      if (c) classes.push(c);
    }

    if (styles["font-size"]) {
      const mapped = FONT_SIZE_MAP[styles["font-size"]];
      classes.push(mapped || `text-[${styles["font-size"]}]`);
    }

    if (styles["font-weight"]) {
      const mapped = FONT_WEIGHT_MAP[styles["font-weight"]];
      if (mapped) classes.push(mapped);
    }

    if (styles["font-style"] === "italic") classes.push("italic");

    if (styles["line-height"]) {
      const fs = parsePx(styles["font-size"]);
      const lh = parsePx(styles["line-height"]);
      if (fs && lh) {
        const ratio = (lh / fs).toFixed(3).replace(/\.?0+$/, "");
        const mapped = LINE_HEIGHT_MAP[ratio];
        if (mapped) classes.push(mapped);
        else classes.push(`leading-[${styles["line-height"]}]`);
      }
    }

    if (styles["letter-spacing"]) {
      const ls = styles["letter-spacing"];
      const lsMap = { "-0.05em": "tracking-tighter", "-0.025em": "tracking-tight", "0em": "tracking-normal", "0.025em": "tracking-wide", "0.05em": "tracking-wider", "0.1em": "tracking-widest" };
      classes.push(lsMap[ls] || `tracking-[${ls}]`);
    }

    if (styles["text-align"]) {
      const map = { "left": "text-left", "center": "text-center", "right": "text-right", "justify": "text-justify" };
      if (map[styles["text-align"]]) classes.push(map[styles["text-align"]]);
    }

    if (styles["text-decoration"]) {
      const td = styles["text-decoration"];
      if (td.includes("underline")) classes.push("underline");
      else if (td.includes("line-through")) classes.push("line-through");
      else if (td.includes("overline")) classes.push("overline");
    }

    if (styles["text-transform"]) {
      const map = { "uppercase": "uppercase", "lowercase": "lowercase", "capitalize": "capitalize" };
      if (map[styles["text-transform"]]) classes.push(map[styles["text-transform"]]);
    }

    if (styles["white-space"]) {
      const map = { "nowrap": "whitespace-nowrap", "pre": "whitespace-pre", "pre-wrap": "whitespace-pre-wrap", "pre-line": "whitespace-pre-line", "break-spaces": "whitespace-break-spaces" };
      if (map[styles["white-space"]]) classes.push(map[styles["white-space"]]);
    }

    if (styles["text-overflow"] === "ellipsis") classes.push("truncate");

    if (styles["overflow"]) {
      const map = { "hidden": "overflow-hidden", "auto": "overflow-auto", "scroll": "overflow-scroll", "visible": "overflow-visible" };
      if (map[styles["overflow"]]) classes.push(map[styles["overflow"]]);
    }

    if (styles["opacity"] && styles["opacity"] !== "1") {
      const o = Math.round(parseFloat(styles["opacity"]) * 100);
      const oMap = { 0: "opacity-0", 5: "opacity-5", 10: "opacity-10", 20: "opacity-20", 25: "opacity-25", 30: "opacity-30", 40: "opacity-40", 50: "opacity-50", 60: "opacity-60", 70: "opacity-70", 75: "opacity-75", 80: "opacity-80", 90: "opacity-90", 95: "opacity-95" };
      classes.push(oMap[o] || `opacity-[${styles["opacity"]}]`);
    }

    if (styles["box-shadow"] && styles["box-shadow"] !== "none") {
      classes.push("shadow");
    }

    if (styles["cursor"]) {
      const map = { "pointer": "cursor-pointer", "not-allowed": "cursor-not-allowed", "wait": "cursor-wait", "text": "cursor-text", "move": "cursor-move", "grab": "cursor-grab" };
      if (map[styles["cursor"]]) classes.push(map[styles["cursor"]]);
    }

    if (styles["object-fit"]) {
      const map = { "contain": "object-contain", "cover": "object-cover", "fill": "object-fill", "none": "object-none", "scale-down": "object-scale-down" };
      if (map[styles["object-fit"]]) classes.push(map[styles["object-fit"]]);
    }

    return classes.filter(Boolean);
  }

  return { convertStyles, colorClass, spacingClass };
})();

  if (typeof window !== "undefined") {
    window.__TailwindConverter = TailwindConverter;
  }
})();
