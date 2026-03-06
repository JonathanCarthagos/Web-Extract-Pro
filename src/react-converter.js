/**
 * React/JSX Converter
 * Transforms HTML elements to valid JSX with inline styles or Tailwind classes.
 */
(function () {
  if (typeof window !== "undefined" && window.__ReactConverter) return;
  const ReactConverter = (() => {
  const ATTR_MAP = {
    "class": "className",
    "for": "htmlFor",
    "tabindex": "tabIndex",
    "readonly": "readOnly",
    "maxlength": "maxLength",
    "cellpadding": "cellPadding",
    "cellspacing": "cellSpacing",
    "colspan": "colSpan",
    "rowspan": "rowSpan",
    "enctype": "encType",
    "contenteditable": "contentEditable",
    "crossorigin": "crossOrigin",
    "accesskey": "accessKey",
    "autocomplete": "autoComplete",
    "autofocus": "autoFocus",
    "autoplay": "autoPlay",
    "novalidate": "noValidate",
    "formaction": "formAction",
    "formenctype": "formEncType",
    "formmethod": "formMethod",
    "formnovalidate": "formNoValidate",
    "formtarget": "formTarget",
    "frameborder": "frameBorder",
    "hreflang": "hrefLang",
    "inputmode": "inputMode",
    "srcdoc": "srcDoc",
    "srcset": "srcSet",
    "usemap": "useMap",
  };

  const SELF_CLOSING_TAGS = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
  ]);

  const STYLE_PROP_MAP = {
    "background-color": "backgroundColor", "background-image": "backgroundImage",
    "background-size": "backgroundSize", "background-position": "backgroundPosition",
    "background-repeat": "backgroundRepeat",
    "border-radius": "borderRadius", "border-color": "borderColor",
    "border-width": "borderWidth", "border-style": "borderStyle",
    "box-shadow": "boxShadow", "box-sizing": "boxSizing",
    "flex-direction": "flexDirection", "flex-wrap": "flexWrap",
    "flex-grow": "flexGrow", "flex-shrink": "flexShrink",
    "flex-basis": "flexBasis",
    "font-family": "fontFamily", "font-size": "fontSize",
    "font-weight": "fontWeight", "font-style": "fontStyle",
    "justify-content": "justifyContent", "align-items": "alignItems",
    "align-self": "alignSelf", "align-content": "alignContent",
    "grid-template-columns": "gridTemplateColumns",
    "grid-template-rows": "gridTemplateRows",
    "grid-column": "gridColumn", "grid-row": "gridRow",
    "grid-gap": "gridGap", "grid-auto-flow": "gridAutoFlow",
    "letter-spacing": "letterSpacing", "line-height": "lineHeight",
    "list-style-type": "listStyleType",
    "margin-top": "marginTop", "margin-right": "marginRight",
    "margin-bottom": "marginBottom", "margin-left": "marginLeft",
    "max-height": "maxHeight", "max-width": "maxWidth",
    "min-height": "minHeight", "min-width": "minWidth",
    "object-fit": "objectFit", "object-position": "objectPosition",
    "overflow-x": "overflowX", "overflow-y": "overflowY",
    "padding-top": "paddingTop", "padding-right": "paddingRight",
    "padding-bottom": "paddingBottom", "padding-left": "paddingLeft",
    "row-gap": "rowGap", "column-gap": "columnGap",
    "text-align": "textAlign", "text-decoration": "textDecoration",
    "text-overflow": "textOverflow", "text-shadow": "textShadow",
    "text-transform": "textTransform",
    "vertical-align": "verticalAlign",
    "white-space": "whiteSpace", "word-break": "wordBreak",
    "word-spacing": "wordSpacing",
    "z-index": "zIndex",
  };

  function cssPropToJS(prop) {
    return STYLE_PROP_MAP[prop] || prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  }

  function convertStyleObj(cssStyles) {
    const jsStyles = {};
    for (const [prop, value] of Object.entries(cssStyles)) {
      const jsProp = cssPropToJS(prop);
      jsStyles[jsProp] = value;
    }
    return jsStyles;
  }

  function styleObjToString(styleObj) {
    const entries = Object.entries(styleObj);
    if (entries.length === 0) return "{}";
    const inner = entries.map(([k, v]) => `${k}: '${v}'`).join(", ");
    return `{ ${inner} }`;
  }

  function convertAttrName(name) {
    if (name.startsWith("data-") || name.startsWith("aria-")) return name;
    const lower = name.toLowerCase();
    return ATTR_MAP[lower] || lower;
  }

  function escapeJSX(text) {
    return text.replace(/[{}<>]/g, (ch) => {
      if (ch === "{") return "&#123;";
      if (ch === "}") return "&#125;";
      return ch;
    });
  }

  function elementToJSX(element, options = {}) {
    const { useTailwind = false, extractedStyles = null, indent = 0 } = options;
    const pad = "  ".repeat(indent);
    const tag = element.tagName.toLowerCase();

    let attrs = [];
    for (const attr of element.attributes) {
      if (attr.name === "style") continue;
      const jsName = convertAttrName(attr.name);
      if (jsName === "className" && useTailwind && extractedStyles) {
        continue;
      }
      if (attr.value === "" || attr.value === attr.name) {
        attrs.push(jsName);
      } else {
        attrs.push(`${jsName}="${attr.value}"`);
      }
    }

    if (useTailwind && extractedStyles) {
      const twClasses = window.__TailwindConverter?.convertStyles(extractedStyles) || [];
      if (twClasses.length > 0) {
        attrs.push(`className="${twClasses.join(" ")}"`);
      }
    } else if (extractedStyles && Object.keys(extractedStyles).length > 0) {
      const jsStyle = convertStyleObj(extractedStyles);
      attrs.push(`style={${styleObjToString(jsStyle)}}`);
    }

    const attrStr = attrs.length ? " " + attrs.join(" ") : "";
    const isSelfClosing = SELF_CLOSING_TAGS.has(tag);

    if (isSelfClosing) {
      return `${pad}<${tag}${attrStr} />`;
    }

    let childContent = "";
    let hasOnlyText = true;
    for (const child of element.childNodes) {
      if (child.nodeType === Node.ELEMENT_NODE) { hasOnlyText = false; break; }
    }

    if (hasOnlyText) {
      const text = element.textContent.trim();
      if (!text) return `${pad}<${tag}${attrStr} />`;
      return `${pad}<${tag}${attrStr}>${escapeJSX(text)}</${tag}>`;
    }

    const childLines = [];
    for (const child of element.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent.trim();
        if (text) childLines.push(`${"  ".repeat(indent + 1)}${escapeJSX(text)}`);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const copyMode = options.copyMode || "adaptable";
        const childStyles = window.__CSSExtractor?.extractStyles(child, { copyMode }) || {};
        childLines.push(elementToJSX(child, {
          useTailwind,
          extractedStyles: childStyles,
          indent: indent + 1,
          copyMode,
        }));
      }
    }

    return `${pad}<${tag}${attrStr}>\n${childLines.join("\n")}\n${pad}</${tag}>`;
  }

  function toComponent(element, options = {}) {
    const { useTailwind = false, extractedStyles: rootStyles, copyMode = "adaptable" } = options;
    const styles = rootStyles || window.__CSSExtractor?.extractStyles(element, { copyMode }) || {};
    const jsx = elementToJSX(element, {
      useTailwind,
      extractedStyles: styles,
      indent: 1,
      copyMode,
    });

    return `export default function Component() {\n  return (\n${jsx}\n  );\n}`;
  }

  return { elementToJSX, toComponent, convertStyleObj, styleObjToString, cssPropToJS };
})();

  if (typeof window !== "undefined") {
    window.__ReactConverter = ReactConverter;
  }
})();
