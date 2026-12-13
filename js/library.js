(() => {
  // =========================================================
  // BIBLIOTECA DE CAPAS DE PHONK (FASE 2 — zERO Thumb Maker)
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

  // Referências do DOM
  const loadCoversSection = document.getElementById('loadCoversSection');
  const bannerTitleSection = document.getElementById('bannerTitleSection');

  const tabDeviceBtn = document.getElementById('tabDeviceBtn');
  const tabLibraryBtn = document.getElementById('tabLibraryBtn');
  const tabPanelDevice = document.getElementById('tabPanelDevice');
  const tabPanelLibrary = document.getElementById('tabPanelLibrary');
  const libraryCountBadge = document.getElementById('libraryCountBadge');

  const searchInput = document.getElementById('librarySearchInput');
  const searchClearBtn = document.getElementById('librarySearchClearBtn');
  const fillEmptyBtn = document.getElementById('libraryFillEmptyBtn');
  const categoriesContainer = document.getElementById('libraryCategories');

  const loadingStateEl = document.getElementById('libraryLoadingState');
  const errorStateEl = document.getElementById('libraryErrorState');
  const retryBtn = document.getElementById('libraryRetryBtn');
  const emptyStateEl = document.getElementById('libraryEmptyState');
  const emptyMsgEl = document.getElementById('libraryEmptyMsg');
  const resetFiltersBtn = document.getElementById('libraryResetFiltersBtn');
  const gridEl = document.getElementById('libraryGrid');

  if (!tabDeviceBtn || !tabLibraryBtn || !tabPanelDevice || !tabPanelLibrary) {
    return;
  }

  const libState = {
    activeTab: 'device', // 'device' | 'library'
    status: 'loading',   // 'loading' | 'ready' | 'error'
    items: [],           // [{ id, name, category, file, normalizedName }]
    categories: [],      // ['Natal', 'Viral', ...]
    selectedCategory: ALL_CATEGORY,
    searchQuery: '',
    pendingIds: new Set(),
    isFillingBatch: false,
  };

  // Mapa rápido de elementos renderizados na grade para sincronizar selos #1..#10 sem recarregar <img>
  const renderedCardsMap = new Map();

  // =========================================================
  // 1. UTILITÁRIOS (NORMALIZAÇÃO E CAMINHOS RELATIVOS SEGUROS)
  // =========================================================

  /** Remove acentos e normaliza para busca instantânea case-insensitive */
  function normalizeSearch(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /** Garante que qualquer caminho vindo do JSON use barra "/" e comece com "./" */
  function sanitizeRelativePath(rawFile) {
    const clean = String(rawFile || '').trim().replace(/\\/g, '/');
    if (!clean) return '';
    if (clean.startsWith('./')) return clean;
    if (clean.startsWith('/')) return `.${clean}`;
    return `./${clean}`;
  }

  /** Retorna o rótulo exibido para uma categoria (traduzindo "Todas" e "Geral") */
  function getCategoryDisplayLabel(categoryKey) {
    if (categoryKey === ALL_CATEGORY) {
      return translate('library.categoryAll');
    }
    if (categoryKey === 'Geral') {
      return translate('library.categoryGeneral');
    }
    return categoryKey;
  }

  /** Monta um mapa libraryId -> slotIndex (0..9) a partir do estado atual da grade */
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

  // =========================================================
  // 2. CONTROLE DE ABAS (UPLOAD DO DISPOSITIVO | BIBLIOTECA)
  // =========================================================

  function setActiveTab(tab) {
    libState.activeTab = tab === 'library' ? 'library' : 'device';
    const isLibrary = libState.activeTab === 'library';

    const activeTabClass =
      'py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 bg-white text-zinc-900 shadow-sm dark:bg-[#1e1e2a] dark:text-white';
    const inactiveTabClass =
      'py-2 px-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100';

    tabDeviceBtn.className = !isLibrary ? activeTabClass : inactiveTabClass;
    tabLibraryBtn.className = isLibrary ? activeTabClass : inactiveTabClass;
    tabDeviceBtn.setAttribute('aria-selected', String(!isLibrary));
    tabLibraryBtn.setAttribute('aria-selected', String(isLibrary));

    tabPanelDevice.classList.toggle('hidden', isLibrary);
    tabPanelLibrary.classList.toggle('hidden', !isLibrary);

    // No desktop, expande o card para 12 colunas quando a Biblioteca está aberta
    // para que a grade de 4/5 colunas tenha leitura ampla e confortável
    if (loadCoversSection && bannerTitleSection) {
      loadCoversSection.classList.toggle('lg:col-span-5', !isLibrary);
      loadCoversSection.classList.toggle('lg:col-span-12', isLibrary);
      bannerTitleSection.classList.toggle('lg:col-span-7', !isLibrary);
      bannerTitleSection.classList.toggle('lg:col-span-12', isLibrary);
    }
  }

  tabDeviceBtn.addEventListener('click', () => setActiveTab('device'));
  tabLibraryBtn.addEventListener('click', () => setActiveTab('library'));

  // =========================================================
  // 3. CARREGAMENTO DO CATÁLOGO (./capas/capas.json)
  // =========================================================

  function updateCountBadge() {
    if (!libraryCountBadge) return;
    const total = libState.items.length;
    libraryCountBadge.textContent = String(total);
    const label = translate('library.availableCountAria', { count: total });
    libraryCountBadge.setAttribute('title', label);
    libraryCountBadge.setAttribute('aria-label', label);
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
      updateCountBadge();
      renderCategoriesPills();
      renderLibraryView();
    } catch (err) {
      console.warn('Falha ao carregar catálogo de capas:', err);
      libState.status = 'error';
      updateCountBadge();
      renderCategoriesPills();
      renderLibraryView();
    }
  }

  // =========================================================
  // 4. FILTRO POR CATEGORIA E BUSCA INSTANTÂNEA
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
        ? 'px-3 py-1.5 rounded-full text-xs font-bold bg-purple-600 text-white border border-purple-600 dark:bg-purple-500 dark:border-purple-400 shadow-sm transition-all active:scale-[0.98]'
        : 'px-3 py-1.5 rounded-full text-xs font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-300 dark:bg-[#1b1b25] dark:hover:bg-[#252534] dark:text-zinc-300 dark:border-[#2c2c3a] transition-all active:scale-[0.98]';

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
  // 5. RENDERIZAÇÃO DA GRADE E SINCRONIZAÇÃO DE SELOS #1..#10
  // =========================================================

  function applyCardSelectionVisual(cardEntry, slotIndex) {
    const { button, slotBadge, titleSpan, item } = cardEntry;
    const isSelected = typeof slotIndex === 'number' && slotIndex >= 0;
    const isPending = libState.pendingIds.has(item.id);

    button.setAttribute('aria-pressed', String(isSelected));
    button.classList.toggle('opacity-60', isPending);
    button.classList.toggle('pointer-events-none', isPending);

    if (isSelected) {
      const slotNumber = slotIndex + 1;
      button.className =
        'group relative flex flex-col text-left rounded-xl p-1.5 bg-purple-50 hover:bg-purple-100/80 dark:bg-purple-950/50 dark:hover:bg-purple-950/70 border-2 border-purple-600 dark:border-purple-500 ring-2 ring-purple-500/40 transition-all active:scale-[0.98] focus:outline-none' +
        (isPending ? ' opacity-60 pointer-events-none' : '');

      if (titleSpan) {
        titleSpan.className =
          'mt-1.5 w-full text-[11px] sm:text-xs font-bold leading-tight text-zinc-900 dark:text-white line-clamp-2 break-words';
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
        'group relative flex flex-col text-left rounded-xl p-1.5 bg-zinc-50 hover:bg-zinc-100 dark:bg-[#0b0b0f] dark:hover:bg-[#191924] border border-zinc-200/90 hover:border-purple-400 dark:border-[#252534] dark:hover:border-purple-400/70 transition-all active:scale-[0.98] focus:outline-none' +
        (isPending ? ' opacity-60 pointer-events-none' : '');

      if (titleSpan) {
        titleSpan.className =
          'mt-1.5 w-full text-[11px] sm:text-xs font-bold leading-tight text-zinc-800 dark:text-zinc-100 line-clamp-2 break-words';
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
      const button = document.createElement('button');
      button.type = 'button';

      // Container 1:1 da capa
      const thumbWrap = document.createElement('div');
      thumbWrap.className =
        'relative w-full aspect-square rounded-lg overflow-hidden bg-zinc-200 dark:bg-[#14141d]';

      const img = document.createElement('img');
      img.crossOrigin = 'anonymous';
      img.src = item.file;
      img.alt = item.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.className =
        'w-full h-full object-cover block transition-transform duration-200 group-hover:scale-[1.03]';
      thumbWrap.appendChild(img);

      // Selo visual de posição (#1 a #10) quando presente na thumb
      const slotBadge = document.createElement('span');
      slotBadge.className =
        'hidden absolute top-1.5 right-1.5 px-2 py-0.5 rounded-md bg-purple-600 text-white text-[11px] font-extrabold leading-tight shadow-md border border-white/25';
      thumbWrap.appendChild(slotBadge);

      // Nome legível do Phonk logo abaixo da capa
      const titleSpan = document.createElement('span');
      titleSpan.className =
        'mt-1.5 w-full text-[11px] sm:text-xs font-bold leading-tight text-zinc-800 dark:text-zinc-100 line-clamp-2 break-words';
      titleSpan.textContent = item.name;

      button.appendChild(thumbWrap);
      button.appendChild(titleSpan);

      const cardEntry = { button, slotBadge, titleSpan, item };
      renderedCardsMap.set(item.id, cardEntry);

      const currentSlotIdx = slotMap.has(item.id) ? slotMap.get(item.id) : -1;
      applyCardSelectionVisual(cardEntry, currentSlotIdx);

      button.addEventListener('click', () => handleCoverCardClick(item));

      gridEl.appendChild(button);
    }
  }

  // =========================================================
  // 6. INTERAÇÕES DE 1 TOQUE E "COMPLETAR VAZIOS"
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
    }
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

    // Embaralha cópia (Fisher-Yates) para escolher capas aleatórias do filtro atual
    const pool = available.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const selectedBatch = pool.slice(0, emptyCount);

    libState.isFillingBatch = true;
    fillEmptyBtn.disabled = true;
    fillEmptyBtn.classList.add('opacity-60', 'pointer-events-none');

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
      fillEmptyBtn.disabled = false;
      fillEmptyBtn.classList.remove('opacity-60', 'pointer-events-none');
    }
  }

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

  // Mantém os selos #1..#10 sincronizados quando o usuário embaralha, limpa, faz upload ou troca posições
  app.onSlotsChange((snapshot) => {
    syncSelectionBadges(snapshot);
  });

  // Responde instantaneamente à troca de idioma PT-BR <-> EN sem recarregar a página
  if (window.zeroI18n && typeof window.zeroI18n.onChange === 'function') {
    window.zeroI18n.onChange(() => {
      updateCountBadge();
      renderCategoriesPills();
      if (libState.status === 'ready' && getFilteredItems().length === 0) {
        renderLibraryView();
      } else {
        syncSelectionBadges();
      }
    });
  }

  // Aplica traduções estáticas dos novos elementos do DOM e carrega o catálogo inicial
  if (window.zeroI18n && typeof window.zeroI18n.applyTranslations === 'function') {
    window.zeroI18n.applyTranslations();
  }

  loadCatalog();
})();
