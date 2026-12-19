(() => {
  // =========================================================
  // 1. CONSTANTES E ESTADO GLOBAL DA APLICAÇÃO
  // =========================================================
  const CANVAS_W = 1280;
  const CANVAS_H = 720;
  const TOTAL_SLOTS = 10;
  const SAFE_MARGIN_X = 32; // Margem lateral segura para o título nunca encostar nas bordas
  const THEME_STORAGE_KEY = 'zero_theme';
  const SIDEBAR_STORAGE_KEY = 'zero_sidebar_collapsed';
  const VALID_VIEWS = Object.freeze([
    'studio',
    'library',
    'kit',
    'drafts',
    'preferences',
  ]);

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
    // Cada slot guarda { img, src, filePath?, blob?, dataUrl?, name, libraryId?, source?, adjustments, _renderCache? } ou null
    slots: Array(TOTAL_SLOTS).fill(null),
    title: 'TOP 10 CHRISTMAS PHONK/FUNK 2026',
    fontFamily: 'Anton',
    fontScale: 95,        // 60% a 115%
    bannerHeight: 148,    // 110px a 200px
    gap: 4,               // 0px a 10px
    bannerTheme: 'white', // 'white' (Faixa Branca + Preto) | 'black' (Faixa Preta + Branco)
    defaultBannerTheme: 'white', // Aplicado ao iniciar / limpar todas (Preferências Fase 5B)
    jpgQuality: 92,       // 70% a 98% (Preferências Fase 5B)
    showYtBadge: true,
    swapMode: false,
    swapSourceIndex: null,
    pendingSingleSlot: null,
    editingSlotIndex: null,
    uiTheme: 'dark',      // 'dark' (padrão inicial) | 'light'
    activeView: 'studio', // 'studio' | 'library' | 'kit' | 'drafts' | 'preferences'
    sidebarCollapsed: false,
    activeInfoModalKey: null,
    socialOverride: {
      youtubeUrl: '',
      discordUrl: '',
      spotifyUrl: '',
    },
  };

  const slotChangeListeners = [];
  const studioStateListeners = [];
  const socialLinksListeners = [];
  const pwaStateListeners = [];
  const socialHrefUpdaters = [];
  let slotEditHandler = null;
  let editorCloseHandler = null;
  let rafRenderId = null;
  let deferredInstallPrompt = null;

  function getStudioStateSnapshot() {
    return {
      title: state.title,
      bannerTheme: state.bannerTheme,
      defaultBannerTheme: state.defaultBannerTheme,
      jpgQuality: state.jpgQuality,
      showYtBadge: state.showYtBadge,
      uiTheme: state.uiTheme,
      activeView: state.activeView,
      fontFamily: state.fontFamily,
      fontScale: state.fontScale,
      bannerHeight: state.bannerHeight,
      gap: state.gap,
    };
  }

  function notifyStudioStateChanged() {
    const snap = getStudioStateSnapshot();
    studioStateListeners.forEach((fn) => {
      try {
        fn(snap);
      } catch (err) {
        console.error('Erro em listener de estado do Estúdio:', err);
      }
    });
  }

  function notifySocialLinksChanged() {
    const links = getEffectiveSocialLinks();
    socialLinksListeners.forEach((fn) => {
      try {
        fn(links);
      } catch (err) {
        console.error('Erro em listener de links sociais:', err);
      }
    });
  }

  function notifyPwaStateChanged() {
    const pwaSnap = getPwaInstallState();
    pwaStateListeners.forEach((fn) => {
      try {
        fn(pwaSnap);
      } catch (err) {
        console.error('Erro em listener de PWA:', err);
      }
    });
  }

  // =========================================================
  // 2. REFERÊNCIAS DE ELEMENTOS DO DOM
  // =========================================================
  const canvas = document.getElementById('thumbCanvas');
  const ctx = canvas.getContext('2d');

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const metaThemeColor = document.getElementById('metaThemeColor');
  const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
  const currentViewTitleEl = document.getElementById('currentViewTitle');
  const currentViewSubtitleEl = document.getElementById('currentViewSubtitle');

  const dropZone = document.getElementById('dropZone');
  const dragOverlay = document.getElementById('dragOverlay');
  const ytDurationBadge = document.getElementById('ytDurationBadge');
  const filledBadge = document.getElementById('filledBadge');
  const libraryFloatingCount = document.getElementById('libraryFloatingCount');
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

  // Referências do Modal Informativo do Rodapé PC
  const infoModalEl = document.getElementById('infoModal');
  const infoModalBackdropEl = document.getElementById('infoModalBackdrop');
  const infoModalBadgeEl = document.getElementById('infoModalBadge');
  const infoModalTitleEl = document.getElementById('infoModalTitle');
  const infoModalBodyEl = document.getElementById('infoModalBody');
  const infoModalInstallBtn = document.getElementById('infoModalInstallBtn');
  const infoModalCloseXBtn = document.getElementById('infoModalCloseXBtn');
  const infoModalCloseBtn = document.getElementById('infoModalCloseBtn');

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
      metaThemeColor.setAttribute('content', isDark ? '#09090b' : '#f4f4f5');
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, state.uiTheme);
      } catch (_) {
        // Ignora bloqueio de localStorage
      }
    }

    updateThemeToggleA11y();
    notifyStudioStateChanged();
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const nextTheme = state.uiTheme === 'dark' ? 'light' : 'dark';
      applyUiTheme(nextTheme, true);
    });
  }

  // =========================================================
  // 3.5 NAVEGAÇÃO RESPONSIVA (SIDEBAR PC + BOTTOM BAR MOBILE)
  // =========================================================

  function detectSavedSidebarCollapsed() {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  function updateSidebarToggleA11y() {
    if (!sidebarToggleBtn) return;
    const collapsed = state.sidebarCollapsed;
    const key = collapsed ? 'nav.expandSidebar' : 'nav.collapseSidebar';
    const label = translate(key);
    sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed));
    sidebarToggleBtn.setAttribute('title', label);
    sidebarToggleBtn.setAttribute('aria-label', label);
    sidebarToggleBtn.setAttribute('data-i18n-title', key);
    sidebarToggleBtn.setAttribute('data-i18n-aria-label', key);
  }

  function applySidebarCollapsed(collapsed, persist = false) {
    state.sidebarCollapsed = Boolean(collapsed);
    if (state.sidebarCollapsed) {
      document.documentElement.setAttribute('data-sidebar', 'collapsed');
    } else {
      document.documentElement.removeAttribute('data-sidebar');
    }

    if (persist) {
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, state.sidebarCollapsed ? '1' : '0');
      } catch (_) {
        // Ignora bloqueio de localStorage
      }
    }

    updateSidebarToggleA11y();
  }

  if (sidebarToggleBtn) {
    sidebarToggleBtn.addEventListener('click', () => {
      applySidebarCollapsed(!state.sidebarCollapsed, true);
    });
  }

  function syncNavigationUI() {
    const view = state.activeView;

    // Painéis de tela
    document.querySelectorAll('[data-view-panel]').forEach((panel) => {
      const isTarget = panel.getAttribute('data-view-panel') === view;
      panel.classList.toggle('hidden', !isTarget);
    });

    // Título e subtítulo do Header superior
    if (currentViewTitleEl) {
      const titleKey = `header.viewTitle.${view}`;
      currentViewTitleEl.setAttribute('data-i18n', titleKey);
      currentViewTitleEl.textContent = translate(titleKey);
    }
    if (currentViewSubtitleEl) {
      const subKey = `header.viewSubtitle.${view}`;
      currentViewSubtitleEl.setAttribute('data-i18n', subKey);
      currentViewSubtitleEl.textContent = translate(subKey);
    }

    // Botões da Sidebar Desktop — SEMPRE flex items-center gap-3 à esquerda, badges com ml-auto
    document.querySelectorAll('.sidebar-nav-btn[data-nav-view]').forEach((btn) => {
      const isActive = btn.getAttribute('data-nav-view') === view;
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
        btn.className =
          'sidebar-nav-btn w-full h-10 px-3 rounded-xl flex items-center gap-3 text-xs sm:text-sm font-extrabold bg-zinc-900 text-white dark:bg-white dark:text-[#09090b] shadow-sm transition-all';
      } else {
        btn.removeAttribute('aria-current');
        btn.className =
          'sidebar-nav-btn w-full h-10 px-3 rounded-xl flex items-center gap-3 text-xs sm:text-sm font-semibold text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-white dark:hover:bg-[#16161a] transition-all';
      }

      // Ajusta contraste dos contadores (Biblioteca e Rascunhos) quando ativo/inativo
      const libCountEl = btn.querySelector('#sidebarLibraryCountBadge');
      if (libCountEl) {
        libCountEl.className = isActive
          ? 'sidebar-expanded-only ml-auto px-1.5 py-0.5 rounded-md text-[10px] font-extrabold leading-none bg-white/20 text-white dark:bg-zinc-900/15 dark:text-[#09090b] shrink-0'
          : 'sidebar-expanded-only ml-auto px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none bg-zinc-200/80 text-zinc-700 dark:bg-[#27272a] dark:text-zinc-300 shrink-0';
      }

      const draftsCountEl = btn.querySelector('#sidebarDraftsCountBadge');
      if (draftsCountEl) {
        const wasHidden = draftsCountEl.classList.contains('hidden');
        draftsCountEl.className =
          (wasHidden ? 'hidden ' : '') +
          (isActive
            ? 'sidebar-expanded-only ml-auto px-1.5 py-0.5 rounded-md text-[10px] font-extrabold leading-none bg-white/20 text-white dark:bg-zinc-900/15 dark:text-[#09090b] shrink-0'
            : 'sidebar-expanded-only ml-auto px-1.5 py-0.5 rounded-md text-[10px] font-bold leading-none bg-zinc-200/80 text-zinc-700 dark:bg-[#27272a] dark:text-zinc-300 shrink-0');
      }
    });

    // Botões da Bottom Bar Mobile
    document.querySelectorAll('.mobile-nav-btn[data-nav-view]').forEach((btn) => {
      const isActive = btn.getAttribute('data-nav-view') === view;
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
        btn.className =
          'mobile-nav-btn flex flex-col items-center justify-center gap-1 rounded-xl my-1 bg-zinc-900 text-white dark:bg-white dark:text-[#09090b] shadow-sm transition-all';
      } else {
        btn.removeAttribute('aria-current');
        btn.className =
          'mobile-nav-btn flex flex-col items-center justify-center gap-1 rounded-xl my-1 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-all';
      }
    });
  }

  function navigateTo(viewName) {
    const nextView = VALID_VIEWS.includes(viewName) ? viewName : 'studio';
    const changed = state.activeView !== nextView;
    state.activeView = nextView;

    // Se sair do Estúdio no mobile com o editor aberto em modal, fecha-o suavemente
    if (
      changed &&
      nextView !== 'studio' &&
      window.innerWidth < 1024 &&
      typeof editorCloseHandler === 'function'
    ) {
      editorCloseHandler();
    }

    syncNavigationUI();

    if (changed) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (nextView === 'studio') {
        renderCanvas(false);
      }
      notifyStudioStateChanged();
    }
  }

  document.querySelectorAll('[data-nav-view]').forEach((el) => {
    el.addEventListener('click', () => {
      const targetView = el.getAttribute('data-nav-view');
      if (targetView) {
        navigateTo(targetView);
      }
    });
  });

  // =========================================================
  // 3.8 ASSETS DA UI (./assets/ui/) + LINKS SOCIAIS + MODAIS
  // =========================================================

  function ensureRelativeAssetPath(rawPath, fallbackPath) {
    const clean = String(rawPath || fallbackPath || '')
      .trim()
      .replace(/\\/g, '/');
    if (!clean) return '';
    if (clean.startsWith('./')) return clean;
    if (clean.startsWith('/')) return `.${clean}`;
    return `./${clean}`;
  }

  function getAlternateImageExtPath(safePath) {
    if (/\.jpe?g$/i.test(safePath)) {
      return safePath.replace(/\.jpe?g$/i, '.png');
    }
    if (/\.png$/i.test(safePath)) {
      return safePath.replace(/\.png$/i, '.jpg');
    }
    return '';
  }

  /**
   * Carrega logo (aceitando .jpg ou .png automaticamente) e exibe fallback "z0" se falhar
   */
  function setupLogoWithFallback(imgId, fallbackId, rawPath) {
    const imgEl = document.getElementById(imgId);
    const fallbackEl = document.getElementById(fallbackId);
    if (!imgEl || !fallbackEl) return;

    const safePath = ensureRelativeAssetPath(rawPath, '');
    if (!safePath) {
      imgEl.classList.add('hidden');
      fallbackEl.classList.remove('hidden');
      return;
    }

    const altPath = getAlternateImageExtPath(safePath);
    let triedAlternate = false;

    imgEl.onload = () => {
      if (imgEl.naturalWidth > 0) {
        imgEl.classList.remove('hidden');
        fallbackEl.classList.add('hidden');
      } else {
        imgEl.classList.add('hidden');
        fallbackEl.classList.remove('hidden');
      }
    };

    imgEl.onerror = () => {
      if (!triedAlternate && altPath && altPath !== safePath) {
        triedAlternate = true;
        imgEl.src = altPath;
        return;
      }
      imgEl.classList.add('hidden');
      fallbackEl.classList.remove('hidden');
    };

    imgEl.src = safePath;
  }

  function getBaseConfigSocialLinks() {
    const base = (window.ZERO_CONFIG && window.ZERO_CONFIG.social) || {};
    return {
      youtubeUrl: String(base.youtubeUrl || '').trim(),
      discordUrl: String(base.discordUrl || '').trim(),
      spotifyUrl: String(base.spotifyUrl || '').trim(),
    };
  }

  function getEffectiveSocialLinks() {
    const base = getBaseConfigSocialLinks();
    const ov = state.socialOverride || {};
    return {
      youtubeUrl: String(ov.youtubeUrl || '').trim() || base.youtubeUrl,
      discordUrl: String(ov.discordUrl || '').trim() || base.discordUrl,
      spotifyUrl: String(ov.spotifyUrl || '').trim() || base.spotifyUrl,
    };
  }

  function setSocialLinksOverride(linksObj = {}) {
    state.socialOverride = {
      youtubeUrl: String(linksObj.youtubeUrl || '').trim(),
      discordUrl: String(linksObj.discordUrl || '').trim(),
      spotifyUrl: String(linksObj.spotifyUrl || '').trim(),
    };
    socialHrefUpdaters.forEach((fn) => fn());
    notifySocialLinksChanged();
  }

  function setupSocialButton({
    linkId,
    maskId,
    svgId,
    iconPath,
    configKey,
    emptyToastKey,
  }) {
    const linkEl = document.getElementById(linkId);
    const maskEl = document.getElementById(maskId);
    const svgEl = document.getElementById(svgId);
    if (!linkEl || !maskEl || !svgEl) return;

    // 1. Verifica via Image() se o PNG branco transparente existe em ./assets/ui/
    const safeIconPath = ensureRelativeAssetPath(iconPath, '');
    if (safeIconPath) {
      const probe = new Image();
      probe.onload = () => {
        if (probe.naturalWidth > 0) {
          const cssUrl = `url("${safeIconPath}")`;
          maskEl.style.webkitMaskImage = cssUrl;
          maskEl.style.maskImage = cssUrl;
          maskEl.classList.remove('hidden');
          svgEl.classList.add('hidden');
        }
      };
      probe.onerror = () => {
        maskEl.classList.add('hidden');
        svgEl.classList.remove('hidden');
      };
      probe.src = safeIconPath;
    }

    // 2. Configura link externo combinando Preferências + window.ZERO_CONFIG
    const applyEffectiveHref = () => {
      const effective = getEffectiveSocialLinks();
      const url = String(effective[configKey] || '').trim();
      if (url) {
        linkEl.setAttribute('href', url);
        linkEl.setAttribute('target', '_blank');
        linkEl.setAttribute('rel', 'noopener noreferrer');
      } else {
        linkEl.setAttribute('href', '#');
        linkEl.removeAttribute('target');
        linkEl.removeAttribute('rel');
      }
      return url;
    };

    socialHrefUpdaters.push(applyEffectiveHref);
    applyEffectiveHref();

    linkEl.addEventListener('click', (e) => {
      const url = applyEffectiveHref();
      if (!url) {
        e.preventDefault();
        showToast(translate(emptyToastKey));
      }
    });
  }

  function initUiAssetsAndSocial() {
    const cfg = window.ZERO_CONFIG || {};
    const uiAssets = cfg.uiAssets || {};
    const sidebarLogoPath =
      uiAssets.logoSidebar || './assets/ui/logo-sidebar.jpg';

    setupLogoWithFallback(
      'sidebarLogoImg',
      'sidebarLogoFallback',
      sidebarLogoPath
    );

    setupLogoWithFallback(
      'mobileHeaderLogoImg',
      'mobileHeaderLogoFallback',
      sidebarLogoPath
    );

    setupLogoWithFallback(
      'footerLogoImg',
      'footerLogoFallback',
      uiAssets.logoFooter || './assets/ui/logo-rodape.png'
    );

    setupSocialButton({
      linkId: 'socialDiscordLink',
      maskId: 'socialDiscordMask',
      svgId: 'socialDiscordSvg',
      iconPath: uiAssets.iconDiscord || './assets/ui/icon-discord.png',
      configKey: 'discordUrl',
      emptyToastKey: 'toast.discordNotConfigured',
    });

    setupSocialButton({
      linkId: 'socialYoutubeLink',
      maskId: 'socialYoutubeMask',
      svgId: 'socialYoutubeSvg',
      iconPath: uiAssets.iconYoutube || './assets/ui/icon-youtube.png',
      configKey: 'youtubeUrl',
      emptyToastKey: 'toast.youtubeNotConfigured',
    });
  }

  // Captura de instalação PWA (beforeinstallprompt)
  function isRunningStandalone() {
    return Boolean(
      (window.matchMedia &&
        window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
    );
  }

  function getPwaInstallState() {
    const standalone = isRunningStandalone();
    return {
      isStandalone: standalone,
      canPrompt: Boolean(deferredInstallPrompt) && !standalone,
    };
  }

  async function triggerPwaInstall() {
    if (isRunningStandalone()) {
      openInfoModal('install');
      return { outcome: 'already_installed' };
    }

    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        return { outcome: (choice && choice.outcome) || 'dismissed' };
      } catch (_) {
        return { outcome: 'dismissed' };
      } finally {
        deferredInstallPrompt = null;
        syncInfoModalInstallBtn();
        notifyPwaStateChanged();
      }
    }

    openInfoModal('install');
    return { outcome: 'manual_guide' };
  }

  function syncInfoModalInstallBtn() {
    if (!infoModalInstallBtn) return;
    const showInstallBtn =
      state.activeInfoModalKey === 'install' &&
      Boolean(deferredInstallPrompt) &&
      !isRunningStandalone();
    infoModalInstallBtn.classList.toggle('hidden', !showInstallBtn);
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    syncInfoModalInstallBtn();
    notifyPwaStateChanged();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    syncInfoModalInstallBtn();
    notifyPwaStateChanged();
    showToast(translate('toast.appInstalled'));
    if (state.activeInfoModalKey === 'install') {
      renderInfoModalContent('install');
    }
  });

  if (infoModalInstallBtn) {
    infoModalInstallBtn.addEventListener('click', async () => {
      await triggerPwaInstall();
    });
  }

  function createParagraph(text, extraClass = '') {
    const p = document.createElement('p');
    p.className =
      extraClass ||
      'text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed';
    p.textContent = text;
    return p;
  }

  function renderInfoModalContent(modalKey) {
    if (!infoModalEl || !infoModalBadgeEl || !infoModalTitleEl || !infoModalBodyEl) {
      return;
    }

    infoModalBodyEl.innerHTML = '';

    if (modalKey === 'about') {
      infoModalBadgeEl.textContent = translate('infoModal.about.badge');
      infoModalTitleEl.textContent = translate('infoModal.about.title');
      infoModalBodyEl.appendChild(createParagraph(translate('infoModal.about.p1')));
      infoModalBodyEl.appendChild(createParagraph(translate('infoModal.about.p2')));
    } else if (modalKey === 'shortcuts') {
      infoModalBadgeEl.textContent = translate('infoModal.shortcuts.badge');
      infoModalTitleEl.textContent = translate('infoModal.shortcuts.title');

      const list = document.createElement('div');
      list.className = 'space-y-2';
      ['1', '2', '3', '4', '5'].forEach((idx) => {
        const row = document.createElement('div');
        row.className =
          'p-3 rounded-xl bg-zinc-50 dark:bg-[#16161a] border border-zinc-200 dark:border-[#27272a] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5';

        const kbd = document.createElement('kbd');
        kbd.className =
          'inline-flex items-center self-start px-2.5 py-1 rounded-lg bg-white dark:bg-[#09090b] border border-zinc-300 dark:border-[#3f3f46] text-zinc-900 dark:text-white font-mono text-xs font-bold shrink-0';
        kbd.textContent = translate(`infoModal.shortcuts.s${idx}Key`);

        const desc = document.createElement('span');
        desc.className = 'text-xs text-zinc-600 dark:text-zinc-300 sm:text-right';
        desc.textContent = translate(`infoModal.shortcuts.s${idx}Desc`);

        row.appendChild(kbd);
        row.appendChild(desc);
        list.appendChild(row);
      });
      infoModalBodyEl.appendChild(list);
    } else if (modalKey === 'changelog') {
      infoModalBadgeEl.textContent = translate('infoModal.changelog.badge');
      infoModalTitleEl.textContent = translate('infoModal.changelog.title');

      const items = [
        { t: 'infoModal.changelog.v5bTitle', d: 'infoModal.changelog.v5bDesc', highlight: true },
        { t: 'infoModal.changelog.v5aTitle', d: 'infoModal.changelog.v5aDesc', highlight: false },
        { t: 'infoModal.changelog.v4Title', d: 'infoModal.changelog.v4Desc', highlight: false },
        { t: 'infoModal.changelog.v3Title', d: 'infoModal.changelog.v3Desc', highlight: false },
      ];

      items.forEach((entry) => {
        const box = document.createElement('div');
        box.className = entry.highlight
          ? 'p-3.5 rounded-xl bg-zinc-100 dark:bg-[#16161a] border border-zinc-300 dark:border-[#3f3f46] space-y-1'
          : 'p-3.5 rounded-xl bg-zinc-50 dark:bg-[#0b0b0d] border border-zinc-200 dark:border-[#27272a] space-y-1';

        const h = document.createElement('h3');
        h.className = 'text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white';
        h.textContent = translate(entry.t);

        const d = document.createElement('p');
        d.className = 'text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed';
        d.textContent = translate(entry.d);

        box.appendChild(h);
        box.appendChild(d);
        infoModalBodyEl.appendChild(box);
      });
    } else if (modalKey === 'terms') {
      infoModalBadgeEl.textContent = translate('infoModal.terms.badge');
      infoModalTitleEl.textContent = translate('infoModal.terms.title');
      infoModalBodyEl.appendChild(createParagraph(translate('infoModal.terms.p1')));
      infoModalBodyEl.appendChild(createParagraph(translate('infoModal.terms.p2')));
    } else if (modalKey === 'privacy') {
      infoModalBadgeEl.textContent = translate('infoModal.privacy.badge');
      infoModalTitleEl.textContent = translate('infoModal.privacy.title');
      infoModalBodyEl.appendChild(createParagraph(translate('infoModal.privacy.p1')));
      infoModalBodyEl.appendChild(createParagraph(translate('infoModal.privacy.p2')));
    } else if (modalKey === 'install') {
      infoModalBadgeEl.textContent = translate('infoModal.install.badge');
      infoModalTitleEl.textContent = translate('infoModal.install.title');

      if (isRunningStandalone()) {
        const installedBanner = document.createElement('div');
        installedBanner.className =
          'p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm font-bold';
        installedBanner.textContent = translate('infoModal.install.alreadyInstalled');
        infoModalBodyEl.appendChild(installedBanner);
      } else {
        infoModalBodyEl.appendChild(createParagraph(translate('infoModal.install.p1')));

        const stepsList = document.createElement('div');
        stepsList.className = 'space-y-2 pt-1';
        ['stepDesktop', 'stepAndroid', 'stepIos'].forEach((stepKey) => {
          const item = document.createElement('div');
          item.className =
            'p-3 rounded-xl bg-zinc-50 dark:bg-[#16161a] border border-zinc-200 dark:border-[#27272a] text-xs text-zinc-700 dark:text-zinc-300';
          item.textContent = translate(`infoModal.install.${stepKey}`);
          stepsList.appendChild(item);
        });
        infoModalBodyEl.appendChild(stepsList);
      }
    }

    syncInfoModalInstallBtn();
  }

  function openInfoModal(modalKey) {
    if (!infoModalEl || !modalKey) return;
    state.activeInfoModalKey = modalKey;
    renderInfoModalContent(modalKey);
    infoModalEl.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');

    requestAnimationFrame(() => {
      if (infoModalCloseBtn) {
        infoModalCloseBtn.focus();
      }
    });
  }

  function closeInfoModal() {
    if (!infoModalEl || !state.activeInfoModalKey) return;
    state.activeInfoModalKey = null;
    infoModalEl.classList.add('hidden');

    const previewModal = document.getElementById('coverPreviewModal');
    const editorModal = document.getElementById('coverEditorModal');
    const isPreviewOpen = previewModal && !previewModal.classList.contains('hidden');
    const isMobileEditorOpen =
      window.innerWidth < 1024 &&
      editorModal &&
      !editorModal.classList.contains('hidden');

    if (!isPreviewOpen && !isMobileEditorOpen) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  document.querySelectorAll('[data-info-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-info-modal');
      if (key) openInfoModal(key);
    });
  });

  if (infoModalCloseXBtn) infoModalCloseXBtn.addEventListener('click', closeInfoModal);
  if (infoModalCloseBtn) infoModalCloseBtn.addEventListener('click', closeInfoModal);
  if (infoModalBackdropEl) infoModalBackdropEl.addEventListener('click', closeInfoModal);

  // =========================================================
  // 4. UTILITÁRIOS (TOAST, LEITURA DE IMAGENS, GEOMETRIA)
  // =========================================================

  /** Exibe notificação flutuante sem bloquear a tela */
  function showToast(message) {
    if (!toastEl) return;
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

  /** Carrega um arquivo File/Blob como HTMLImageElement preservando o Blob original para Rascunhos */
  function loadImageFromFile(file, overrideName = '') {
    return new Promise((resolve, reject) => {
      if (!file || (file.type && !file.type.startsWith('image/'))) {
        reject(new Error('Invalid file'));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        resolve({
          img,
          src: objectUrl,
          blob: file,
          name: overrideName || file.name || '',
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

  /** Carrega uma imagem a partir de DataURL (fallback de Rascunhos) */
  function loadImageFromDataUrl(dataUrl, name = '') {
    return new Promise((resolve, reject) => {
      if (!dataUrl) {
        reject(new Error('Invalid DataURL'));
        return;
      }
      const img = new Image();
      img.onload = () => {
        resolve({
          img,
          src: dataUrl,
          dataUrl,
          name,
          libraryId: null,
          source: 'upload',
          adjustments: createDefaultAdjustments(),
          _renderCache: null,
        });
      };
      img.onerror = () => reject(new Error('DataURL image load error'));
      img.src = dataUrl;
    });
  }

  /** Carrega uma imagem por URL relativa com crossOrigin="anonymous" para exportação segura do Canvas */
  function loadImageFromUrl(url, { name = '', libraryId = null } = {}) {
    return new Promise((resolve, reject) => {
      const safeUrl = ensureRelativeAssetPath(url, '');
      if (!safeUrl) {
        reject(new Error('Invalid URL'));
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        resolve({
          img,
          src: safeUrl,
          filePath: safeUrl,
          name: name || safeUrl,
          libraryId: libraryId || null,
          source: libraryId ? 'library' : 'url',
          adjustments: createDefaultAdjustments(),
          _renderCache: null,
        });
      };
      img.onerror = () => {
        reject(new Error('Image URL load error'));
      };
      img.src = safeUrl;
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

  /** Retorna um snapshot seguro e imutável dos 10 slots para módulos externos */
  function getSlotsSnapshot() {
    return state.slots.map((_, index) => getSlotData(index));
  }

  /** Notifica ouvintes (Biblioteca, Editor, Kit YouTube) sempre que a grade 0..9 mudar */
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

    if (supportsCtxFilter) {
      offCtx.filter = 'none';
    }
    offCtx.restore();

    const fallbackColor = hasColorFilter && !supportsCtxFilter ? adj : null;
    if (adj.sharpness > 0 || fallbackColor) {
      applySharpnessConvolution3x3(offCtx, safeW, safeH, adj.sharpness, fallbackColor);
    }
  }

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

  function schedulePreviewRender() {
    if (rafRenderId !== null) return;
    rafRenderId = requestAnimationFrame(() => {
      rafRenderId = null;
      renderCanvas(false);
    });
  }

  /**
   * Renderiza a thumbnail completa no canvas.
   * O fundo interno do <canvas> permanece SEMPRE preto sólido (#000000).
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

      // 2. Desenha os 10 espaços da grade 5x2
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
          // Espaço vazio em tons neutros grafite
          ctx.fillStyle = isExport ? '#111114' : '#16161a';
          ctx.fillRect(r.x, r.y, r.w, r.h);

          if (!isExport) {
            ctx.strokeStyle = '#27272a';
            ctx.lineWidth = 2;
            ctx.strokeRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20);

            ctx.fillStyle = '#52525b';
            ctx.font = '700 44px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`#${i + 1}`, r.x + r.w / 2, r.y + r.h / 2 - 14);

            ctx.fillStyle = '#a1a1aa';
            ctx.font = '600 20px Inter, sans-serif';
            ctx.fillText(emptySlotText, r.x + r.w / 2, r.y + r.h / 2 + 28);
          }
        }

        // Destaque visual neutro de alto contraste no preview se o modo "Trocar posição" tiver este slot selecionado
        if (!isExport && state.swapMode && state.swapSourceIndex === i) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 8;
          ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
        }
      }

      if (typeof ctx.filter === 'string') {
        ctx.filter = 'none';
      }

      // 3. Faixa central horizontal de ponta a ponta (Faixa Branca #FFFFFF ou Faixa Preta #000000)
      const isWhiteBanner = state.bannerTheme === 'white';
      ctx.fillStyle = isWhiteBanner ? '#FFFFFF' : '#000000';
      ctx.fillRect(0, bannerY, CANVAS_W, bannerH);

      // 4. Texto central com ajuste automático de largura (auto-fit) e centralização óptica
      const rawTitle = (state.title || '').trim();
      if (rawTitle.length > 0) {
        const maxTextW = CANVAS_W - SAFE_MARGIN_X * 2;
        const scaleFactor = state.fontScale / 100;

        const fontCompensation = state.fontFamily === 'Bebas Neue' ? 0.84 : 0.72;
        let fontSize = Math.round(bannerH * fontCompensation * scaleFactor);
        fontSize = Math.max(20, Math.min(fontSize, bannerH - 12));

        ctx.font = getCanvasFontString(fontSize);
        let measured = ctx.measureText(rawTitle).width;

        if (measured > maxTextW && measured > 0) {
          fontSize = Math.max(18, Math.floor(fontSize * (maxTextW / measured)));
          ctx.font = getCanvasFontString(fontSize);
          measured = ctx.measureText(rawTitle).width;

          while (measured > maxTextW && fontSize > 16) {
            fontSize -= 2;
            ctx.font = getCanvasFontString(fontSize);
            measured = ctx.measureText(rawTitle).width;
          }
        }

        ctx.fillStyle = isWhiteBanner ? '#000000' : '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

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
    const countLabel = translate('header.coversCount', { count: filledCount });

    if (filledBadge) {
      filledBadge.textContent = countLabel;
      if (filledCount === TOTAL_SLOTS) {
        filledBadge.className =
          'px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-extrabold bg-emerald-100 border border-emerald-400 text-emerald-800 dark:bg-emerald-500/15 dark:border-emerald-500/40 dark:text-emerald-300 transition-colors';
      } else {
        filledBadge.className =
          'px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold bg-zinc-100 border border-zinc-300 text-zinc-700 dark:bg-[#111114] dark:border-[#27272a] dark:text-zinc-300 transition-colors';
      }
    }

    if (libraryFloatingCount) {
      libraryFloatingCount.textContent = countLabel;
    }

    // Estado visual e textos traduzidos do botão "Trocar posição"
    if (state.swapMode) {
      swapModeBtn.className =
        'py-2.5 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-900 dark:bg-white dark:hover:bg-zinc-200 dark:text-[#09090b] dark:border-white text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98]';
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
        'py-2.5 px-3 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:border-[#27272a] dark:text-zinc-200 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]';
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
    if (!slotsGrid) return;
    slotsGrid.innerHTML = '';

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const slot = state.slots[i];
      const isSwapSource = state.swapMode && state.swapSourceIndex === i;
      const isEditingThis = !state.swapMode && state.editingSlotIndex === i && Boolean(slot);

      const card = document.createElement('div');
      card.dataset.slotIndex = String(i);
      card.className =
        'relative aspect-square rounded-xl overflow-hidden bg-zinc-100 dark:bg-[#0b0b0d] border-2 transition-all cursor-pointer select-none group ' +
        (isSwapSource
          ? 'border-zinc-950 dark:border-white ring-2 ring-zinc-900/30 dark:ring-white/40 scale-[0.97]'
          : isEditingThis
            ? 'border-zinc-900 dark:border-white ring-2 ring-zinc-900/25 dark:ring-white/30'
            : slot
              ? 'border-zinc-300 hover:border-zinc-600 dark:border-[#27272a] dark:hover:border-zinc-400'
              : 'border-dashed border-zinc-300 hover:border-zinc-500 dark:border-[#27272a] dark:hover:border-zinc-500');

      if (slot && !state.swapMode) {
        card.title = translate('slots.editCoverTitle', { n: i + 1 });
      }

      card.addEventListener('click', () => handleSlotAction(i));

      if (slot) {
        const thumb = document.createElement('img');
        thumb.src = slot.src;
        thumb.alt = translate('slots.coverAlt', { n: i + 1 });
        thumb.className = 'w-full h-full object-cover block';
        card.appendChild(thumb);

        const editedBadge = document.createElement('span');
        editedBadge.dataset.role = 'edited-badge';
        const isEdited = !isDefaultAdjustments(slot.adjustments);
        editedBadge.title = translate('slots.editedBadgeTitle');
        editedBadge.className =
          (isEdited ? '' : 'hidden ') +
          'pointer-events-none absolute top-1 left-1 w-5 h-5 rounded-md bg-zinc-900 text-white dark:bg-white dark:text-[#09090b] flex items-center justify-center shadow border border-white/20 dark:border-black/20';
        editedBadge.innerHTML =
          '<svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/></svg>';
        card.appendChild(editedBadge);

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
          'w-full h-full flex flex-col items-center justify-center text-zinc-500 group-hover:text-zinc-900 dark:text-zinc-500 dark:group-hover:text-zinc-200 transition-colors p-1';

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

      const numBadge = document.createElement('span');
      numBadge.className =
        'absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold leading-none ' +
        (isSwapSource || isEditingThis
          ? 'bg-zinc-950 text-white dark:bg-white dark:text-[#09090b] shadow'
          : 'bg-black/80 text-white border border-white/15');
      numBadge.textContent = isSwapSource ? `#${i + 1} ✓` : `#${i + 1}`;
      card.appendChild(numBadge);

      slotsGrid.appendChild(card);
    }
  }

  function triggerReplaceSlotImage(index) {
    if (typeof index !== 'number' || index < 0 || index >= TOTAL_SLOTS) return;
    state.pendingSingleSlot = index;
    singleInput.value = '';
    singleInput.click();
  }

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

  function handleSlotAction(index) {
    if (state.swapMode) {
      if (state.swapSourceIndex === null) {
        state.swapSourceIndex = index;
        updateCountersAndUI();
      } else if (state.swapSourceIndex === index) {
        state.swapSourceIndex = null;
        updateCountersAndUI();
      } else {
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

    if (state.slots[index] && typeof slotEditHandler === 'function') {
      slotEditHandler(index);
      return;
    }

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

    if (loaded.length === TOTAL_SLOTS) {
      for (let i = 0; i < TOTAL_SLOTS; i++) {
        revokeSlotUrl(state.slots[i]);
        state.slots[i] = loaded[i];
      }
    } else {
      let cursor = 0;
      for (let i = 0; i < TOTAL_SLOTS && cursor < loaded.length; i++) {
        if (!state.slots[i]) {
          state.slots[i] = loaded[cursor++];
        }
      }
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
  // 8. AÇÕES DOS CONTROLES (TÍTULO, FAIXA BRANCA/PRETA, AJUSTES)
  // =========================================================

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

  clearAllBtn.addEventListener('click', () => {
    const hasAny = state.slots.some(Boolean);
    if (!hasAny) {
      applyBannerTheme(state.defaultBannerTheme);
      showToast(translate('toast.alreadyEmpty'));
      return;
    }
    state.slots.forEach(revokeSlotUrl);
    state.slots = Array(TOTAL_SLOTS).fill(null);
    state.swapSourceIndex = null;
    applyBannerTheme(state.defaultBannerTheme, { silent: true });
    updateCountersAndUI();
    showToast(translate('toast.allCleared'));
  });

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

  swapModeBtn.addEventListener('click', () => {
    state.swapMode = !state.swapMode;
    state.swapSourceIndex = null;
    updateCountersAndUI();
  });

  function setTitle(newTitle) {
    state.title = String(newTitle || '');
    if (titleInput && titleInput.value !== state.title) {
      titleInput.value = state.title;
    }
    renderCanvas(false);
    notifyStudioStateChanged();
  }

  titleInput.addEventListener('input', (e) => {
    state.title = e.target.value;
    renderCanvas(false);
    notifyStudioStateChanged();
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.getAttribute('data-preset') || '';
      setTitle(preset);
      showToast(translate('toast.titleApplied'));
    });
  });

  toggleFineBtn.addEventListener('click', () => {
    const isHidden = finePanel.classList.toggle('hidden');
    fineChevron.classList.toggle('rotate-180', !isHidden);
    toggleFineBtn.setAttribute('aria-expanded', String(!isHidden));
  });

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
    notifyStudioStateChanged();
  });

  // Seletor Rápido A/B: Faixa Branca (#FFFFFF / #000000) vs Faixa Preta (#000000 / #FFFFFF)
  function applyBannerTheme(theme, options = {}) {
    state.bannerTheme = theme === 'black' ? 'black' : 'white';
    const isWhite = state.bannerTheme === 'white';

    const inactiveClass =
      'py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-2 bg-zinc-100 text-zinc-700 border-zinc-300 hover:border-zinc-400 dark:bg-[#16161a] dark:text-zinc-300 dark:border-[#27272a] dark:hover:border-[#3f3f46]';

    if (themeWhiteBtn && themeBlackBtn) {
      themeWhiteBtn.setAttribute('aria-pressed', String(isWhite));
      themeBlackBtn.setAttribute('aria-pressed', String(!isWhite));

      if (isWhite) {
        themeWhiteBtn.className =
          'py-2.5 px-3 rounded-xl text-xs font-extrabold border-2 transition-all flex items-center justify-center gap-2 bg-white text-zinc-950 border-zinc-900 dark:border-white shadow-sm';
        themeBlackBtn.className = inactiveClass;
      } else {
        themeWhiteBtn.className = inactiveClass;
        themeBlackBtn.className =
          'py-2.5 px-3 rounded-xl text-xs font-extrabold border-2 transition-all flex items-center justify-center gap-2 bg-zinc-950 text-white border-zinc-950 dark:bg-[#09090b] dark:text-white dark:border-white shadow-sm';
      }
    }

    renderCanvas(false);
    if (!options.silent) {
      notifyStudioStateChanged();
    }
  }

  function setDefaultBannerTheme(theme, { applyNow = false } = {}) {
    state.defaultBannerTheme = theme === 'black' ? 'black' : 'white';
    if (applyNow) {
      applyBannerTheme(state.defaultBannerTheme);
    } else {
      notifyStudioStateChanged();
    }
  }

  themeWhiteBtn.addEventListener('click', () => applyBannerTheme('white'));
  themeBlackBtn.addEventListener('click', () => applyBannerTheme('black'));

  fontScaleRange.addEventListener('input', (e) => {
    state.fontScale = Number(e.target.value);
    fontScaleVal.textContent = `${state.fontScale}%`;
    renderCanvas(false);
    notifyStudioStateChanged();
  });

  bannerHeightRange.addEventListener('input', (e) => {
    state.bannerHeight = Number(e.target.value);
    bannerHeightVal.textContent = `${state.bannerHeight}px`;
    renderCanvas(false);
    notifyStudioStateChanged();
  });

  gapRange.addEventListener('input', (e) => {
    state.gap = Number(e.target.value);
    gapVal.textContent = `${state.gap}px`;
    renderCanvas(false);
    notifyStudioStateChanged();
  });

  function setShowYtBadge(show) {
    state.showYtBadge = Boolean(show);
    if (ytBadgeToggle && ytBadgeKnob) {
      ytBadgeToggle.setAttribute('aria-checked', String(state.showYtBadge));
      if (state.showYtBadge) {
        ytBadgeToggle.classList.remove('bg-zinc-300', 'dark:bg-zinc-700');
        ytBadgeToggle.classList.add('bg-emerald-500');
        ytBadgeKnob.classList.remove('translate-x-0');
        ytBadgeKnob.classList.add('translate-x-5');
      } else {
        ytBadgeToggle.classList.remove('bg-emerald-500');
        ytBadgeToggle.classList.add('bg-zinc-300', 'dark:bg-zinc-700');
        ytBadgeKnob.classList.remove('translate-x-5');
        ytBadgeKnob.classList.add('translate-x-0');
      }
    }
    if (ytDurationBadge) {
      ytDurationBadge.classList.toggle('hidden', !state.showYtBadge);
    }
    notifyStudioStateChanged();
  }

  function setJpgQuality(pct) {
    state.jpgQuality = Math.round(clampNumber(pct, 70, 98, 92));
    notifyStudioStateChanged();
  }

  ytBadgeToggle.addEventListener('click', () => {
    setShowYtBadge(!state.showYtBadge);
  });

  // =========================================================
  // 9. EXPORTAÇÃO / DOWNLOAD DIRETO (1280x720) + ATALHOS PC
  // =========================================================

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

  function exportThumbnail(format) {
    try {
      if (rafRenderId !== null) {
        cancelAnimationFrame(rafRenderId);
        rafRenderId = null;
      }
      const filledCount = state.slots.filter(Boolean).length;
      const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
      const qualityRatio =
        format === 'jpg'
          ? clampNumber(state.jpgQuality, 70, 98, 92) / 100
          : undefined;
      const filename = buildFilename(format);

      renderCanvas(true);

      const finishExport = (blob) => {
        renderCanvas(false);

        if (!blob) {
          const dataUrl = canvas.toDataURL(mime, qualityRatio);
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
        canvas.toBlob(finishExport, mime, qualityRatio);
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

  // Atalhos globais de teclado no PC: Ctrl+S / Cmd+S (Baixar PNG) e Escape (Fechar modais / Editor / Modo Troca)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      exportThumbnail('png');
      return;
    }

    if (e.key === 'Escape') {
      // 0. Se houver um <dialog> nativo aberto (Rascunhos / Preferências), o navegador lida nativamente
      if (document.querySelector('dialog[open]')) {
        return;
      }

      // 1. Modal informativo do rodapé PC
      if (state.activeInfoModalKey) {
        e.preventDefault();
        closeInfoModal();
        return;
      }

      // 2. Se o modal de visualização individual da Biblioteca estiver aberto, library.js trata
      const previewModal = document.getElementById('coverPreviewModal');
      if (previewModal && !previewModal.classList.contains('hidden')) {
        return;
      }

      // 3. Se o Editor de Capa estiver aberto, fecha e volta aos controles do Estúdio
      const editorModal = document.getElementById('coverEditorModal');
      if (
        editorModal &&
        !editorModal.classList.contains('hidden') &&
        typeof editorCloseHandler === 'function'
      ) {
        e.preventDefault();
        editorCloseHandler();
        return;
      }

      // 4. Se o Modo Trocar Posição estiver ativo, desativa
      if (state.swapMode) {
        e.preventDefault();
        state.swapMode = false;
        state.swapSourceIndex = null;
        updateCountersAndUI();
      }
    }
  });

  // =========================================================
  // 9.5 SERIALIZAÇÃO E RESTAURAÇÃO DE RASCUNHOS (drafts.js)
  // =========================================================

  function generateMiniPreviewDataUrl(width = 384, height = 216, quality = 0.82) {
    try {
      const mini = document.createElement('canvas');
      mini.width = width;
      mini.height = height;
      const mCtx = mini.getContext('2d');
      if (!mCtx) return '';

      renderCanvas(true);
      mCtx.imageSmoothingEnabled = true;
      mCtx.imageSmoothingQuality = 'high';
      mCtx.drawImage(canvas, 0, 0, width, height);
      renderCanvas(false);

      const url = mini.toDataURL('image/jpeg', quality);
      mini.width = 1;
      mini.height = 1;
      return url;
    } catch (_) {
      renderCanvas(false);
      return '';
    }
  }

  function serializeImageToBlobOrDataUrl(img) {
    return new Promise((resolve) => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          resolve({ blob: null, dataUrl: '' });
          return;
        }
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const oCtx = off.getContext('2d');
        if (!oCtx) {
          resolve({ blob: null, dataUrl: '' });
          return;
        }
        oCtx.drawImage(img, 0, 0, w, h);
        const fallbackDataUrl = () => {
          try {
            const dUrl = off.toDataURL('image/jpeg', 0.92);
            off.width = 1;
            off.height = 1;
            resolve({ blob: null, dataUrl: dUrl });
          } catch (_) {
            off.width = 1;
            off.height = 1;
            resolve({ blob: null, dataUrl: '' });
          }
        };

        if (typeof off.toBlob === 'function') {
          off.toBlob(
            (blob) => {
              if (blob) {
                off.width = 1;
                off.height = 1;
                resolve({ blob, dataUrl: '' });
              } else {
                fallbackDataUrl();
              }
            },
            'image/jpeg',
            0.92
          );
        } else {
          fallbackDataUrl();
        }
      } catch (_) {
        resolve({ blob: null, dataUrl: '' });
      }
    });
  }

  async function exportProjectForDraft() {
    const miniPreview = generateMiniPreviewDataUrl(384, 216, 0.82);

    const serializedSlots = await Promise.all(
      state.slots.map(async (slot) => {
        if (!slot || !slot.img) return null;
        const adjustments = sanitizeAdjustments(slot.adjustments);

        // 1. Capa da Biblioteca: guarda caminho relativo e metadados leves
        if (slot.source === 'library' && slot.libraryId) {
          return {
            occupied: true,
            source: 'library',
            libraryId: slot.libraryId,
            file: ensureRelativeAssetPath(slot.filePath || slot.src, ''),
            name: slot.name || '',
            adjustments,
          };
        }

        // 2. Upload do dispositivo: guarda Blob puro (com fallback automático) + ajustes não-destrutivos
        if (slot.blob instanceof Blob) {
          try {
            const buffer = await slot.blob.arrayBuffer();
            const pureBlob = new Blob([buffer], {
              type: slot.blob.type || 'image/png',
            });
            return {
              occupied: true,
              source: 'upload',
              libraryId: null,
              name: slot.name || '',
              blob: pureBlob,
              adjustments,
            };
          } catch (_) {
            // Segue para fallback via canvas
          }
        }

        if (slot.dataUrl) {
          return {
            occupied: true,
            source: 'upload',
            libraryId: null,
            name: slot.name || '',
            dataUrl: slot.dataUrl,
            adjustments,
          };
        }

        const fallback = await serializeImageToBlobOrDataUrl(slot.img);
        return {
          occupied: true,
          source: 'upload',
          libraryId: null,
          name: slot.name || '',
          blob: fallback.blob || undefined,
          dataUrl: fallback.dataUrl || undefined,
          adjustments,
        };
      })
    );

    return {
      title: state.title,
      bannerTheme: state.bannerTheme,
      fontFamily: state.fontFamily,
      fontScale: state.fontScale,
      bannerHeight: state.bannerHeight,
      gap: state.gap,
      miniPreview,
      filledCount: serializedSlots.filter(Boolean).length,
      slots: serializedSlots,
    };
  }

  async function loadProjectFromDraft(draftRecord) {
    if (!draftRecord || typeof draftRecord !== 'object') return false;

    if (typeof editorCloseHandler === 'function') {
      editorCloseHandler();
    }
    state.swapMode = false;
    state.swapSourceIndex = null;

    // Restaura tipografia, altura da faixa, divisória, título e cor da faixa
    const validFonts = ['Anton', 'Oswald', 'Bebas Neue', 'Montserrat', 'Impact'];
    if (draftRecord.fontFamily && validFonts.includes(draftRecord.fontFamily)) {
      state.fontFamily = draftRecord.fontFamily;
      if (fontSelect) fontSelect.value = state.fontFamily;
    }

    state.fontScale = Math.round(
      clampNumber(draftRecord.fontScale, 60, 115, 95)
    );
    if (fontScaleRange) fontScaleRange.value = String(state.fontScale);
    if (fontScaleVal) fontScaleVal.textContent = `${state.fontScale}%`;

    state.bannerHeight = Math.round(
      clampNumber(draftRecord.bannerHeight, 110, 200, 148)
    );
    if (bannerHeightRange) bannerHeightRange.value = String(state.bannerHeight);
    if (bannerHeightVal) bannerHeightVal.textContent = `${state.bannerHeight}px`;

    state.gap = Math.round(clampNumber(draftRecord.gap, 0, 10, 4));
    if (gapRange) gapRange.value = String(state.gap);
    if (gapVal) gapVal.textContent = `${state.gap}px`;

    state.title = String(draftRecord.title || '');
    if (titleInput) titleInput.value = state.title;

    applyBannerTheme(draftRecord.bannerTheme === 'black' ? 'black' : 'white', {
      silent: true,
    });

    const rawSlots = Array.isArray(draftRecord.slots) ? draftRecord.slots : [];
    const loadedSlots = await Promise.all(
      Array.from({ length: TOTAL_SLOTS }, async (_, i) => {
        const s = rawSlots[i];
        if (!s || !s.occupied) return null;

        try {
          let restored = null;
          if (s.source === 'library' && s.file) {
            restored = await loadImageFromUrl(s.file, {
              name: s.name || '',
              libraryId: s.libraryId || null,
            });
          } else if (s.blob instanceof Blob) {
            restored = await loadImageFromFile(s.blob, s.name || '');
          } else if (s.dataUrl) {
            restored = await loadImageFromDataUrl(s.dataUrl, s.name || '');
          }

          if (restored) {
            restored.adjustments = sanitizeAdjustments(s.adjustments);
          }
          return restored;
        } catch (err) {
          console.warn(`Não foi possível restaurar slot #${i + 1} do rascunho:`, err);
          return null;
        }
      })
    );

    state.slots.forEach(revokeSlotUrl);
    state.slots = loadedSlots;

    updateCountersAndUI();
    notifyStudioStateChanged();
    return true;
  }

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

  function onStudioStateChange(listener) {
    if (typeof listener !== 'function') return () => {};
    studioStateListeners.push(listener);
    return () => {
      const idx = studioStateListeners.indexOf(listener);
      if (idx !== -1) {
        studioStateListeners.splice(idx, 1);
      }
    };
  }

  function onSocialLinksChange(listener) {
    if (typeof listener !== 'function') return () => {};
    socialLinksListeners.push(listener);
    return () => {
      const idx = socialLinksListeners.indexOf(listener);
      if (idx !== -1) {
        socialLinksListeners.splice(idx, 1);
      }
    };
  }

  function onPwaInstallStateChange(listener) {
    if (typeof listener !== 'function') return () => {};
    pwaStateListeners.push(listener);
    return () => {
      const idx = pwaStateListeners.indexOf(listener);
      if (idx !== -1) {
        pwaStateListeners.splice(idx, 1);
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

  function setEditorCloseHandler(fn) {
    editorCloseHandler = typeof fn === 'function' ? fn : null;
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
    // API Fases 1 a 5A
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
    setEditorCloseHandler,
    setActiveEditorSlot,
    navigateTo,
    getActiveView: () => state.activeView,
    exportThumbnail,

    // API Fase 5B (Kit YouTube, Rascunhos IndexedDB e Preferências)
    getUiTheme: () => state.uiTheme,
    setUiTheme: (theme, persist = true) => applyUiTheme(theme, persist),
    getTitle: () => state.title,
    setTitle,
    getBannerTheme: () => state.bannerTheme,
    setBannerTheme: (theme) => applyBannerTheme(theme),
    getDefaultBannerTheme: () => state.defaultBannerTheme,
    setDefaultBannerTheme,
    getShowYtBadge: () => state.showYtBadge,
    setShowYtBadge,
    getJpgQuality: () => state.jpgQuality,
    setJpgQuality,
    onStudioStateChange,
    getBaseConfigSocialLinks,
    getEffectiveSocialLinks,
    setSocialLinksOverride,
    onSocialLinksChange,
    getPwaInstallState,
    triggerPwaInstall,
    openInfoModal,
    onPwaInstallStateChange,
    generateMiniPreviewDataUrl,
    exportProjectForDraft,
    loadProjectFromDraft,
  };

  // =========================================================
  // 11. INICIALIZAÇÃO (I18N, TEMA, SIDEBAR, ASSETS E FONTES)
  // =========================================================
  if (window.zeroI18n) {
    window.zeroI18n.init();
    window.zeroI18n.onChange(() => {
      updateThemeToggleA11y();
      updateSidebarToggleA11y();
      syncNavigationUI();
      updateCountersAndUI();
      if (state.activeInfoModalKey) {
        renderInfoModalContent(state.activeInfoModalKey);
      }
    });
  }

  applyUiTheme(detectSavedTheme(), false);
  applySidebarCollapsed(detectSavedSidebarCollapsed(), false);
  syncNavigationUI();
  initUiAssetsAndSocial();
  applyBannerTheme(state.bannerTheme, { silent: true });
  updateCountersAndUI();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderCanvas(false);
    });
  }
})();
