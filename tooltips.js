// Glossary tooltips: each term is marked once per page; one tooltip that stays on screen.
document.addEventListener("DOMContentLoaded", function () {
  const glossary = {
    scopal: "Elongated specialized hairs, often found on the hind legs, used for the distribution of pollen.",
    pygidial: "A structure on the last segment of a bee’s metasoma forming a point.",
    "New World": "North, South, and Central America.",
    spatuloplumose: "Branched, feather-like hair with a spatula-shaped tip.",
    tergum: "The upper (dorsal) portion of an arthropod segment.",
    tegular: "A sclerite covering the base of the forewing.",
    denticle: "A small tooth-like projection.",
    gradulus: "An abdominal line formed by a groove or change in height between regions.",
    flagellar: "A segment of the flagellum, located at the distal portion of a bee's antennae",
    hamuli: "Small hooks, or hook like structures. If present, found of the wings of an insect.",
    integument: "The outermost covering of an insect's body, i.e. the exoskeleton and not the hairs.",
    clypeus: "The section of a bee's face located below the antennae and above the labrum and mouthparts.",
    punctures: "Small depressions or pits on the surface of an insect's exoskeleton.",
    puncture: "Small depressions or pits on the surface of an insect's exoskeleton.",
    shagreening: "Fine, matte and slightly roughened texture of the cuticle; surface can look like fine sandpaper or leather.",
    boss: "A distinct smoothly elevated bump on a bee's exoskeleton.",
    carina: "A narrow ridge or raised line on an exoskeleton.",
    galeae: "Elongate structure that wraps around the outer surface of the proboscis.",
    tessellation: "A pattern that resembles a mosaic or network of small polygons that are often irregular.",
    mesoscutum: "The dorsal part of the mesosoma i.e. the back plate of the thorax.",
    impunctate: "Without punctures.",
    posteromedian: "The area toward the rear and middle of the mesoscutum.",
    scutellum: "The posterior portion of the mesonotum, which is the upper part of the insect's thorax.",
    metanotum: "The posterior dorsal segment of the thorax",
    mesepisternum: "The lateral plate of the mesothorax",
    propodeum: "Part of the thorax immediately over and partly surrounding the insertion of the abdomen.",
    reticulotransverse:"A net-like pattern of fine lines or ridges oriented across the longitudinal axis (a crisscross pattern)",
    interband: "A zone on an insect that is the middle section of that tergum, between the basal half and the apical half. (The middle belt)",
    glabrous: "Without hair.",
    plumose: "Hairs that have fine, feather-like branches along their length, rather than being simple, unbranched setae.",
    metasoma: "The abdomen",
    pubescence: "dense covering of setae on the body",
    Terga: "The upper (dorsal) portion of an arthropod segment.",
    tegulae: "Small sclerite located at the base of the forewings",

  };

  const lower = {};
  Object.keys(glossary).forEach(k => lower[k.toLowerCase()] = glossary[k]);
  const pattern = new RegExp("\\b(" + Object.keys(lower).join("|") + ")\\b", "gi");
  const used = new Set();   // keyed by definition, so puncture/punctures count once

  const root = document.querySelector(".body-text") || document.querySelector(".page") || document.body;
  const skip = "h1,h2,h3,h4,a,button,script,style,.species-box,.synonyms-box,.citation-line,.byline-box";
  const refs = document.getElementById("references");

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  nodes.forEach(node => {
    if (node.parentElement.closest(skip)) return;
    if (refs && (refs.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
    const text = node.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of text.matchAll(pattern)) {
      const tip = lower[m[0].toLowerCase()];
      if (used.has(tip)) continue;
      used.add(tip);
      const term = document.createElement("span");
      term.className = "term";
      term.tabIndex = 0;
      term.dataset.tip = tip;
      term.textContent = m[0];
      frag.append(text.slice(last, m.index), term);
      last = m.index + m[0].length;
    }
    if (last) {
      frag.append(text.slice(last));
      node.replaceWith(frag);
    }
  });

  const box = document.createElement("div");
  box.className = "term-tip";
  box.id = "term-tip";
  box.setAttribute("role", "tooltip");
  document.body.appendChild(box);
  let open = null;

  function show(term) {
    hide();
    open = term;
    box.textContent = term.dataset.tip;
    term.setAttribute("aria-describedby", "term-tip");
    box.classList.add("show");

    const edge = 12;
    const screenWidth = document.documentElement.clientWidth;
    const r = term.getClientRects()[0];
    const w = box.offsetWidth, h = box.offsetHeight;
    const middle = r.left + r.width / 2;
    const left = Math.max(edge, Math.min(middle - w / 2, screenWidth - w - edge));
    const below = r.top - h - 10 < edge;      // no room above: flip under the word
    box.classList.toggle("below", below);
    box.style.left = left + window.scrollX + "px";
    box.style.top = (below ? r.bottom + 10 : r.top - h - 10) + window.scrollY + "px";
    box.style.setProperty("--arrow", Math.max(10, Math.min(middle - left, w - 10)) + "px");
  }

  function hide() {
    if (!open) return;
    open.removeAttribute("aria-describedby");
    open = null;
    box.classList.remove("show");
  }

  // mouse: hover.  touch: tap to open, tap anywhere else to close.  keyboard: focus.
  let touch = false;
  document.addEventListener("pointerdown", e => touch = e.pointerType !== "mouse", true);
  document.querySelectorAll(".term").forEach(term => {
    term.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(term); });
    term.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hide(); });
    term.addEventListener("focus", () => { if (!touch) show(term); });
    term.addEventListener("blur", hide);
  });
  document.addEventListener("click", e => {
    const term = e.target.closest(".term");
    if (!term) hide();
    else if (touch && open === term) hide();
    else show(term);
  });
  document.addEventListener("keydown", e => { touch = false; if (e.key === "Escape") hide(); });
  window.addEventListener("resize", hide);
});
