(() => {
  const STORAGE_KEY = 'zero_lang';

  const translations = {
    pt: {
      'meta.title': 'zERO Thumb Maker — Montador 1280×720',

      // Cabeçalho
      'header.subtitle': 'Grade 5×2 automática • Saída exata 1280×720',
      'header.coversCount': '{count} / 10 capas',
      'header.themeToLight': 'Mudar para modo claro',
      'header.themeToDark': 'Mudar para modo escuro',

      // Seção 1: Preview Ao Vivo e Download
      'preview.title': 'Preview Ao Vivo (1280×720)',
      'preview.hintNormal': 'Toque em um espaço vazio para carregar, numa capa para editar ou arraste 10 fotos',
      'preview.hintSwap': 'Modo Trocar Posição ativo: toque em duas capas no preview ou abaixo',
      'preview.dragDrop': 'Solte suas capas aqui para preencher a grade',
      'preview.emptySlotCanvas': '+ Capa',
      'preview.downloadPng': 'Baixar Thumb PNG (1280×720)',
      'preview.downloadJpg': 'Baixar JPG (Leve < 2MB)',

      // Seção 2: Upload em Lote, Biblioteca de Capas e Título Central
      'upload.title': '1. Carregar Capas',
      'upload.formats': 'JPG, PNG, WEBP',
      'upload.tabDevice': 'Upload do Dispositivo',
      'upload.tabLibrary': 'Biblioteca de Capas',
      'upload.batchBtn': 'Selecionar até 10 capas de uma vez',
      'upload.help': 'As imagens se ajustam automaticamente sem distorcer. No PC, você também pode arrastar as 10 fotos direto para cima do preview.',
      'upload.shuffle': 'Embaralhar',
      'upload.clearAll': 'Limpar todas',

      // Biblioteca de Capas (Fase 2)
      'library.availableCountAria': '{count} capas disponíveis na biblioteca',
      'library.searchPlaceholder': 'Buscar Phonk pelo nome...',
      'library.searchAria': 'Buscar capa de Phonk pelo nome',
      'library.clearSearchAria': 'Limpar busca',
      'library.fillEmpty': 'Completar vazios',
      'library.fillEmptyTitle': 'Preencher espaços vazios com capas aleatórias deste filtro',
      'library.categoriesAria': 'Filtrar capas por categoria',
      'library.categoryAll': 'Todas',
      'library.categoryGeneral': 'Geral',
      'library.cardAddAria': 'Adicionar capa {name} na grade',
      'library.cardRemoveAria': 'Remover capa {name} do espaço #{n}',
      'library.cardDownloadAria': 'Visualizar e baixar capa {name}',
      'library.cardDownloadTitle': 'Visualizar e baixar {name} (PNG / JPG)',
      'library.slotBadgeTitle': 'Selecionada no espaço #{n} (toque para remover)',
      'library.modalDialogAria': 'Visualizar e baixar capa',
      'library.modalCloseAria': 'Fechar visualização da capa',
      'library.modalInSlotBadge': 'Na grade #{n}',
      'library.modalFormatHint': 'Compatível com galeria Android/iOS, CapCut, Avee Player e PicsArt.',
      'library.modalDownloadPng': 'Baixar PNG',
      'library.modalDownloadJpg': 'Baixar JPG',
      'library.modalAddToThumb': 'Adicionar à Thumb',
      'library.modalRemoveFromThumb': 'Remover da Thumb',
      'library.loading': 'Carregando biblioteca de capas...',
      'library.errorTitle': 'Não foi possível carregar o catálogo de capas.',
      'library.errorHint': 'Verifique sua conexão ou abra o projeto via servidor local (HTTP/HTTPS).',
      'library.retryBtn': 'Tentar novamente',
      'library.emptyCatalog': 'Nenhuma capa cadastrada na biblioteca ainda.',
      'library.emptySearch': 'Nenhuma capa encontrada para a busca ou categoria atual.',
      'library.resetFiltersBtn': 'Limpar filtros',

      'banner.title': '2. Título da Faixa Central',
      'banner.autoFit': 'Auto-ajuste ativo',
      'banner.placeholder': 'Digite o título da thumb...',
      'banner.presetsLabel': 'Presets rápidos do canal zERO:',

      // Seção 3: Gerenciador dos 10 Espaços
      'slots.title': '3. Gerenciar os 10 Espaços',
      'slots.descNormal': 'Toque em um espaço vazio para carregar ou em uma capa ocupada para editar.',
      'slots.descSwapPickFirst': 'Toque na 1ª capa e depois na 2ª capa para trocar as duas de lugar.',
      'slots.descSwapPickSecond': 'Agora toque no espaço de destino para inverter com a capa #{n}.',
      'slots.openEditorBtn': 'Editar capas',
      'slots.openEditorTitle': 'Abrir editor de imagem das capas carregadas',
      'slots.swapBtn': 'Trocar posição',
      'slots.swapActive': 'Modo Troca: ATIVO',
      'slots.swapWith': 'Trocar #{n} com...',
      'slots.coverAlt': 'Capa #{n}',
      'slots.editCoverTitle': 'Toque para editar a capa #{n}',
      'slots.editedBadgeTitle': 'Ajustes personalizados aplicados',
      'slots.removeTitle': 'Remover capa #{n}',
      'slots.emptyLabel': 'Capa',

      // Editor de Capa Não-Destrutivo (Fase 3)
      'editor.dialogAria': 'Editor de imagem da capa',
      'editor.title': 'Editar Capa #{n}',
      'editor.closeAria': 'Fechar editor',
      'editor.doneBtn': 'Concluir',
      'editor.quickSlotsLabel': 'Capas ocupadas:',
      'editor.quickSlotAria': 'Editar capa #{n}',
      'editor.statusOriginal': 'Original',
      'editor.statusEdited': 'Editada',
      'editor.previewBadge': 'Espaço #{n}',
      'editor.phonkBoostBtn': 'Phonk Boost',
      'editor.phonkBoostDesc': '1-clique: +contraste, cor vibrante e nitidez',
      'editor.sectionColor': 'Cor e Nitidez',
      'editor.sectionCrop': 'Enquadramento (Zoom e Posição)',
      'editor.brightness': 'Brilho',
      'editor.contrast': 'Contraste',
      'editor.saturation': 'Saturação',
      'editor.sharpness': 'Nitidez',
      'editor.zoom': 'Zoom',
      'editor.offsetX': 'Posição Horizontal X',
      'editor.offsetY': 'Posição Vertical Y',
      'editor.applyColorAllBtn': 'Aplicar cor em todas',
      'editor.applyColorAllTitle': 'Copia Brilho, Contraste, Saturação e Nitidez para todas as capas ocupadas',
      'editor.resetBtn': 'Resetar capa',
      'editor.replaceBtn': 'Trocar imagem',
      'editor.removeBtn': 'Remover capa',
      'editor.downloadCoverBtn': 'Baixar esta capa (PNG)',
      'editor.downloadCoverTitle': 'Exportar esta capa individual em PNG já com os ajustes aplicados',

      // Seção 4: Ajustes Finos
      'fine.title': '4. Ajustes Finos',
      'fine.subtitle': 'Fonte, altura da faixa, divisórias, tema e selo 12:00',
      'fine.fontLabel': 'Fonte do Título',
      'fine.fontAnton': 'Anton (Padrão Condensada)',
      'fine.bannerThemeLabel': 'Tema da Faixa Central',
      'fine.themeWhite': 'Branca + Preto',
      'fine.themeBlack': 'Preta + Branco',
      'fine.fontSize': 'Tamanho da fonte',
      'fine.bannerHeight': 'Altura da faixa',
      'fine.divider': 'Divisória preta',
      'fine.ytBadgeTitle': 'Simular selo de tempo do YouTube (12:00)',
      'fine.ytBadgeDesc': 'Apenas guia visual no preview para checar a capa #10 (não aparece na imagem baixada).',

      // Rodapé
      'footer.tagline': 'zERO Thumb Maker • Processamento 100% local no navegador',
      'footer.langLabel': 'Idioma:',
      'footer.switchPt': 'Português (Brasil)',
      'footer.switchEn': 'Inglês (English)',

      // Toasts / Avisos
      'toast.ready': 'Pronto!',
      'toast.slotCleared': 'Espaço #{n} limpo',
      'toast.positionsSwapped': 'Posições #{a} e #{b} trocadas!',
      'toast.noValidImage': 'Nenhuma imagem válida encontrada.',
      'toast.cannotOpenImages': 'Não foi possível abrir as imagens selecionadas.',
      'toast.loadedSingle': '1 capa carregada com sucesso!',
      'toast.loadedMultiple': '{n} capas carregadas com sucesso!',
      'toast.coverUpdated': 'Capa #{n} atualizada!',
      'toast.loadError': 'Erro ao carregar essa imagem.',
      'toast.shuffleMin': 'Adicione pelo menos 2 capas para embaralhar.',
      'toast.shuffled': 'Ordem das capas embaralhada!',
      'toast.alreadyEmpty': 'A grade já está vazia.',
      'toast.allCleared': 'Todas as 10 capas foram removidas.',
      'toast.titleApplied': 'Título aplicado!',
      'toast.downloadIncompleteNote': ' — {filled}/10 capas',
      'toast.downloaded': 'Thumb {format} baixada{size}{warn}!',
      'toast.exportError': 'Erro ao gerar o arquivo. Tente novamente.',
      'toast.libraryAddedSlot': 'Capa adicionada no espaço #{n}!',
      'toast.libraryRemovedSlot': 'Capa removida do espaço #{n}',
      'toast.gridFull': 'Os 10 espaços já estão cheios! Remova uma capa antes.',
      'toast.noAvailableToFill': 'Não há capas novas neste filtro para completar os espaços vazios.',
      'toast.libraryFilledSingle': '1 capa adicionada da biblioteca!',
      'toast.libraryFilledMultiple': '{n} capas adicionadas da biblioteca!',
      'toast.noCoversToEdit': 'Carregue pelo menos 1 capa para abrir o editor.',
      'toast.phonkBoostApplied': 'Preset Phonk Boost aplicado na capa #{n}!',
      'toast.colorAppliedAll': 'Cor e nitidez aplicadas em {n} capas!',
      'toast.colorApplyNeedMore': 'Adicione pelo menos 2 capas na grade para copiar a cor.',
      'toast.coverReset': 'Ajustes da capa #{n} restaurados ao padrão!',
      'toast.coverDownloaded': 'Capa "{name}" baixada em {format}!',
      'toast.editorCoverDownloaded': 'Capa #{n} ajustada baixada em PNG!',
      'toast.coverDownloadError': 'Não foi possível baixar esta capa. Tente novamente.',
    },

    en: {
      'meta.title': 'zERO Thumb Maker — 1280×720 Builder',

      // Header
      'header.subtitle': 'Automatic 5×2 grid • Exact 1280×720 output',
      'header.coversCount': '{count} / 10 covers',
      'header.themeToLight': 'Switch to light mode',
      'header.themeToDark': 'Switch to dark mode',

      // Section 1: Live Preview & Download
      'preview.title': 'Live Preview (1280×720)',
      'preview.hintNormal': 'Tap an empty slot to upload, a cover to edit, or drag 10 photos',
      'preview.hintSwap': 'Swap Mode active: tap two covers in the preview or below',
      'preview.dragDrop': 'Drop your covers here to fill the grid',
      'preview.emptySlotCanvas': '+ Cover',
      'preview.downloadPng': 'Download PNG Thumb (1280×720)',
      'preview.downloadJpg': 'Download JPG (Light < 2MB)',

      // Section 2: Batch Upload, Cover Library & Center Banner Title
      'upload.title': '1. Upload Covers',
      'upload.formats': 'JPG, PNG, WEBP',
      'upload.tabDevice': 'Device Upload',
      'upload.tabLibrary': 'Cover Library',
      'upload.batchBtn': 'Select up to 10 covers at once',
      'upload.help': 'Images auto-fit without distortion. On desktop, you can also drag all 10 photos directly onto the preview.',
      'upload.shuffle': 'Shuffle',
      'upload.clearAll': 'Clear all',

      // Cover Library (Phase 2)
      'library.availableCountAria': '{count} covers available in library',
      'library.searchPlaceholder': 'Search Phonk by name...',
      'library.searchAria': 'Search Phonk cover by name',
      'library.clearSearchAria': 'Clear search',
      'library.fillEmpty': 'Fill empty',
      'library.fillEmptyTitle': 'Fill empty slots with random covers from current filter',
      'library.categoriesAria': 'Filter covers by category',
      'library.categoryAll': 'All',
      'library.categoryGeneral': 'General',
      'library.cardAddAria': 'Add cover {name} to grid',
      'library.cardRemoveAria': 'Remove cover {name} from slot #{n}',
      'library.cardDownloadAria': 'Preview and download cover {name}',
      'library.cardDownloadTitle': 'Preview and download {name} (PNG / JPG)',
      'library.slotBadgeTitle': 'Selected in slot #{n} (tap to remove)',
      'library.modalDialogAria': 'Preview and download cover',
      'library.modalCloseAria': 'Close cover preview',
      'library.modalInSlotBadge': 'In grid #{n}',
      'library.modalFormatHint': 'Compatible with Android/iOS gallery, CapCut, Avee Player, and PicsArt.',
      'library.modalDownloadPng': 'Download PNG',
      'library.modalDownloadJpg': 'Download JPG',
      'library.modalAddToThumb': 'Add to Thumb',
      'library.modalRemoveFromThumb': 'Remove from Thumb',
      'library.loading': 'Loading cover library...',
      'library.errorTitle': 'Could not load the cover catalog.',
      'library.errorHint': 'Check your connection or open the project via a local server (HTTP/HTTPS).',
      'library.retryBtn': 'Try again',
      'library.emptyCatalog': 'No covers registered in the library yet.',
      'library.emptySearch': 'No covers match the current search or category.',
      'library.resetFiltersBtn': 'Clear filters',

      'banner.title': '2. Center Banner Title',
      'banner.autoFit': 'Auto-fit active',
      'banner.placeholder': 'Enter thumbnail title...',
      'banner.presetsLabel': 'zERO channel quick presets:',

      // Section 3: Manage 10 Slots
      'slots.title': '3. Manage the 10 Slots',
      'slots.descNormal': 'Tap an empty slot to upload or an occupied cover to edit.',
      'slots.descSwapPickFirst': 'Tap the 1st cover and then the 2nd cover to swap their positions.',
      'slots.descSwapPickSecond': 'Now tap the destination slot to swap with cover #{n}.',
      'slots.openEditorBtn': 'Edit covers',
      'slots.openEditorTitle': 'Open image editor for uploaded covers',
      'slots.swapBtn': 'Swap position',
      'slots.swapActive': 'Swap Mode: ON',
      'slots.swapWith': 'Swap #{n} with...',
      'slots.coverAlt': 'Cover #{n}',
      'slots.editCoverTitle': 'Tap to edit cover #{n}',
      'slots.editedBadgeTitle': 'Custom adjustments applied',
      'slots.removeTitle': 'Remove cover #{n}',
      'slots.emptyLabel': 'Cover',

      // Non-Destructive Cover Editor (Phase 3)
      'editor.dialogAria': 'Cover image editor',
      'editor.title': 'Edit Cover #{n}',
      'editor.closeAria': 'Close editor',
      'editor.doneBtn': 'Done',
      'editor.quickSlotsLabel': 'Occupied covers:',
      'editor.quickSlotAria': 'Edit cover #{n}',
      'editor.statusOriginal': 'Original',
      'editor.statusEdited': 'Edited',
      'editor.previewBadge': 'Slot #{n}',
      'editor.phonkBoostBtn': 'Phonk Boost',
      'editor.phonkBoostDesc': '1-click: +contrast, vibrant color & sharpness',
      'editor.sectionColor': 'Color & Sharpness',
      'editor.sectionCrop': 'Framing (Zoom & Position)',
      'editor.brightness': 'Brightness',
      'editor.contrast': 'Contrast',
      'editor.saturation': 'Saturation',
      'editor.sharpness': 'Sharpness',
      'editor.zoom': 'Zoom',
      'editor.offsetX': 'Horizontal Position X',
      'editor.offsetY': 'Vertical Position Y',
      'editor.applyColorAllBtn': 'Apply color to all',
      'editor.applyColorAllTitle': 'Copies Brightness, Contrast, Saturation, and Sharpness to all occupied covers',
      'editor.resetBtn': 'Reset cover',
      'editor.replaceBtn': 'Replace image',
      'editor.removeBtn': 'Remove cover',
      'editor.downloadCoverBtn': 'Download this cover (PNG)',
      'editor.downloadCoverTitle': 'Export this individual cover as PNG with current adjustments applied',

      // Section 4: Fine Tuning
      'fine.title': '4. Fine Tuning',
      'fine.subtitle': 'Font, banner height, dividers, theme, and 12:00 badge',
      'fine.fontLabel': 'Title Font',
      'fine.fontAnton': 'Anton (Default Condensed)',
      'fine.bannerThemeLabel': 'Center Banner Theme',
      'fine.themeWhite': 'White + Black',
      'fine.themeBlack': 'Black + White',
      'fine.fontSize': 'Font size',
      'fine.bannerHeight': 'Banner height',
      'fine.divider': 'Black divider',
      'fine.ytBadgeTitle': 'Simulate YouTube duration badge (12:00)',
      'fine.ytBadgeDesc': 'Visual guide only in preview to check cover #10 (never included in downloaded image).',

      // Footer
      'footer.tagline': 'zERO Thumb Maker • 100% local browser processing',
      'footer.langLabel': 'Language:',
      'footer.switchPt': 'Portuguese (PT-BR)',
      'footer.switchEn': 'English (EN)',

      // Toasts / Notices
      'toast.ready': 'Ready!',
      'toast.slotCleared': 'Slot #{n} cleared',
      'toast.positionsSwapped': 'Positions #{a} and #{b} swapped!',
      'toast.noValidImage': 'No valid image found.',
      'toast.cannotOpenImages': 'Could not open the selected images.',
      'toast.loadedSingle': '1 cover uploaded successfully!',
      'toast.loadedMultiple': '{n} covers uploaded successfully!',
      'toast.coverUpdated': 'Cover #{n} updated!',
      'toast.loadError': 'Error loading this image.',
      'toast.shuffleMin': 'Add at least 2 covers to shuffle.',
      'toast.shuffled': 'Cover order shuffled!',
      'toast.alreadyEmpty': 'The grid is already empty.',
      'toast.allCleared': 'All 10 covers have been removed.',
      'toast.titleApplied': 'Title applied!',
      'toast.downloadIncompleteNote': ' — {filled}/10 covers',
      'toast.downloaded': '{format} thumb downloaded{size}{warn}!',
      'toast.exportError': 'Error generating file. Please try again.',
      'toast.libraryAddedSlot': 'Cover added to slot #{n}!',
      'toast.libraryRemovedSlot': 'Cover removed from slot #{n}',
      'toast.gridFull': 'All 10 slots are already full! Remove a cover first.',
      'toast.noAvailableToFill': 'No new covers in this filter to fill the empty slots.',
      'toast.libraryFilledSingle': '1 cover added from library!',
      'toast.libraryFilledMultiple': '{n} covers added from library!',
      'toast.noCoversToEdit': 'Upload at least 1 cover to open the editor.',
      'toast.phonkBoostApplied': 'Phonk Boost preset applied to cover #{n}!',
      'toast.colorAppliedAll': 'Color and sharpness applied to {n} covers!',
      'toast.colorApplyNeedMore': 'Add at least 2 covers to the grid to copy color settings.',
      'toast.coverReset': 'Cover #{n} adjustments reset to default!',
      'toast.coverDownloaded': 'Cover "{name}" downloaded as {format}!',
      'toast.editorCoverDownloaded': 'Adjusted cover #{n} downloaded as PNG!',
      'toast.coverDownloadError': 'Could not download this cover. Please try again.',
    },
  };

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'pt' || saved === 'en') {
        return saved;
      }
    } catch (_) {
      // Ignora bloqueio de localStorage em modo restrito
    }

    const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    return browserLang.startsWith('pt') ? 'pt' : 'en';
  }

  let currentLang = detectInitialLang();
  const listeners = [];

  /**
   * Traduz uma chave com interpolação opcional de variáveis {chave}
   */
  function t(key, params = {}) {
    const dict = translations[currentLang] || translations.pt;
    let str = dict[key] !== undefined ? dict[key] : (translations.pt[key] || key);

    if (params && typeof params === 'object') {
      Object.keys(params).forEach((paramKey) => {
        str = str.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(params[paramKey]));
      });
    }
    return str;
  }

  /**
   * Atualiza todos os elementos estáticos marcados com data-i18n*
   */
  function applyTranslations() {
    document.documentElement.lang = currentLang === 'pt' ? 'pt-BR' : 'en';
    document.title = t('meta.title');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) el.setAttribute('title', t(key));
    });

    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria-label');
      if (key) el.setAttribute('aria-label', t(key));
    });

    updateLangButtonsUI();
  }

  function updateLangButtonsUI() {
    const ptBtn = document.getElementById('langPtBtn');
    const enBtn = document.getElementById('langEnBtn');
    if (!ptBtn || !enBtn) return;

    const activeClass =
      'px-2.5 py-1 rounded-md text-xs font-bold bg-white text-zinc-900 shadow-sm dark:bg-[#252534] dark:text-white transition-all';
    const inactiveClass =
      'px-2.5 py-1 rounded-md text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-all';

    const isPt = currentLang === 'pt';
    ptBtn.className = isPt ? activeClass : inactiveClass;
    enBtn.className = !isPt ? activeClass : inactiveClass;
    ptBtn.setAttribute('aria-pressed', String(isPt));
    enBtn.setAttribute('aria-pressed', String(!isPt));
  }

  function setLang(lang) {
    if (lang !== 'pt' && lang !== 'en') return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // Ignora bloqueio de localStorage
    }
    applyTranslations();
    listeners.forEach((fn) => {
      try {
        fn(currentLang);
      } catch (err) {
        console.error('Erro em listener de idioma:', err);
      }
    });
  }

  function getLang() {
    return currentLang;
  }

  function onChange(fn) {
    if (typeof fn === 'function') {
      listeners.push(fn);
    }
  }

  function bindFooterButtons() {
    const ptBtn = document.getElementById('langPtBtn');
    const enBtn = document.getElementById('langEnBtn');

    if (ptBtn) {
      ptBtn.addEventListener('click', () => setLang('pt'));
    }
    if (enBtn) {
      enBtn.addEventListener('click', () => setLang('en'));
    }
  }

  // Expõe função global t('chave') e controlador i18n
  window.t = t;
  window.zeroI18n = {
    t,
    getLang,
    setLang,
    applyTranslations,
    onChange,
    init() {
      bindFooterButtons();
      applyTranslations();
    },
  };
})();
