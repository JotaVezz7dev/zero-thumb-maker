(() => {
  // =========================================================
  // 1. CONSTANTES E ESTADO GLOBAL DA APLICAÇÃO
  // =========================================================
  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const TOTAL_SLOTS = 10;
  const SAFE_MARGIN_X = 32; // Margem lateral segura para o título nunca encostar nas bordas
  const THEME_STORAGE_KEY = 'zero_theme';

  const translate = (key, params) =>
    typeof window.t === 'function' ? window.t(key, params) : key;

  const DEFAULT_ADJUSTMENTS = Object.freeze({
    brightness: 100, // 50% a 150%
    contrast: 100,   // 50% a 150%
    saturation: 100, // 0% a 200%
    sharpness: 0,    // 0% a 100%
    zoom: 1,         // 1.0x a 2.2x
    offsetX: 0,      // -100% a 100%
    offsetY: 0,      // -100% a 100%
  });

  function clampNumber(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function createDefaultAdjustments() {
    return {
      brightness: DEFAULT_ADJUSTMENTS.brightness,
      contrast: DEFAULT_ADJUSTMENTS.contrast,
      saturation: DEFAULT_ADJUSTMENTS.saturation,
      sharpness: DEFAULT_ADJUSTMENTS.sharpness,
      zoom: DEFAULT_ADJUSTMENTS.zoom,
      offsetX: DEFAULT_ADJUSTMENTS.offsetX,
      offsetY: DEFAULT_ADJUSTMENTS.offsetY,
    };
  }

  function sanitizeAdjustments(partial = {}, base = DEFAULT_ADJUSTMENTS) {
    const src = base || DEFAULT_ADJUSTMENTS;
    const rawZoom = partial.zoom !== undefined ? partial.zoom : src.zoom;
    return {
      brightness: Math.round(
        clampNumber(
          partial.brightness !== undefined ? partial.brightness : src.brightness,
          50,
          150,
          DEFAULT_ADJUSTMENTS.brightness
        )
      ),
      contrast: Math.round(
        clampNumber(
          partial.contrast !== undefined ? partial.contrast : src.contrast,
          50,
          150,
          DEFAULT_ADJUSTMENTS.contrast
        )
      ),
      saturation: Math.round(
        clampNumber(
          partial.saturation !== undefined ? partial.saturation : src.saturation,
          0,
          200,
          DEFAULT_ADJUSTMENTS.saturation
        )
      ),
      sharpness: Math.round(
        clampNumber(
          partial.sharpness !== undefined ? partial.sharpness : src.sharpness,
          0,
          100,
          DEFAULT_ADJUSTMENTS.sharpness
        )
      ),
      zoom:
        Math.round(clampNumber(rawZoom, 1, 2.2, DEFAULT_ADJUSTMENTS.zoom) * 100) /
        100,
      offsetX: Math.round(
        clampNumber(
          partial.offsetX !== undefined ? partial.offsetX : src.offsetX,
          -100,
          100,
          DEFAULT_ADJUSTMENTS.offsetX
        )
      ),
      offsetY: Math.round(
        clampNumber(
          partial.offsetY !== undefined ? partial.offsetY : src.offsetY,
          -100,
          100,
          DEFAULT_ADJUSTMENTS.offsetY
        )
      ),
    };
  }

  function isDefaultAdjustments(adj) {
    if (!adj) return true;
    return (
      adj.brightness === DEFAULT_ADJUSTMENTS.brightness &&
      adj.contrast === DEFAULT_ADJUSTMENTS.contrast &&
      adj.saturation === DEFAULT_ADJUSTMENTS.saturation &&
      adj.sharpness === DEFAULT_ADJUSTMENTS.sharpness &&
      Math.abs(adj.zoom - DEFAULT_ADJUSTMENTS.zoom) < 0.001 &&
      adj.offsetX === DEFAULT_ADJUSTMENTS.offsetX &&
      adj.offsetY === DEFAULT_ADJUSTMENTS.offsetY
    );
  }

  const state = {
    // Cada slot guarda { img: HTMLImageElement, src: string, name: string, libraryId?: string|null, source?: string, adjustments: Object, _renderCache?: Object|null } ou null
    slots: Array(TOTAL_SLOTS).fill(null),
    title: 'TOP 10 CHRISTMAS PHONK/FUNK 2026',
    fontFamily: 'Anton',
    fontScale: 95,        // 60% a 115%
    bannerHeight: 148,    // 110px a 200px
    gap: 4,               // 0px a 10px
    bannerTheme: 'white', // 'white' (Faixa Branca + Preto) | 'black' (Faixa Preta + Branco)
    showYtBadge: true,
    swapMode: false,
    swapSourceIndex: null,
    pendingSingleSlot: null,
    editingSlotIndex: null,
    uiTheme: 'dark',      // 'dark' (padrão inicial) | 'light'
  };

  const slotChangeListeners = [];
  let slotEditHandler = null;
  let rafRenderId = null;

  // =========================================================
  // 2. REFERÊNCIAS DE ELEMENTOS DO DOM
  // =========================================================
  const canvas = document.getElementById('thumbCanvas');
  const ctx = canvas.getContext('2d');

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const metaThemeColor = document.getElementById('metaThemeColor');

  const dropZone = document.getElementById('dropZone');
  const dragOverlay = document.getElementById('dragOverlay');
  const ytDurationBadge = document.getElementById('ytDurationBadge');
  const filledBadge = document.getElementById('filledBadge');
  const canvasHint = document.getElementById('canvasHint');

  const batchInput = document.getElementById('batchInput');
  const singleInput = document.getElementById('singleInput');
  const batchUploadBtn = document.getElementById('batchUploadBtn');
  const shuffleBtn = document.getElementById('shuffleBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');

  const titleInput = document.getElementById('titleInput');
  const presetBtns = document.querySelectorAll('.preset-btn');

  const slotsGrid = document.getElementById('slotsGrid');
  const openEditorBtn = document.getElementById('openEditorBtn');
  const swapModeBtn = document.getElementById('swapModeBtn');
  const swapModeLabel = document.getElementById('swapModeLabel');
  const slotModeDesc = document.getElementById('slotModeDesc');

  const toggleFineBtn = document.getElementById('toggleFineBtn');
  const finePanel = document.getElementById('finePanel');
  const fineChevron = document.getElementById('fineChevron');

  const fontSelect = document.getElementById('fontSelect');
  const themeWhiteBtn = document.getElementById('themeWhiteBtn');
  const themeBlackBtn = document.getElementById('themeBlackBtn');

  const fontScaleRange = document.getElementById('fontScaleRange');
  const fontScaleVal = document.getElementById('fontScaleVal');
  const bannerHeightRange = document.getElementById('bannerHeightRange');
  const bannerHeightVal = document.getElementById('bannerHeightVal');
  const gapRange = document.getElementById('gapRange');
  const gapVal = document.getElementById('gapVal');

  const ytBadgeToggle = document.getElementById('ytBadgeToggle');
  const ytBadgeKnob = document.getElementById('ytBadgeKnob');

  const downloadPngBtn = document.getElementById('downloadPngBtn');
  const downloadJpgBtn = document.getElementById('downloadJpgBtn');
  const toastEl = document.getElementById('toast');

  let toastTimer = null;

  // =========================================================
  // 3. TEMA CLARO / ESCURO DA INTERFACE (SOL / LUA)
  // =========================================================

  function detectSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch (_) {
      // Ignora erro de localStorage
    }
    return 'dark';
  }

  function updateThemeToggleA11y() {
    if (!themeToggleBtn) return;
    const isDark = state.uiTheme === 'dark';
    const label = translate(isDark ? 'header.themeToLight' : 'header.themeToDark');
    themeToggleBtn.setAttribute('title', label);
    themeToggleBtn.setAttribute('aria-label', label);
    themeToggleBtn.setAttribute('aria-pressed', String(!isDark));
  }

  function applyUiTheme(theme, persist = false) {
    state.uiTheme = theme === 'light' ? 'light' : 'dark';
    const isDark = state.uiTheme === 'dark';

    document.documentElement.classList.toggle('dark', isDark);

    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDark ? '#0b0b0f' : '#f4f4f7');
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, state.uiTheme);
      } catch (_) {
        // Ignora bloqueio de localStorage
      }
    }

    updateThemeToggleA11y();
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = state.uiTheme === 'dark' ? 'light' : 'dark';
      applyUiTheme(nextTheme, true);
    });
  }

  // =========================================================
  // 4. UTILITÁRIOS (TOAST, LEITURA DE IMAGENS, GEOMETRIA)
  // =========================================================

  /** Exibe notificação flutuante sem bloquear a tela */
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('opacity-0', 'translate-y-3', 'pointer-events-none');
    toastEl.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('opacity-0', 'translate-y-3', 'pointer-events-none');
      toastEl.classList.remove('opacity-100', 'translate-y-0');
    }, 2600);
  }

  /** Calcula as coordenadas exatas (pixel-perfect) dos 10 slots e da faixa central */
  function getLayoutMetrics() {
    const gap = state.gap;
    const bannerH = state.bannerHeight;
    const bannerY = Math.round((CANVAS_H - bannerH) / 2);

    const topY = 0;
    const topH = Math.max(20, bannerY - gap);

    const botY = bannerY + bannerH + gap;
    const botH = Math.max(20, CANVAS_H - botY);

    const availW = CANVAS_W - 4 * gap;
    const rects = [];

    for (let row = 0; row < 2; row++) {
      const y = row === 0 ? topY : botY;
      const h = row === 0 ? topH : botH;

      for (let col = 0; col < 5; col++) {
        const x0 = Math.round((col * availW) / 5) + col * gap;
        const x1 = Math.round(((col + 1) * availW) / 5) + col * gap;
        rects.push({ x: x0, y, w: x1 - x0, h });
      }
    }

    return { rects, bannerY, bannerH };
  }

  /** Carrega um arquivo File como HTMLImageElement de forma segura */
  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Invalid file'));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          img,
          src: objectUrl,
          name: file.name,
          libraryId: null,
          source: 'upload',
          adjustments: createDefaultAdjustments(),
          _renderCache: null,
        });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Image read error'));
      };
      img.src = objectUrl;
    });
  }

  /** Carrega uma imagem por URL relativa com crossOrigin="anonymous" para exportação segura do Canvas */
  function loadImageFromUrl(url, { name = '', libraryId = null } = {}) {
    return new Promise((resolve, reject) => {
      if (!url) {
        reject(new Error('Invalid URL'));
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        resolve({
          img,
          src: url,
          name: name || url,
          libraryId: libraryId || null,
          source: libraryId ? 'library' : 'url',
          adjustments: createDefaultAdjustments(),
          _renderCache: null,
        });
      };
      img.onerror = () => {
        reject(new Error('Image URL load error'));
      };
      img.src = url;
    });
  }

  /** Retorna os dados seguros de um único slot (0..9) */
  function getSlotData(index) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) {
      return null;
    }
    const slot = state.slots[index];
    if (!slot) {
      return {
        index,
        occupied: false,
        name: '',
        src: '',
        libraryId: null,
        source: null,
        adjustments: createDefaultAdjustments(),
        isEdited: false,
      };
    }
    const adjustments = sanitizeAdjustments(slot.adjustments);
    return {
      index,
      occupied: true,
      name: slot.name || '',
      src: slot.src || '',
      libraryId: slot.libraryId || null,
      source: slot.source || 'upload',
      adjustments,
      isEdited: !isDefaultAdjustments(adjustments),
    };
  }

  /** Retorna um snapshot seguro e imutável dos 10 slots para módulos externos (library.js / editor.js) */
  function getSlotsSnapshot() {
    return state.slots.map((_, index) => getSlotData(index));
  }

  /** Notifica ouvintes (como a Biblioteca de Capas) sempre que a grade 0..9 mudar */
  function notifySlotsChanged() {
    const snapshot = getSlotsSnapshot();
    slotChangeListeners.forEach((fn) => {
      try {
        fn(snapshot);
      } catch (err) {
        console.error('Erro em listener de mudança da grade:', err);
      }
    });
  }

  /** Libera ObjectURL antiga e cache offscreen ao substituir ou limpar um slot */
  function revokeSlotUrl(slot) {
    if (!slot) return;
    if (slot._renderCache) {
      if (slot._renderCache.canvas) {
        slot._renderCache.canvas.width = 1;
        slot._renderCache.canvas.height = 1;
      }
      slot._renderCache = null;
    }
    if (slot.src && slot.src.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(slot.src);
      } catch (_) {
        // Ignora erro caso já tenha sido revogada
      }
    }
  }

  /** Monta a string CSS de fonte para o Canvas */
  function getCanvasFontString(sizePx) {
    switch (state.fontFamily) {
      case 'Anton':
        return `400 ${sizePx}px "Anton", Impact, sans-serif`;
      case 'Oswald':
        return `700 ${sizePx}px "Oswald", Impact, sans-serif`;
      case 'Bebas Neue':
        return `400 ${sizePx}px "Bebas Neue", Impact, sans-serif`;
      case 'Montserrat':
        return `900 ${sizePx}px "Montserrat", "Arial Black", sans-serif`;
      case 'Impact':
      default:
        return `900 ${sizePx}px Impact, "Arial Black", sans-serif`;
    }
  }

  // =========================================================
  // 5. RENDERIZAÇÃO DO CANVAS (1280x720 PIXEL A PIXEL + OFFSCREEN)
  // =========================================================

  /**
   * Calcula o retângulo de corte (object-fit: cover) aplicando Zoom (1.0x–2.2x)
   * e deslocamento X/Y (-100% a +100%) sem nunca deixar bordas vazias.
   */
  function computeCoverCropRect(imgW, imgH, dw, dh, adjustments) {
    const adj = adjustments || DEFAULT_ADJUSTMENTS;
    const srcRatio = imgW / imgH;
    const dstRatio = dw / dh;

    let baseSw = imgW;
    let baseSh = imgH;

    if (srcRatio > dstRatio) {
      baseSw = imgH * dstRatio;
    } else {
      baseSh = imgW / dstRatio;
    }

    const zoom = clampNumber(adj.zoom, 1, 2.2, 1);
    const sw = Math.min(imgW, baseSw / zoom);
    const sh = Math.min(imgH, baseSh / zoom);

    const centerSx = (imgW - sw) / 2;
    const centerSy = (imgH - sh) / 2;
    const maxShiftX = (imgW - sw) / 2;
    const maxShiftY = (imgH - sh) / 2;

    const normX = clampNumber(adj.offsetX, -100, 100, 0) / 100;
    const normY = clampNumber(adj.offsetY, -100, 100, 0) / 100;

    const sx = Math.max(0, Math.min(imgW - sw, centerSx - normX * maxShiftX));
    const sy = Math.max(0, Math.min(imgH - sh, centerSy - normY * maxShiftY));

    return { sx, sy, sw, sh };
  }

  /** Fallback leve de cor caso algum navegador legado não suporte ctx.filter */
  function applyFallbackColorPixels(data, adj) {
    const bFactor = adj.brightness / 100;
    const cFactor = adj.contrast / 100;
    const sFactor = adj.saturation / 100;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i] * bFactor;
      let g = data[i + 1] * bFactor;
      let b = data[i + 2] * bFactor;

      r = (r - 128) * cFactor + 128;
      g = (g - 128) * cFactor + 128;
      b = (b - 128) * cFactor + 128;

      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      data[i] = luma + (r - luma) * sFactor;
      data[i + 1] = luma + (g - luma) * sFactor;
      data[i + 2] = luma + (b - luma) * sFactor;
    }
  }

  /**
   * Aplica filtro leve de nitidez (kernel de convolução 3x3 ponderado pela intensidade 0..100)
   * exclusivamente sobre o ImageData do canvas auxiliar do slot.
   */
  function applySharpnessConvolution3x3(offCtx, w, h, sharpness, fallbackColorAdj) {
    if (w <= 1 || h <= 1) return;
    const needSharpness = sharpness > 0;
    if (!needSharpness && !fallbackColorAdj) return;

    try {
      const imageData = offCtx.getImageData(0, 0, w, h);
      const dst = imageData.data;

      if (fallbackColorAdj) {
        applyFallbackColorPixels(dst, fallbackColorAdj);
      }

      if (needSharpness) {
        const src = new Uint8ClampedArray(dst);
        const intensity = clampNumber(sharpness, 0, 100, 0) / 100;
        // Kernel 3x3 isotrópico suave (soma exata = 1.0 para preservar luminosidade)
        const orth = intensity * 0.45;
        const diag = intensity * 0.12;
        const center = 1 + 4 * orth + 4 * diag;
        const stride = w * 4;

        for (let y = 0; y < h; y++) {
          const yAbove = (y > 0 ? y - 1 : 0) * stride;
          const yCurr = y * stride;
          const yBelow = (y < h - 1 ? y + 1 : h - 1) * stride;

          for (let x = 0; x < w; x++) {
            const xLeft = (x > 0 ? x - 1 : 0) * 4;
            const xCurr = x * 4;
            const xRight = (x < w - 1 ? x + 1 : w - 1) * 4;

            const iTL = yAbove + xLeft;
            const iTC = yAbove + xCurr;
            const iTR = yAbove + xRight;
            const iML = yCurr + xLeft;
            const iMC = yCurr + xCurr;
            const iMR = yCurr + xRight;
            const iBL = yBelow + xLeft;
            const iBC = yBelow + xCurr;
            const iBR = yBelow + xRight;

            dst[iMC] =
              src[iMC] * center -
              (src[iTC] + src[iBC] + src[iML] + src[iMR]) * orth -
              (src[iTL] + src[iTR] + src[iBL] + src[iBR]) * diag;

            dst[iMC + 1] =
              src[iMC + 1] * center -
              (src[iTC + 1] + src[iBC + 1] + src[iML + 1] + src[iMR + 1]) * orth -
              (src[iTL + 1] + src[iTR + 1] + src[iBL + 1] + src[iBR + 1]) * diag;

            dst[iMC + 2] =
              src[iMC + 2] * center -
              (src[iTC + 2] + src[iBC + 2] + src[iML + 2] + src[iMR + 2]) * orth -
              (src[iTL + 2] + src[iTR + 2] + src[iBL + 2] + src[iBR + 2]) * diag;
          }
        }
      }

      offCtx.putImageData(imageData, 0, 0);
    } catch (_) {
      // Proteção silenciosa caso o navegador marque algum recurso local como tainted
    }
  }

  /** Renderiza uma imagem com todos os ajustes não-destrutivos em um canvas auxiliar de dimensões dw x dh */
  function renderAdjustedImageToCanvas(targetCanvas, img, adjustments, dw, dh) {
    const safeW = Math.max(1, Math.round(dw));
    const safeH = Math.max(1, Math.round(dh));
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    if (!imgW || !imgH) return;

    if (targetCanvas.width !== safeW || targetCanvas.height !== safeH) {
      targetCanvas.width = safeW;
      targetCanvas.height = safeH;
    }

    const offCtx = targetCanvas.getContext('2d');
    if (!offCtx) return;

    const adj = sanitizeAdjustments(adjustments);
    const { sx, sy, sw, sh } = computeCoverCropRect(imgW, imgH, safeW, safeH, adj);

    const hasColorFilter =
      adj.brightness !== 100 || adj.contrast !== 100 || adj.saturation !== 100;
    const supportsCtxFilter = typeof offCtx.filter === 'string';

    offCtx.save();
    if (supportsCtxFilter) {
      offCtx.filter = 'none';
    }
    offCtx.clearRect(0, 0, safeW, safeH);
    offCtx.imageSmoothingEnabled = true;
    offCtx.imageSmoothingQuality = 'high';

    if (hasColorFilter && supportsCtxFilter) {
      offCtx.filter = `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%)`;
    }

    offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, safeW, safeH);

    // Restaura imediatamente o filter do contexto auxiliar
    if (supportsCtxFilter) {
      offCtx.filter = 'none';
    }
    offCtx.restore();

    const fallbackColor = hasColorFilter && !supportsCtxFilter ? adj : null;
    if (adj.sharpness > 0 || fallbackColor) {
      applySharpnessConvolution3x3(offCtx, safeW, safeH, adj.sharpness, fallbackColor);
    }
  }

  /** Obtém (com cache inteligente por slot) o canvas offscreen renderizado nas dimensões exatas do slot */
  function getRenderedSlotOffscreenCanvas(slot, dw, dh) {
    const safeW = Math.max(1, Math.round(dw));
    const safeH = Math.max(1, Math.round(dh));
    const adj = sanitizeAdjustments(slot.adjustments);
    slot.adjustments = adj;

    const cacheKey = `${safeW}x${safeH}|${adj.brightness}|${adj.contrast}|${adj.saturation}|${adj.sharpness}|${adj.zoom}|${adj.offsetX}|${adj.offsetY}`;

    if (
      slot._renderCache &&
      slot._renderCache.canvas &&
      slot._renderCache.img === slot.img &&
      slot._renderCache.key === cacheKey
    ) {
      return slot._renderCache.canvas;
    }

    const offCanvas =
      (slot._renderCache && slot._renderCache.canvas) ||
      document.createElement('canvas');

    renderAdjustedImageToCanvas(offCanvas, slot.img, adj, safeW, safeH);

    slot._renderCache = {
      canvas: offCanvas,
      img: slot.img,
      key: cacheKey,
    };

    return offCanvas;
  }

  /** Agenda atualização fluida via requestAnimationFrame ao arrastar sliders */
  function schedulePreviewRender() {
    if (rafRenderId !== null) return;
    rafRenderId = requestAnimationFrame(() => {
      rafRenderId = null;
      renderCanvas(false);
    });
  }

  /**
   * Renderiza a thumbnail completa no canvas.
   * O fundo interno do <canvas> permanece SEMPRE preto sólido (#000000),
   * independentemente do tema Claro ou Escuro da interface.
   * @param {boolean} isExport - Se true, omite guias de espaço vazio e destaques de seleção
   */
  function renderCanvas(isExport = false) {
    try {
      const { rects, bannerY, bannerH } = getLayoutMetrics();

      ctx.save();
      if (typeof ctx.filter === 'string') {
        ctx.filter = 'none';
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 1. Fundo 100% preto sólido (#000000) SEMPRE fixo
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 2. Desenha os 10 espaços da grade 5x2 usando o canvas auxiliar offscreen por slot
      const emptySlotText = translate('preview.emptySlotCanvas');

      for (let i = 0; i < TOTAL_SLOTS; i++) {
        const r = rects[i];
        const slot = state.slots[i];

        if (typeof ctx.filter === 'string') {
          ctx.filter = 'none';
        }

        if (slot && slot.img) {
          const slotOffscreen = getRenderedSlotOffscreenCanvas(slot, r.w, r.h);
          if (typeof ctx.filter === 'string') {
            ctx.filter = 'none';
          }
          ctx.drawImage(slotOffscreen, r.x, r.y, r.w, r.h);
        } else {
          // Espaço vazio
          ctx.fillStyle = isExport ? '#14141a' : '#1e1e26';
          ctx.fillRect(r.x, r.y, r.w, r.h);

          if (!isExport) {
            // Borda interna sutil
            ctx.strokeStyle = '#323244';
            ctx.lineWidth = 2;
            ctx.strokeRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20);

            // Número grande sutil (#1 a #10)
            ctx.fillStyle = '#52526b';
            ctx.font = '700 44px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`#${i + 1}`, r.x + r.w / 2, r.y + r.h / 2 - 14);

            // Rótulo traduzido ("+ Capa" / "+ Cover")
            ctx.fillStyle = '#8b8ba7';
            ctx.font = '600 20px Inter, sans-serif';
            ctx.fillText(emptySlotText, r.x + r.w / 2, r.y + r.h / 2 + 28);
          }
        }

        // Destaque visual no preview se o modo "Trocar posição" tiver este slot selecionado
        if (!isExport && state.swapMode && state.swapSourceIndex === i) {
          ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 8;
          ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
        }
      }

      // Garantia absoluta: ctx.filter = 'none' antes da faixa central e do título
      if (typeof ctx.filter === 'string') {
        ctx.filter = 'none';
      }

      // 3. Faixa central horizontal de ponta a ponta
      const isWhiteBanner = state.bannerTheme === 'white';
      ctx.fillStyle = isWhiteBanner ? '#FFFFFF' : '#000000';
      ctx.fillRect(0, bannerY, CANVAS_W, bannerH);

      // 4. Texto central com ajuste automático de largura (auto-fit) e centralização óptica
      const rawTitle = (state.title || '').trim();
      if (rawTitle.length > 0) {
        const maxTextW = CANVAS_W - SAFE_MARGIN_X * 2;
        const scaleFactor = state.fontScale / 100;

        // Bebas Neue tem proporção mais alta por px; compensamos levemente para manter harmonia
        const fontCompensation = state.fontFamily === 'Bebas Neue' ? 0.84 : 0.72;
        let fontSize = Math.round(bannerH * fontCompensation * scaleFactor);
        fontSize = Math.max(20, Math.min(fontSize, bannerH - 12));

        ctx.font = getCanvasFontString(fontSize);
        let measured = ctx.measureText(rawTitle).width;

        // Reduz proporcionalmente se o texto passar da largura segura
        if (measured > maxTextW && measured > 0) {
          fontSize = Math.max(18, Math.floor(fontSize * (maxTextW / measured)));
          ctx.font = getCanvasFontString(fontSize);
          measured = ctx.measureText(rawTitle).width;

          // Garantia fina caso o arredondamento ainda passe alguns pixels
          while (measured > maxTextW && fontSize > 16) {
            fontSize -= 2;
            ctx.font = getCanvasFontString(fontSize);
            measured = ctx.measureText(rawTitle).width;
          }
        }

        ctx.fillStyle = isWhiteBanner ? '#000000' : '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Centralização vertical óptica precisa para fontes condensadas
        const metrics = ctx.measureText(rawTitle);
        const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.36;
        const descent = metrics.actualBoundingBoxDescent || fontSize * 0.36;
        const opticalY = bannerY + bannerH / 2 + (ascent - descent) / 2;

        ctx.fillText(rawTitle, CANVAS_W / 2, opticalY);
      }

      ctx.restore();
    } catch (err) {
      console.error('Erro ao renderizar canvas:', err);
    }
  }

  // =========================================================
  // 6. GERENCIADOR VISUAL DOS 10 ESPAÇOS (MINIATURAS)
  // =========================================================

  function updateCountersAndUI() {
    const filledCount = state.slots.filter(Boolean).length;
    filledBadge.textContent = translate('header.coversCount', { count: filledCount });

    if (filledCount === TOTAL_SLOTS) {
      filledBadge.className =
        'px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 border border-emerald-400 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-300 transition-colors';
    } else {
      filledBadge.className =
        'px-3 py-1.5 rounded-full text-xs font-semibold bg-white border border-zinc-300 text-zinc-700 shadow-sm dark:shadow-none dark:bg-[#14141b] dark:border-[#272733] dark:text-zinc-300 transition-colors';
    }

    // Estado visual e textos traduzidos do botão "Trocar posição"
    if (state.swapMode) {
      swapModeBtn.className =
        'px-3.5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 border border-purple-500 dark:border-purple-400 text-xs sm:text-sm font-bold text-white transition-all flex items-center gap-2 shadow-lg shadow-purple-600/30 active:scale-[0.98]';
      swapModeLabel.textContent =
        state.swapSourceIndex !== null
          ? translate('slots.swapWith', { n: state.swapSourceIndex + 1 })
          : translate('slots.swapActive');
      slotModeDesc.textContent =
        state.swapSourceIndex !== null
          ? translate('slots.descSwapPickSecond', { n: state.swapSourceIndex + 1 })
          : translate('slots.descSwapPickFirst');
      canvasHint.textContent = translate('preview.hintSwap');
    } else {
      swapModeBtn.className =
        'px-3.5 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 dark:bg-[#1b1b25] dark:hover:bg-[#252534] dark:border-[#2f2f3f] dark:text-zinc-200 text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 active:scale-[0.98]';
      swapModeLabel.textContent = translate('slots.swapBtn');
      slotModeDesc.textContent = translate('slots.descNormal');
      canvasHint.textContent = translate('preview.hintNormal');
    }

    renderSlotsGrid();
    renderCanvas(false);
    notifySlotsChanged();
  }

  function syncSlotCardBadge(index) {
    if (!slotsGrid) return;
    const card = slotsGrid.querySelector(`[data-slot-index="${index}"]`);
    if (!card) return;
    const badge = card.querySelector('[data-role="edited-badge"]');
    if (!badge) return;
    const slot = state.slots[index];
    const edited = Boolean(slot && !isDefaultAdjustments(slot.adjustments));
    badge.classList.toggle('hidden', !edited);
  }

  function renderSlotsGrid() {
    slotsGrid.innerHTML = '';

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const slot = state.slots[i];
      const isSwapSource = state.swapMode && state.swapSourceIndex === i;
      const isEditingThis = !state.swapMode && state.editingSlotIndex === i && Boolean(slot);

      const card = document.createElement('div');
      card.dataset.slotIndex = String(i);
      card.className =
        'relative aspect-square rounded-xl overflow-hidden bg-zinc-100 dark:bg-[#0b0b0f] border-2 transition-all cursor-pointer select-none group ' +
        (isSwapSource
          ? 'border-purple-500 dark:border-purple-400 ring-2 ring-purple-500/50 scale-[0.97]'
          : isEditingThis
            ? 'border-purple-600 dark:border-purple-400 ring-2 ring-purple-500/40'
            : slot
              ? 'border-zinc-300 hover:border-purple-500 dark:border-[#2d2d3d] dark:hover:border-purple-400'
              : 'border-dashed border-zinc-300 hover:border-purple-500 dark:border-[#2b2b3b] dark:hover:border-purple-400/70');

      if (slot && !state.swapMode) {
        card.title = translate('slots.editCoverTitle', { n: i + 1 });
      }

      // Clique no slot (vazio: seletor de arquivo | ocupado: abre editor | modo troca: swap)
      card.addEventListener('click', () => handleSlotAction(i));

      if (slot) {
        const thumb = document.createElement('img');
        thumb.src = slot.src;
        thumb.alt = translate('slots.coverAlt', { n: i + 1 });
        thumb.className = 'w-full h-full object-cover block';
        card.appendChild(thumb);

        // Indicador sutil quando a capa possui ajustes de cor/enquadramento ativos
        const editedBadge = document.createElement('span');
        editedBadge.dataset.role = 'edited-badge';
        const isEdited = !isDefaultAdjustments(slot.adjustments);
        editedBadge.title = translate('slots.editedBadgeTitle');
        editedBadge.className =
          (isEdited ? '' : 'hidden ') +
          'pointer-events-none absolute top-1 left-1 w-5 h-5 rounded-md bg-purple-600/95 text-white flex items-center justify-center shadow border border-white/20';
        editedBadge.innerHTML =
          '<svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>';
        card.appendChild(editedBadge);

        // Botão discreto para remover só esta capa (fora do modo troca)
        if (!state.swapMode) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          const removeLabel = translate('slots.removeTitle', { n: i + 1 });
          delBtn.title = removeLabel;
          delBtn.setAttribute('aria-label', removeLabel);
          delBtn.className =
            'absolute top-1 right-1 w-6 h-6 rounded-lg bg-black/80 hover:bg-red-600 text-white text-xs font-bold flex items-center justify-center border border-white/15 transition-colors';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearSlot(i);
          });
          card.appendChild(delBtn);
        }
      } else {
        const emptyBox = document.createElement('div');
        emptyBox.className =
          'w-full h-full flex flex-col items-center justify-center text-zinc-500 group-hover:text-purple-700 dark:text-zinc-500 dark:group-hover:text-zinc-300 transition-colors p-1';

        const plusSpan = document.createElement('span');
        plusSpan.className = 'text-sm sm:text-base font-bold';
        plusSpan.textContent = '+';

        const labelSpan = document.createElement('span');
        labelSpan.className = 'text-[10px] font-medium hidden sm:inline';
        labelSpan.textContent = translate('slots.emptyLabel');

        emptyBox.appendChild(plusSpan);
        emptyBox.appendChild(labelSpan);
        card.appendChild(emptyBox);
      }

      // Badge com o número da posição (#1 a #10)
      const numBadge = document.createElement('span');
      numBadge.className =
        'absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none ' +
        (isSwapSource || isEditingThis
          ? 'bg-purple-600 dark:bg-purple-500 text-white'
          : 'bg-zinc-900/80 dark:bg-black/80 text-white dark:text-zinc-200 border border-white/10');
      numBadge.textContent = isSwapSource ? `#${i + 1} ✓` : `#${i + 1}`;
      card.appendChild(numBadge);

      slotsGrid.appendChild(card);
    }
  }

  /** Abre o seletor de arquivo para substituir ou preencher um slot específico */
  function triggerReplaceSlotImage(index) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) return;
    state.pendingSingleSlot = index;
    singleInput.value = '';
    singleInput.click();
  }

  /** Esvazia um slot específico e reseta seus ajustes */
  function clearSlot(index, options = {}) {
    const silent = Boolean(options.silent);
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) {
      return { ok: false, slotIndex: -1 };
    }
    const slot = state.slots[index];
    if (!slot) {
      return { ok: false, slotIndex: index };
    }
    revokeSlotUrl(slot);
    state.slots[index] = null;
    if (state.swapSourceIndex === index) {
      state.swapSourceIndex = null;
    }
    updateCountersAndUI();
    if (!silent) {
      showToast(translate('toast.slotCleared', { n: index + 1 }));
    }
    return { ok: true, slotIndex: index };
  }

  /** Gerencia clique em um slot (tanto no preview quanto na grade inferior) */
  function handleSlotAction(index) {
    if (state.swapMode) {
      if (state.swapSourceIndex === null) {
        state.swapSourceIndex = index;
        updateCountersAndUI();
      } else if (state.swapSourceIndex === index) {
        // Clicou no mesmo: cancela seleção de origem
        state.swapSourceIndex = null;
        updateCountersAndUI();
      } else {
        // Inverte os dois espaços (os objetos de ajustes acompanham cada capa automaticamente)
        const a = state.swapSourceIndex;
        const b = index;
        const temp = state.slots[a];
        state.slots[a] = state.slots[b];
        state.slots[b] = temp;
        state.swapSourceIndex = null;
        updateCountersAndUI();
        showToast(translate('toast.positionsSwapped', { a: a + 1, b: b + 1 }));
      }
      return;
    }

    // Slot ocupado (com modo troca desligado): abre o Editor de Capa não-destrutivo
    if (state.slots[index] && typeof slotEditHandler === 'function') {
      slotEditHandler(index);
      return;
    }

    // Slot vazio: abre seletor de imagem normalmente
    triggerReplaceSlotImage(index);
  }

  // =========================================================
  // 7. UPLOAD EM LOTE, INDIVIDUAL E DRAG & DROP
  // =========================================================

  async function handleBatchFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) {
      showToast(translate('toast.noValidImage'));
      return;
    }

    // Limita a no máximo 10 arquivos por vez
    const selected = files.slice(0, TOTAL_SLOTS);
    const loaded = [];

    for (const file of selected) {
      try {
        const item = await loadImageFromFile(file);
        loaded.push(item);
      } catch (_) {
        // Pula arquivo corrompido
      }
    }

    if (loaded.length === 0) {
      showToast(translate('toast.cannotOpenImages'));
      return;
    }

    // Se selecionou 10 imagens, preenche tudo do #1 ao #10;
    // caso contrário, preenche espaços vazios primeiro e depois substitui do #1 em diante.
    if (loaded.length === TOTAL_SLOTS) {
      for (let i = 0; i < TOTAL_SLOTS; i++) {
        revokeSlotUrl(state.slots[i]);
        state.slots[i] = loaded[i];
      }
    } else {
      let cursor = 0;
      // 1ª passada: ocupa espaços vazios
      for (let i = 0; i < TOTAL_SLOTS && cursor < loaded.length; i++) {
        if (!state.slots[i]) {
          state.slots[i] = loaded[cursor++];
        }
      }
      // 2ª passada (se ainda restarem fotos): substitui a partir do #1
      for (let i = 0; i < TOTAL_SLOTS && cursor < loaded.length; i++) {
        revokeSlotUrl(state.slots[i]);
        state.slots[i] = loaded[cursor++];
      }
    }

    updateCountersAndUI();
    showToast(
      loaded.length === 1
        ? translate('toast.loadedSingle')
        : translate('toast.loadedMultiple', { n: loaded.length })
    );
  }

  batchUploadBtn.addEventListener('click', () => {
    batchInput.value = '';
    batchInput.click();
  });

  batchInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleBatchFiles(e.target.files);
    }
  });

  singleInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    const idx = state.pendingSingleSlot;
    if (!file || idx === null || idx < 0 || idx >= TOTAL_SLOTS) return;

    try {
      const item = await loadImageFromFile(file);
      revokeSlotUrl(state.slots[idx]);
      state.slots[idx] = item;
      updateCountersAndUI();
      showToast(translate('toast.coverUpdated', { n: idx + 1 }));
    } catch (_) {
      showToast(translate('toast.loadError'));
    } finally {
      state.pendingSingleSlot = null;
    }
  });

  // Clique direto no preview do Canvas para carregar ou trocar slot
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;

    const { rects } = getLayoutMetrics();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) {
        handleSlotAction(i);
        return;
      }
    }
  });

  // Suporte completo a Drag & Drop no Preview (PC)
  ['dragenter', 'dragover'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragOverlay.classList.remove('hidden');
    });
  });

  ['dragleave', 'drop'].forEach((ev) => {
    dropZone.addEventListener(ev, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragOverlay.classList.add('hidden');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    const files = e.dataTransfer && e.dataTransfer.files;
    if (files && files.length > 0) {
      handleBatchFiles(files);
    }
  });

  // =========================================================
  // 8. AÇÕES DOS CONTROLES (TÍTULO, PRESETS, TROCA, AJUSTES)
  // =========================================================

  // Embaralhar ordem (Fisher-Yates)
  shuffleBtn.addEventListener('click', () => {
    const filled = state.slots.filter(Boolean).length;
    if (filled < 2) {
      showToast(translate('toast.shuffleMin'));
      return;
    }
    for (let i = state.slots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.slots[i], state.slots[j]] = [state.slots[j], state.slots[i]];
    }
    state.swapSourceIndex = null;
    updateCountersAndUI();
    showToast(translate('toast.shuffled'));
  });

  // Limpar todas
  clearAllBtn.addEventListener('click', () => {
    const hasAny = state.slots.some(Boolean);
    if (!hasAny) {
      showToast(translate('toast.alreadyEmpty'));
      return;
    }
    state.slots.forEach(revokeSlotUrl);
    state.slots = Array(TOTAL_SLOTS).fill(null);
    state.swapSourceIndex = null;
    updateCountersAndUI();
    showToast(translate('toast.allCleared'));
  });

  // Botão rápido "Editar capas" na Seção 3 (abre na primeira capa ocupada)
  if (openEditorBtn) {
    openEditorBtn.addEventListener('click', () => {
      const firstOccupied = state.slots.findIndex(Boolean);
      if (firstOccupied === -1) {
        showToast(translate('toast.noCoversToEdit'));
        return;
      }
      if (state.swapMode) {
        state.swapMode = false;
        state.swapSourceIndex = null;
        updateCountersAndUI();
      }
      const targetSlot =
        state.editingSlotIndex !== null && state.slots[state.editingSlotIndex]
          ? state.editingSlotIndex
          : firstOccupied;
      if (typeof slotEditHandler === 'function') {
        slotEditHandler(targetSlot);
      }
    });
  }

  // Alternar modo "Trocar posição"
  swapModeBtn.addEventListener('click', () => {
    state.swapMode = !state.swapMode;
    state.swapSourceIndex = null;
    updateCountersAndUI();
  });

  // Campo de título em tempo real
  titleInput.addEventListener('input', (e) => {
    state.title = e.target.value;
    renderCanvas(false);
  });

  // Presets rápidos de título
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset') || '';
      state.title = preset;
      titleInput.value = preset;
      renderCanvas(false);
      showToast(translate('toast.titleApplied'));
    });
  });

  // Expandir / Recolher painel de Ajustes Finos
  toggleFineBtn.addEventListener('click', () => {
    const isHidden = finePanel.classList.toggle('hidden');
    fineChevron.classList.toggle('rotate-180', !isHidden);
  });

  // Seletor de Fonte (força carregamento da fonte escolhida antes de redesenhar)
  fontSelect.addEventListener('change', async (e) => {
    state.fontFamily = e.target.value;
    try {
      if (document.fonts && document.fonts.load) {
        await document.fonts.load(getCanvasFontString(80));
      }
    } catch (_) {
      // Segue normalmente com fallback caso offline
    }
    renderCanvas(false);
  });

  // Tema da Faixa Central (suporte visual limpo tanto em UI clara quanto escura)
  function applyBannerTheme(theme) {
    state.bannerTheme = theme;
    const inactiveBtnClass =
      'py-2.5 px-3 rounded-xl text-xs font-bold border transition-all bg-zinc-100 text-zinc-700 border-zinc-300 hover:border-zinc-400 dark:bg-[#0b0b0f] dark:text-zinc-300 dark:border-[#2d2d3d] dark:hover:border-zinc-500';

    if (theme === 'white') {
      themeWhiteBtn.className =
        'py-2.5 px-3 rounded-xl text-xs font-bold border-2 transition-all bg-white text-zinc-950 border-purple-600 shadow-sm dark:border-white';
      themeBlackBtn.className = inactiveBtnClass;
    } else {
      themeWhiteBtn.className = inactiveBtnClass;
      themeBlackBtn.className =
        'py-2.5 px-3 rounded-xl text-xs font-bold border-2 transition-all bg-purple-600 text-white border-purple-600 dark:border-purple-400 shadow-sm';
    }
    renderCanvas(false);
  }

  themeWhiteBtn.addEventListener('click', () => applyBannerTheme('white'));
  themeBlackBtn.addEventListener('click', () => applyBannerTheme('black'));

  // Sliders de ajustes finos
  fontScaleRange.addEventListener('input', (e) => {
    state.fontScale = Number(e.target.value);
    fontScaleVal.textContent = `${state.fontScale}%`;
    renderCanvas(false);
  });

  bannerHeightRange.addEventListener('input', (e) => {
    state.bannerHeight = Number(e.target.value);
    bannerHeightVal.textContent = `${state.bannerHeight}px`;
    renderCanvas(false);
  });

  gapRange.addEventListener('input', (e) => {
    state.gap = Number(e.target.value);
    gapVal.textContent = `${state.gap}px`;
    renderCanvas(false);
  });

  // Toggle do selo de tempo do YouTube (12:00)
  ytBadgeToggle.addEventListener('click', () => {
    state.showYtBadge = !state.showYtBadge;
    ytBadgeToggle.setAttribute('aria-checked', String(state.showYtBadge));
    if (state.showYtBadge) {
      ytBadgeToggle.classList.remove('bg-zinc-300', 'dark:bg-zinc-700');
      ytBadgeToggle.classList.add('bg-emerald-500');
      ytBadgeKnob.classList.remove('translate-x-0');
      ytBadgeKnob.classList.add('translate-x-5');
      ytDurationBadge.classList.remove('hidden');
    } else {
      ytBadgeToggle.classList.remove('bg-emerald-500');
      ytBadgeToggle.classList.add('bg-zinc-300', 'dark:bg-zinc-700');
      ytBadgeKnob.classList.remove('translate-x-5');
      ytBadgeKnob.classList.add('translate-x-0');
      ytDurationBadge.classList.add('hidden');
    }
  });

  // =========================================================
  // 9. EXPORTAÇÃO / DOWNLOAD DIRETO (1280x720)
  // =========================================================

  /** Gera um nome de arquivo limpo com base no título da faixa */
  function buildFilename(ext) {
    const slug = (state.title || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);

    return slug ? `zero-${slug}-1280x720.${ext}` : `zero-thumb-1280x720.${ext}`;
  }

  /** Exporta o Canvas limpo (sem guias visuais nem selo 12:00) */
  function exportThumbnail(format) {
    try {
      if (rafRenderId !== null) {
        cancelAnimationFrame(rafRenderId);
        rafRenderId = null;
      }
      const filledCount = state.slots.filter(Boolean).length;
      const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
      const quality = format === 'jpg' ? 0.92 : undefined;
      const filename = buildFilename(format);

      // Renderiza versão limpa para exportação
      renderCanvas(true);

      const finishExport = (blob) => {
        // Restaura imediatamente o preview normal com guias
        renderCanvas(false);

        if (!blob) {
          // Fallback com dataURL caso toBlob falhe
          const dataUrl = canvas.toDataURL(mime, quality);
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1500);
        }

        const sizeNote =
          blob && format === 'jpg'
            ? ` (${(blob.size / 1024).toFixed(0)} KB)`
            : '';
        const warnNote =
          filledCount < TOTAL_SLOTS
            ? translate('toast.downloadIncompleteNote', { filled: filledCount })
            : '';

        showToast(
          translate('toast.downloaded', {
            format: format.toUpperCase(),
            size: sizeNote,
            warn: warnNote,
          })
        );
      };

      if (canvas.toBlob) {
        canvas.toBlob(finishExport, mime, quality);
      } else {
        finishExport(null);
      }
    } catch (err) {
      renderCanvas(false);
      console.error('Erro ao baixar thumbnail:', err);
      showToast(translate('toast.exportError'));
    }
  }

  downloadPngBtn.addEventListener('click', () => exportThumbnail('png'));
  downloadJpgBtn.addEventListener('click', () => exportThumbnail('jpg'));

  // =========================================================
  // 10. PONTE CONTROLADA PARA A BIBLIOTECA DE CAPAS (library.js)
  // =========================================================

  function findSlotByLibraryId(libraryId) {
    if (!libraryId) return -1;
    return state.slots.findIndex((slot) => slot && slot.libraryId === libraryId);
  }

  async function addLibraryCover(item, options = {}) {
    const silent = Boolean(options.silent);
    if (!item || !item.file) {
      return { ok: false, reason: 'invalid_item', slotIndex: -1 };
    }

    const existingIdx = findSlotByLibraryId(item.id);
    if (existingIdx !== -1) {
      return { ok: false, reason: 'already_selected', slotIndex: existingIdx };
    }

    const initialEmptyIdx = state.slots.findIndex((slot) => !slot);
    if (initialEmptyIdx === -1) {
      if (!silent) {
        showToast(translate('toast.gridFull'));
      }
      return { ok: false, reason: 'grid_full', slotIndex: -1 };
    }

    let loadedSlot;
    try {
      loadedSlot = await loadImageFromUrl(item.file, {
        name: item.name || '',
        libraryId: item.id || null,
      });
    } catch (_) {
      if (!silent) {
        showToast(translate('toast.loadError'));
      }
      return { ok: false, reason: 'load_error', slotIndex: -1 };
    }

    // Revalida após o carregamento assíncrono para evitar condição de corrida
    const afterLoadExisting = findSlotByLibraryId(item.id);
    if (afterLoadExisting !== -1) {
      return { ok: false, reason: 'already_selected', slotIndex: afterLoadExisting };
    }

    const targetEmptyIdx = state.slots.findIndex((slot) => !slot);
    if (targetEmptyIdx === -1) {
      if (!silent) {
        showToast(translate('toast.gridFull'));
      }
      return { ok: false, reason: 'grid_full', slotIndex: -1 };
    }

    state.slots[targetEmptyIdx] = loadedSlot;
    updateCountersAndUI();

    if (!silent) {
      showToast(translate('toast.libraryAddedSlot', { n: targetEmptyIdx + 1 }));
    }

    return { ok: true, slotIndex: targetEmptyIdx };
  }

  async function fillEmptyWithLibraryCovers(items = []) {
    const emptyCount = state.slots.filter((slot) => !slot).length;
    if (emptyCount === 0) {
      return { ok: false, reason: 'grid_full', added: 0 };
    }

    const candidates = [];
    const seenIds = new Set(
      state.slots.filter((s) => s && s.libraryId).map((s) => s.libraryId)
    );

    for (const item of items) {
      if (!item || !item.file) continue;
      if (item.id && seenIds.has(item.id)) continue;
      if (item.id) seenIds.add(item.id);
      candidates.push(item);
      if (candidates.length >= emptyCount) break;
    }

    if (candidates.length === 0) {
      return { ok: false, reason: 'no_candidates', added: 0 };
    }

    const results = await Promise.allSettled(
      candidates.map((item) =>
        loadImageFromUrl(item.file, {
          name: item.name || '',
          libraryId: item.id || null,
        })
      )
    );

    let added = 0;
    for (const res of results) {
      if (res.status !== 'fulfilled' || !res.value) continue;
      const loadedSlot = res.value;

      if (loadedSlot.libraryId && findSlotByLibraryId(loadedSlot.libraryId) !== -1) {
        continue;
      }

      const emptyIdx = state.slots.findIndex((slot) => !slot);
      if (emptyIdx === -1) break;

      state.slots[emptyIdx] = loadedSlot;
      added++;
    }

    if (added > 0) {
      updateCountersAndUI();
      return { ok: true, added };
    }

    return { ok: false, reason: 'load_error', added: 0 };
  }

  function removeCoverByLibraryId(libraryId, options = {}) {
    const silent = Boolean(options.silent);
    if (!libraryId) {
      return { ok: false, slotIndex: -1 };
    }

    let firstRemovedIndex = -1;
    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const slot = state.slots[i];
      if (slot && slot.libraryId === libraryId) {
        revokeSlotUrl(slot);
        state.slots[i] = null;
        if (state.swapSourceIndex === i) {
          state.swapSourceIndex = null;
        }
        if (firstRemovedIndex === -1) {
          firstRemovedIndex = i;
        }
      }
    }

    if (firstRemovedIndex === -1) {
      return { ok: false, slotIndex: -1 };
    }

    updateCountersAndUI();

    if (!silent) {
      showToast(translate('toast.libraryRemovedSlot', { n: firstRemovedIndex + 1 }));
    }

    return { ok: true, slotIndex: firstRemovedIndex };
  }

  function onSlotsChange(listener) {
    if (typeof listener !== 'function') return () => {};
    slotChangeListeners.push(listener);
    return () => {
      const idx = slotChangeListeners.indexOf(listener);
      if (idx !== -1) {
        slotChangeListeners.splice(idx, 1);
      }
    };
  }

  // =========================================================
  // 10.5 PONTE CONTROLADA PARA O EDITOR DE CAPAS (editor.js)
  // =========================================================

  function getSlotAdjustments(index) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) {
      return createDefaultAdjustments();
    }
    const slot = state.slots[index];
    if (!slot || !slot.adjustments) {
      return createDefaultAdjustments();
    }
    return sanitizeAdjustments(slot.adjustments);
  }

  function updateSlotAdjustments(index, partialAdjustments = {}, options = {}) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) {
      return null;
    }
    const slot = state.slots[index];
    if (!slot) return null;

    slot.adjustments = sanitizeAdjustments(partialAdjustments, slot.adjustments);
    syncSlotCardBadge(index);

    if (options.immediate) {
      if (rafRenderId !== null) {
        cancelAnimationFrame(rafRenderId);
        rafRenderId = null;
      }
      renderCanvas(false);
    } else {
      schedulePreviewRender();
    }

    if (options.commit) {
      notifySlotsChanged();
    }

    return { ...slot.adjustments };
  }

  function resetSlotAdjustments(index) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) {
      return null;
    }
    const slot = state.slots[index];
    if (!slot) return null;

    slot.adjustments = createDefaultAdjustments();
    syncSlotCardBadge(index);

    if (rafRenderId !== null) {
      cancelAnimationFrame(rafRenderId);
      rafRenderId = null;
    }
    renderCanvas(false);
    notifySlotsChanged();

    return { ...slot.adjustments };
  }

  /**
   * Copia apenas Brilho, Contraste, Saturação e Nitidez para todos os slots ocupados,
   * preservando o Zoom e a Posição X/Y individuais de cada capa.
   */
  function applyColorAdjustmentsToAll(sourceIndexOrColors) {
    let colorValues;
    if (typeof sourceIndexOrColors === 'number') {
      colorValues = getSlotAdjustments(sourceIndexOrColors);
    } else {
      colorValues = sanitizeAdjustments(sourceIndexOrColors || {});
    }

    let totalOccupied = 0;
    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const slot = state.slots[i];
      if (!slot) continue;
      totalOccupied++;
      slot.adjustments = sanitizeAdjustments(
        {
          brightness: colorValues.brightness,
          contrast: colorValues.contrast,
          saturation: colorValues.saturation,
          sharpness: colorValues.sharpness,
        },
        slot.adjustments
      );
      syncSlotCardBadge(i);
    }

    if (rafRenderId !== null) {
      cancelAnimationFrame(rafRenderId);
      rafRenderId = null;
    }
    renderCanvas(false);
    notifySlotsChanged();

    return {
      ok: totalOccupied > 0,
      totalOccupied,
      otherUpdated: Math.max(0, totalOccupied - 1),
    };
  }

  /**
   * Renderiza a prévia em tempo real de um slot específico em um <canvas> externo (ex.: mini-preview do editor)
   * usando exatamente a mesma proporção e o mesmo pipeline offscreen do canvas principal.
   */
  function renderSlotPreview(index, targetCanvas) {
    if (
      !targetCanvas ||
      typeof index !== 'number' ||
      index < 0 ||
      index >= TOTAL_SLOTS
    ) {
      return false;
    }
    const slot = state.slots[index];
    if (!slot || !slot.img) return false;

    const { rects } = getLayoutMetrics();
    const r = rects[index] || { w: 253, h: 282 };
    const offscreen = getRenderedSlotOffscreenCanvas(slot, r.w, r.h);

    if (targetCanvas.width !== offscreen.width || targetCanvas.height !== offscreen.height) {
      targetCanvas.width = offscreen.width;
      targetCanvas.height = offscreen.height;
    }

    const pCtx = targetCanvas.getContext('2d');
    if (!pCtx) return false;
    if (typeof pCtx.filter === 'string') {
      pCtx.filter = 'none';
    }
    pCtx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    pCtx.drawImage(offscreen, 0, 0);
    return true;
  }

  /**
   * Renderiza a capa individual de um slot ocupado em alta definição (1:1 até 1080px)
   * aplicando todos os ajustes não-destrutivos (brilho, contraste, saturação, nitidez, zoom e posição X/Y)
   * em um <canvas> offscreen dedicado sem alterar o cache da grade 1280x720.
   */
  function renderSlotHighResCanvas(index, maxSide = 1080) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) {
      return null;
    }
    const slot = state.slots[index];
    if (!slot || !slot.img) return null;

    const imgW = slot.img.naturalWidth || slot.img.width;
    const imgH = slot.img.naturalHeight || slot.img.height;
    if (!imgW || !imgH) return null;

    const baseSide = Math.min(imgW, imgH);
    const side = Math.max(1, Math.min(maxSide, baseSide));
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = side;
    exportCanvas.height = side;

    renderAdjustedImageToCanvas(
      exportCanvas,
      slot.img,
      slot.adjustments,
      side,
      side
    );

    return exportCanvas;
  }

  function setSlotEditHandler(fn) {
    slotEditHandler = typeof fn === 'function' ? fn : null;
  }

  function setActiveEditorSlot(indexOrNull) {
    const next =
      typeof indexOrNull === 'number' &&
      indexOrNull >= 0 &&
      indexOrNull < TOTAL_SLOTS
        ? indexOrNull
        : null;
    if (state.editingSlotIndex === next) return;
    state.editingSlotIndex = next;
    renderSlotsGrid();
  }

  window.ZeroThumbApp = {
    getTotalSlots: () => TOTAL_SLOTS,
    getSlotsSnapshot,
    getEmptySlotsCount: () => state.slots.filter((slot) => !slot).length,
    findSlotByLibraryId,
    addLibraryCover,
    fillEmptyWithLibraryCovers,
    removeCoverByLibraryId,
    onSlotsChange,
    showToast,
    isSwapMode: () => state.swapMode,
    getDefaultAdjustments: createDefaultAdjustments,
    isDefaultAdjustments,
    getSlotData,
    getSlotAdjustments,
    updateSlotAdjustments,
    resetSlotAdjustments,
    applyColorAdjustmentsToAll,
    triggerReplaceSlotImage,
    clearSlot,
    renderSlotPreview,
    renderSlotHighResCanvas,
    setSlotEditHandler,
    setActiveEditorSlot,
  };

  // =========================================================
  // 11. INICIALIZAÇÃO (I18N, TEMA, CONTADORES E FONTES)
  // =========================================================
  if (window.zeroI18n) {
    window.zeroI18n.init();
    window.zeroI18n.onChange(() => {
      updateThemeToggleA11y();
      updateCountersAndUI();
    });
  }

  applyUiTheme(detectSavedTheme(), false);
  applyBannerTheme(state.bannerTheme);
  updateCountersAndUI();

  // Garante que o Canvas redesenhe assim que Anton / Oswald / Bebas Neue carregarem
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderCanvas(false);
    });
  }
})();
