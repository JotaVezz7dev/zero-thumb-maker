(() => {
  // =========================================================
  // EDITOR DE IMAGEM NÃO-DESTRUTIVO POR CAPA (FASE 3 & 5A — zERO Thumb Maker)
  // Desktop (lg:): Integrado diretamente na Coluna Direita do Estúdio
  // Mobile (<1024px): Painel modal inferior confortável para toque
  // =========================================================
  const PHONK_BOOST_PRESET = Object.freeze({
    brightness: 104,
    contrast: 118,
    saturation: 125,
    sharpness: 35,
  });

  const translate = (key, params) =>
    typeof window.t === 'function' ? window.t(key, params) : key;

  const app = window.ZeroThumbApp;
  if (!app) {
    console.error('ZeroThumbApp bridge unavailable for editor.js');
    return;
  }

  // Referências do DOM
  const modalEl = document.getElementById('coverEditorModal');
  const backdropEl = document.getElementById('editorBackdrop');
  const studioControlsPaneEl = document.getElementById('studioControlsPane');
  const studioRightColEl = document.getElementById('studioRightCol');

  const backBtn = document.getElementById('editorBackBtn');
  const closeBtn = document.getElementById('editorCloseBtn');
  const doneBtn = document.getElementById('editorDoneBtn');

  const titleEl = document.getElementById('editorTitle');
  const statusBadgeEl = document.getElementById('editorStatusBadge');
  const coverNameEl = document.getElementById('editorCoverName');
  const quickSlotsListEl = document.getElementById('editorQuickSlotsList');

  const miniCanvas = document.getElementById('editorMiniCanvas');
  const previewSlotBadgeEl = document.getElementById('editorPreviewSlotBadge');

  const phonkBoostBtn = document.getElementById('editorPhonkBoostBtn');
  const replaceBtn = document.getElementById('editorReplaceBtn');
  const removeBtn = document.getElementById('editorRemoveBtn');
  const downloadCoverBtn = document.getElementById('editorDownloadCoverBtn');
  const applyColorAllBtn = document.getElementById('editorApplyColorAllBtn');
  const resetBtn = document.getElementById('editorResetBtn');

  const brightnessRange = document.getElementById('editorBrightnessRange');
  const brightnessVal = document.getElementById('editorBrightnessVal');
  const contrastRange = document.getElementById('editorContrastRange');
  const contrastVal = document.getElementById('editorContrastVal');
  const saturationRange = document.getElementById('editorSaturationRange');
  const saturationVal = document.getElementById('editorSaturationVal');
  const sharpnessRange = document.getElementById('editorSharpnessRange');
  const sharpnessVal = document.getElementById('editorSharpnessVal');
  const zoomRange = document.getElementById('editorZoomRange');
  const zoomVal = document.getElementById('editorZoomVal');
  const offsetXRange = document.getElementById('editorOffsetXRange');
  const offsetXVal = document.getElementById('editorOffsetXVal');
  const offsetYRange = document.getElementById('editorOffsetYRange');
  const offsetYVal = document.getElementById('editorOffsetYVal');

  if (!modalEl || !miniCanvas) {
    return;
  }

  const desktopMediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)')
      : null;

  const editorState = {
    isOpen: false,
    slotIndex: null,
    miniRafId: null,
    isExportingCover: false,
  };

  function isDesktopViewport() {
    return desktopMediaQuery ? desktopMediaQuery.matches : window.innerWidth >= 1024;
  }

  function syncModalAriaAndScrollLock() {
    if (!editorState.isOpen) return;

    if (isDesktopViewport()) {
      modalEl.removeAttribute('aria-modal');
      const previewModal = document.getElementById('coverPreviewModal');
      const infoModal = document.getElementById('infoModal');
      const anyBlockingModal =
        (previewModal && !previewModal.classList.contains('hidden')) ||
        (infoModal && !infoModal.classList.contains('hidden'));
      if (!anyBlockingModal) {
        document.body.classList.remove('overflow-hidden');
      }
    } else {
      modalEl.setAttribute('aria-modal', 'true');
      document.body.classList.add('overflow-hidden', 'lg:overflow-auto');
    }
  }

  if (desktopMediaQuery && typeof desktopMediaQuery.addEventListener === 'function') {
    desktopMediaQuery.addEventListener('change', syncModalAriaAndScrollLock);
  }

  // =========================================================
  // 1. FORMATAÇÃO DE VALORES E SINCRONIZAÇÃO DE CONTROLES
  // =========================================================

  function formatZoomLabel(zoom) {
    const z = Number(zoom) || 1;
    const roundedHundredths = Math.round(z * 100);
    return roundedHundredths % 10 === 0 ? `${z.toFixed(1)}x` : `${z.toFixed(2)}x`;
  }

  function formatSignedPercent(val) {
    const n = Math.round(Number(val) || 0);
    if (n > 0) return `+${n}%`;
    return `${n}%`;
  }

  function updateStatusBadge(adjustments) {
    if (!statusBadgeEl) return;
    const isOrig = app.isDefaultAdjustments(adjustments);
    statusBadgeEl.textContent = translate(
      isOrig ? 'editor.statusOriginal' : 'editor.statusEdited'
    );
    statusBadgeEl.className = isOrig
      ? 'px-2 py-0.5 rounded-full text-[10px] font-bold leading-none bg-zinc-200 text-zinc-700 dark:bg-[#27272a] dark:text-zinc-300 shrink-0'
      : 'px-2 py-0.5 rounded-full text-[10px] font-extrabold leading-none bg-zinc-900 text-white dark:bg-white dark:text-[#09090b] shrink-0';
  }

  function syncSlidersUI(adj) {
    if (!adj) return;

    brightnessRange.value = String(adj.brightness);
    brightnessVal.textContent = `${adj.brightness}%`;

    contrastRange.value = String(adj.contrast);
    contrastVal.textContent = `${adj.contrast}%`;

    saturationRange.value = String(adj.saturation);
    saturationVal.textContent = `${adj.saturation}%`;

    sharpnessRange.value = String(adj.sharpness);
    sharpnessVal.textContent = `${adj.sharpness}%`;

    zoomRange.value = String(adj.zoom);
    zoomVal.textContent = formatZoomLabel(adj.zoom);

    offsetXRange.value = String(adj.offsetX);
    offsetXVal.textContent = formatSignedPercent(adj.offsetX);

    offsetYRange.value = String(adj.offsetY);
    offsetYVal.textContent = formatSignedPercent(adj.offsetY);

    updateStatusBadge(adj);
  }

  function scheduleMiniPreview() {
    if (editorState.miniRafId !== null) return;
    editorState.miniRafId = requestAnimationFrame(() => {
      editorState.miniRafId = null;
      if (editorState.isOpen && editorState.slotIndex !== null) {
        app.renderSlotPreview(editorState.slotIndex, miniCanvas);
      }
    });
  }

  function renderMiniPreviewImmediate() {
    if (editorState.miniRafId !== null) {
      cancelAnimationFrame(editorState.miniRafId);
      editorState.miniRafId = null;
    }
    if (editorState.slotIndex !== null) {
      app.renderSlotPreview(editorState.slotIndex, miniCanvas);
    }
  }

  // =========================================================
  // 2. BARRA RÁPIDA DE SLOTS OCUPADOS (#1 a #10) E CABEÇALHO
  // =========================================================

  function renderQuickSlotsBar(snapshot) {
    if (!quickSlotsListEl) return;
    const slots = snapshot || app.getSlotsSnapshot();
    quickSlotsListEl.innerHTML = '';

    for (const slot of slots) {
      if (!slot || !slot.occupied) continue;
      const isCurrent = slot.index === editorState.slotIndex;
      const slotNumber = slot.index + 1;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(isCurrent));
      btn.setAttribute(
        'aria-label',
        translate('editor.quickSlotAria', { n: slotNumber })
      );
      btn.title = slot.name
        ? `#${slotNumber} — ${slot.name}`
        : translate('editor.quickSlotAria', { n: slotNumber });

      btn.className = isCurrent
        ? 'px-2.5 py-1 rounded-lg text-xs font-extrabold bg-zinc-900 text-white border border-zinc-900 dark:bg-white dark:text-[#09090b] dark:border-white shadow-sm transition-all shrink-0 flex items-center gap-1'
        : 'px-2.5 py-1 rounded-lg text-xs font-bold bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 hover:border-zinc-500 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:text-zinc-200 dark:border-[#27272a] dark:hover:border-[#3f3f46] transition-all shrink-0 flex items-center gap-1';

      const textSpan = document.createElement('span');
      textSpan.textContent = `#${slotNumber}`;
      btn.appendChild(textSpan);

      if (slot.isEdited) {
        const dot = document.createElement('span');
        dot.className = isCurrent
          ? 'w-1.5 h-1.5 rounded-full bg-emerald-400 dark:bg-emerald-600'
          : 'w-1.5 h-1.5 rounded-full bg-emerald-500';
        btn.appendChild(dot);
      }

      btn.addEventListener('click', () => {
        if (editorState.slotIndex === slot.index) return;
        openEditorForSlot(slot.index);
      });

      quickSlotsListEl.appendChild(btn);
    }
  }

  function refreshHeaderAndSlotInfo(slotData) {
    if (!slotData) return;
    const slotNumber = slotData.index + 1;
    if (titleEl) {
      titleEl.textContent = translate('editor.title', { n: slotNumber });
    }
    if (previewSlotBadgeEl) {
      previewSlotBadgeEl.textContent = translate('editor.previewBadge', {
        n: slotNumber,
      });
    }
    if (coverNameEl) {
      coverNameEl.textContent =
        slotData.name || translate('slots.coverAlt', { n: slotNumber });
    }
  }

  // =========================================================
  // 3. ABRIR / FECHAR / TROCAR SLOT DO EDITOR
  // =========================================================

  function openEditorForSlot(index) {
    const slotData = app.getSlotData(index);
    if (!slotData || !slotData.occupied) {
      return;
    }

    if (
      typeof app.getActiveView === 'function' &&
      typeof app.navigateTo === 'function' &&
      app.getActiveView() !== 'studio'
    ) {
      app.navigateTo('studio');
    }

    editorState.slotIndex = index;
    editorState.isOpen = true;

    app.setActiveEditorSlot(index);
    refreshHeaderAndSlotInfo(slotData);
    syncSlidersUI(slotData.adjustments);
    renderQuickSlotsBar();

    // No Desktop (lg:), oculta os cartões de controle para exibir o Editor integrado na Coluna Direita
    if (studioControlsPaneEl) {
      studioControlsPaneEl.classList.add('lg:hidden');
    }

    modalEl.classList.remove('hidden');
    syncModalAriaAndScrollLock();

    if (studioRightColEl && isDesktopViewport()) {
      studioRightColEl.scrollTop = 0;
    }

    renderMiniPreviewImmediate();
  }

  function closeEditor() {
    if (!editorState.isOpen) return;
    editorState.isOpen = false;
    editorState.slotIndex = null;

    if (editorState.miniRafId !== null) {
      cancelAnimationFrame(editorState.miniRafId);
      editorState.miniRafId = null;
    }

    modalEl.classList.add('hidden');
    if (studioControlsPaneEl) {
      studioControlsPaneEl.classList.remove('lg:hidden');
    }

    const previewModal = document.getElementById('coverPreviewModal');
    const infoModal = document.getElementById('infoModal');
    const anyBlockingModal =
      (previewModal && !previewModal.classList.contains('hidden')) ||
      (infoModal && !infoModal.classList.contains('hidden'));

    if (!anyBlockingModal) {
      document.body.classList.remove('overflow-hidden', 'lg:overflow-auto');
    } else {
      document.body.classList.remove('lg:overflow-auto');
    }

    app.setActiveEditorSlot(null);
  }

  app.setSlotEditHandler((index) => {
    openEditorForSlot(index);
  });

  if (typeof app.setEditorCloseHandler === 'function') {
    app.setEditorCloseHandler(closeEditor);
  }

  // =========================================================
  // 4. EVENTOS DOS 7 SLIDERS (TEMPO REAL + COMMIT NO CHANGE)
  // =========================================================

  const sliderConfigs = [
    {
      el: brightnessRange,
      key: 'brightness',
      defaultVal: 100,
      parse: (v) => Math.round(Number(v)),
    },
    {
      el: contrastRange,
      key: 'contrast',
      defaultVal: 100,
      parse: (v) => Math.round(Number(v)),
    },
    {
      el: saturationRange,
      key: 'saturation',
      defaultVal: 100,
      parse: (v) => Math.round(Number(v)),
    },
    {
      el: sharpnessRange,
      key: 'sharpness',
      defaultVal: 0,
      parse: (v) => Math.round(Number(v)),
    },
    {
      el: zoomRange,
      key: 'zoom',
      defaultVal: 1,
      parse: (v) => Math.round(Number(v) * 100) / 100,
    },
    {
      el: offsetXRange,
      key: 'offsetX',
      defaultVal: 0,
      parse: (v) => Math.round(Number(v)),
    },
    {
      el: offsetYRange,
      key: 'offsetY',
      defaultVal: 0,
      parse: (v) => Math.round(Number(v)),
    },
  ];

  sliderConfigs.forEach(({ el, key, defaultVal, parse }) => {
    if (!el) return;

    el.addEventListener('input', (e) => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const val = parse(e.target.value);
      const updated = app.updateSlotAdjustments(
        editorState.slotIndex,
        { [key]: val },
        { immediate: false, commit: false }
      );
      if (updated) {
        syncSlidersUI(updated);
        scheduleMiniPreview();
      }
    });

    el.addEventListener('change', (e) => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const val = parse(e.target.value);
      const updated = app.updateSlotAdjustments(
        editorState.slotIndex,
        { [key]: val },
        { immediate: true, commit: true }
      );
      if (updated) {
        syncSlidersUI(updated);
        renderMiniPreviewImmediate();
        renderQuickSlotsBar();
      }
    });

    el.addEventListener('dblclick', () => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const updated = app.updateSlotAdjustments(
        editorState.slotIndex,
        { [key]: defaultVal },
        { immediate: true, commit: true }
      );
      if (updated) {
        syncSlidersUI(updated);
        renderMiniPreviewImmediate();
        renderQuickSlotsBar();
      }
    });
  });

  // =========================================================
  // 5. PRESET PHONK BOOST, COR EM TODAS, RESET, TROCAR E REMOVER
  // =========================================================

  if (phonkBoostBtn) {
    phonkBoostBtn.addEventListener('click', () => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const updated = app.updateSlotAdjustments(
        editorState.slotIndex,
        PHONK_BOOST_PRESET,
        { immediate: true, commit: true }
      );
      if (updated) {
        syncSlidersUI(updated);
        renderMiniPreviewImmediate();
        renderQuickSlotsBar();
        app.showToast(
          translate('toast.phonkBoostApplied', { n: editorState.slotIndex + 1 })
        );
      }
    });
  }

  if (applyColorAllBtn) {
    applyColorAllBtn.addEventListener('click', () => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const result = app.applyColorAdjustmentsToAll(editorState.slotIndex);
      renderQuickSlotsBar();
      if (result.totalOccupied < 2) {
        app.showToast(translate('toast.colorApplyNeedMore'));
      } else {
        app.showToast(
          translate('toast.colorAppliedAll', { n: result.totalOccupied })
        );
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const updated = app.resetSlotAdjustments(editorState.slotIndex);
      if (updated) {
        syncSlidersUI(updated);
        renderMiniPreviewImmediate();
        renderQuickSlotsBar();
        app.showToast(
          translate('toast.coverReset', { n: editorState.slotIndex + 1 })
        );
      }
    });
  }

  if (replaceBtn) {
    replaceBtn.addEventListener('click', () => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      app.triggerReplaceSlotImage(editorState.slotIndex);
    });
  }

  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const targetIdx = editorState.slotIndex;
      closeEditor();
      app.clearSlot(targetIdx);
    });
  }

  function buildEditorCoverFilename(rawName, slotNumber) {
    const slug = String(rawName || '')
      .replace(/\.[a-z0-9]{2,5}$/i, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64);

    return `${slug || `capa-${slotNumber}`}.png`;
  }

  function downloadPngFromCanvas(exportCanvas, filename) {
    return new Promise((resolve, reject) => {
      const fallbackWithDataUrl = () => {
        try {
          const dataUrl = exportCanvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          resolve();
        } catch (err) {
          reject(err);
        }
      };

      if (typeof exportCanvas.toBlob === 'function') {
        try {
          exportCanvas.toBlob((blob) => {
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
              resolve();
            } catch (_) {
              fallbackWithDataUrl();
            }
          }, 'image/png');
        } catch (_) {
          fallbackWithDataUrl();
        }
      } else {
        fallbackWithDataUrl();
      }
    });
  }

  if (downloadCoverBtn) {
    downloadCoverBtn.addEventListener('click', async () => {
      if (
        !editorState.isOpen ||
        editorState.slotIndex === null ||
        editorState.isExportingCover
      ) {
        return;
      }

      const targetIdx = editorState.slotIndex;
      const slotData = app.getSlotData(targetIdx);
      if (
        !slotData ||
        !slotData.occupied ||
        typeof app.renderSlotHighResCanvas !== 'function'
      ) {
        return;
      }

      editorState.isExportingCover = true;
      downloadCoverBtn.disabled = true;
      downloadCoverBtn.classList.add('opacity-60', 'pointer-events-none');

      let exportCanvas = null;
      try {
        exportCanvas = app.renderSlotHighResCanvas(targetIdx);
        if (!exportCanvas) {
          throw new Error('Failed to render adjusted cover canvas');
        }

        const filename = buildEditorCoverFilename(slotData.name, targetIdx + 1);
        await downloadPngFromCanvas(exportCanvas, filename);
        app.showToast(
          translate('toast.editorCoverDownloaded', { n: targetIdx + 1 })
        );
      } catch (err) {
        console.error('Erro ao baixar capa ajustada do editor:', err);
        app.showToast(translate('toast.coverDownloadError'));
      } finally {
        if (exportCanvas) {
          exportCanvas.width = 1;
          exportCanvas.height = 1;
        }
        editorState.isExportingCover = false;
        downloadCoverBtn.disabled = false;
        downloadCoverBtn.classList.remove('opacity-60', 'pointer-events-none');
      }
    });
  }

  // Botões de voltar/fechar/concluir e backdrop mobile
  if (backBtn) backBtn.addEventListener('click', closeEditor);
  if (closeBtn) closeBtn.addEventListener('click', closeEditor);
  if (doneBtn) doneBtn.addEventListener('click', closeEditor);
  if (backdropEl) backdropEl.addEventListener('click', closeEditor);

  // =========================================================
  // 6. REAÇÃO A MUDANÇAS DA GRADE E TROCA INSTANTÂNEA DE IDIOMA
  // =========================================================

  app.onSlotsChange((snapshot) => {
    if (!editorState.isOpen || editorState.slotIndex === null) return;

    if (typeof app.isSwapMode === 'function' && app.isSwapMode()) {
      closeEditor();
      return;
    }

    const activeData = snapshot[editorState.slotIndex];
    if (!activeData || !activeData.occupied) {
      closeEditor();
      return;
    }

    refreshHeaderAndSlotInfo(activeData);
    syncSlidersUI(activeData.adjustments);
    renderQuickSlotsBar(snapshot);
    renderMiniPreviewImmediate();
  });

  if (window.zeroI18n && typeof window.zeroI18n.onChange === 'function') {
    window.zeroI18n.onChange(() => {
      if (!editorState.isOpen || editorState.slotIndex === null) return;
      const slotData = app.getSlotData(editorState.slotIndex);
      if (!slotData || !slotData.occupied) return;
      refreshHeaderAndSlotInfo(slotData);
      updateStatusBadge(slotData.adjustments);
      renderQuickSlotsBar();
    });
  }

  if (window.zeroI18n && typeof window.zeroI18n.applyTranslations === 'function') {
    window.zeroI18n.applyTranslations();
  }
})();
