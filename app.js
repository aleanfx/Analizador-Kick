import { nanoid } from "nanoid";

const handleInput = document.getElementById("handle-input");
const analyzeBtn = document.getElementById("analyze-btn");
// intent checkbox removed from DOM; always treat as external analysis by default

const resultsEmpty = document.getElementById("results-empty");
const resultsContent = document.getElementById("results-content");

const channelNameEl = document.getElementById("channel-name");
const channelUsernameEl = document.getElementById("channel-username");
const channelIntentTagEl = document.getElementById("channel-intent-tag");

const statFollowersEl = document.getElementById("stat-followers");
const statAvgViewsEl = document.getElementById("stat-avg-views");
const statHoursEl = document.getElementById("stat-hours");
const statEarningsEl = document.getElementById("stat-earnings");
const statCategoriesEl = document.getElementById("stat-categories");

const lastStreamsEl = document.getElementById("last-streams");
const diagnosticTitleEl = document.getElementById("diagnostic-title");
const diagnosticListEl = document.getElementById("diagnostic-list");
const tipsListEl = document.getElementById("tips-list");

const ctaBtn = document.getElementById("cta-btn");

// Basic “router” for CTA (user will replace URL later)
ctaBtn.addEventListener("click", () => {
  // TODO: reemplazar por tu URL real de venta de seguidores
  window.open("#tu-url-de-compra-de-seguidores", "_blank");
});

 // Normalize input into a username and raw string
