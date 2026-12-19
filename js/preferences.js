(() => {
  // ============================================================================
  // TELA 5: PREFERÊNCIAS DO ESTÚDIO (FASE 5B — ./js/preferences.js)
  // Salva em localStorage ("zero_thumb_prefs") e aplica em tempo real no app
  // ============================================================================
  const PREFS_STORAGE_KEY = 'zero_thumb_prefs';

  const DEFAULT_PREFS = Object.freeze({
    showYtBadge: true,
    jpgQuality: 92,
    defaultBannerTheme: 'white', // 'white' | 'black'
    youtubeUrl: '',
    discordUrl: '',
    spotifyUrl: '',
  });

  const translate = (key, params) =>
    typeof window.t === 'function' ? window.t(key, params) : key;

  const app = window.ZeroThumbApp;
  if (!app) {
    console.error('ZeroThumbApp bridge unavailable for preferences.js');
    return;
  }

  // Referências do DOM — Card 1: Aparência & Idioma
  const themeDarkBtn = document.getElementById('prefThemeDarkBtn');
  const themeLightBtn = document.getElementById('prefThemeLightBtn');
  const langPtBtn = document.getElementById('prefLangPtBtn');
  const langEnBtn = document.getElementById('prefLangEnBtn');

  // Referências do DOM — Card 2: Estúdio & Exportação
  const ytBadgeToggle = document.getElementById('prefYtBadgeToggle');
  const ytBadgeKnob = document.getElementById('prefYtBadgeKnob');
  const jpgQualityRange = document.getElementById('prefJpgQualityRange');
  const jpgQualityVal = document.getElementById('prefJpgQualityVal');
  const bannerWhiteBtn = document.getElementById('prefBannerWhiteBtn');
  const bannerBlackBtn = document.getElementById('prefBannerBlackBtn');

  // Referências do DOM — Card 3: Links do Canal
  const youtubeInput = document.getElementById('prefYoutubeUrlInput');
  const discordInput = document.getElementById('prefDiscordUrlInput');
  const spotifyInput = document.getElementById('prefSpotifyUrlInput');
  const youtubeStatusEl = document.getElementById('prefYoutubeStatusBadge');
  const discordStatusEl = document.getElementById('prefDiscordStatusBadge');
  const spotifyStatusEl = document.getElementById('prefSpotifyStatusBadge');
  const saveLinksBtn = document.getElementById('prefSaveLinksBtn');

  // Referências do DOM — Card 4: PWA & Restaurar Padrão
  const pwaStatusBadge = document.getElementById('prefPwaStatusBadge');
  const pwaStatusDesc = document.getElementById('prefPwaStatusDesc');
  const pwaInstallBtn = document.getElementById('prefInstallPwaBtn');
  const pwaInstallBtnLabel = document.getElementById('prefInstallPwaBtnLabel');
  const resetPrefsBtn = document.getElementById('prefResetDefaultsBtn');

  // Modal nativo de confirmação para Restaurar Preferências Padrão
  const resetDialogEl = document.getElementById('prefResetDialog');
  const resetCancelBtn = document.getElementById('prefResetCancelBtn');
  const resetConfirmBtn = document.getElementById('prefResetConfirmBtn');

  function clampQuality(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return DEFAULT_PREFS.jpgQuality;
    return Math.round(Math.min(98, Math.max(70, num)));
  }

  function sanitizePrefs(raw = {}) {
    return {
      showYtBadge:
        typeof raw.showYtBadge === 'boolean'
          ? raw.showYtBadge
          : DEFAULT_PREFS.showYtBadge,
      jpgQuality: clampQuality(
        raw.jpgQuality !== undefined ? raw.jpgQuality : DEFAULT_PREFS.jpgQuality
      ),
      defaultBannerTheme:
        raw.defaultBannerTheme === 'black' ? 'black' : 'white',
      youtubeUrl: String(raw.youtubeUrl || '').trim(),
      discordUrl: String(raw.discordUrl || '').trim(),
      spotifyUrl: String(raw.spotifyUrl || '').trim(),
    };
  }

  function loadSavedPrefs() {
    try {
      const rawStr = localStorage.getItem(PREFS_STORAGE_KEY);
      if (!rawStr) return sanitizePrefs(DEFAULT_PREFS);
      const parsed = JSON.parse(rawStr);
      return sanitizePrefs(parsed || {});
    } catch (_) {
      return sanitizePrefs(DEFAULT_PREFS);
    }
  }

  let prefs = loadSavedPrefs();

  function persistPrefs() {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch (_) {
      // Ignora bloqueio de localStorage em modo restrito
    }
  }

  // =========================================================
  // 1. APLICAÇÃO DAS PREFERÊNCIAS NO APP GLOBAL
  // =========================================================

  function applyPrefsToApp({ applyBannerNow = false } = {}) {
    if (typeof app.setShowYtBadge === 'function') {
      app.setShowYtBadge(prefs.showYtBadge);
    }
    if (typeof app.setJpgQuality === 'function') {
      app.setJpgQuality(prefs.jpgQuality);
    }
    if (typeof app.setDefaultBannerTheme === 'function') {
      app.setDefaultBannerTheme(prefs.defaultBannerTheme, {
        applyNow: applyBannerNow,
      });
    }
    if (typeof app.setSocialLinksOverride === 'function') {
      app.setSocialLinksOverride({
        youtubeUrl: prefs.youtubeUrl,
        discordUrl: prefs.discordUrl,
        spotifyUrl: prefs.spotifyUrl,
      });
    }
  }

  // =========================================================
  // 2. SINCRONIZAÇÃO VISUAL DOS 4 CARTÕES DE PREFERÊNCIAS
  // =========================================================

  function getOptionPillClass(isActive) {
    return isActive
      ? 'py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-[#09090b] dark:border-white shadow-sm'
      : 'py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all flex items-center justify-center gap-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-300 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:text-zinc-300 dark:border-[#27272a] dark:hover:border-[#3f3f46]';
  }

  function syncCard1AppearanceUI() {
    const currentTheme =
      typeof app.getUiTheme === 'function' ? app.getUiTheme() : 'dark';
    const isDark = currentTheme === 'dark';

    if (themeDarkBtn && themeLightBtn) {
      themeDarkBtn.className = getOptionPillClass(isDark);
      themeLightBtn.className = getOptionPillClass(!isDark);
      themeDarkBtn.setAttribute('aria-pressed', String(isDark));
      themeLightBtn.setAttribute('aria-pressed', String(!isDark));
    }

    const currentLang =
      window.zeroI18n && typeof window.zeroI18n.getLang === 'function'
        ? window.zeroI18n.getLang()
        : 'pt';
    const isPt = currentLang === 'pt';

    if (langPtBtn && langEnBtn) {
      langPtBtn.className = getOptionPillClass(isPt);
      langEnBtn.className = getOptionPillClass(!isPt);
      langPtBtn.setAttribute('aria-pressed', String(isPt));
      langEnBtn.setAttribute('aria-pressed', String(!isPt));
    }
  }

  function syncCard2StudioUI() {
    const liveShowBadge =
      typeof app.getShowYtBadge === 'function'
        ? app.getShowYtBadge()
        : prefs.showYtBadge;

    if (ytBadgeToggle && ytBadgeKnob) {
      ytBadgeToggle.setAttribute('aria-checked', String(liveShowBadge));
      if (liveShowBadge) {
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

    const liveQuality =
      typeof app.getJpgQuality === 'function'
        ? app.getJpgQuality()
        : prefs.jpgQuality;

    if (jpgQualityRange) {
      jpgQualityRange.value = String(liveQuality);
    }
    if (jpgQualityVal) {
      jpgQualityVal.textContent = `${liveQuality}%`;
    }

    const isWhiteDefault = prefs.defaultBannerTheme !== 'black';
    if (bannerWhiteBtn && bannerBlackBtn) {
      bannerWhiteBtn.setAttribute('aria-pressed', String(isWhiteDefault));
      bannerBlackBtn.setAttribute('aria-pressed', String(!isWhiteDefault));

      const inactiveClass =
        'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all flex items-center justify-center gap-2 bg-zinc-100 text-zinc-700 border-zinc-300 hover:border-zinc-400 dark:bg-[#16161a] dark:text-zinc-300 dark:border-[#27272a] dark:hover:border-[#3f3f46]';

      if (isWhiteDefault) {
        bannerWhiteBtn.className =
          'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 bg-white text-zinc-950 border-zinc-900 dark:border-white shadow-sm';
        bannerBlackBtn.className = inactiveClass;
      } else {
        bannerWhiteBtn.className = inactiveClass;
        bannerBlackBtn.className =
          'py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition-all flex items-center justify-center gap-2 bg-zinc-950 text-white border-zinc-950 dark:bg-[#09090b] dark:text-white dark:border-white shadow-sm';
      }
    }
  }

  function updateLinkStatusBadge(badgeEl, customVal, baseVal) {
    if (!badgeEl) return;
    if (customVal) {
      badgeEl.textContent = translate('prefs.linkStatusCustom');
      badgeEl.className =
        'px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35';
    } else if (baseVal) {
      badgeEl.textContent = translate('prefs.linkStatusDefault');
      badgeEl.className =
        'px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-300 dark:bg-[#16161a] dark:text-zinc-300 dark:border-[#27272a]';
    } else {
      badgeEl.textContent = translate('prefs.linkStatusEmpty');
      badgeEl.className =
        'px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200 dark:bg-[#0b0b0d] dark:text-zinc-500 dark:border-[#27272a]';
    }
  }

  function syncCard3LinksUI({ updateInputs = true } = {}) {
    const baseLinks =
      typeof app.getBaseConfigSocialLinks === 'function'
        ? app.getBaseConfigSocialLinks()
        : { youtubeUrl: '', discordUrl: '', spotifyUrl: '' };

    if (updateInputs) {
      if (youtubeInput) youtubeInput.value = prefs.youtubeUrl;
      if (discordInput) discordInput.value = prefs.discordUrl;
      if (spotifyInput) spotifyInput.value = prefs.spotifyUrl;
    }

    // Se config.js já tiver um link padrão, mostra-o como placeholder amigável quando o campo estiver vazio
    if (youtubeInput) {
      youtubeInput.placeholder =
        baseLinks.youtubeUrl || translate('prefs.youtubePlaceholder');
    }
    if (discordInput) {
      discordInput.placeholder =
        baseLinks.discordUrl || translate('prefs.discordPlaceholder');
    }
    if (spotifyInput) {
      spotifyInput.placeholder =
        baseLinks.spotifyUrl || translate('prefs.spotifyPlaceholder');
    }

    updateLinkStatusBadge(youtubeStatusEl, prefs.youtubeUrl, baseLinks.youtubeUrl);
    updateLinkStatusBadge(discordStatusEl, prefs.discordUrl, baseLinks.discordUrl);
    updateLinkStatusBadge(spotifyStatusEl, prefs.spotifyUrl, baseLinks.spotifyUrl);
  }

  function syncCard4PwaUI() {
    const pwaState =
      typeof app.getPwaInstallState === 'function'
        ? app.getPwaInstallState()
        : { isStandalone: false, canPrompt: false };

    if (pwaState.isStandalone) {
      if (pwaStatusBadge) {
        pwaStatusBadge.textContent = translate('prefs.pwaInstalledBadge');
        pwaStatusBadge.className =
          'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35';
      }
      if (pwaStatusDesc) {
        pwaStatusDesc.textContent = translate('prefs.pwaInstalledDesc');
      }
      if (pwaInstallBtn) {
        pwaInstallBtn.disabled = true;
        pwaInstallBtn.className =
          'w-full sm:w-auto py-2.5 px-4 rounded-xl bg-zinc-200 text-zinc-500 dark:bg-[#16161a] dark:text-zinc-500 border border-zinc-300 dark:border-[#27272a] font-bold text-xs sm:text-sm cursor-not-allowed flex items-center justify-center gap-2';
      }
      if (pwaInstallBtnLabel) {
        pwaInstallBtnLabel.textContent = translate('prefs.pwaInstalledBadge');
      }
    } else if (pwaState.canPrompt) {
      if (pwaStatusBadge) {
        pwaStatusBadge.textContent = translate('prefs.pwaReadyBadge');
        pwaStatusBadge.className =
          'px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/35';
      }
      if (pwaStatusDesc) {
        pwaStatusDesc.textContent = translate('prefs.pwaReadyDesc');
      }
      if (pwaInstallBtn) {
        pwaInstallBtn.disabled = false;
        pwaInstallBtn.className =
          'w-full sm:w-auto py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 dark:hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs sm:text-sm transition-all active:scale-[0.98] shadow-lg shadow-emerald-500/15 flex items-center justify-center gap-2';
      }
      if (pwaInstallBtnLabel) {
        pwaInstallBtnLabel.textContent = translate('prefs.installAppBtn');
      }
    } else {
      if (pwaStatusBadge) {
        pwaStatusBadge.textContent = translate('prefs.pwaManualBadge');
        pwaStatusBadge.className =
          'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-zinc-100 text-zinc-700 border border-zinc-300 dark:bg-[#16161a] dark:text-zinc-300 dark:border-[#27272a]';
      }
      if (pwaStatusDesc) {
        pwaStatusDesc.textContent = translate('prefs.pwaManualDesc');
      }
      if (pwaInstallBtn) {
        pwaInstallBtn.disabled = false;
        pwaInstallBtn.className =
          'w-full sm:w-auto py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-[#09090b] font-extrabold text-xs sm:text-sm transition-all active:scale-[0.98] shadow-sm flex items-center justify-center gap-2';
      }
      if (pwaInstallBtnLabel) {
        pwaInstallBtnLabel.textContent = translate('prefs.installAppBtn');
      }
    }
  }

  function syncAllPreferencesUI(options = {}) {
    syncCard1AppearanceUI();
    syncCard2StudioUI();
    syncCard3LinksUI(options);
    syncCard4PwaUI();
  }

  // =========================================================
  // 3. EVENTOS DE INTERAÇÃO DOS 4 CARTÕES
  // =========================================================

  // Card 1: Tema & Idioma
  if (themeDarkBtn) {
    themeDarkBtn.addEventListener('click', () => {
      if (typeof app.setUiTheme === 'function') {
        app.setUiTheme('dark', true);
      }
      syncCard1AppearanceUI();
    });
  }

  if (themeLightBtn) {
    themeLightBtn.addEventListener('click', () => {
      if (typeof app.setUiTheme === 'function') {
        app.setUiTheme('light', true);
      }
      syncCard1AppearanceUI();
    });
  }

  if (langPtBtn) {
    langPtBtn.addEventListener('click', () => {
      if (window.zeroI18n && typeof window.zeroI18n.setLang === 'function') {
        window.zeroI18n.setLang('pt');
      }
      syncCard1AppearanceUI();
    });
  }

  if (langEnBtn) {
    langEnBtn.addEventListener('click', () => {
      if (window.zeroI18n && typeof window.zeroI18n.setLang === 'function') {
        window.zeroI18n.setLang('en');
      }
      syncCard1AppearanceUI();
    });
  }

  // Card 2: Selo 12:00, Qualidade JPG e Faixa Padrão
  if (ytBadgeToggle) {
    ytBadgeToggle.addEventListener('click', () => {
      prefs.showYtBadge = !prefs.showYtBadge;
      persistPrefs();
      if (typeof app.setShowYtBadge === 'function') {
        app.setShowYtBadge(prefs.showYtBadge);
      }
      syncCard2StudioUI();
    });
  }

  if (jpgQualityRange) {
    jpgQualityRange.addEventListener('input', (e) => {
      prefs.jpgQuality = clampQuality(e.target.value);
      if (jpgQualityVal) {
        jpgQualityVal.textContent = `${prefs.jpgQuality}%`;
      }
      persistPrefs();
      if (typeof app.setJpgQuality === 'function') {
        app.setJpgQuality(prefs.jpgQuality);
      }
    });
  }

  function selectDefaultBannerTheme(theme) {
    prefs.defaultBannerTheme = theme === 'black' ? 'black' : 'white';
    persistPrefs();
    if (typeof app.setDefaultBannerTheme === 'function') {
      app.setDefaultBannerTheme(prefs.defaultBannerTheme, { applyNow: true });
    }
    syncCard2StudioUI();
  }

  if (bannerWhiteBtn) {
    bannerWhiteBtn.addEventListener('click', () =>
      selectDefaultBannerTheme('white')
    );
  }
  if (bannerBlackBtn) {
    bannerBlackBtn.addEventListener('click', () =>
      selectDefaultBannerTheme('black')
    );
  }

  // Card 3: Links do Canal (aplicação imediata no Rodapé e no Kit YouTube)
  function handleLinksInput(showToastFeedback = false) {
    prefs.youtubeUrl = youtubeInput ? youtubeInput.value.trim() : '';
    prefs.discordUrl = discordInput ? discordInput.value.trim() : '';
    prefs.spotifyUrl = spotifyInput ? spotifyInput.value.trim() : '';
    persistPrefs();

    if (typeof app.setSocialLinksOverride === 'function') {
      app.setSocialLinksOverride({
        youtubeUrl: prefs.youtubeUrl,
        discordUrl: prefs.discordUrl,
        spotifyUrl: prefs.spotifyUrl,
      });
    }

    syncCard3LinksUI({ updateInputs: showToastFeedback });

    if (showToastFeedback) {
      app.showToast(translate('toast.linksSaved'));
    }
  }

  [youtubeInput, discordInput, spotifyInput].forEach((inputEl) => {
    if (!inputEl) return;
    inputEl.addEventListener('input', () => handleLinksInput(false));
    inputEl.addEventListener('change', () => handleLinksInput(false));
  });

  if (saveLinksBtn) {
    saveLinksBtn.addEventListener('click', () => handleLinksInput(true));
  }

  // Card 4: Instalar App (PWA) & Restaurar Preferências Padrão
  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener('click', async () => {
      if (typeof app.triggerPwaInstall === 'function') {
        await app.triggerPwaInstall();
        syncCard4PwaUI();
      }
    });
  }

  function executeResetPreferences() {
    prefs = sanitizePrefs(DEFAULT_PREFS);
    try {
      localStorage.removeItem(PREFS_STORAGE_KEY);
    } catch (_) {
      // Ignora erro de localStorage
    }
    if (typeof app.setUiTheme === 'function') {
      app.setUiTheme('dark', true);
    }
    applyPrefsToApp({ applyBannerNow: true });
    syncAllPreferencesUI({ updateInputs: true });
    app.showToast(translate('toast.prefsReset'));
  }

  if (resetPrefsBtn) {
    resetPrefsBtn.addEventListener('click', () => {
      if (resetDialogEl && typeof resetDialogEl.showModal === 'function') {
        resetDialogEl.showModal();
      } else {
        executeResetPreferences();
      }
    });
  }

  if (resetCancelBtn && resetDialogEl) {
    resetCancelBtn.addEventListener('click', () => {
      resetDialogEl.close('cancel');
    });
  }

  if (resetConfirmBtn && resetDialogEl) {
    resetConfirmBtn.addEventListener('click', () => {
      resetDialogEl.close('confirm');
      executeResetPreferences();
    });
  }

  // Fecha o dialog clicando fora (light dismiss seguro)
  if (resetDialogEl) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = resetDialogEl.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    resetDialogEl.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    resetDialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        resetDialogEl.close('cancel');
      }
    });
  }

  // =========================================================
  // 4. LISTENERS DE SINCRONIA COM HEADER, ESTÚDIO, PWA E I18N
  // =========================================================

  if (typeof app.onStudioStateChange === 'function') {
    app.onStudioStateChange((studioState) => {
      // Mantém o toggle "12:00" sincronizado caso alterado em "Ajustes Finos" do Estúdio
      if (
        studioState &&
        typeof studioState.showYtBadge === 'boolean' &&
        studioState.showYtBadge !== prefs.showYtBadge
      ) {
        prefs.showYtBadge = studioState.showYtBadge;
        persistPrefs();
      }
      syncCard1AppearanceUI();
      syncCard2StudioUI();
    });
  }

  if (typeof app.onPwaInstallStateChange === 'function') {
    app.onPwaInstallStateChange(() => {
      syncCard4PwaUI();
    });
  }

  if (window.zeroI18n && typeof window.zeroI18n.onChange === 'function') {
    window.zeroI18n.onChange(() => {
      syncAllPreferencesUI({ updateInputs: false });
    });
  }

  // Inicializa preferências salvas imediatamente ao abrir o app
  applyPrefsToApp({ applyBannerNow: true });
  syncAllPreferencesUI({ updateInputs: true });
})();
