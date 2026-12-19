(() => {
  // ============================================================================
  // TELA 3: KIT YOUTUBE PARA MIXES (FASE 5B — ./js/youtube-kit.js)
  // Sincronização em tempo real com o Estúdio e Preferências
  // ============================================================================
  const TOTAL_SLOTS = 10;

  const translate = (key, params) =>
    typeof window.t === 'function' ? window.t(key, params) : key;

  const app = window.ZeroThumbApp;
  if (!app) {
    console.error('ZeroThumbApp bridge unavailable for youtube-kit.js');
    return;
  }

  // Referências do DOM — Cabeçalho de Sincronia e Controles
  const sourceBannerTextEl = document.getElementById('kitStudioBannerText');
  const sourceCoversBadgeEl = document.getElementById('kitStudioCoversBadge');
  const vibeButtons = document.querySelectorAll('[data-kit-vibe]');
  const avgDurationInput = document.getElementById('kitAvgDurationInput');
  const durationPresetBtns = document.querySelectorAll('[data-kit-duration]');
  const recalcBtn = document.getElementById('kitRecalcTimestampsBtn');
  const syncNamesBtn = document.getElementById('kitSyncNamesBtn');
  const tracklistRowsEl = document.getElementById('kitTracklistRows');

  // Referências do DOM — Bloco 1: Títulos SEO
  const seoVariationsEl = document.getElementById('kitSeoVariationsList');
  const seoSelectedInput = document.getElementById('kitSeoSelectedInput');
  const copyTitleBtn = document.getElementById('kitCopyTitleBtn');

  // Referências do DOM — Bloco 2: Descrição Completa em Inglês
  const descTextarea = document.getElementById('kitDescriptionOutput');
  const copyDescBtn = document.getElementById('kitCopyDescBtn');

  // Referências do DOM — Bloco 3: Aba Comunidade / Enquete
  const pollTextTextarea = document.getElementById('kitPollTextOutput');
  const copyPollTextBtn = document.getElementById('kitCopyPollTextBtn');
  const pollOptionsListEl = document.getElementById('kitPollOptionsList');
  const copyPollAllBtn = document.getElementById('kitCopyPollAllBtn');

  if (!tracklistRowsEl || !descTextarea) {
    return;
  }

  const VIBE_CONFIG = Object.freeze({
    viral: {
      emoji: '🔥',
      introHook:
        'Turn up the volume for the TOP 10 MOST VIRAL Brazilian Phonk & Funk tracks taking over TikTok, Reels, and Shorts right now! Pure bass, clean transitions, and nonstop energy.',
      pollHook: 'goes the hardest right now',
      hashtags:
        '#phonk #brazilianfunk #funk #viralphonk #tiktokphonk #phonkmix #montagem #funkbrasil #bassboosted #zerophonk',
    },
    christmas: {
      emoji: '🎄',
      introHook:
        'Celebrate the holidays with the hardest TOP 10 CHRISTMAS PHONK & BRAZILIAN FUNK mix! Festive melodies remixed with heavy distorted bass and viral montage beats.',
      pollHook: 'is your favorite Christmas banger',
      hashtags:
        '#christmasphonk #christmasfunk #phonk #brazilianfunk #holidaymix #montagem #viralphonk #phonkmix #funk #zerophonk',
    },
    gym: {
      emoji: '💀',
      introHook:
        'Enter DEMON MODE with 10 aggressive Gym Phonk & Brazilian Funk bangers engineered for PRs, heavy lifting, and maximum adrenaline. No skips, pure power.',
      pollHook: 'unlocks maximum PR energy in the gym',
      hashtags:
        '#gymphonk #aggressivephonk #workoutmusic #brazilianfunk #phonk #demonmode #gymmotivation #phonkmix #hardphonk #zerophonk',
    },
    slowed: {
      emoji: '🌙',
      introHook:
        ' sink into the atmosphere with the TOP 10 SLOWED + REVERB Phonk & Brazilian Funk tracks. Deep basslines, late-night drive aesthetics, and hypnotic vocals.',
      pollHook: 'hits different at 3 AM',
      hashtags:
        '#slowedandreverb #phonkslowed #brazilianfunk #nightdrive #phonk #atmosphericphonk #funkslowed #phonkmix #chillphonk #zerophonk',
    },
  });

  // Detecta vibe inicial a partir do título da faixa central
  function detectInitialVibe(rawTitle) {
    const upper = String(rawTitle || '').toUpperCase();
    if (upper.includes('CHRISTMAS') || upper.includes('NATAL')) return 'christmas';
    if (upper.includes('GYM') || upper.includes('AGGRESSIVE')) return 'gym';
    if (upper.includes('SLOWED') || upper.includes('REVERB')) return 'slowed';
    return 'viral';
  }

  const kitState = {
    vibe: detectInitialVibe(
      typeof app.getTitle === 'function' ? app.getTitle() : ''
    ),
    avgSeconds: 90, // 1:30 padrão
    selectedVariationIndex: 0,
    customTitleEdited: false,
    // Estado dos 10 slots da tracklist: preserva edições manuais até que a capa do slot mude
    rows: Array.from({ length: TOTAL_SLOTS }, (_, index) => ({
      index,
      slotSignature: '',
      timestamp: formatSecondsToTimestamp(index * 90),
      customTimestamp: false,
      trackName: '',
      customName: false,
      occupied: false,
    })),
  };

  // =========================================================
  // 1. UTILITÁRIOS DE TEMPO, LIMPEZA DE NOMES E CLIPBOARD
  // =========================================================

  function formatSecondsToTimestamp(totalSeconds) {
    const safe = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const hrs = Math.floor(safe / 3600);
    const mins = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${mm}:${ss}`;
    }
    return `${mm}:${ss}`;
  }

  function parseDurationToSeconds(rawStr) {
    const clean = String(rawStr || '').trim();
    if (!clean) return 90;

    if (clean.includes(':')) {
      const parts = clean.split(':').map((p) => Number(p.trim()));
      if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 90;
      if (parts.length === 2) {
        return Math.max(10, Math.min(3600, parts[0] * 60 + parts[1]));
      }
      if (parts.length === 3) {
        return Math.max(
          10,
          Math.min(7200, parts[0] * 3600 + parts[1] * 60 + parts[2])
        );
      }
    }

    const numeric = Number(clean);
    if (Number.isFinite(numeric) && numeric > 0) {
      return Math.max(10, Math.min(3600, Math.round(numeric * 60)));
    }
    return 90;
  }

  function cleanCoverTrackName(rawName) {
    const withoutExt = String(rawName || '')
      .trim()
      .replace(/\.[a-z0-9]{2,5}$/i, '')
      .trim();
    if (!withoutExt) return '';

    // Se vier de arquivo local com underscores ou hifens sem espaços (ex.: montagem_coral_v2)
    if (!withoutExt.includes(' ') && /[_-]/.test(withoutExt)) {
      return withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase();
    }

    return withoutExt.replace(/\s+/g, ' ').trim();
  }

  async function copyTextToClipboard(text) {
    const content = String(text || '');
    if (!content) return false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(content);
        return true;
      } catch (_) {
        // Segue para fallback clássico via textarea
      }
    }

    try {
      const ta = document.createElement('textarea');
      ta.value = content;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  // =========================================================
  // 2. SINCRONIZAÇÃO DOS 10 SLOTS DO ESTÚDIO E TIMESTAMPS
  // =========================================================

  function buildSlotSignature(slot) {
    if (!slot || !slot.occupied) return 'empty';
    return `${slot.libraryId || ''}|${slot.name || ''}|${slot.src || ''}`;
  }

  function syncRowsFromStudioSnapshot(snapshot, { forceResetNames = false } = {}) {
    const slots = snapshot || app.getSlotsSnapshot();

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const slot = slots[i];
      const row = kitState.rows[i];
      const sig = buildSlotSignature(slot);
      const occupied = Boolean(slot && slot.occupied);
      const extractedName = occupied ? cleanCoverTrackName(slot.name) : '';

      row.occupied = occupied;

      if (forceResetNames || row.slotSignature !== sig) {
        row.slotSignature = sig;
        row.trackName = extractedName;
        row.customName = false;
      }
    }
  }

  function recalculateAllTimestamps({ forceAll = true } = {}) {
    for (let i = 0; i < TOTAL_SLOTS; i++) {
      if (forceAll || !kitState.rows[i].customTimestamp) {
        kitState.rows[i].timestamp = formatSecondsToTimestamp(
          i * kitState.avgSeconds
        );
        if (forceAll) {
          kitState.rows[i].customTimestamp = false;
        }
      }
    }
  }

  function getEffectiveTrackName(index) {
    const row = kitState.rows[index];
    const trimmed = row && String(row.trackName || '').trim();
    if (trimmed) return trimmed;
    return `Track ${index + 1}`;
  }

  function getEffectiveTimestamp(index) {
    const row = kitState.rows[index];
    const trimmed = row && String(row.timestamp || '').trim();
    if (trimmed) return trimmed;
    return formatSecondsToTimestamp(index * kitState.avgSeconds);
  }

  // =========================================================
  // 3. GERADORES INTELIGENTES (TÍTULOS SEO, DESCRIÇÃO E ENQUETE)
  // =========================================================

  function detectTargetYear(rawTitle) {
    const match = String(rawTitle || '').match(/\b(202[5-9]|203\d)\b/);
    if (match) return match[1];
    return String(new Date().getFullYear());
  }

  function buildSeoTitleVariations() {
    const studioTitle =
      typeof app.getTitle === 'function' ? String(app.getTitle() || '').trim() : '';
    const year = detectTargetYear(studioTitle);
    const vibe = kitState.vibe;
    const cfg = VIBE_CONFIG[vibe] || VIBE_CONFIG.viral;

    const occupiedTracks = kitState.rows
      .filter((r) => r.occupied || String(r.trackName || '').trim().length > 0)
      .map((r) => String(r.trackName || '').trim())
      .filter(Boolean);

    const featPair =
      occupiedTracks.length >= 2
        ? `${occupiedTracks[0]}, ${occupiedTracks[1]} & MORE`
        : occupiedTracks.length === 1
          ? `${occupiedTracks[0]} & MORE`
          : 'NONSTOP BASS MIX';

    let v1 = '';
    let v2 = '';
    let v3 = '';

    if (vibe === 'christmas') {
      v1 =
        studioTitle && /christmas|natal/i.test(studioTitle)
          ? `${studioTitle.replace(/\s*[🔥🎄💀🌙❄️]+$/u, '')} 🎄🔥`
          : `TOP 10 CHRISTMAS PHONK/FUNK ${year} 🎄🔥`;
      v2 = `TOP 10 VIRAL CHRISTMAS BRAZILIAN PHONK & FUNK MIX ${year} 🎄❄️`;
      v3 = `BEST CHRISTMAS PHONK / FUNK ${year} 🎄 (${featPair})`;
    } else if (vibe === 'gym') {
      v1 = `TOP 10 AGGRESSIVE GYM PHONK/FUNK ${year} 💀🔥`;
      v2 = `DEMON MODE WORKOUT MIX ${year} 💀 TOP 10 BRAZILIAN PHONK & FUNK`;
      v3 = `HARDEST GYM PHONK & FUNK ${year} 🔥 (${featPair})`;
    } else if (vibe === 'slowed') {
      v1 = `TOP 10 SLOWED + REVERB PHONK/FUNK ${year} 🌙✨`;
      v2 = `LATE NIGHT DRIVE PHONK & BRAZILIAN FUNK MIX ${year} (SLOWED & REVERB) 🌙`;
      v3 = `BEST SLOWED PHONK & FUNK ${year} 🌙 (${featPair})`;
    } else {
      v1 = studioTitle
        ? `${studioTitle.replace(/\s*[🔥🎄💀🌙]+$/u, '')} ${cfg.emoji}`
        : `TOP 10 MOST VIRAL PHONK/FUNK ${year} 🔥`;
      v2 = `TOP 10 VIRAL TIKTOK BRAZILIAN PHONK & FUNK MIX ${year} 🔥 (MEGA HITS)`;
      v3 = `MOST VIRAL PHONK / FUNK ${year} 🔥 (${featPair})`;
    }

    return [v1, v2, v3];
  }

  function getActiveSeoTitle(variations) {
    if (kitState.customTitleEdited && seoSelectedInput && seoSelectedInput.value.trim()) {
      return seoSelectedInput.value.trim();
    }
    const list = variations || buildSeoTitleVariations();
    return list[kitState.selectedVariationIndex] || list[0] || '';
  }

  function buildEnglishDescription(activeTitle) {
    const cfg = VIBE_CONFIG[kitState.vibe] || VIBE_CONFIG.viral;
    const introHook = cfg.introHook.trim();

    const social =
      typeof app.getEffectiveSocialLinks === 'function'
        ? app.getEffectiveSocialLinks()
        : { youtubeUrl: '', discordUrl: '', spotifyUrl: '' };

    const lines = [];
    lines.push(`${cfg.emoji} ${activeTitle}`);
    lines.push('');
    lines.push(introHook);
    lines.push(
      'Don’t forget to LIKE, SUBSCRIBE, and turn on notifications 🔔 so you never miss the next mix!'
    );

    const linkLines = [];
    if (social.spotifyUrl) {
      linkLines.push(`🎧 Listen on Spotify: ${social.spotifyUrl}`);
    }
    if (social.discordUrl) {
      linkLines.push(`💬 Join our Discord Community: ${social.discordUrl}`);
    }
    if (social.youtubeUrl) {
      linkLines.push(`▶️ Subscribe on YouTube: ${social.youtubeUrl}`);
    }

    if (linkLines.length > 0) {
      lines.push('');
      lines.push('🔗 OFFICIAL LINKS:');
      linkLines.forEach((l) => lines.push(l));
    }

    lines.push('');
    lines.push('🎵 TRACKLIST (TIMESTAMPS):');
    for (let i = 0; i < TOTAL_SLOTS; i++) {
      // Garante 00:00 no item #1 caso o usuário tenha deixado vazio, ativando capítulos do YouTube
      const ts = i === 0 ? getEffectiveTimestamp(0) || '00:00' : getEffectiveTimestamp(i);
      const num = String(i + 1).padStart(2, '0');
      const name = getEffectiveTrackName(i);
      lines.push(`${ts} ${num}. ${name}`);
    }

    lines.push('');
    lines.push('⚖️ COPYRIGHT / CREDITS:');
    lines.push(
      'All rights to the music and original artwork belong to their respective artists, producers, and record labels. This mix was curated for promotional and entertainment purposes. For credit updates or inquiries, please reach out through our official links.'
    );
    lines.push('');
    lines.push(cfg.hashtags);

    return lines.join('\n');
  }

  function buildCommunityPollData(activeTitle) {
    const cfg = VIBE_CONFIG[kitState.vibe] || VIBE_CONFIG.viral;
    const postText = `${cfg.emoji} NEW MIX IS LIVE: "${activeTitle}"!\nWhich track from today's Top 10 ${cfg.pollHook}? Vote below & drop your favorite timestamp in the comments! 👇🎧`;

    // Puxa automaticamente as 4 primeiras músicas ocupadas (ou completa com Track 1..4)
    const occupiedNames = kitState.rows
      .map((r) => String(r.trackName || '').trim())
      .filter(Boolean);

    const pollOptions = [];
    for (let i = 0; i < 4; i++) {
      const candidate = occupiedNames[i] || `Track ${i + 1}`;
      // Limite seguro de 65 caracteres da enquete do YouTube
      pollOptions.push(candidate.slice(0, 65));
    }

    return { postText, pollOptions };
  }

  // =========================================================
  // 4. RENDERIZAÇÃO DA INTERFACE DO KIT YOUTUBE
  // =========================================================

  function renderStudioHeaderBadge() {
    const studioTitle =
      typeof app.getTitle === 'function' ? String(app.getTitle() || '').trim() : '';
    const slots = app.getSlotsSnapshot();
    const occupiedCount = slots.filter((s) => s && s.occupied).length;

    if (sourceBannerTextEl) {
      sourceBannerTextEl.textContent =
        studioTitle || translate('kit.sourceUntitled');
    }
    if (sourceCoversBadgeEl) {
      sourceCoversBadgeEl.textContent = translate('header.coversCount', {
        count: occupiedCount,
      });
    }
  }

  function syncVibeButtonsUI() {
    vibeButtons.forEach((btn) => {
      const v = btn.getAttribute('data-kit-vibe');
      const isActive = v === kitState.vibe;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = isActive
        ? 'py-2.5 px-3 rounded-xl text-xs font-extrabold border-2 transition-all flex items-center justify-center gap-1.5 bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-[#09090b] dark:border-white shadow-sm'
        : 'py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border-zinc-300 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:text-zinc-300 dark:border-[#27272a] dark:hover:border-[#3f3f46]';
    });
  }

  function syncDurationPresetButtonsUI() {
    durationPresetBtns.forEach((btn) => {
      const val = btn.getAttribute('data-kit-duration') || '';
      const secs = parseDurationToSeconds(val);
      const isActive = secs === kitState.avgSeconds;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = isActive
        ? 'px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-zinc-900 text-white dark:bg-white dark:text-[#09090b] transition-all'
        : 'px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-zinc-100 hover:bg-zinc-200 text-zinc-700 border border-zinc-300 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:text-zinc-300 dark:border-[#27272a] transition-all';
    });
  }

  function renderTracklistEditorRows() {
    tracklistRowsEl.innerHTML = '';

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const row = kitState.rows[i];
      const slotNum = i + 1;

      const line = document.createElement('div');
      line.className =
        'flex items-center gap-2 p-2 rounded-xl bg-zinc-50 dark:bg-[#0b0b0d] border border-zinc-200 dark:border-[#27272a]';

      // Selo #1..#10 (destaque se slot ocupado no Estúdio)
      const badge = document.createElement('span');
      badge.title = translate(
        row.occupied ? 'kit.slotLoadedTitle' : 'kit.slotEmptyTitle',
        { n: slotNum }
      );
      badge.className = row.occupied
        ? 'w-8 h-8 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-[#09090b] text-xs font-black flex items-center justify-center shrink-0'
        : 'w-8 h-8 rounded-lg bg-zinc-200/70 text-zinc-600 dark:bg-[#16161a] dark:text-zinc-400 border border-dashed border-zinc-300 dark:border-[#27272a] text-xs font-bold flex items-center justify-center shrink-0';
      badge.textContent = `#${slotNum}`;

      // Input de Timestamp (00:00)
      const tsInput = document.createElement('input');
      tsInput.type = 'text';
      tsInput.value = row.timestamp;
      tsInput.maxLength = 8;
      tsInput.setAttribute(
        'aria-label',
        translate('kit.timestampInputAria', { n: slotNum })
      );
      tsInput.className =
        'w-16 sm:w-20 px-2 py-1.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-300 dark:border-[#27272a] focus:border-zinc-900 dark:focus:border-white text-zinc-900 dark:text-white font-mono text-xs font-bold text-center focus:outline-none transition-colors shrink-0';
      tsInput.addEventListener('input', (e) => {
        row.timestamp = e.target.value;
        row.customTimestamp = true;
        renderAllOutputs();
      });

      // Input de Nome da Música / Artista
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.value = row.trackName;
      nameInput.placeholder = translate('kit.trackPlaceholder', { n: slotNum });
      nameInput.maxLength = 90;
      nameInput.setAttribute(
        'aria-label',
        translate('kit.trackInputAria', { n: slotNum })
      );
      nameInput.className =
        'flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#111114] border border-zinc-300 dark:border-[#27272a] focus:border-zinc-900 dark:focus:border-white text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 text-xs font-semibold focus:outline-none transition-colors';
      nameInput.addEventListener('input', (e) => {
        row.trackName = e.target.value;
        row.customName = true;
        renderAllOutputs();
      });

      line.appendChild(badge);
      line.appendChild(tsInput);
      line.appendChild(nameInput);
      tracklistRowsEl.appendChild(line);
    }
  }

  function renderAllOutputs() {
    const variations = buildSeoTitleVariations();

    // 1. Renderiza os 3 cards de variação clicáveis do Título SEO
    if (seoVariationsEl) {
      seoVariationsEl.innerHTML = '';
      variations.forEach((titleText, idx) => {
        const isSelected =
          !kitState.customTitleEdited && kitState.selectedVariationIndex === idx;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(isSelected));
        btn.className = isSelected
          ? 'w-full p-3 rounded-xl text-left border-2 border-zinc-900 dark:border-white bg-zinc-900/[0.04] dark:bg-[#16161a] transition-all flex items-start justify-between gap-2.5 shadow-sm'
          : 'w-full p-3 rounded-xl text-left border border-zinc-200 hover:border-zinc-400 dark:border-[#27272a] dark:hover:border-[#3f3f46] bg-zinc-50 hover:bg-zinc-100/80 dark:bg-[#0b0b0d] dark:hover:bg-[#16161a] transition-all flex items-start justify-between gap-2.5';

        const textWrap = document.createElement('div');
        textWrap.className = 'min-w-0 space-y-0.5';

        const badgeSpan = document.createElement('span');
        badgeSpan.className = isSelected
          ? 'inline-block text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400'
          : 'inline-block text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400';
        badgeSpan.textContent = translate('kit.seoVariationBadge', { n: idx + 1 });

        const titleP = document.createElement('p');
        titleP.className =
          'text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white leading-snug break-words';
        titleP.textContent = titleText;

        textWrap.appendChild(badgeSpan);
        textWrap.appendChild(titleP);
        btn.appendChild(textWrap);

        btn.addEventListener('click', () => {
          kitState.selectedVariationIndex = idx;
          kitState.customTitleEdited = false;
          if (seoSelectedInput) {
            seoSelectedInput.value = titleText;
          }
          renderAllOutputs();
        });

        seoVariationsEl.appendChild(btn);
      });
    }

    if (seoSelectedInput && !kitState.customTitleEdited) {
      seoSelectedInput.value =
        variations[kitState.selectedVariationIndex] || variations[0] || '';
    }

    const activeTitle = getActiveSeoTitle(variations);

    // 2. Renderiza Descrição Completa em Inglês
    if (descTextarea) {
      descTextarea.value = buildEnglishDescription(activeTitle);
    }

    // 3. Renderiza Aba Comunidade / Enquete (Texto + 4 Opções)
    const { postText, pollOptions } = buildCommunityPollData(activeTitle);
    if (pollTextTextarea) {
      pollTextTextarea.value = postText;
    }

    if (pollOptionsListEl) {
      pollOptionsListEl.innerHTML = '';
      pollOptions.forEach((optText, idx) => {
        const optNum = idx + 1;
        const item = document.createElement('div');
        item.className =
          'flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50 dark:bg-[#0b0b0d] border border-zinc-200 dark:border-[#27272a]';

        const left = document.createElement('div');
        left.className = 'flex items-center gap-2 min-w-0';

        const tag = document.createElement('span');
        tag.className =
          'px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-zinc-200 text-zinc-800 dark:bg-[#16161a] dark:text-zinc-300 border border-zinc-300 dark:border-[#27272a] shrink-0';
        tag.textContent = translate('kit.pollOptionBadge', { n: optNum });

        const valSpan = document.createElement('span');
        valSpan.className =
          'text-xs sm:text-sm font-bold text-zinc-900 dark:text-white truncate';
        valSpan.textContent = optText;

        left.appendChild(tag);
        left.appendChild(valSpan);

        const copyOptBtn = document.createElement('button');
        copyOptBtn.type = 'button';
        copyOptBtn.className =
          'px-2.5 py-1 rounded-lg bg-white hover:bg-zinc-200 text-zinc-800 border border-zinc-300 dark:bg-[#16161a] dark:hover:bg-[#27272a] dark:text-zinc-200 dark:border-[#27272a] text-[11px] font-bold transition-all active:scale-95 shrink-0';
        copyOptBtn.textContent = translate('kit.copyOptionBtn');
        copyOptBtn.addEventListener('click', async () => {
          const ok = await copyTextToClipboard(optText);
          app.showToast(
            translate(ok ? 'toast.copiedPollOption' : 'toast.copyError', {
              n: optNum,
            })
          );
        });

        item.appendChild(left);
        item.appendChild(copyOptBtn);
        pollOptionsListEl.appendChild(item);
      });
    }
  }

  function refreshFullKitUI() {
    renderStudioHeaderBadge();
    syncVibeButtonsUI();
    syncDurationPresetButtonsUI();
    renderTracklistEditorRows();
    renderAllOutputs();
  }

  // =========================================================
  // 5. EVENTOS DOS CONTROLES E BOTÕES DE CÓPIA
  // =========================================================

  vibeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextVibe = btn.getAttribute('data-kit-vibe');
      if (!nextVibe || !VIBE_CONFIG[nextVibe]) return;
      kitState.vibe = nextVibe;
      kitState.customTitleEdited = false;
      syncVibeButtonsUI();
      renderAllOutputs();
    });
  });

  function applyNewAvgDuration(rawVal, showFeedback = false) {
    kitState.avgSeconds = parseDurationToSeconds(rawVal);
    if (avgDurationInput) {
      avgDurationInput.value = formatSecondsToTimestamp(kitState.avgSeconds);
    }
    recalculateAllTimestamps({ forceAll: true });
    syncDurationPresetButtonsUI();
    renderTracklistEditorRows();
    renderAllOutputs();
    if (showFeedback) {
      app.showToast(translate('toast.timestampsRecalculated'));
    }
  }

  if (avgDurationInput) {
    avgDurationInput.addEventListener('change', (e) => {
      applyNewAvgDuration(e.target.value, true);
    });
  }

  durationPresetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-kit-duration') || '01:30';
      applyNewAvgDuration(val, true);
    });
  });

  if (recalcBtn) {
    recalcBtn.addEventListener('click', () => {
      const raw = avgDurationInput ? avgDurationInput.value : '01:30';
      applyNewAvgDuration(raw, true);
    });
  }

  if (syncNamesBtn) {
    syncNamesBtn.addEventListener('click', () => {
      syncRowsFromStudioSnapshot(app.getSlotsSnapshot(), {
        forceResetNames: true,
      });
      renderTracklistEditorRows();
      renderAllOutputs();
      app.showToast(translate('toast.tracksSynced'));
    });
  }

  if (seoSelectedInput) {
    seoSelectedInput.addEventListener('input', () => {
      kitState.customTitleEdited = true;
      renderAllOutputs();
    });
  }

  if (copyTitleBtn) {
    copyTitleBtn.addEventListener('click', async () => {
      const text = seoSelectedInput
        ? seoSelectedInput.value.trim()
        : getActiveSeoTitle();
      const ok = await copyTextToClipboard(text);
      app.showToast(translate(ok ? 'toast.copiedTitle' : 'toast.copyError'));
    });
  }

  if (copyDescBtn) {
    copyDescBtn.addEventListener('click', async () => {
      const text = descTextarea ? descTextarea.value : '';
      const ok = await copyTextToClipboard(text);
      app.showToast(translate(ok ? 'toast.copiedDesc' : 'toast.copyError'));
    });
  }

  if (copyPollTextBtn) {
    copyPollTextBtn.addEventListener('click', async () => {
      const text = pollTextTextarea ? pollTextTextarea.value : '';
      const ok = await copyTextToClipboard(text);
      app.showToast(translate(ok ? 'toast.copiedPollText' : 'toast.copyError'));
    });
  }

  if (copyPollAllBtn) {
    copyPollAllBtn.addEventListener('click', async () => {
      const activeTitle = getActiveSeoTitle();
      const { postText, pollOptions } = buildCommunityPollData(activeTitle);
      const formattedOptions = pollOptions
        .map((opt, idx) => `[${idx + 1}] ${opt}`)
        .join('\n');
      const combined = `${postText}\n\n${formattedOptions}`;
      const ok = await copyTextToClipboard(combined);
      app.showToast(translate(ok ? 'toast.copiedPollAll' : 'toast.copyError'));
    });
  }

  // =========================================================
  // 6. REAÇÃO EM TEMPO REAL AO ESTÚDIO, LINKS E TROCA DE IDIOMA
  // =========================================================

  app.onSlotsChange((snapshot) => {
    syncRowsFromStudioSnapshot(snapshot, { forceResetNames: false });
    renderStudioHeaderBadge();
    renderTracklistEditorRows();
    renderAllOutputs();
  });

  if (typeof app.onStudioStateChange === 'function') {
    app.onStudioStateChange(() => {
      renderStudioHeaderBadge();
      renderAllOutputs();
    });
  }

  if (typeof app.onSocialLinksChange === 'function') {
    app.onSocialLinksChange(() => {
      renderAllOutputs();
    });
  }

  if (window.zeroI18n && typeof window.zeroI18n.onChange === 'function') {
    window.zeroI18n.onChange(() => {
      refreshFullKitUI();
    });
  }

  // Inicialização
  if (avgDurationInput) {
    avgDurationInput.value = formatSecondsToTimestamp(kitState.avgSeconds);
  }
  syncRowsFromStudioSnapshot(app.getSlotsSnapshot(), { forceResetNames: true });
  refreshFullKitUI();
})();