function parseKickInput(raw) {
  const value = String(raw || "").trim();

  // empty
  if (!value) return { error: "empty" };

  // Basic sanity: no spaces allowed in username/url
  if (/\s/.test(value)) return { error: "invalid" };

  // Full URL: https://kick.com/ejemplo or with params
  const urlMatch = value.match(/kick\.com\/([^/?#]+)/i);
  if (urlMatch) {
    const name = urlMatch[1].replace(/^@/, "").trim();
    if (!name || /[^a-z0-9._-]/i.test(name)) return { error: "invalid" };
    return {
      username: name.toLowerCase(),
      original: value,
      type: "url",
    };
  }

  // @usuario
  if (value.startsWith("@")) {
    const name = value.slice(1).trim();
    if (!name || /[^a-z0-9._-]/i.test(name)) return { error: "invalid" };
    return {
      username: name.toLowerCase(),
      original: value,
      type: "handle",
    };
  }

  // Raw username - validate allowed chars
  if (/[^a-z0-9._-]/i.test(value)) return { error: "invalid" };

  return {
    username: value.toLowerCase(),
    original: value,
    type: "handle",
  };
}

// Deterministic pseudo-random based on username
function hashUsername(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = (hash * 31 + username.charCodeAt(i)) >>> 0;
  }
  return hash || 1;
}

// Simulated Kick public data
function simulateKickApi(username) {
  const hash = hashUsername(username);
  // treat some hashed usernames as "not found" to simulate missing accounts
  // deterministic: ~1/12 of names will be marked as non-existent
  if (hash % 12 === 7) {
    return null;
  }

  const followers = 50 + (hash % 50000); // 50 – 50.050
  const avgViews = 1 + (hash % 1100); // 1 – 1100
  const hours = 4 + (hash % 140); // 4 – 143

  // Simulate earnings in last 30 days (simple heuristic: avgViews * monetization factor)
  // monetization factor varies with followers to simulate sponsorships/subs/etc
  const baseCpm = 0.6 + ((hash % 80) / 100); // $0.6 - $1.39 per 1000 viewers (very approximate)
  // estimated total views in 30d: avgViews * hours * something (rough)
  const estimatedTotalViewers = Math.max(0, Math.round(avgViews * hours * 1.8));
  const earnings30d = Math.round((estimatedTotalViewers / 1000) * baseCpm * 100) / 100; // USD, 2 decimals

  const categoriesPool = [
    "Just Chatting",
    "Valorant",
    "GTA RP",
    "League of Legends",
    "Fortnite",
    "IRL",
    "Slots & Casino",
  ];
  const mainCategories = [];
  for (let i = 0; i < 3; i++) {
    const idx = (hash + i * 17) % categoriesPool.length;
    if (!mainCategories.includes(categoriesPool[idx])) {
      mainCategories.push(categoriesPool[idx]);
    }
  }

  const streamTemplates = [
    "Charla nocturna con la comunidad",
    "Rankeds intensas",
    "Probando algo diferente hoy",
    "Directo chill",
    "Especial improvisado",
  ];

  const lastStreams = [];
  for (let i = 0; i < 3; i++) {
    const viewers = Math.max(0, avgViews + (i - 1) * 0.4 * avgViews);
    const title =
      streamTemplates[(hash + i * 13) % streamTemplates.length] +
      (username.length % 2 === 0 && i === 0 ? " en Kick" : "");
    const category = mainCategories[i % mainCategories.length];
    lastStreams.push({
      id: nanoid(8),
      title,
      viewers: Math.round(viewers),
      category,
      durationHours: 1 + ((hash >> (i * 3)) % 4),
    });
  }

  return {
    username,
    displayName:
      username.charAt(0).toUpperCase() + username.slice(1).toLowerCase(),
    followers,
    avgViews,
    hours,
    earnings30d,
    categories: mainCategories,
    lastStreams,
  };
}

function formatNumber(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1).replace(".0", "") + "M";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(".0", "") + "K";
  return String(n);
}

function formatCurrency(amount) {
  if (typeof amount !== "number" || isNaN(amount)) return "$0";
  // display with compact K/M if large
  if (amount >= 1000) return "$" + (amount >= 1000000 ? (amount / 1000000).toFixed(1).replace(".0","") + "M" : (amount / 1000).toFixed(1).replace(".0","") + "K");
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

function buildDiagnostics(data, isSelf) {
  const { followers, avgViews, hours, categories } = data;
  const diagnostics = [];
  const tips = [];
  let title;

  const ratio = avgViews / Math.max(1, followers);

  if (isSelf) {
    title = "Por qué todavía no estás explotando en Kick (según tus datos):";
  } else {
    // Removed the "Radiografía rápida de este canal:" text as requested
    title = "";
  }

  if (followers < 500) {
    diagnostics.push(
      "Canal todavía en fase de descubrimiento: la base de seguidores es pequeña."
    );
    tips.push(
      "Haz directos con títulos ultra específicos. En canales pequeños, un buen título vale más que un overlay caro."
    );
  } else if (followers < 5000) {
    diagnostics.push(
      "Comunidad en construcción: tienes algo de tracción, pero aún no un núcleo fuerte."
    );
    tips.push(
      "Construye rituales de canal: saludo especial, mensaje fijo, comando !primeros para los que lleguen antes de 5 minutos."
    );
  } else {
    diagnostics.push(
      "Buen potencial de comunidad: el número de seguidores ya inspira confianza."
    );
    tips.push(
      "Empieza a hacer colaboraciones estratégicas con canales del mismo tamaño o ligeramente mayores."
    );
  }

  if (ratio < 0.01) {
    diagnostics.push(
      "Engagement muy bajo: casi nadie de tus seguidores aparece al directo."
    );
    tips.push(
      "Tus directos parecen fantasmas a medianoche: agenda horarios fijos y anuncia el directo en todas tus redes 15 minutos antes."
    );
  } else if (ratio < 0.05) {
    diagnostics.push("Engagement moderado: hay gente que vuelve, pero falta hábito.");
    tips.push(
      "Activa el modo 'serie': mismo horario, mismo formato mínimo 3 días seguidos para crear costumbre."
    );
  } else {
    diagnostics.push(
      "Buen ratio seguidores/viewers: la gente que te sigue, realmente entra al directo."
    );
    tips.push(
      "Haz mini eventos semanales (retos, maratones cortas) para convertir viewers ocasionales en seguidores fieles."
    );
  }

  if (hours < 20) {
    diagnostics.push(
      "Pocas horas emitidas recientemente: Kick premia la constancia."
    );
    tips.push(
      "Mejor 3 directos cortos y constantes que un maratón mensual. Crea una agenda visible en tu panel."
    );
  } else if (hours > 80) {
    diagnostics.push(
      "Muchas horas de directo: cuidado con quemarte sin contenido claro."
    );
    tips.push(
      "Más horas no siempre son más crecimiento: define bloques claros (inicio fuerte, parte chill, cierre con CTA)."
    );
  }

  if (categories.length > 1) {
    diagnostics.push(
      `El canal rota entre varias categorías: ${categories
        .slice(0, 3)
        .join(", ")}.`
    );
    tips.push(
      "Elige una categoría principal y una secundaria. Haz que el 70% de tus directos sean en esa categoría fuerte."
    );
  } else {
    diagnostics.push(`Canal muy centrado en ${categories[0]}.`);
    tips.push(
      "Prueba 1 día a la semana de contenido diferente para captar público nuevo sin romper tu estilo."
    );
  }

  if (isSelf) {
    tips.push(
      "En cada directo responde a esta pregunta: “Si hoy fuera el primer día que alguien me ve, ¿por qué volvería mañana?”."
    );
  } else {
    tips.push(
      "Este canal podría crecer más si cuida el inicio de cada directo: primeros 60 segundos son clave."
    );
  }

  return { title, diagnostics, tips };
}

function renderResults(parsed, data, isSelf) {
  resultsEmpty.hidden = true;
  resultsContent.hidden = false;

  const handle = `@${data.username}`;

  channelNameEl.textContent = data.displayName;
  channelUsernameEl.textContent = handle;

  channelNameEl.setAttribute(
    "aria-label",
    `Canal analizado: ${data.displayName} en Kick`
  );
  channelUsernameEl.setAttribute("aria-label", `Usuario de Kick ${handle}`);

  channelIntentTagEl.textContent = isSelf
    ? "Analizando tu propio canal"
    : "Analizando canal";

  statFollowersEl.textContent = formatNumber(data.followers);
  statAvgViewsEl.textContent = formatNumber(data.avgViews);
  statHoursEl.textContent = data.hours.toString();
  statEarningsEl.textContent = formatCurrency(data.earnings30d);
  // Build a ranked categories string: prefer recent stream counts, fallback to data.categories order
  (function buildRankedCategories() {
    const counts = {};
    if (Array.isArray(data.lastStreams)) {
      data.lastStreams.forEach((s) => {
        if (s && s.category) counts[s.category] = (counts[s.category] || 0) + 1;
      });
    }

    // union of known categories with any categories from streams
    const pool = Array.from(new Set([...(data.categories || []), ...Object.keys(counts)]));

    // sort by stream count desc, then by original categories order (if present), else alphabetic
    pool.sort((a, b) => {
      const ca = counts[a] || 0;
      const cb = counts[b] || 0;
      if (cb !== ca) return cb - ca;
      const ia = (data.categories || []).indexOf(a);
      const ib = (data.categories || []).indexOf(b);
      if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
      return a.localeCompare(b);
    });

    // Build a more visual HTML list of category pills with ranking and counts
    statCategoriesEl.innerHTML = "";
    const frag = document.createDocumentFragment();

    // create marquee container
    const marqueeWrap = document.createElement("div");
    marqueeWrap.className = "stat-categories-marquee";

    // track that will animate; we'll duplicate inner content for seamless loop
    const marqueeTrack = document.createElement("div");
    marqueeTrack.className = "marquee-track marquee-animate";

    // inner copy A
    const innerA = document.createElement("div");
    innerA.className = "marquee-inner-copy";

    // create pills into an array so we can clone easily
    const pillNodes = [];
    pool.forEach((c, idx) => {
      const cnt = counts[c] || 0;
      const pill = document.createElement("span");
      pill.className = "category-pill";
      if (idx === 0) pill.classList.add("top-1");
      else if (idx === 1) pill.classList.add("top-2");
      else pill.classList.add("top-n");

      pill.innerHTML = `<span class="cat-rank">${idx + 1}</span><span class="cat-name">${c}</span>${cnt > 1 ? `<span class="cat-count">${cnt}</span>` : ""}`;
      pillNodes.push(pill);
      innerA.appendChild(pill);
    });

    // inner copy B (clone of A) for seamless looping
    const innerB = document.createElement("div");
    innerB.className = "marquee-inner-copy";
    pillNodes.forEach((p) => {
      innerB.appendChild(p.cloneNode(true));
    });

    // assemble track
    marqueeTrack.appendChild(innerA);
    marqueeTrack.appendChild(innerB);
    marqueeWrap.appendChild(marqueeTrack);
    frag.appendChild(marqueeWrap);
    statCategoriesEl.appendChild(frag);

    // adjust animation duration based on total width for consistent perceived speed
    // measure both copies' combined width then set CSS variable to scale duration
    requestAnimationFrame(() => {
      try {
        const track = statCategoriesEl.querySelector(".marquee-track");
        if (track) {
          const parentWidth = statCategoriesEl.clientWidth || track.parentElement.clientWidth || 320;
          const contentWidth = track.scrollWidth / 2; // width of single copy
          // base speed multiplier: larger content -> longer duration
          const pxPerSecond = 60; // visual speed in px/sec (tweakable)
          const duration = Math.max(8, Math.round((contentWidth + parentWidth) / pxPerSecond));
          track.style.animationDuration = duration + "s";
          // store as CSS var too for fallback visuals
          document.documentElement.style.setProperty("--marquee-speed", duration + "s");
        }
      } catch (e) {
        // ignore measurement errors silently
      }
    });
  })();

  // Last streams
  lastStreamsEl.innerHTML = "";
  data.lastStreams.forEach((stream) => {
    const li = document.createElement("li");
    li.className = "stream-item";
    li.setAttribute(
      "aria-label",
      `Directo: ${stream.title}, categoría ${stream.category}, ${stream.viewers} viewers`
    );

    const main = document.createElement("div");
    main.className = "stream-main";

    const title = document.createElement("p");
    title.className = "stream-title";
    // allow bolding of the word "Kick" in stream titles
    title.innerHTML = highlightKick(stream.title);

    const meta = document.createElement("p");
    meta.className = "stream-meta";
    meta.textContent = `${stream.category} · ${stream.durationHours}h · ${formatNumber(
      stream.viewers
    )} viewers`;

    main.appendChild(title);
    main.appendChild(meta);

    const pill = document.createElement("span");
    pill.className = "stream-pill";
    pill.textContent = "🔴 LIVE";

    li.appendChild(main);
    li.appendChild(pill);
    lastStreamsEl.appendChild(li);
  });

  const { title, diagnostics, tips } = buildDiagnostics(data, isSelf);

  // Hide diagnostic title if empty (we removed the default non-self title)
  diagnosticTitleEl.textContent = title;
  diagnosticTitleEl.hidden = !title;

  diagnosticListEl.innerHTML = "";
  diagnostics.forEach((d, i) => {
    const li = document.createElement("li");
    li.className = "diagnostic-item";

    const card = document.createElement("div");
    card.className = "diagnostic-card";

    const badge = document.createElement("span");
    badge.className = "diag-badge";
    // Use premium SVG badges (star, warning, search, crown, bolt)
    const badgeIcons = ["icon-bolt","icon-warning","icon-search","icon-star","icon-crown"];
    const iconId = badgeIcons[i % badgeIcons.length];
    badge.innerHTML = `<svg class="svg-icon" aria-hidden="true"><use href="#${iconId}"></use></svg>`;

    const text = document.createElement("p");
    text.className = "diag-text";
    text.textContent = d;

    card.appendChild(badge);
    card.appendChild(text);
    li.appendChild(card);
    diagnosticListEl.appendChild(li);
  });

  tipsListEl.innerHTML = "";
  const tipEmojis = ["💡", "🎯", "🤝", "🕒", "📣", "⚡"];
  tips.forEach((t, idx) => {
    const li = document.createElement("li");
    li.className = "tip-item";

    const tipCard = document.createElement("div");
    tipCard.className = "tip-card";

    const icon = document.createElement("span");
    icon.className = "tip-icon";
    // map tips to smaller SVG accents (star, bolt, crown, search, warning, bolt)
    const tipIcons = ["icon-star","icon-bolt","icon-crown","icon-search","icon-warning","icon-bolt"];
    const tipId = tipIcons[idx % tipIcons.length];
    icon.innerHTML = `<svg class="svg-icon" aria-hidden="true"><use href="#${tipId}"></use></svg>`;

    const content = document.createElement("div");
    content.className = "tip-content";

    const p = document.createElement("p");
    p.className = "tip-text";
    p.textContent = t;

    content.appendChild(p);
    tipCard.appendChild(icon);
    tipCard.appendChild(content);
    li.appendChild(tipCard);
    tipsListEl.appendChild(li);
  });

  // Animate stat visuals after render
  const statCards = document.querySelectorAll(".stat-card");

  // Helper: draw a tiny sparkline on a canvas (mini follower history)
  function drawSparkline(canvas, points, color = "rgba(70,200,0,0.95)") {
    if (!canvas || !points || points.length === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth || 160;
    const h = canvas.clientHeight || 28;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const pad = 4;
    const pw = w - pad * 2;
    const ph = h - pad * 2;

    const min = Math.min(...points);
    const max = Math.max(...points);
    const range = Math.max(1, max - min);

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = color;
    ctx.beginPath();
    points.forEach((v, i) => {
      const x = pad + (i / Math.max(1, points.length - 1)) * pw;
      const y = pad + ph - ((v - min) / range) * ph;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // draw subtle area under line
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = color;
    ctx.lineTo(pad + pw, pad + ph);
    ctx.lineTo(pad, pad + ph);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Create a deterministic tiny follower history for visualization
  function followerHistorySeed(username, len = 8) {
    const base = hashUsername(username) % 300 + 50;
    const arr = [];
    for (let i = len - 1; i >= 0; i--) {
      // gentle ups/downs using bit shifts for deterministic pseudo-noise
      const jitter = ((hashUsername(username) >> (i % 5)) % 21) - 10;
      arr.push(Math.max(0, Math.round(base + (i - len / 2) * ((hashUsername(username) % 7) - 3) + jitter)));
    }
    return arr;
  }

  // Generic metric history generator to create distinct but deterministic sparklines per metric
  function metricHistorySeed(username, metricKey, len = 8) {
    // create a small deterministic offset based on metricKey to vary the series per metric
    const keyHash = [...String(metricKey)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 0) || 7;
    const base = (hashUsername(username) + keyHash) % 300 + (metricKey === "earnings" ? 20 : 40);
    const arr = [];
    for (let i = len - 1; i >= 0; i--) {
      const jitter = ((hashUsername(username) >> (i % 6)) % 23) - 11;
      const trend = (i - len / 2) * (((hashUsername(username) + keyHash) % 5) - 2);
      arr.push(Math.max(0, Math.round(base + trend + jitter)));
    }
    return arr;
  }

  statCards.forEach((card, i) => {
    // For the followers stat (first card) replace percent bar with a sparkline + delta
    if (i === 0) {
      // remove any existing percent UI leftovers
      const existingTrack = card.querySelector(".stat-progress");
      if (existingTrack) existingTrack.remove();
      const existingSub = card.querySelector(".stat-sub");
      if (existingSub) existingSub.remove();

      let sparkWrap = card.querySelector(".spark-wrap");
      if (!sparkWrap) {
        sparkWrap = document.createElement("div");
        sparkWrap.className = "spark-wrap";
        const canvas = document.createElement("canvas");
        canvas.className = "sparkline-canvas";
        canvas.setAttribute("aria-hidden", "true");
        canvas.width = 160;
        canvas.height = 28;
        sparkWrap.appendChild(canvas);

        card.appendChild(sparkWrap);

        new ResizeObserver(() => {
          const canvas = sparkWrap.querySelector("canvas.sparkline-canvas");
          const points = followerHistorySeed(data.username, 8);
          drawSparkline(canvas, points);
        }).observe(sparkWrap);
      }

      const canvas = card.querySelector("canvas.sparkline-canvas");
      const points = followerHistorySeed(data.username, 8);
      drawSparkline(canvas, points);

      return; // skip any percent-bar behavior
    }

    // For other stat cards (avgViews, hours, earnings) we only add a small sparkline + delta,
    // and deliberately avoid percent bars or sub-label text.
    if (i >= 1 && i <= 3) {
      const metricKey = i === 1 ? "views" : i === 2 ? "hours" : "earnings";
      let sparkWrap = card.querySelector(".spark-wrap");
      if (!sparkWrap) {
        sparkWrap = document.createElement("div");
        sparkWrap.className = "spark-wrap";
        const canvas = document.createElement("canvas");
        canvas.className = "sparkline-canvas";
        canvas.setAttribute("aria-hidden", "true");
        canvas.width = 160;
        canvas.height = 28;
        sparkWrap.appendChild(canvas);

        card.appendChild(sparkWrap);

        new ResizeObserver(() => {
          const canvas = sparkWrap.querySelector("canvas.sparkline-canvas");
          const points = metricHistorySeed(data.username, metricKey, 8);
          drawSparkline(canvas, points, i === 3 ? "rgba(255,200,90,0.95)" : "rgba(120,200,255,0.95)");
        }).observe(sparkWrap);
      }

      const canvasMetric = card.querySelector("canvas.sparkline-canvas");
      const pointsMetric = metricHistorySeed(data.username, metricKey, 8);
      drawSparkline(canvasMetric, pointsMetric, i === 3 ? "rgba(255,200,90,0.95)" : "rgba(120,200,255,0.95)");

      return; // no percent bars or sub labels
    }

    // For any other stat-card(s) do nothing special (no percent bars or labels)
    return;
  });
}

function runAnalysis() {
  const raw = handleInput.value;
  const parsed = parseKickInput(raw || "");

  // Clear previous helper state
  const helper = document.getElementById("input-helper");
  helper.classList.remove("error");
  helper.textContent = "Introduce tu usuario o enlace para analizar tu cuenta de Kick y obtener diagnóstico + como crecer.";
  handleInput.removeAttribute("aria-invalid");
  document.querySelector(".input-row")?.classList.remove("shake");

  if (!parsed || parsed.error === "empty") {
    // Empty: require input
    helper.classList.add("error");
    helper.textContent = "Por favor escribe tu usuario o enlace de Kick.";
    handleInput.setAttribute("aria-invalid", "true");
    handleInput.focus();
    // subtle shake to draw attention
    const row = document.querySelector(".input-row");
    if (row) {
      row.classList.add("shake");
      setTimeout(() => row.classList.remove("shake"), 700);
    }
    return;
  }

  if (parsed.error === "invalid") {
    // Invalid format: notify user
    helper.classList.add("error");
    helper.textContent =
      "Formato inválido. Usa @usuario o kick.com/usuario (solo letras, números, ., _ o -).";
    handleInput.setAttribute("aria-invalid", "true");
    handleInput.focus();
    const row = document.querySelector(".input-row");
    if (row) {
      row.classList.add("shake");
      setTimeout(() => row.classList.remove("shake"), 700);
    }
    return;
  }

  const isSelf = false;

  // Show loading UI and disable inputs for 5s
  resultsContent.hidden = true;
  resultsEmpty.hidden = false;
  resultsEmpty.innerHTML = `<div class="loading-wrap" aria-live="polite">
    <div class="spinner" aria-hidden="true"></div>
    <p style="margin-top:8px;color:var(--text-soft);font-size:0.9rem;">Analizando cuenta…</p>
    <div class="loading-progress" aria-hidden="true">
      <div class="progress-track"><div class="progress-fill" id="progress-fill"></div></div>
      <div class="progress-label" id="progress-label">0%</div>
    </div>
  </div>`;

  handleInput.disabled = true;
  analyzeBtn.disabled = true;
  analyzeBtn.classList.add("disabled");

  // Hide page scrollbar while analyzing (will be restored when done)
  if (appMain) {
    appMain.style.overflow = "hidden";
  }

  // animate progress from 0 to 100% over the same timeout duration (5000ms)
  const totalMs = 5000;
  const start = performance.now();
  const fillEl = document.getElementById("progress-fill");
  const labelEl = document.getElementById("progress-label");
  let rafId = null;

  function step(now) {
    const elapsed = Math.min(totalMs, now - start);
    const pct = Math.round((elapsed / totalMs) * 100);
    if (fillEl) fillEl.style.width = pct + "%";
    if (labelEl) labelEl.textContent = pct + "%";
    if (elapsed < totalMs) {
      rafId = requestAnimationFrame(step);
    }
  }
  rafId = requestAnimationFrame(step);

  setTimeout(() => {
    if (rafId) cancelAnimationFrame(rafId);
    // ensure fill reaches 100% visually before rendering results
    if (fillEl) fillEl.style.width = "100%";
    if (labelEl) labelEl.textContent = "100%";

    const simulated = simulateKickApi(parsed.username);
    renderResults(parsed, simulated, isSelf);
    // reveal footer CTA only after results are ready
    if (appFooter && appFooter.classList.contains("hidden-until-done")) {
      appFooter.classList.remove("hidden-until-done");
    }

    // hide and clear loading UI now that results are rendered
    resultsEmpty.hidden = true;
    resultsEmpty.innerHTML = "";

      // restore input state
    handleInput.disabled = false;
    analyzeBtn.disabled = false;
    analyzeBtn.classList.remove("disabled");

    // Restore page scrolling now that results are shown so scrollbar appears
    if (appMain) {
      // ensure overflow is auto so scrollbar shows when content needs it
      appMain.style.overflow = "auto";
      // trigger a scroll event to update header/footer reveal states
      appMain.dispatchEvent(new Event("scroll"));
    }
  }, totalMs);
}

// UX: enter key triggers analysis
handleInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    runAnalysis();
  }
});

analyzeBtn.addEventListener("click", runAnalysis);

// Prefill with a demo username for instant feedback on first load
// Remove auto-run on load: do not prefill or auto-analyze
window.addEventListener("load", () => {
  // keep inputs empty and ready; do not runAnalysis automatically
});

const appMain = document.querySelector(".app-main");
const appHeader = document.querySelector(".app-header");
const appFooter = document.querySelector(".app-footer");

function highlightKick(text) {
  // replace occurrences of the word Kick (case-insensitive) with a <strong> wrapped version
  // preserve other text and return safe HTML string
  return String(text).replace(/Kick/gi, (m) => `<strong>${m}</strong>`);
}

// Scroll-driven header/footer behavior
(function initScrollReveal() {
  if (!appMain || !appHeader || !appFooter) return;

  let lastScroll = 0;
  appMain.addEventListener("scroll", () => {
    const st = appMain.scrollTop;
    // reduce maxRevealDistance so header/footer react earlier and more noticeably
    const maxRevealDistance = 120; // px over which footer reveals and header hides progressively (reduced)
    const progress = Math.max(0, Math.min(1, st / maxRevealDistance));

    // Update CSS variable on the root shell so CSS handles transforms & opacity smoothly
    document.querySelector(".app-shell").style.setProperty("--scroll-progress", String(progress));

    // Toggle a class when nearly hidden to remove pointer events etc.
    // lower the threshold so header hides sooner during scroll
    if (progress > 0.6) {
      appHeader.classList.add("hidden");
    } else {
      appHeader.classList.remove("hidden");
    }

    // Keep footer visible class for final visual state & contrast (CSS var drives intermediate)
    if (progress > 0.02) {
      appFooter.classList.add("visible");
    } else {
      appFooter.classList.remove("visible");
    }

    lastScroll = st;
  });

  // Ensure initial state on load (in case page starts scrolled)
  window.addEventListener("load", () => {
    const ev = new Event("scroll");
    appMain.dispatchEvent(ev);
  });
})();