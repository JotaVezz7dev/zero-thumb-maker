(() => {
  // ============================================================================
  // TELA 4: RASCUNHOS / PROJETOS SALVOS (FASE 5B — ./js/drafts.js)
  // Armazenamento 100% local via IndexedDB ("zero_thumb_maker_db" / "drafts")
  // ============================================================================
  const DB_NAME = 'zero_thumb_maker_db';
  const DB_VERSION = 1;
  const STORE_NAME = 'drafts';

  const translate = (key, params) =>
    typeof window.t === 'function' ? window.t(key, params) : key;

  const app = window.ZeroThumbApp;
  if (!app) {
    console.error('ZeroThumbApp bridge unavailable for drafts.js');
    return;
  }

  // Referências do DOM — Botões de salvar e badges
  const quickSaveStudioBtn = document.getElementById('studioQuickSaveDraftBtn');
  const saveCurrentBtn = document.getElementById('draftsSaveCurrentBtn');
  const emptySaveBtn = document.getElementById('draftsEmptySaveBtn');
  const sidebarDraftsBadge = document.getElementById('sidebarDraftsCountBadge');
  const screenDraftsBadge = document.getElementById('draftsScreenCountBadge');

  // Referências do DOM — Lista / Estado Vazio
  const emptyStateEl = document.getElementById('draftsEmptyState');
  const gridEl = document.getElementById('draftsGrid');

  // Referências do DOM — Dialog Nativo de Salvar / Renomear
  const nameDialogEl = document.getElementById('draftNameDialog');
  const nameDialogTitleEl = document.getElementById('draftNameDialogTitle');
  const nameDialogDescEl = document.getElementById('draftNameDialogDesc');
  const nameFormEl = document.getElementById('draftNameForm');
  const nameInputEl = document.getElementById('draftNameInput');
  const nameCancelBtn = document.getElementById('draftNameCancelBtn');
  const nameConfirmBtn = document.getElementById('draftNameConfirmBtn');

  // Referências do DOM — Dialog Nativo de Confirmação de Exclusão
  const deleteDialogEl = document.getElementById('draftDeleteDialog');
  const deleteDialogDescEl = document.getElementById('draftDeleteDialogDesc');
  const deleteCancelBtn = document.getElementById('draftDeleteCancelBtn');
  const deleteConfirmBtn = document.getElementById('draftDeleteConfirmBtn');

  const draftsState = {
    items: [], // Ordenados do mais recente para o mais antigo (updatedAt desc)
    dialogMode: 'save', // 'save' | 'rename'
    targetDraftId: null,
    pendingDeleteId: null,
    isBusy: false,
  };

  // Fallback em memória caso o navegador bloqueie IndexedDB (ex.: modo restrito extremo)
  let memoryFallbackStore = null;

  // =========================================================
  // 1. CAMADA INDEXEDDB ("zero_thumb_maker_db" -> "drafts")
  // =========================================================

  function openDraftsDb() {
    return new Promise((resolve, reject) => {
      if (memoryFallbackStore) {
        reject(new Error('IndexedDB disabled'));
        return;
      }
      if (!('indexedDB' in window) || !window.indexedDB) {
        memoryFallbackStore = new Map();
        reject(new Error('IndexedDB unsupported'));
        return;
      }

      try {
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            store.createIndex('updatedAt', 'updatedAt', { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          memoryFallbackStore = memoryFallbackStore || new Map();
          reject(req.error || new Error('Failed to open IndexedDB'));
        };
      } catch (err) {
        memoryFallbackStore = memoryFallbackStore || new Map();
        reject(err);
      }
    });
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Blob read failed'));
      reader.readAsDataURL(blob);
    });
  }

  async function convertRecordBlobsToDataUrls(record) {
    const clonedSlots = await Promise.all(
      (record.slots || []).map(async (slot) => {
        if (!slot || !slot.occupied) return null;
        const copy = {
          ...slot,
          adjustments: { ...(slot.adjustments || {}) },
        };
        if (copy.blob instanceof Blob) {
          try {
            copy.dataUrl = await blobToDataUrl(copy.blob);
          } catch (_) {
            // Mantém dataUrl anterior se existir
          }
          delete copy.blob;
        }
        return copy;
      })
    );
    return {
      ...record,
      slots: clonedSlots,
    };
  }

  async function dbGetAllDrafts() {
    try {
      const db = await openDraftsDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = Array.isArray(req.result) ? req.result : [];
          list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
          resolve(list);
        };
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
      });
    } catch (_) {
      if (memoryFallbackStore) {
        return Array.from(memoryFallbackStore.values()).sort(
          (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
        );
      }
      return [];
    }
  }

  function putRecordInDb(db, record) {
    return new Promise((resolve, reject) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(record);
        req.onsuccess = () => resolve(record);
        req.onerror = () => reject(req.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  async function dbSaveDraft(record) {
    try {
      const db = await openDraftsDb();
      try {
        await putRecordInDb(db, record);
        db.close();
        return record;
      } catch (putErr) {
        // Fallback automático caso o motor WebKit não aceite Blob via structured clone
        const safeRecord = await convertRecordBlobsToDataUrls(record);
        await putRecordInDb(db, safeRecord);
        db.close();
        return safeRecord;
      }
    } catch (_) {
      if (memoryFallbackStore) {
        memoryFallbackStore.set(record.id, record);
        return record;
      }
      throw new Error('Unable to save draft');
    }
  }

  async function dbDeleteDraft(id) {
    try {
      const db = await openDraftsDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
      });
    } catch (_) {
      if (memoryFallbackStore) {
        memoryFallbackStore.delete(id);
      }
    }
  }

  // =========================================================
  // 2. BADGES DE CONTAGEM E FORMATAÇÃO DE DATA/HORA
  // =========================================================

  function generateDraftId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return `draft-${window.crypto.randomUUID()}`;
    }
    return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function formatDraftDate(timestamp) {
    const lang =
      window.zeroI18n && typeof window.zeroI18n.getLang === 'function'
        ? window.zeroI18n.getLang()
        : 'pt';
    const locale = lang === 'pt' ? 'pt-BR' : 'en-US';
    try {
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(timestamp || Date.now()));
    } catch (_) {
      return new Date(timestamp || Date.now()).toLocaleString();
    }
  }

  function updateDraftCountBadges() {
    const count = draftsState.items.length;

    if (sidebarDraftsBadge) {
      sidebarDraftsBadge.textContent = String(count);
      const aria = translate('drafts.sidebarCountAria', { count });
      sidebarDraftsBadge.setAttribute('title', aria);
      sidebarDraftsBadge.setAttribute('aria-label', aria);
      sidebarDraftsBadge.classList.toggle('hidden', count === 0);
    }

    if (screenDraftsBadge) {
      if (count === 0) {
        screenDraftsBadge.textContent = translate('drafts.countZero');
      } else if (count === 1) {
        screenDraftsBadge.textContent = translate('drafts.countSingle');
      } else {
        screenDraftsBadge.textContent = translate('drafts.countMultiple', {
          count,
        });
      }
    }
  }

  // =========================================================
  // 3. RENDERIZAÇÃO DA GRADE DE CARDS DE RASCUNHOS
  // =========================================================

  function countDraftOccupiedSlots(draft) {
    if (!draft || !Array.isArray(draft.slots)) return 0;
    return draft.slots.filter((s) => s && s.occupied).length;
  }

  function renderDraftsList() {
    updateDraftCountBadges();
    if (!gridEl || !emptyStateEl) return;

    if (draftsState.items.length === 0) {
      gridEl.classList.add('hidden');
      gridEl.innerHTML = '';
      emptyStateEl.classList.remove('hidden');
      return;
    }

    emptyStateEl.classList.add('hidden');
    gridEl.classList.remove('hidden');
    gridEl.innerHTML = '';

    for (const draft of draftsState.items) {
      const card = document.createElement('article');
      card.className =
        'group bg-white dark:bg-[#111114] border border-zinc-200 dark:border-[#27272a] hover:border-zinc-400 dark:hover:border-[#3f3f46] rounded-2xl overflow-hidden shadow-sm transition-all flex flex-col';

      // Mini Preview 16:9 (384×216 JPEG)
      const previewWrap = document.createElement('div');
      previewWrap.className =
        'relative w-full aspect-video bg-black border-b border-zinc-200 dark:border-[#27272a] overflow-hidden cursor-pointer';
      previewWrap.addEventListener('click', () => handleOpenDraftInStudio(draft));

      if (draft.miniPreview) {
        const img = document.createElement('img');
        img.src = draft.miniPreview;
        img.alt = draft.name || translate('drafts.defaultName');
        img.loading = 'lazy';
        img.className =
          'w-full h-full object-cover block transition-transform duration-200 group-hover:scale-[1.02]';
        previewWrap.appendChild(img);
      }

      // Badges sobre a mini preview (Capas X/10 + Cor da Faixa)
      const badgesRow = document.createElement('div');
      badgesRow.className =
        'pointer-events-none absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5';

      const occupiedCount = countDraftOccupiedSlots(draft);
      const coversPill = document.createElement('span');
      coversPill.className =
        'px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-black/80 text-white border border-white/15 backdrop-blur-[2px] shadow';
      coversPill.textContent = translate('drafts.cardCoversBadge', {
        count: occupiedCount,
      });

      const isBlackBanner = draft.bannerTheme === 'black';
      const bannerPill = document.createElement('span');
      bannerPill.className = isBlackBanner
        ? 'px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-zinc-950/90 text-white border border-white/25 shadow'
        : 'px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-white/95 text-zinc-950 border border-black/20 shadow';
      bannerPill.textContent = translate(
        isBlackBanner ? 'drafts.cardBlackBanner' : 'drafts.cardWhiteBanner'
      );

      badgesRow.appendChild(coversPill);
      badgesRow.appendChild(bannerPill);
      previewWrap.appendChild(badgesRow);
      card.appendChild(previewWrap);

      // Corpo do Card (Nome, Título da faixa e Data/Hora)
      const body = document.createElement('div');
      body.className = 'p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-3.5';

      const metaBox = document.createElement('div');
      metaBox.className = 'space-y-1 min-w-0';

      const titleH3 = document.createElement('h3');
      titleH3.className =
        'text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white leading-snug line-clamp-1 break-words';
      titleH3.textContent = draft.name || translate('drafts.defaultName');

      const dateP = document.createElement('p');
      dateP.className = 'text-[11px] font-medium text-zinc-500 dark:text-zinc-400';
      dateP.textContent = translate('drafts.cardUpdated', {
        date: formatDraftDate(draft.updatedAt),
      });

      metaBox.appendChild(titleH3);
      metaBox.appendChild(dateP);

      // Botões de ação do Card
      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'space-y-2';

      // Botão Principal: Abrir no Estúdio
      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className =
        'w-full py-2.5 px-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-[#09090b] text-xs font-extrabold transition-all active:scale-[0.99] flex items-center justify-center gap-1.5 shadow-sm';
      openBtn.innerHTML =
        '<svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" stroke-width="2.3" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>';
      const openSpan = document.createElement('span');
      openSpan.textContent = translate('drafts.openBtn');
      openBtn.appendChild(openSpan);
      openBtn.addEventListener('click', () => handleOpenDraftInStudio(draft));

      // Linha Secundária: Duplicar | Renomear | Excluir
      const secondaryRow = document.createElement('div');
      secondaryRow.className = 'grid grid-cols-3 gap-1.5';

      const dupBtn = document.createElement('button');
      dupBtn.type = 'button';
      dupBtn.title = translate('drafts.duplicateTitle');
      dupBtn.className =
        'py-2 px-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:border-[#27272a] dark:text-zinc-200 text-[11px] font-bold transition-all active:scale-[0.98] truncate';
      dupBtn.textContent = translate('drafts.duplicateBtn');
      dupBtn.addEventListener('click', () => handleDuplicateDraft(draft));

      const renBtn = document.createElement('button');
      renBtn.type = 'button';
      renBtn.title = translate('drafts.renameTitle');
      renBtn.className =
        'py-2 px-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 border border-zinc-300 text-zinc-800 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:border-[#27272a] dark:text-zinc-200 text-[11px] font-bold transition-all active:scale-[0.98] truncate';
      renBtn.textContent = translate('drafts.renameBtn');
      renBtn.addEventListener('click', () => openRenameDialog(draft));

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.title = translate('drafts.deleteTitle');
      delBtn.className =
        'py-2 px-2 rounded-xl bg-zinc-100 hover:bg-red-50 hover:border-red-300 hover:text-red-700 border border-zinc-300 text-zinc-700 dark:bg-[#16161a] dark:hover:bg-red-950/40 dark:hover:border-red-500/40 dark:hover:text-red-300 dark:border-[#27272a] dark:text-zinc-300 text-[11px] font-bold transition-all active:scale-[0.98] truncate';
      delBtn.textContent = translate('drafts.deleteBtn');
      delBtn.addEventListener('click', () => openDeleteDialog(draft));

      secondaryRow.appendChild(dupBtn);
      secondaryRow.appendChild(renBtn);
      secondaryRow.appendChild(delBtn);

      actionsWrap.appendChild(openBtn);
      actionsWrap.appendChild(secondaryRow);

      body.appendChild(metaBox);
      body.appendChild(actionsWrap);
      card.appendChild(body);

      gridEl.appendChild(card);
    }
  }

  // =========================================================
  // 4. OPERAÇÕES CRUD (SALVAR, ABRIR, DUPLICAR, RENOMEAR, EXCLUIR)
  // =========================================================

  function getSuggestedProjectName() {
    const rawTitle =
      typeof app.getTitle === 'function' ? String(app.getTitle() || '').trim() : '';
    return rawTitle || translate('drafts.defaultName');
  }

  function openSaveDialog() {
    if (!nameDialogEl || !nameInputEl) return;
    draftsState.dialogMode = 'save';
    draftsState.targetDraftId = null;

    if (nameDialogTitleEl) {
      nameDialogTitleEl.textContent = translate('drafts.modalSaveTitle');
    }
    if (nameDialogDescEl) {
      nameDialogDescEl.textContent = translate('drafts.modalSaveDesc');
    }
    if (nameConfirmBtn) {
      nameConfirmBtn.textContent = translate('drafts.modalConfirmSaveBtn');
    }

    nameInputEl.value = getSuggestedProjectName();
    nameDialogEl.showModal();
    requestAnimationFrame(() => {
      nameInputEl.focus();
      nameInputEl.select();
    });
  }

  function openRenameDialog(draft) {
    if (!nameDialogEl || !nameInputEl || !draft) return;
    draftsState.dialogMode = 'rename';
    draftsState.targetDraftId = draft.id;

    if (nameDialogTitleEl) {
      nameDialogTitleEl.textContent = translate('drafts.modalRenameTitle');
    }
    if (nameDialogDescEl) {
      nameDialogDescEl.textContent = translate('drafts.modalRenameDesc');
    }
    if (nameConfirmBtn) {
      nameConfirmBtn.textContent = translate('drafts.modalConfirmRenameBtn');
    }

    nameInputEl.value = draft.name || translate('drafts.defaultName');
    nameDialogEl.showModal();
    requestAnimationFrame(() => {
      nameInputEl.focus();
      nameInputEl.select();
    });
  }

  async function executeSaveNewDraft(projectName) {
    if (draftsState.isBusy) return;
    const cleanName = String(projectName || '').trim();
    if (!cleanName) {
      app.showToast(translate('toast.draftNameRequired'));
      return;
    }

    draftsState.isBusy = true;
    try {
      const snapshot = await app.exportProjectForDraft();
      const record = {
        id: generateDraftId(),
        name: cleanName.slice(0, 90),
        updatedAt: Date.now(),
        miniPreview: snapshot.miniPreview || '',
        title: snapshot.title || '',
        bannerTheme: snapshot.bannerTheme === 'black' ? 'black' : 'white',
        fontFamily: snapshot.fontFamily || 'Anton',
        fontScale: snapshot.fontScale || 95,
        bannerHeight: snapshot.bannerHeight || 148,
        gap: snapshot.gap !== undefined ? snapshot.gap : 4,
        slots: snapshot.slots || [],
      };

      await dbSaveDraft(record);
      draftsState.items = await dbGetAllDrafts();
      renderDraftsList();
      app.showToast(translate('toast.draftSaved', { name: record.name }));
    } catch (err) {
      console.error('Erro ao salvar rascunho:', err);
      app.showToast(translate('toast.draftError'));
    } finally {
      draftsState.isBusy = false;
    }
  }

  async function executeRenameDraft(draftId, newName) {
    if (draftsState.isBusy) return;
    const cleanName = String(newName || '').trim();
    if (!cleanName) {
      app.showToast(translate('toast.draftNameRequired'));
      return;
    }

    const existing = draftsState.items.find((d) => d.id === draftId);
    if (!existing) return;

    draftsState.isBusy = true;
    try {
      const updated = {
        ...existing,
        name: cleanName.slice(0, 90),
        updatedAt: Date.now(),
      };
      await dbSaveDraft(updated);
      draftsState.items = await dbGetAllDrafts();
      renderDraftsList();
      app.showToast(translate('toast.draftRenamed', { name: updated.name }));
    } catch (err) {
      console.error('Erro ao renomear rascunho:', err);
      app.showToast(translate('toast.draftError'));
    } finally {
      draftsState.isBusy = false;
    }
  }

  async function handleDuplicateDraft(draft) {
    if (!draft || draftsState.isBusy) return;
    draftsState.isBusy = true;

    try {
      const clonedSlots = (draft.slots || []).map((slot) => {
        if (!slot || !slot.occupied) return null;
        return {
          ...slot,
          adjustments: { ...(slot.adjustments || {}) },
        };
      });

      const suffix = translate('drafts.copySuffix');
      const dupName = `${draft.name || translate('drafts.defaultName')} ${suffix}`.slice(
        0,
        90
      );

      const copyRecord = {
        ...draft,
        id: generateDraftId(),
        name: dupName,
        updatedAt: Date.now(),
        slots: clonedSlots,
      };

      await dbSaveDraft(copyRecord);
      draftsState.items = await dbGetAllDrafts();
      renderDraftsList();
      app.showToast(translate('toast.draftDuplicated', { name: copyRecord.name }));
    } catch (err) {
      console.error('Erro ao duplicar rascunho:', err);
      app.showToast(translate('toast.draftError'));
    } finally {
      draftsState.isBusy = false;
    }
  }

  async function handleOpenDraftInStudio(draft) {
    if (!draft || draftsState.isBusy) return;
    draftsState.isBusy = true;

    try {
      await app.loadProjectFromDraft(draft);
      app.navigateTo('studio');
      app.showToast(
        translate('toast.draftLoaded', {
          name: draft.name || translate('drafts.defaultName'),
        })
      );
    } catch (err) {
      console.error('Erro ao abrir rascunho no Estúdio:', err);
      app.showToast(translate('toast.loadError'));
    } finally {
      draftsState.isBusy = false;
    }
  }

  function openDeleteDialog(draft) {
    if (!draft || !deleteDialogEl) return;
    draftsState.pendingDeleteId = draft.id;

    if (deleteDialogDescEl) {
      deleteDialogDescEl.textContent = translate('drafts.modalDeleteDesc', {
        name: draft.name || translate('drafts.defaultName'),
      });
    }

    deleteDialogEl.showModal();
  }

  async function executeDeleteDraft() {
    const id = draftsState.pendingDeleteId;
    if (!id || draftsState.isBusy) return;

    draftsState.isBusy = true;
    try {
      await dbDeleteDraft(id);
      draftsState.pendingDeleteId = null;
      draftsState.items = await dbGetAllDrafts();
      renderDraftsList();
      app.showToast(translate('toast.draftDeleted'));
    } catch (err) {
      console.error('Erro ao excluir rascunho:', err);
      app.showToast(translate('toast.draftError'));
    } finally {
      draftsState.isBusy = false;
    }
  }

  // =========================================================
  // 5. BINDINGS DE BOTÕES E DIALOGS NATIVOS
  // =========================================================

  [quickSaveStudioBtn, saveCurrentBtn, emptySaveBtn].forEach((btn) => {
    if (btn) {
      btn.addEventListener('click', openSaveDialog);
    }
  });

  if (nameFormEl) {
    nameFormEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      const typedName = nameInputEl ? nameInputEl.value.trim() : '';
      if (!typedName) {
        app.showToast(translate('toast.draftNameRequired'));
        if (nameInputEl) nameInputEl.focus();
        return;
      }

      if (nameDialogEl) {
        nameDialogEl.close('confirm');
      }

      if (draftsState.dialogMode === 'rename' && draftsState.targetDraftId) {
        await executeRenameDraft(draftsState.targetDraftId, typedName);
      } else {
        await executeSaveNewDraft(typedName);
      }
    });
  }

  if (nameCancelBtn && nameDialogEl) {
    nameCancelBtn.addEventListener('click', () => {
      nameDialogEl.close('cancel');
    });
  }

  if (deleteCancelBtn && deleteDialogEl) {
    deleteCancelBtn.addEventListener('click', () => {
      draftsState.pendingDeleteId = null;
      deleteDialogEl.close('cancel');
    });
  }

  if (deleteConfirmBtn && deleteDialogEl) {
    deleteConfirmBtn.addEventListener('click', async () => {
      deleteDialogEl.close('confirm');
      await executeDeleteDraft();
    });
  }

  // Light dismiss (clique fora) para os dois dialogs de Rascunhos
  [nameDialogEl, deleteDialogEl].forEach((dialogEl) => {
    if (!dialogEl) return;
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialogEl.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    dialogEl.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialogEl.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) {
        dialogEl.close('cancel');
      }
    });
  });

  // Troca instantânea de idioma
  if (window.zeroI18n && typeof window.zeroI18n.onChange === 'function') {
    window.zeroI18n.onChange(() => {
      renderDraftsList();
    });
  }

  // Inicialização assíncrona dos rascunhos salvos
  (async () => {
    draftsState.items = await dbGetAllDrafts();
    renderDraftsList();
  })();
})();
