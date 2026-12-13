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

  const state = {
    // Cada slot guarda { img: HTMLImageElement, src: string, name: string, libraryId?: string|null, source?: string } ou null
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
    uiTheme: 'dark',      // 'dark' (padrão inicial) | 'light'
  };

  const slotChangeListeners = [];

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
        });
      };
      img.onerror = () => {
        reject(new Error('Image URL load error'));
      };
      img.src = url;
    });
  }

  /** Retorna um snapshot seguro e imutável dos 10 slots para módulos externos (ex.: library.js) */
  function getSlotsSnapshot() {
    return state.slots.map((slot, index) =>
      slot
        ? {
            index,
            occupied: true,
            name: slot.name || '',
            src: slot.src || '',
            libraryId: slot.libraryId || null,
            source: slot.source || 'upload',
          }
        : {
            index,
            occupied: false,
            name: '',
            src: '',
            libraryId: null,
            source: null,
          }
    );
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

  /** Libera ObjectURL antiga ao substituir ou limpar um slot */
  function revokeSlotUrl(slot) {
    if (slot && slot.src && slot.src.startsWith('blob:')) {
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
  // 5. RENDERIZAÇÃO DO CANVAS (1280x720 PIXEL A PIXEL)
  // =========================================================

  /** Desenha uma imagem simulando CSS object-fit: cover sem esticar */
  function drawImageCover(img, dx, dy, dw, dh) {
    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    if (!imgW || !imgH) return;

    const srcRatio = imgW / imgH;
    const dstRatio = dw / dh;

    let sx = 0;
    let sy = 0;
    let sw = imgW;
    let sh = imgH;

    if (srcRatio > dstRatio) {
      // Imagem mais larga que o espaço: corta laterais mantendo o centro
      sw = imgH * dstRatio;
      sx = (imgW - sw) / 2;
    } else {
      // Imagem mais alta que o espaço: corta topo/base mantendo o centro
      sh = imgW / dstRatio;
      sy = (imgH - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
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
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 1. Fundo 100% preto sólido (#000000) SEMPRE fixo
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // 2. Desenha os 10 espaços da grade 5x2
      const emptySlotText = translate('preview.emptySlotCanvas');

      for (let i = 0; i < TOTAL_SLOTS; i++) {
        const r = rects[i];
        const slot = state.slots[i];

        if (slot && slot.img) {
          drawImageCover(slot.img, r.x, r.y, r.w, r.h);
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

  function renderSlotsGrid() {
    slotsGrid.innerHTML = '';

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const slot = state.slots[i];
      const isSwapSource = state.swapMode && state.swapSourceIndex === i;

      const card = document.createElement('div');
      card.className =
        'relative aspect-square rounded-xl overflow-hidden bg-zinc-100 dark:bg-[#0b0b0f] border-2 transition-all cursor-pointer select-none group ' +
        (isSwapSource
          ? 'border-purple-500 dark:border-purple-400 ring-2 ring-purple-500/50 scale-[0.97]'
          : slot
            ? 'border-zinc-300 hover:border-zinc-500 dark:border-[#2d2d3d] dark:hover:border-zinc-400'
            : 'border-dashed border-zinc-300 hover:border-purple-500 dark:border-[#2b2b3b] dark:hover:border-purple-400/70');

      // Clique no slot (substitui individualmente ou faz swap)
      card.addEventListener('click', () => handleSlotAction(i));

      if (slot) {
        const thumb = document.createElement('img');
        thumb.src = slot.src;
        thumb.alt = translate('slots.coverAlt', { n: i + 1 });
        thumb.className = 'w-full h-full object-cover block';
        card.appendChild(thumb);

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
            revokeSlotUrl(state.slots[i]);
            state.slots[i] = null;
            if (state.swapSourceIndex === i) {
              state.swapSourceIndex = null;
            }
            updateCountersAndUI();
            showToast(translate('toast.slotCleared', { n: i + 1 }));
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
        (isSwapSource
          ? 'bg-purple-600 dark:bg-purple-500 text-white'
          : 'bg-zinc-900/80 dark:bg-black/80 text-white dark:text-zinc-200 border border-white/10');
      numBadge.textContent = isSwapSource ? `#${i + 1} ✓` : `#${i + 1}`;
      card.appendChild(numBadge);

      slotsGrid.appendChild(card);
    }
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
        // Inverte os dois espaços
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

    // Modo normal: abre seletor de imagem para substituir só esse slot
    state.pendingSingleSlot = index;
    singleInput.value = '';
    singleInput.click();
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
