// Shared by the radar and group bibliography. Never rewrite the displayed text.
(() => {
  function fold(text) {
    return String(text ?? "")
      .normalize("NFKD").toLowerCase()
      .replace(/\\["'^\x60~]\{?([a-z])\}?/g, "$1")
      .replace(/\\(?:text(?:bf|it|rm)?|mathrm|mathsf|mathbb|mathbf|operatorname)\b/g, "")
      .replace(/\\(?:textendash|textemdash|textminus)\b/g, " ")
      .replace(/\\[,;! ]/g, " ")
      .replace(/[\p{Diacritic}\u00ad$\u200b{}^_]/gu, "")
      .replace(/[\p{Dash_Punctuation}\u2212~]+/gu, " ")
      .replace(/\s+/g, " ").trim();
  }

  // Keep identifiers intact. Hyphens can distinguish two DOIs.
  function identifier(value) {
    let id = String(value).toLowerCase().trim();
    if (/^(?:https?:\/\/)?(?:www\.|export\.)?(?:arxiv\.org|(?:dx\.)?doi\.org)\//.test(id)) {
      id = id.split(/[?#]/)[0].replace(/^(?:https?:\/\/)?(?:www\.|export\.)?(?:arxiv\.org\/(?:abs|pdf|html)\/|(?:dx\.)?doi\.org\/)/, "");
      try { id = decodeURIComponent(id); } catch (_) { return ""; }
    }
    id = id.replace(/^(?:arxiv:|doi:|10\.48550\/arxiv\.)/, "");
    const match = id.match(/^(\d{4}\.\d{4,5}|[a-z.-]+\/\d{7})(?:v\d+)?(?:\.pdf)?\/?$/);
    if (match) return match[1];
    return /^10\.\d{4,9}\/\S+$/.test(id) ? id : "";
  }

  const abbreviations = {
    rhp: /\brhps?\b|riemann hilbert|黎曼 ?希尔伯特/,
    ist: /\bist\b|inverse scattering|逆散射变换|反散射变换/,
    nls: /nls\b|nonlinear schrodinger|非线性薛定谔/,
    dnls: /dnls\b|(?:derivative|discrete) nonlinear schrodinger|(?:导数|离散)非线性薛定谔/,
  };

  function compileQuery(query) {
    const ids = [], words = [];
    const parts = String(query || "").trim().replace(/\b(arxiv|doi)\s*:\s*/gi, "$1:").split(/\s+/);
    for (const part of parts) {
      const id = identifier(part);
      if (id) ids.push(id);
      else words.push(part);
    }
    const terms = fold(words.join(" ")).split(" ").filter(Boolean);
    return ({ search, identifiers = [] }) => ids.every((id) => identifiers.includes(id))
      && terms.every((word) => Object.hasOwn(abbreviations, word)
        ? abbreviations[word].test(search) : search.includes(word));
  }

  const api = { fold, identifier, compileQuery };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.paperSearch = api;
})();
