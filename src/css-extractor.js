/**
 * CSS Extraction Engine
 * Extracts meaningful computed styles from DOM elements,
 * filtering out browser defaults and inherited noise.
 */
(function () {
  if (typeof window !== "undefined" && window.__CSSExtractor) return;
  const CSSExtractor = (() => {
  const RELEVANT_PROPS = [
    "display", "position", "top", "right", "bottom", "left", "z-index",
    "float", "clear",
    "flex-direction", "flex-wrap", "justify-content", "align-items", "align-self",
    "align-content", "flex-grow", "flex-shrink", "flex-basis", "order", "gap",
    "row-gap", "column-gap",
    "grid-template-columns", "grid-template-rows", "grid-column", "grid-row",
    "grid-gap", "grid-auto-flow",
    "width", "height", "min-width", "max-width", "min-height", "max-height",
    "margin-top", "margin-right", "margin-bottom", "margin-left",
    "padding-top", "padding-right", "padding-bottom", "padding-left",
    "border-top-width", "border-right-width", "border-bottom-width", "border-left-width",
    "border-top-style", "border-right-style", "border-bottom-style", "border-left-style",
    "border-top-color", "border-right-color", "border-bottom-color", "border-left-color",
    "border-top-left-radius", "border-top-right-radius",
    "border-bottom-right-radius", "border-bottom-left-radius",
    "box-sizing", "overflow", "overflow-x", "overflow-y",
    "color", "background-color", "background-image", "background-size",
    "background-position", "background-repeat",
    "opacity",
    "font-family", "font-size", "font-weight", "font-style",
    "line-height", "letter-spacing", "text-align", "text-decoration",
    "text-transform", "white-space", "word-break", "word-spacing",
    "vertical-align",
    "box-shadow", "text-shadow",
    "transform", "transition",
    "cursor", "outline", "list-style-type",
    "object-fit", "object-position",
    "text-overflow",
  ];

  const DEFAULT_VALUES = {
    "display": "inline",
    "position": "static",
    "top": "auto", "right": "auto", "bottom": "auto", "left": "auto",
    "z-index": "auto",
    "float": "none", "clear": "none",
    "flex-direction": "row", "flex-wrap": "nowrap",
    "justify-content": "normal", "align-items": "normal",
    "align-self": "auto", "align-content": "normal",
    "flex-grow": "0", "flex-shrink": "1", "flex-basis": "auto",
    "order": "0", "gap": "normal", "row-gap": "normal", "column-gap": "normal",
    "grid-template-columns": "none", "grid-template-rows": "none",
    "grid-column": "auto", "grid-row": "auto",
    "grid-gap": "normal", "grid-auto-flow": "row",
    "width": "auto", "height": "auto",
    "min-width": "auto", "max-width": "none", "min-height": "auto", "max-height": "none",
    "margin-top": "0px", "margin-right": "0px", "margin-bottom": "0px", "margin-left": "0px",
    "padding-top": "0px", "padding-right": "0px", "padding-bottom": "0px", "padding-left": "0px",
    "border-top-width": "0px", "border-right-width": "0px",
    "border-bottom-width": "0px", "border-left-width": "0px",
    "border-top-style": "none", "border-right-style": "none",
    "border-bottom-style": "none", "border-left-style": "none",
    "border-top-color": "rgb(0, 0, 0)", "border-right-color": "rgb(0, 0, 0)",
    "border-bottom-color": "rgb(0, 0, 0)", "border-left-color": "rgb(0, 0, 0)",
    "border-top-left-radius": "0px", "border-top-right-radius": "0px",
    "border-bottom-right-radius": "0px", "border-bottom-left-radius": "0px",
    "box-sizing": "content-box",
    "overflow": "visible", "overflow-x": "visible", "overflow-y": "visible",
    "background-color": "rgba(0, 0, 0, 0)", "background-image": "none",
    "background-size": "auto", "background-position": "0% 0%", "background-repeat": "repeat",
    "opacity": "1",
    "font-style": "normal",
    "text-align": "start", "text-decoration": "none solid rgb(0, 0, 0)",
    "text-transform": "none", "white-space": "normal",
    "word-break": "normal", "word-spacing": "0px",
    "vertical-align": "baseline",
    "box-shadow": "none", "text-shadow": "none",
    "transform": "none", "transition": "all 0s ease 0s",
    "cursor": "auto", "outline": "rgb(0, 0, 0) none 0px",
    "list-style-type": "disc",
    "object-fit": "fill", "object-position": "50% 50%",
    "text-overflow": "clip",
    "letter-spacing": "normal",
  };

  const BLOCK_ELEMENTS = new Set([
    "DIV", "P", "H1", "H2", "H3", "H4", "H5", "H6",
    "SECTION", "ARTICLE", "HEADER", "FOOTER", "NAV", "MAIN", "ASIDE",
    "UL", "OL", "LI", "BLOCKQUOTE", "FIGURE", "FIGCAPTION",
    "FORM", "FIELDSET", "TABLE", "PRE",
  ]);

  function isDefault(prop, value, tagName) {
    if (prop === "display") {
      if (BLOCK_ELEMENTS.has(tagName) && value === "block") return true;
      if (!BLOCK_ELEMENTS.has(tagName) && value === "inline") return true;
      return false;
    }
    if (prop === "list-style-type" && (tagName === "UL" || tagName === "OL")) return false;
    const def = DEFAULT_VALUES[prop];
    if (!def) return false;
    return value === def;
  }

  const BALANCED_SKIP_PROPS = new Set([
    "transition", "cursor", "outline", "list-style-type",
    "object-position", "word-spacing", "vertical-align",
    "flex-basis", "order", "grid-auto-flow",
  ]);

  const ADAPTABLE_KEEP_PROPS = new Set([
    "display", "position", "top", "right", "bottom", "left", "z-index",
    "flex-direction", "flex-wrap", "justify-content", "align-items", "align-self",
    "flex-grow", "flex-shrink", "gap", "row-gap", "column-gap",
    "width", "height", "min-width", "max-width", "min-height", "max-height",
    "margin", "margin-top", "margin-right", "margin-bottom", "margin-left",
    "padding", "padding-top", "padding-right", "padding-bottom", "padding-left",
    "border", "border-radius",
    "box-sizing", "overflow", "overflow-x", "overflow-y",
    "color", "background-color", "background-image", "background-size",
    "background-position", "background-repeat",
    "opacity",
    "font-family", "font-size", "font-weight", "font-style",
    "line-height", "letter-spacing", "text-align", "text-decoration",
    "text-transform", "white-space", "text-overflow",
    "box-shadow", "object-fit",
  ]);

  const MAX_DIMENSION_PX = 2000;

  function simplifyValue(val, prop, copyMode) {
    if (!val) return val;
    if (val === "0px" || val === "0em" || val === "0rem") return "0";

    if ((copyMode === "adaptable" || copyMode === "balanced") && (prop === "height" || prop === "width" || prop === "min-height" || prop === "max-height")) {
      const px = parseFloat(val);
      if (!isNaN(px) && px > MAX_DIMENSION_PX) return null;
    }

    if ((copyMode === "adaptable" || copyMode === "balanced") && prop === "font-family") {
      const first = val.split(",")[0]?.trim();
      return first ? first.replace(/^["']|["']$/g, "") : val;
    }

    return val;
  }

  function extractStyles(element, options = {}) {
    const copyMode = options.copyMode || "exact";
    const computed = window.getComputedStyle(element);
    const styles = {};
    const tagName = element.tagName;

    for (const prop of RELEVANT_PROPS) {
      if (copyMode === "balanced" && BALANCED_SKIP_PROPS.has(prop)) continue;
      if (copyMode === "adaptable") {
        const baseProp = prop.replace(/-top|-right|-bottom|-left$/, "");
        if (!ADAPTABLE_KEEP_PROPS.has(prop) && !ADAPTABLE_KEEP_PROPS.has(baseProp)) continue;
      }

      const value = computed.getPropertyValue(prop);
      if (!value) continue;
      if (isDefault(prop, value, tagName)) continue;

      if (prop.startsWith("border-") && prop.endsWith("-style")) {
        const side = prop.replace("border-", "").replace("-style", "");
        const widthProp = `border-${side}-width`;
        const widthVal = computed.getPropertyValue(widthProp);
        if (widthVal === "0px") continue;
      }
      if (prop.startsWith("border-") && prop.endsWith("-color")) {
        const side = prop.replace("border-", "").replace("-color", "");
        const styleProp = `border-${side}-style`;
        const styleVal = computed.getPropertyValue(styleProp);
        if (styleVal === "none") continue;
      }

      const finalVal = (copyMode === "balanced" || copyMode === "adaptable")
        ? simplifyValue(value, prop, copyMode)
        : value;
      if (finalVal === null) continue;
      styles[prop] = finalVal;
    }

    let result = collapseShorthands(styles);

    if (copyMode === "adaptable") {
      const filtered = {};
      for (const [k, v] of Object.entries(result)) {
        if (ADAPTABLE_KEEP_PROPS.has(k)) {
          const simplified = simplifyValue(v, k, copyMode);
          if (simplified !== null) filtered[k] = simplified;
        }
      }
      result = filtered;
    }

    return result;
  }

  function allEqual(...values) {
    return values.every((v) => v === values[0]);
  }

  function collapseShorthands(styles) {
    const result = { ...styles };

    const mt = result["margin-top"], mr = result["margin-right"],
          mb = result["margin-bottom"], ml = result["margin-left"];
    if (mt && mr && mb && ml) {
      if (allEqual(mt, mr, mb, ml)) {
        result["margin"] = mt;
      } else if (mt === mb && mr === ml) {
        result["margin"] = `${mt} ${mr}`;
      } else {
        result["margin"] = `${mt} ${mr} ${mb} ${ml}`;
      }
      delete result["margin-top"]; delete result["margin-right"];
      delete result["margin-bottom"]; delete result["margin-left"];
    }

    const pt = result["padding-top"], pr = result["padding-right"],
          pb = result["padding-bottom"], pl = result["padding-left"];
    if (pt && pr && pb && pl) {
      if (allEqual(pt, pr, pb, pl)) {
        result["padding"] = pt;
      } else if (pt === pb && pr === pl) {
        result["padding"] = `${pt} ${pr}`;
      } else {
        result["padding"] = `${pt} ${pr} ${pb} ${pl}`;
      }
      delete result["padding-top"]; delete result["padding-right"];
      delete result["padding-bottom"]; delete result["padding-left"];
    }

    const btw = result["border-top-width"], brw = result["border-right-width"],
          bbw = result["border-bottom-width"], blw = result["border-left-width"];
    const bts = result["border-top-style"], brs = result["border-right-style"],
          bbs = result["border-bottom-style"], bls = result["border-left-style"];
    const btc = result["border-top-color"], brc = result["border-right-color"],
          bbc = result["border-bottom-color"], blc = result["border-left-color"];
    if (btw && brw && bbw && blw && bts && brs && bbs && bls && btc && brc && bbc && blc) {
      if (allEqual(btw, brw, bbw, blw) && allEqual(bts, brs, bbs, bls) && allEqual(btc, brc, bbc, blc)) {
        result["border"] = `${btw} ${bts} ${btc}`;
        ["top", "right", "bottom", "left"].forEach((s) => {
          delete result[`border-${s}-width`];
          delete result[`border-${s}-style`];
          delete result[`border-${s}-color`];
        });
      }
    }

    const rtl = result["border-top-left-radius"], rtr = result["border-top-right-radius"],
          rbr = result["border-bottom-right-radius"], rbl = result["border-bottom-left-radius"];
    if (rtl && rtr && rbr && rbl) {
      if (allEqual(rtl, rtr, rbr, rbl)) {
        result["border-radius"] = rtl;
      } else {
        result["border-radius"] = `${rtl} ${rtr} ${rbr} ${rbl}`;
      }
      delete result["border-top-left-radius"]; delete result["border-top-right-radius"];
      delete result["border-bottom-right-radius"]; delete result["border-bottom-left-radius"];
    }

    return result;
  }

  function stylesToString(styles, selector = ".element") {
    const lines = Object.entries(styles)
      .map(([prop, val]) => `  ${prop}: ${val};`)
      .sort();
    return `${selector} {\n${lines.join("\n")}\n}`;
  }

  function stylesToInline(styles) {
    return Object.entries(styles)
      .map(([prop, val]) => `${prop}: ${val}`)
      .sort()
      .join("; ");
  }

  function extractTree(element, options = {}) {
    const result = {
      tag: element.tagName.toLowerCase(),
      styles: extractStyles(element, options),
      children: [],
    };
    for (const child of element.children) {
      result.children.push(extractTree(child, options));
    }
    return result;
  }

  function treeToCSS(tree, prefix = ".extracted") {
    let css = stylesToString(tree.styles, prefix);
    tree.children.forEach((child, i) => {
      const childSel = `${prefix} > ${child.tag}:nth-child(${i + 1})`;
      css += "\n\n" + treeToCSS(child, childSel);
    });
    return css;
  }

  return { extractStyles, stylesToString, stylesToInline, extractTree, treeToCSS, RELEVANT_PROPS };
})();

  if (typeof window !== "undefined") {
    window.__CSSExtractor = CSSExtractor;
  }
})();
