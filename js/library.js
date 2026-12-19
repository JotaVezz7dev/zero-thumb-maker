(() => {
  // =========================================================
  // BIBLIOTECA DE CAPAS DE PHONK (FASES 2, 4 & 5A — zERO Thumb Maker)
  // =========================================================
  const CATALOG_URL = './capas/capas.json';
  const ALL_CATEGORY = '__ALL__';

  const translate = (key, params) =>
    typeof window.t === 'function' ? window.t(key, params) : key;

  const app = window.ZeroThumbApp;
  if (!app) {
    console.error('ZeroThumbApp bridge unavailable for library.js');
    return;
  }

  // Referências do DOM (Tela Dedicada da Biblioteca + Badges)
  const libraryCountBadge = document.getElementById('libraryCountBadge');
  const sidebarLibraryCountBadge = document.getElementById('sidebarLibraryCountBadge');

  const searchInput = document.getElementById('librarySearchInput');
  const searchClearBtn = document.getElementById('librarySearchClearBtn');
  const fillEmptyBtn = document.getElementById('libraryFillEmptyBtn');
  const floatingFillBtn = document.getElementById('libraryFloatingFillBtn');
  const categoriesContainer = document.getElementById('libraryCategories');

  const loadingStateEl = document.getElementById('libraryLoadingState');
  const errorStateEl = document.getElementById('libraryErrorState');
  const retryBtn = document.getElementById('libraryRetryBtn');
  const emptyStateEl = document.getElementById('libraryEmptyState');
  const emptyMsgEl = document.getElementById('libraryEmptyMsg');
  const resetFiltersBtn = document.getElementById('libraryResetFiltersBtn');
  const gridEl = document.getElementById('libraryGrid');

  // Referências do Modal de Visualização e Download Individual (Fase 4)
  const coverModalEl = document.getElementById('coverPreviewModal');
  const coverModalBackdropEl = document.getElementById('coverModalBackdrop');
  const coverModalCloseBtn = document.getElementById('coverModalCloseBtn');
  const coverModalCategoryBadgeEl = document.getElementById('coverModalCategoryBadge');
  const coverModalSlotBadgeEl = document.getElementById('coverModalSlotBadge');
  const coverModalTitleEl = document.getElementById('coverModalTitle');
  const coverModalImgEl = document.getElementById('coverModalImg');
  const coverModalDownloadPngBtn = document.getElementById('coverModalDownloadPngBtn');
  const coverModalDownloadJpgBtn = document.getElementById('coverModalDownloadJpgBtn');
  const coverModalToggleGridBtn = document.getElementById('coverModalToggleGridBtn');
  const coverModalToggleGridIconEl = document.getElementById('coverModalToggleGridIcon');
  const coverModalToggleGridLabelEl = document.getElementById('coverModalToggleGridLabel');

  if (!gridEl || !loadingStateEl) {
    return;
  }

  const libState = {
    status: 'loading',   // 'loading' | 'ready' | 'error'
    items: [],           // [{ id, name, category, file, normalizedName }]
    categories: [],      // ['Natal', 'Viral', ...]
    selectedCategory: ALL_CATEGORY,
    searchQuery: '',
    pendingIds: new Set(),
    isFillingBatch: false,
  };

  const modalState = {
    isOpen: false,
    item: null,
    isExporting: false,
  };

  // Mapa rápido de elementos renderizados na grade para sincronizar selos #1..#10 sem recarregar <img>
  const renderedCardsMap = new Map();

  // =========================================================
  // 1. UTILITÁRIOS (NORMALIZAÇÃO E CAMINHOS RELATIVOS SEGUROS)
  // =========================================================

  function normalizeSearch(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function sanitizeRelativePath(rawFile) {
    const clean = String(rawFile || '').trim().replace(/\\/g, '/');
    if (!clean) return '';
    if (clean.startsWith('./')) return clean;
    if (clean.startsWith('/')) return `.${clean}`;
    return `./${clean}`;
  }

  function getCategoryDisplayLabel(categoryKey) {
    if (categoryKey === ALL_CATEGORY) {
      return translate('library.categoryAll');
    }
    if (categoryKey === 'Geral') {
      return translate('library.categoryGeneral');
    }
    return categoryKey;
  }

  function buildSlotIndexByLibraryId(snapshot) {
    const slots = snapshot || app.getSlotsSnapshot();
    const map = new Map();
    for (const slot of slots) {
      if (slot && slot.occupied && slot.libraryId && !map.has(slot.libraryId)) {
        map.set(slot.libraryId, slot.index);
      }
    }
    return map;
  }

  function buildCoverSlug(rawName, fallbackId = 'phonk-cover') {
    const cleanName = String(rawName || '')
      .replace(/\.[a-z0-9]{2,5}$/i, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    if (cleanName) return cleanName.slice(0, 64);

    const cleanId = String(fallbackId || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    return (cleanId || 'phonk-cover').slice(0, 64);
  }

  // =========================================================
  // 2. CARREGAMENTO DO CATÁLOGO (./capas/capas.json)
  // =========================================================

  function updateCountBadges() {
    const total = libState.items.length;
    const label = translate('library.availableCountAria', { count: total });

    [libraryCountBadge, sidebarLibraryCountBadge].forEach((badge) => {
      if (!badge) return;
      badge.textContent = String(total);
      badge.setAttribute('title', label);
      badge.setAttribute('aria-label', label);
    });
  }

  async function loadCatalog() {
    libState.status = 'loading';
    renderLibraryView();

    try {
      const response = await fetch(CATALOG_URL, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid catalog JSON format');
      }

      const sanitized = [];
      const catSet = new Set();

      for (const raw of data) {
        if (!raw || typeof raw !== 'object') continue;
        const file = sanitizeRelativePath(raw.file);
        const name = String(raw.name || '').trim();
        if (!file || !name) continue;

        const category = String(raw.category || 'Geral').trim() || 'Geral';
        const id = String(raw.id || `${category}-${name}`)
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');

        sanitized.push({
          id,
          name,
          category,
          file,
          normalizedName: normalizeSearch(name),
        });
        catSet.add(category);
      }

      libState.items = sanitized;
      libState.categories = Array.from(catSet).sort((a, b) =>
        a.localeCompare(b, 'pt-BR', { sensitivity: 'base' })
      );

      if (
        libState.selectedCategory !== ALL_CATEGORY &&
        !catSet.has(libState.selectedCategory)
      ) {
        libState.selectedCategory = ALL_CATEGORY;
      }

      libState.status = 'ready';
      updateCountBadges();
      renderCategoriesPills();
      renderLibraryView();
    } catch (err) {
      console.warn('Falha ao carregar catálogo de capas:', err);
      libState.status = 'error';
      updateCountBadges();
      renderCategoriesPills();
      renderLibraryView();
    }
  }

  // =========================================================
  // 3. FILTRO POR CATEGORIA E BUSCA INSTANTÂNEA
  // =========================================================

  function getFilteredItems() {
    const normalizedQuery = normalizeSearch(libState.searchQuery);

    return libState.items.filter((item) => {
      const matchesCat =
        libState.selectedCategory === ALL_CATEGORY ||
        item.category === libState.selectedCategory;

      if (!matchesCat) return false;
      if (!normalizedQuery) return true;

      return item.normalizedName.includes(normalizedQuery);
    });
  }

  function renderCategoriesPills() {
    if (!categoriesContainer) return;
    categoriesContainer.innerHTML = '';

    if (libState.status !== 'ready' || libState.items.length === 0) {
      categoriesContainer.classList.add('hidden');
      return;
    }

    categoriesContainer.classList.remove('hidden');

    const pillEntries = [
      { key: ALL_CATEGORY, count: libState.items.length },
      ...libState.categories.map((cat) => ({
        key: cat,
        count: libState.items.filter((i) => i.category === cat).length,
      })),
    ];

    for (const entry of pillEntries) {
      const isActive = libState.selectedCategory === entry.key;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(isActive));

      btn.className = isActive
        ? 'px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-zinc-900 text-white border border-zinc-900 dark:bg-white dark:text-[#09090b] dark:border-white shadow-sm transition-all active:scale-[0.98]'
        : 'px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-300 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:text-zinc-300 dark:border-[#27272a] transition-all active:scale-[0.98]';

      btn.textContent = `${getCategoryDisplayLabel(entry.key)} (${entry.count})`;

      btn.addEventListener('click', () => {
        if (libState.selectedCategory === entry.key) return;
        libState.selectedCategory = entry.key;
        renderCategoriesPills();
        renderLibraryView();
      });

      categoriesContainer.appendChild(btn);
    }
  }

  // =========================================================
  // 4. RENDERIZAÇÃO DA GRADE E ALTO CONTRASTE NOS SELECIONADOS
  // =========================================================

  function applyCardSelectionVisual(cardEntry, slotIndex) {
    const { button, downloadBtn, slotBadge, titleSpan, item } = cardEntry;
    const isSelected = typeof slotIndex === 'number' && slotIndex >= 0;
    const isPending = libState.pendingIds.has(item.id);

    button.setAttribute('aria-pressed', String(isSelected));
    button.classList.toggle('opacity-60', isPending);
    button.classList.toggle('pointer-events-none', isPending);

    if (downloadBtn) {
      downloadBtn.title = translate('library.cardDownloadTitle', { name: item.name });
      downloadBtn.setAttribute(
        'aria-label',
        translate('library.cardDownloadAria', { name: item.name })
      );
    }

    if (isSelected) {
      const slotNumber = slotIndex + 1;
      button.className =
        'group relative flex flex-col text-left rounded-2xl p-2 cursor-pointer select-none bg-zinc-900/[0.06] hover:bg-zinc-900/[0.1] dark:bg-[#1c1c21] dark:hover:bg-[#24242b] border-2 border-zinc-950 dark:border-white ring-2 ring-zinc-900/20 dark:ring-white/25 shadow-md transition-all active:scale-[0.98] focus:outline-none' +
        (isPending ? ' opacity-60 pointer-events-none' : '');

      if (titleSpan) {
        titleSpan.className =
          'mt-2 w-full text-xs font-extrabold leading-tight text-zinc-950 dark:text-white line-clamp-2 break-words';
      }

      const removeLabel = translate('library.cardRemoveAria', {
        name: item.name,
        n: slotNumber,
      });
      button.setAttribute('aria-label', removeLabel);
      button.setAttribute('title', translate('library.slotBadgeTitle', { n: slotNumber }));

      slotBadge.textContent = `#${slotNumber}`;
      slotBadge.classList.remove('hidden');
    } else {
      button.className =
        'group relative flex flex-col text-left rounded-2xl p-2 cursor-pointer select-none bg-white hover:bg-zinc-50 dark:bg-[#111114] dark:hover:bg-[#16161a] border border-zinc-200 hover:border-zinc-400 dark:border-[#27272a] dark:hover:border-[#52525b] shadow-sm dark:shadow-none transition-all active:scale-[0.98] focus:outline-none' +
        (isPending ? ' opacity-60 pointer-events-none' : '');

      if (titleSpan) {
        titleSpan.className =
          'mt-2 w-full text-xs font-bold leading-tight text-zinc-800 dark:text-zinc-200 line-clamp-2 break-words';
      }

      const addLabel = translate('library.cardAddAria', { name: item.name });
      button.setAttribute('aria-label', addLabel);
      button.setAttribute('title', item.name);

      slotBadge.textContent = '';
      slotBadge.classList.add('hidden');
    }
  }

  function syncSelectionBadges(snapshot) {
    const slotMap = buildSlotIndexByLibraryId(snapshot);
    for (const [id, cardEntry] of renderedCardsMap.entries()) {
      const slotIdx = slotMap.has(id) ? slotMap.get(id) : -1;
      applyCardSelectionVisual(cardEntry, slotIdx);
    }
  }

  function renderLibraryView() {
    loadingStateEl.classList.toggle('hidden', libState.status !== 'loading');
    errorStateEl.classList.toggle('hidden', libState.status !== 'error');

    if (libState.status !== 'ready') {
      emptyStateEl.classList.add('hidden');
      gridEl.classList.add('hidden');
      return;
    }

    const filtered = getFilteredItems();

    if (filtered.length === 0) {
      gridEl.classList.add('hidden');
      emptyStateEl.classList.remove('hidden');

      const isCatalogEmpty = libState.items.length === 0;
      const msgKey = isCatalogEmpty ? 'library.emptyCatalog' : 'library.emptySearch';
      emptyMsgEl.setAttribute('data-i18n', msgKey);
      emptyMsgEl.textContent = translate(msgKey);

      const hasFilters =
        !isCatalogEmpty &&
        (libState.searchQuery.trim().length > 0 ||
          libState.selectedCategory !== ALL_CATEGORY);
      resetFiltersBtn.classList.toggle('hidden', !hasFilters);
      return;
    }

    emptyStateEl.classList.add('hidden');
    gridEl.classList.remove('hidden');
    gridEl.innerHTML = '';
    renderedCardsMap.clear();

    const slotMap = buildSlotIndexByLibraryId();

    for (const item of filtered) {
      const card = document.createElement('div');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;

      // Container 1:1 da capa
      const thumbWrap = document.createElement('div');
      thumbWrap.className =
        'relative w-full aspect-square rounded-xl overflow-hidden bg-zinc-200 dark:bg-[#09090b]';

      const img = document.createElement('img');
      img.crossOrigin = 'anonymous';
      img.src = item.file;
      img.alt = item.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.className =
        'w-full h-full object-cover block transition-transform duration-200 group-hover:scale-[1.03]';
      thumbWrap.appendChild(img);

      // Botão compacto de Visualizar/Baixar no canto superior esquerdo (Fase 4 — stopPropagation intacto)
      const downloadBtn = document.createElement('button');
      downloadBtn.type = 'button';
      downloadBtn.className =
        'absolute top-2 left-2 z-10 w-7 h-7 rounded-lg bg-black/80 hover:bg-white hover:text-zinc-950 active:scale-95 text-white border border-white/25 shadow-md backdrop-blur-[2px] flex items-center justify-center transition-all focus:outline-none';
      downloadBtn.innerHTML =
        '<svg class="w-3.5 h-3.5 pointer-events-none" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"/></svg>';
      downloadBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        openCoverModal(item);
      });
      thumbWrap.appendChild(downloadBtn);

      // Selo visual de posição (#1 a #10) de alto contraste no canto superior direito
      const slotBadge = document.createElement('span');
      slotBadge.className =
        'hidden absolute top-2 right-2 px-2 py-0.5 rounded-md bg-zinc-950 text-white dark:bg-white dark:text-[#09090b] text-[11px] font-black leading-tight shadow-lg ring-2 ring-white/85 dark:ring-black/75';
      thumbWrap.appendChild(slotBadge);

      const titleSpan = document.createElement('span');
      titleSpan.className =
        'mt-2 w-full text-xs font-bold leading-tight text-zinc-800 dark:text-zinc-200 line-clamp-2 break-words';
      titleSpan.textContent = item.name;

      card.appendChild(thumbWrap);
      card.appendChild(titleSpan);

      const cardEntry = { button: card, downloadBtn, slotBadge, titleSpan, item };
      renderedCardsMap.set(item.id, cardEntry);

      const currentSlotIdx = slotMap.has(item.id) ? slotMap.get(item.id) : -1;
      applyCardSelectionVisual(cardEntry, currentSlotIdx);

      card.addEventListener('click', () => handleCoverCardClick(item));
      card.addEventListener('keydown', (event) => {
        if (event.target !== card) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleCoverCardClick(item);
        }
      });

      gridEl.appendChild(card);
    }
  }

  // =========================================================
  // 5. INTERAÇÕES DE 1 TOQUE E "COMPLETAR VAZIOS"
  // =========================================================

  async function handleCoverCardClick(item) {
    if (libState.pendingIds.has(item.id)) return;

    const existingSlot = app.findSlotByLibraryId(item.id);
    if (existingSlot !== -1) {
      app.removeCoverByLibraryId(item.id);
      return;
    }

    if (app.getEmptySlotsCount() === 0) {
      app.showToast(translate('toast.gridFull'));
      return;
    }

    libState.pendingIds.add(item.id);
    const cardEntry = renderedCardsMap.get(item.id);
    if (cardEntry) {
      applyCardSelectionVisual(cardEntry, -1);
    }

    try {
      await app.addLibraryCover(item);
    } finally {
      libState.pendingIds.delete(item.id);
      const latestSlot = app.findSlotByLibraryId(item.id);
      const updatedEntry = renderedCardsMap.get(item.id);
      if (updatedEntry) {
        applyCardSelectionVisual(updatedEntry, latestSlot);
      }
      if (modalState.isOpen && modalState.item && modalState.item.id === item.id) {
        syncCoverModalUI();
      }
    }
  }

  function setFillButtonsBusy(busy) {
    [fillEmptyBtn, floatingFillBtn].forEach((btn) => {
      if (!btn) return;
      btn.disabled = busy;
      btn.classList.toggle('opacity-60', busy);
      btn.classList.toggle('pointer-events-none', busy);
    });
  }

  async function handleFillEmpty() {
    if (libState.isFillingBatch || libState.status !== 'ready') return;

    const emptyCount = app.getEmptySlotsCount();
    if (emptyCount === 0) {
      app.showToast(translate('toast.gridFull'));
      return;
    }

    const occupiedMap = buildSlotIndexByLibraryId();
    const available = getFilteredItems().filter((item) => !occupiedMap.has(item.id));

    if (available.length === 0) {
      app.showToast(translate('toast.noAvailableToFill'));
      return;
    }

    const pool = available.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const selectedBatch = pool.slice(0, emptyCount);

    libState.isFillingBatch = true;
    setFillButtonsBusy(true);

    try {
      const result = await app.fillEmptyWithLibraryCovers(selectedBatch);
      if (result.ok && result.added > 0) {
        app.showToast(
          result.added === 1
            ? translate('toast.libraryFilledSingle')
            : translate('toast.libraryFilledMultiple', { n: result.added })
        );
      } else if (result.reason === 'grid_full') {
        app.showToast(translate('toast.gridFull'));
      } else {
        app.showToast(translate('toast.loadError'));
      }
    } finally {
      libState.isFillingBatch = false;
      setFillButtonsBusy(false);
    }
  }

  // =========================================================
  // 6. MODAL DE VISUALIZAÇÃO E DOWNLOAD INDIVIDUAL (FASE 4)
  // =========================================================

  function loadExportImage(url) {
    return new Promise((resolve, reject) => {
      if (!url) {
        reject(new Error('Invalid cover URL'));
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          reject(new Error('Empty cover dimensions'));
          return;
        }
        resolve(img);
      };
      img.onerror = () => reject(new Error('Failed to load cover image'));
      img.src = url;
    });
  }

  function triggerDownloadFromCanvas(offCanvas, filename, format) {
    return new Promise((resolve, reject) => {
      const isJpg = format === 'jpg';
      const mime = isJpg ? 'image/jpeg' : 'image/png';
      const quality = isJpg ? 0.92 : undefined;

      const fallbackWithDataUrl = () => {
        try {
          const dataUrl = offCanvas.toDataURL(mime, quality);
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          resolve({ ok: true, blob: null });
        } catch (err) {
          reject(err);
        }
      };

      if (typeof offCanvas.toBlob === 'function') {
        try {
          offCanvas.toBlob(
            (blob) => {
              if (!blob) {
                fallbackWithDataUrl();
                return;
              }
              try {
                const objectUrl = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = objectUrl;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                setTimeout(() => {
                  try {
                    URL.revokeObjectURL(objectUrl);
                  } catch (_) {
                    // Ignora erro caso já tenha sido revogado
                  }
                }, 2000);
                resolve({ ok: true, blob });
              } catch (_) {
                fallbackWithDataUrl();
              }
            },
            mime,
            quality
          );
        } catch (_) {
          fallbackWithDataUrl();
        }
      } else {
        fallbackWithDataUrl();
      }
    });
  }

  function setModalExportButtonsBusy(busy) {
    [coverModalDownloadPngBtn, coverModalDownloadJpgBtn].forEach((btn) => {
      if (!btn) return;
      btn.disabled = busy;
      btn.classList.toggle('opacity-60', busy);
      btn.classList.toggle('pointer-events-none', busy);
    });
  }

  function syncCoverModalUI(snapshot) {
    if (!coverModalEl || !modalState.isOpen || !modalState.item) return;

    const item = modalState.item;
    if (coverModalTitleEl) {
      coverModalTitleEl.textContent = item.name;
    }
    if (coverModalImgEl) {
      coverModalImgEl.alt = item.name;
    }
    if (coverModalCategoryBadgeEl) {
      coverModalCategoryBadgeEl.textContent = getCategoryDisplayLabel(item.category);
    }

    const slotMap = buildSlotIndexByLibraryId(snapshot);
    const slotIdx = slotMap.has(item.id) ? slotMap.get(item.id) : -1;
    const isInGrid = slotIdx >= 0;
    const isPending = libState.pendingIds.has(item.id);

    if (coverModalSlotBadgeEl) {
      if (isInGrid) {
        coverModalSlotBadgeEl.textContent = translate('library.modalInSlotBadge', {
          n: slotIdx + 1,
        });
        coverModalSlotBadgeEl.classList.remove('hidden');
      } else {
        coverModalSlotBadgeEl.textContent = '';
        coverModalSlotBadgeEl.classList.add('hidden');
      }
    }

    if (coverModalToggleGridBtn && coverModalToggleGridLabelEl) {
      coverModalToggleGridBtn.disabled = isPending;

      if (isInGrid) {
        coverModalToggleGridBtn.className =
          'w-full py-2.5 px-4 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 dark:bg-red-950/35 dark:hover:bg-red-950/55 dark:border-red-500/35 dark:text-red-300 font-bold text-xs sm:text-sm transition-all active:scale-[0.99] flex items-center justify-center gap-2' +
          (isPending ? ' opacity-60 pointer-events-none' : '');
        coverModalToggleGridLabelEl.setAttribute('data-i18n', 'library.modalRemoveFromThumb');
        coverModalToggleGridLabelEl.textContent = translate('library.modalRemoveFromThumb');
        if (coverModalToggleGridIconEl) {
          coverModalToggleGridIconEl.innerHTML =
            '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4"/></svg>';
        }
      } else {
        coverModalToggleGridBtn.className =
          'w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-[#09090b] font-extrabold text-xs sm:text-sm transition-all active:scale-[0.99] flex items-center justify-center gap-2' +
          (isPending ? ' opacity-60 pointer-events-none' : '');
        coverModalToggleGridLabelEl.setAttribute('data-i18n', 'library.modalAddToThumb');
        coverModalToggleGridLabelEl.textContent = translate('library.modalAddToThumb');
        if (coverModalToggleGridIconEl) {
          coverModalToggleGridIconEl.innerHTML =
            '<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>';
        }
      }
    }
  }

  function openCoverModal(item) {
    if (!coverModalEl || !item) return;

    modalState.item = item;
    modalState.isOpen = true;

    if (coverModalImgEl) {
      coverModalImgEl.crossOrigin = 'anonymous';
      coverModalImgEl.src = item.file;
    }

    syncCoverModalUI();
    coverModalEl.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');

    requestAnimationFrame(() => {
      if (coverModalDownloadPngBtn) {
        coverModalDownloadPngBtn.focus();
      }
    });
  }

  function closeCoverModal() {
    if (!coverModalEl || !modalState.isOpen) return;

    modalState.isOpen = false;
    modalState.item = null;
    coverModalEl.classList.add('hidden');

    if (coverModalImgEl) {
      coverModalImgEl.removeAttribute('src');
    }

    const editorModal = document.getElementById('coverEditorModal');
    const infoModal = document.getElementById('infoModal');
    const isMobileEditorOpen =
      window.innerWidth < 1024 &&
      editorModal &&
      !editorModal.classList.contains('hidden');
    const isInfoOpen = infoModal && !infoModal.classList.contains('hidden');

    if (!isMobileEditorOpen && !isInfoOpen) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  async function exportCoverFromModal(format) {
    if (!modalState.isOpen || !modalState.item || modalState.isExporting) return;

    const targetItem = modalState.item;
    const safeFormat = format === 'jpg' ? 'jpg' : 'png';
    const filename = `${buildCoverSlug(targetItem.name, targetItem.id)}.${safeFormat}`;

    modalState.isExporting = true;
    setModalExportButtonsBusy(true);

    let offCanvas = null;
    try {
      const img = await loadExportImage(targetItem.file);
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;

      offCanvas = document.createElement('canvas');
      offCanvas.width = w;
      offCanvas.height = h;

      const offCtx = offCanvas.getContext('2d');
      if (!offCtx) {
        throw new Error('2D context unavailable');
      }

      offCtx.imageSmoothingEnabled = true;
      offCtx.imageSmoothingQuality = 'high';

      if (safeFormat === 'jpg') {
        offCtx.fillStyle = '#000000';
        offCtx.fillRect(0, 0, w, h);
      } else {
        offCtx.clearRect(0, 0, w, h);
      }

      offCtx.drawImage(img, 0, 0, w, h);

      await triggerDownloadFromCanvas(offCanvas, filename, safeFormat);
      app.showToast(
        translate('toast.coverDownloaded', {
          name: targetItem.name,
          format: safeFormat.toUpperCase(),
        })
      );
    } catch (err) {
      console.error('Erro ao converter/baixar capa individual:', err);
      app.showToast(translate('toast.coverDownloadError'));
    } finally {
      if (offCanvas) {
        offCanvas.width = 1;
        offCanvas.height = 1;
      }
      modalState.isExporting = false;
      setModalExportButtonsBusy(false);
    }
  }

  if (coverModalCloseBtn) {
    coverModalCloseBtn.addEventListener('click', closeCoverModal);
  }

  if (coverModalBackdropEl) {
    coverModalBackdropEl.addEventListener('click', closeCoverModal);
  }

  if (coverModalDownloadPngBtn) {
    coverModalDownloadPngBtn.addEventListener('click', () => exportCoverFromModal('png'));
  }

  if (coverModalDownloadJpgBtn) {
    coverModalDownloadJpgBtn.addEventListener('click', () => exportCoverFromModal('jpg'));
  }

  if (coverModalToggleGridBtn) {
    coverModalToggleGridBtn.addEventListener('click', async () => {
      if (!modalState.isOpen || !modalState.item) return;
      const item = modalState.item;
      if (libState.pendingIds.has(item.id)) return;
      syncCoverModalUI();
      await handleCoverCardClick(item);
      syncCoverModalUI();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalState.isOpen) {
      const infoModal = document.getElementById('infoModal');
      if (infoModal && !infoModal.classList.contains('hidden')) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      closeCoverModal();
    }
  });

  // =========================================================
  // 7. EVENTOS DE BUSCA, RESET, IDIOMA E MUDANÇA NA GRADE
  // =========================================================

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      libState.searchQuery = e.target.value || '';
      if (searchClearBtn) {
        searchClearBtn.classList.toggle('hidden', libState.searchQuery.length === 0);
      }
      renderLibraryView();
    });
  }

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      libState.searchQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      searchClearBtn.classList.add('hidden');
      renderLibraryView();
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      libState.searchQuery = '';
      libState.selectedCategory = ALL_CATEGORY;
      if (searchInput) searchInput.value = '';
      if (searchClearBtn) searchClearBtn.classList.add('hidden');
      renderCategoriesPills();
      renderLibraryView();
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener('click', () => loadCatalog());
  }

  if (fillEmptyBtn) {
    fillEmptyBtn.addEventListener('click', handleFillEmpty);
  }

  if (floatingFillBtn) {
    floatingFillBtn.addEventListener('click', handleFillEmpty);
  }

  app.onSlotsChange((snapshot) => {
    syncSelectionBadges(snapshot);
    syncCoverModalUI(snapshot);
  });

  if (window.zeroI18n && typeof window.zeroI18n.onChange === 'function') {
    window.zeroI18n.onChange(() => {
      updateCountBadges();
      renderCategoriesPills();
      if (libState.status === 'ready' && getFilteredItems().length === 0) {
        renderLibraryView();
      } else {
        syncSelectionBadges();
      }
      syncCoverModalUI();
    });
  }

  if (window.zeroI18n && typeof window.zeroI18n.applyTranslations === 'function') {
    window.zeroI18n.applyTranslations();
  }

  loadCatalog();
})();
