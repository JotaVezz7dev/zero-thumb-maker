(() => {
  const STORAGE_KEY = 'zero_lang';

  const translations = {
    pt: {
      'meta.title': 'zERO Thumb Maker — Montador 1280×720',

      // Navegação Responsiva (Sidebar PC + Bottom Bar Mobile)
      'nav.primaryAria': 'Navegação principal',
      'nav.mobileAria': 'Navegação inferior',
      'nav.studio': 'Estúdio',
      'nav.library': 'Biblioteca',
      'nav.kit': 'Kit YouTube',
      'nav.kitShort': 'Kit YT',
      'nav.drafts': 'Rascunhos',
      'nav.preferences': 'Preferências',
      'nav.preferencesShort': 'Ajustes',
      'nav.collapseSidebar': 'Recolher barra lateral',
      'nav.expandSidebar': 'Expandir barra lateral',
      'nav.version': 'zERO • v2.0',

      // Cabeçalho Superior (PC e Mobile)
      'header.brand': 'zERO Thumb Maker',
      'header.brandShort': 'zERO',
      'header.brandSub': 'Thumb Maker',
      'header.logoCode': 'z0',
      'header.subtitle': 'Grade 5×2 automática • Saída exata 1280×720',
      'header.viewTitle.studio': 'Estúdio',
      'header.viewSubtitle.studio': 'Grade 5×2 automática • Saída exata 1280×720',
      'header.viewTitle.library': 'Biblioteca de Capas',
      'header.viewSubtitle.library': 'Catálogo pronto de Phonk e Funk para montar sua grade ou baixar',
      'header.viewTitle.kit': 'Kit YouTube',
      'header.viewSubtitle.kit': 'Títulos SEO, descrição completa com timestamps e post de enquete',
      'header.viewTitle.drafts': 'Rascunhos',
      'header.viewSubtitle.drafts': 'Projetos e combinações salvas localmente no navegador (IndexedDB)',
      'header.viewTitle.preferences': 'Preferências',
      'header.viewSubtitle.preferences': 'Aparência, padrões de exportação, links do canal e instalação PWA',
      'header.coversCount': '{count} / 10 capas',
      'header.themeToLight': 'Mudar para modo claro',
      'header.themeToDark': 'Mudar para modo escuro',

      // Seção 1: Preview Ao Vivo e Download
      'preview.title': 'Preview Ao Vivo (1280×720)',
      'preview.hintNormal': 'Clique em um espaço vazio para carregar, numa capa para editar ou arraste 10 fotos',
      'preview.hintSwap': 'Modo Trocar Posição ativo: clique em duas capas no preview ou na miniatura',
      'preview.dragDrop': 'Solte suas capas aqui para preencher a grade',
      'preview.emptySlotCanvas': '+ Capa',
      'preview.ytDurationSample': '12:00',
      'preview.downloadPng': 'Baixar Thumb PNG (1280×720)',
      'preview.downloadJpg': 'Baixar JPG (Leve < 2MB)',
      'preview.saveDraftQuick': 'Salvar rascunho',
      'preview.saveDraftQuickTitle': 'Salvar projeto atual nos Rascunhos do navegador',
      'preview.shortcutHint': 'Atalho no PC: Ctrl+S baixa a Thumb em PNG • Esc fecha janelas/editor',

      // Seção 2: Carregar Capas e Abrir Biblioteca
      'upload.title': '1. Carregar Capas',
      'upload.formats': 'JPG, PNG, WEBP',
      'upload.tabDevice': 'Upload do Dispositivo',
      'upload.tabLibrary': 'Biblioteca de Capas',
      'upload.batchBtn': 'Selecionar até 10 capas do dispositivo',
      'upload.openLibraryBtn': 'Biblioteca de Capas',
      'upload.openLibraryHint': 'Abrir catálogo em tela cheia',
      'upload.help': 'Ajuste automático sem distorção. No PC, você também pode arrastar até 10 fotos direto para cima do preview.',
      'upload.shuffle': 'Embaralhar',
      'upload.clearAll': 'Limpar todas',

      // Biblioteca de Capas (Tela Dedicada — Fase 2 / Fase 4 / Fase 5A)
      'library.screenHeading': 'Biblioteca de Capas',
      'library.screenDesc': 'Selecione até 10 capas para preencher a thumb ou clique no botão de download de cada card para salvar individualmente.',
      'library.availableCountAria': '{count} capas disponíveis na biblioteca',
      'library.searchPlaceholder': 'Buscar Phonk pelo nome...',
      'library.searchAria': 'Buscar capa de Phonk pelo nome',
      'library.clearSearchAria': 'Limpar busca',
      'library.fillEmpty': 'Completar vazios',
      'library.fillEmptyTitle': 'Preencher espaços vazios com capas aleatórias deste filtro',
      'library.goStudioBtn': 'Ir para o Estúdio',
      'library.floatingBarAria': 'Barra rápida de capas selecionadas',
      'library.categoriesAria': 'Filtrar capas por categoria',
      'library.categoryAll': 'Todas',
      'library.categoryGeneral': 'Geral',
      'library.cardAddAria': 'Adicionar capa {name} na grade',
      'library.cardRemoveAria': 'Remover capa {name} do espaço #{n}',
      'library.cardDownloadAria': 'Visualizar e baixar capa {name}',
      'library.cardDownloadTitle': 'Visualizar e baixar {name} (PNG / JPG)',
      'library.slotBadgeTitle': 'Selecionada no espaço #{n} (clique para remover)',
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

      // Título da Faixa Central + Seletor Faixa Branca / Preta (Teste A/B)
      'banner.title': '2. Título da Faixa Central',
      'banner.autoFit': 'Auto-ajuste ativo',
      'banner.placeholder': 'Digite o título da thumb...',
      'banner.colorLabel': 'Cor da Faixa Central (Teste A/B):',
      'banner.whiteStrip': 'Faixa Branca',
      'banner.blackStrip': 'Faixa Preta',
      'banner.presetsLabel': 'Presets rápidos do canal zERO:',
      'banner.presetViral2026': 'VIRAL 2026',
      'banner.presetChristmas2026': '🎄 CHRISTMAS 2026',
      'banner.presetViral2027': '🔥 VIRAL 2027',

      // Seção 3: Ações da Grade e Gerenciador dos 10 Espaços
      'slots.title': '3. Grade e Ações Rápidas',
      'slots.descNormal': 'Clique em um espaço vazio para carregar ou em uma capa ocupada para editar.',
      'slots.descSwapPickFirst': 'Clique na 1ª capa e depois na 2ª capa para trocar as duas de lugar.',
      'slots.descSwapPickSecond': 'Agora clique no espaço de destino para inverter com a capa #{n}.',
      'slots.openEditorBtn': 'Editar capas',
      'slots.openEditorTitle': 'Abrir editor de imagem das capas carregadas',
      'slots.swapBtn': 'Trocar posição',
      'slots.swapActive': 'Modo Troca: ATIVO',
      'slots.swapWith': 'Trocar #{n} com...',
      'slots.coverAlt': 'Capa #{n}',
      'slots.editCoverTitle': 'Clique para editar a capa #{n}',
      'slots.editedBadgeTitle': 'Ajustes personalizados aplicados',
      'slots.removeTitle': 'Remover capa #{n}',
      'slots.emptyLabel': 'Capa',

      // Editor de Capa Não-Destrutivo (Integrado na Coluna Direita no PC / Modal no Mobile)
      'editor.dialogAria': 'Editor de imagem da capa',
      'editor.backToControls': '← Voltar aos controles',
      'editor.backToControlsAria': 'Voltar aos controles do Estúdio',
      'editor.title': 'Editar Capa #{n}',
      'editor.closeAria': 'Fechar editor',
      'editor.doneBtn': 'Concluir edição',
      'editor.quickSlotsLabel': 'Capas:',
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
      'fine.subtitle': 'Fonte, altura da faixa, divisórias e guia 12:00',
      'fine.fontLabel': 'Fonte do Título',
      'fine.fontAnton': 'Anton (Padrão Condensada)',
      'fine.fontOswald': 'Oswald Bold',
      'fine.fontBebas': 'Bebas Neue',
      'fine.fontMontserrat': 'Montserrat Black',
      'fine.fontImpact': 'Impact / Arial Black',
      'fine.bannerThemeLabel': 'Tema da Faixa Central',
      'fine.themeWhite': 'Faixa Branca',
      'fine.themeBlack': 'Faixa Preta',
      'fine.fontSize': 'Tamanho da fonte',
      'fine.bannerHeight': 'Altura da faixa',
      'fine.divider': 'Divisória preta',
      'fine.ytBadgeTitle': 'Simular selo de tempo do YouTube (12:00)',
      'fine.ytBadgeDesc': 'Apenas guia visual no preview para checar a capa #10 (não aparece na imagem baixada).',

      // =========================================================
      // TELA 3: KIT YOUTUBE (FASE 5B)
      // =========================================================
      'kit.sourceBannerLabel': 'Sincronizado com o Estúdio:',
      'kit.sourceUntitled': 'Sem título na faixa',
      'kit.editInStudioBtn': 'Voltar ao Estúdio',
      'kit.vibeCardTitle': '1. Estilo / Vibe do Mix',
      'kit.vibeCardDesc': 'Ajusta automaticamente os títulos SEO, a introdução em inglês e as hashtags.',
      'kit.vibeViral': '🔥 Viral',
      'kit.vibeChristmas': '🎄 Christmas',
      'kit.vibeGym': '💀 Gym / Aggressive',
      'kit.vibeSlowed': '🌙 Slowed & Reverb',
      'kit.timingCardTitle': '2. Duração & Tracklist (#1 a #10)',
      'kit.timingCardDesc': 'Nomes extraídos das capas do Estúdio. Edite qualquer minuto ou adicione o artista.',
      'kit.avgDurationLabel': 'Duração média por música (mm:ss)',
      'kit.avgDurationAria': 'Duração média por música em minutos e segundos',
      'kit.recalcBtn': 'Recalcular tempos',
      'kit.recalcTitle': 'Recalcular timestamps 00:00 automaticamente com base na duração média',
      'kit.syncNamesBtn': 'Puxar nomes do Estúdio',
      'kit.syncNamesTitle': 'Restaurar nomes originais das capas carregadas no Estúdio',
      'kit.timestampInputAria': 'Timestamp da faixa #{n}',
      'kit.trackInputAria': 'Nome da música #{n}',
      'kit.trackPlaceholder': 'Track {n}',
      'kit.slotLoadedTitle': 'Capa carregada no espaço #{n}',
      'kit.slotEmptyTitle': 'Espaço #{n} vazio no Estúdio (usando placeholder editável)',

      'kit.seoBlockTitle': 'Título SEO para YouTube',
      'kit.seoBlockSubtitle': 'Clique em uma das 3 variações abaixo ou personalize antes de copiar',
      'kit.seoVariationBadge': 'Variação {n}',
      'kit.seoSelectedLabel': 'Título selecionado para copiar:',
      'kit.seoSelectedAria': 'Título SEO selecionado para o YouTube',
      'kit.copyTitleBtn': 'Copiar Título',

      'kit.descBlockTitle': 'Descrição Completa (Inglês Internacional)',
      'kit.descBlockSubtitle': 'Inclui chamada da vibe, links do canal, capítulos 00:00, aviso de direitos e hashtags',
      'kit.descLinksHint': 'Gerenciar links (Spotify / Discord / YouTube)',
      'kit.descTextareaAria': 'Descrição completa gerada para o YouTube',
      'kit.copyDescBtn': 'Copiar Descrição',

      'kit.pollBlockTitle': 'Post para Aba Comunidade / Enquete',
      'kit.pollBlockSubtitle': 'Texto de engajamento + 4 opções automáticas puxadas das primeiras músicas do mix',
      'kit.pollTextLabel': 'Texto do post da enquete:',
      'kit.pollTextAria': 'Texto do post para a aba Comunidade',
      'kit.copyPollTextBtn': 'Copiar Texto',
      'kit.pollOptionsLabel': '4 opções da enquete (clique para copiar individualmente):',
      'kit.pollOptionBadge': 'Opção {n}',
      'kit.copyOptionBtn': 'Copiar',
      'kit.copyPollAllBtn': 'Copiar Post + Opções',

      // =========================================================
      // TELA 4: RASCUNHOS / PROJETOS SALVOS (FASE 5B — IndexedDB)
      // =========================================================
      'drafts.topTitle': 'Projetos Salvos no Navegador',
      'drafts.topDesc': 'Salve variações de Teste A/B (Faixa Branca vs Preta), títulos e todos os ajustes de cor/zoom das 10 capas com suporte offline completo.',
      'drafts.countZero': '0 projetos',
      'drafts.countSingle': '1 projeto salvo',
      'drafts.countMultiple': '{count} projetos salvos',
      'drafts.sidebarCountAria': '{count} rascunhos salvos',
      'drafts.saveCurrentBtn': 'Salvar projeto atual',
      'drafts.emptyTitle': 'Nenhum rascunho salvo ainda',
      'drafts.emptyDesc': 'Monte sua grade 5×2 no Estúdio e salve sua primeira thumbnail aqui para testar variações de título, Faixa Branca/Preta ou continuar depois.',
      'drafts.emptySaveBtn': 'Salvar projeto atual do Estúdio',
      'drafts.emptyGoStudioBtn': 'Ir para o Estúdio',
      'drafts.cardCoversBadge': '{count}/10 capas',
      'drafts.cardWhiteBanner': 'Faixa Branca',
      'drafts.cardBlackBanner': 'Faixa Preta',
      'drafts.cardUpdated': 'Salvo em {date}',
      'drafts.openBtn': 'Abrir no Estúdio',
      'drafts.duplicateBtn': 'Duplicar',
      'drafts.duplicateTitle': 'Duplicar projeto para criar variação de Teste A/B',
      'drafts.renameBtn': 'Renomear',
      'drafts.renameTitle': 'Renomear este rascunho',
      'drafts.deleteBtn': 'Excluir',
      'drafts.deleteTitle': 'Excluir este rascunho permanentemente',
      'drafts.copySuffix': '(Cópia)',
      'drafts.defaultName': 'Projeto zERO',

      // Modais de Rascunhos (Salvar / Renomear / Excluir)
      'drafts.modalSaveTitle': 'Salvar Projeto nos Rascunhos',
      'drafts.modalSaveDesc': 'Guarda a mini preview, o título, a cor da faixa e as 10 capas com todos os ajustes do editor.',
      'drafts.modalRenameTitle': 'Renomear Rascunho',
      'drafts.modalRenameDesc': 'Escolha um novo nome para identificar facilmente esta variação.',
      'drafts.modalNameLabel': 'Nome do projeto',
      'drafts.modalNamePlaceholder': 'Ex.: TOP 10 VIRAL 2027 (Faixa Preta)',
      'drafts.modalCancelBtn': 'Cancelar',
      'drafts.modalConfirmSaveBtn': 'Salvar rascunho',
      'drafts.modalConfirmRenameBtn': 'Salvar nome',
      'drafts.modalDeleteTitle': 'Excluir rascunho?',
      'drafts.modalDeleteDesc': 'Tem certeza que deseja excluir "{name}"? Esta ação removerá o projeto salvo deste navegador.',
      'drafts.modalConfirmDeleteBtn': 'Sim, excluir',

      // =========================================================
      // TELA 5: PREFERÊNCIAS (FASE 5B — localStorage)
      // =========================================================
      'prefs.card1Title': '1. Aparência & Idioma',
      'prefs.card1Desc': 'Sincronizado instantaneamente com os seletores do topo e do rodapé.',
      'prefs.themeLabel': 'Tema da Interface',
      'prefs.themeDark': 'Modo Escuro (Dark)',
      'prefs.themeLight': 'Modo Claro (Light)',
      'prefs.langLabel': 'Idioma do Aplicativo',
      'prefs.langPt': 'Português (BR)',
      'prefs.langEn': 'English (EN)',

      'prefs.card2Title': '2. Estúdio & Exportação',
      'prefs.card2Desc': 'Ajuste o comportamento padrão do preview ao vivo e da compressão JPG.',
      'prefs.ytBadgeTitle': 'Mostrar selo de duração "12:00" no preview',
      'prefs.ytBadgeDesc': 'Guia visual no canto inferior direito para proteger a capa #10 (nunca sai no download).',
      'prefs.jpgQualityLabel': 'Qualidade padrão da exportação JPG',
      'prefs.jpgQualityDesc': 'Controla o equilíbrio entre nitidez máxima e arquivo leve (< 2MB para o YouTube). Padrão: 92%.',
      'prefs.defaultBannerLabel': 'Cor padrão da faixa central ao iniciar / limpar',
      'prefs.defaultBannerDesc': 'Define a cor aplicada na faixa central ao abrir o app ou limpar a grade.',
      'prefs.bannerWhite': 'Faixa Branca',
      'prefs.bannerBlack': 'Faixa Preta',

      'prefs.card3Title': '3. Links do Canal',
      'prefs.card3Desc': 'Usados nos ícones sociais do Rodapé PC e inseridos automaticamente na descrição do Kit YouTube.',
      'prefs.youtubeLabel': 'URL do Canal no YouTube',
      'prefs.youtubePlaceholder': 'https://www.youtube.com/@seucanal',
      'prefs.discordLabel': 'URL do Servidor Discord',
      'prefs.discordPlaceholder': 'https://discord.gg/seuconvite',
      'prefs.spotifyLabel': 'URL da Playlist no Spotify',
      'prefs.spotifyPlaceholder': 'https://open.spotify.com/playlist/...',
      'prefs.linkStatusCustom': 'Personalizado',
      'prefs.linkStatusDefault': 'Padrão (config.js)',
      'prefs.linkStatusEmpty': 'Não configurado',
      'prefs.saveLinksBtn': 'Salvar links do canal',
      'prefs.autoSaveHint': 'As alterações são salvas e aplicadas automaticamente.',

      'prefs.card4Title': '4. Aplicativo (PWA) & Armazenamento',
      'prefs.card4Desc': 'Instale como aplicativo dedicado e gerencie as configurações locais.',
      'prefs.pwaTitle': 'Instalação do Aplicativo (PWA)',
      'prefs.pwaInstalledBadge': 'Instalado',
      'prefs.pwaReadyBadge': 'Disponível',
      'prefs.pwaManualBadge': 'PWA',
      'prefs.pwaReadyDesc': 'Instale o zERO Thumb Maker em janela dedicada para acesso rápido e funcionamento 100% offline.',
      'prefs.pwaInstalledDesc': 'O zERO Thumb Maker já está instalado e rodando como aplicativo neste dispositivo.',
      'prefs.pwaManualDesc': 'Para instalar neste navegador, use o menu do navegador ("Instalar aplicativo" no Chrome/Edge ou "Adicionar à Tela de Início" no Safari/iOS).',
      'prefs.installAppBtn': 'Instalar App (PWA)',
      'prefs.installGuideBtn': 'Ver instruções de instalação',
      'prefs.resetTitle': 'Restaurar Preferências Padrão',
      'prefs.resetDesc': 'Reseta apenas tema, qualidade JPG, cor padrão da faixa e links personalizados, sem apagar nenhum rascunho salvo.',
      'prefs.resetBtn': 'Restaurar preferências padrão',
      'prefs.resetModalTitle': 'Restaurar preferências padrão?',
      'prefs.resetModalDesc': 'Suas configurações de aparência, exportação e links personalizados voltarão ao padrão original. Seus rascunhos salvos NÃO serão apagados.',
      'prefs.resetConfirmBtn': 'Restaurar padrão',

      // Rodapé Exclusivo para PC (Fase 5A / 5B)
      'footer.tagline': 'zERO Thumb Maker • Processamento 100% local no navegador',
      'footer.langHeading': 'IDIOMA',
      'footer.langLabel': 'Idioma:',
      'footer.langSelectAria': 'Selecionar idioma da interface',
      'footer.langPtOption': 'Português (Brasil)',
      'footer.langEnOption': 'English',
      'footer.switchPt': 'Português (Brasil)',
      'footer.switchEn': 'Inglês (English)',
      'footer.colProject': 'Projeto',
      'footer.colPolicy': 'Política',
      'footer.colSocial': 'Social',
      'footer.linkAbout': 'Sobre',
      'footer.linkShortcuts': 'Atalhos',
      'footer.linkChangelog': 'Novidades',
      'footer.linkTerms': 'Termos',
      'footer.linkPrivacy': 'Privacidade',
      'footer.linkInstall': 'Instalar App',
      'footer.discordAria': 'Abrir Discord',
      'footer.youtubeAria': 'Abrir YouTube',
      'footer.copyright': '© 2026 zERO Thumb Maker • Processamento 100% local no dispositivo',

      // Modais Informativos do Rodapé PC
      'infoModal.closeAria': 'Fechar janela',
      'infoModal.closeBtn': 'Fechar',

      'infoModal.about.badge': 'zERO • v2.0',
      'infoModal.about.title': 'Sobre o zERO Thumb Maker',
      'infoModal.about.p1': 'O zERO Thumb Maker é um estúdio web progressivo (PWA) desenvolvido para canais e produtores de mixes de Phonk e Funk criarem thumbnails em grade 5×2 com saída exata em 1280×720 pixels.',
      'infoModal.about.p2': 'Conta com Biblioteca de Capas integrada, editor não-destrutivo por espaço, seletor A/B de Faixa Branca ou Preta, Kit YouTube com gerador de tracklist e timestamps, Rascunhos locais em IndexedDB e Preferências personalizáveis.',

      'infoModal.shortcuts.badge': 'Produtividade no PC',
      'infoModal.shortcuts.title': 'Atalhos e Comandos Rápidos',
      'infoModal.shortcuts.s1Key': 'Ctrl + S / Cmd + S',
      'infoModal.shortcuts.s1Desc': 'Exporta e baixa imediatamente a thumbnail em PNG (1280×720).',
      'infoModal.shortcuts.s2Key': 'Esc',
      'infoModal.shortcuts.s2Desc': 'Fecha modais abertos, volta do Editor de Capa para os controles ou sai do Modo Troca.',
      'infoModal.shortcuts.s3Key': 'Clique na capa',
      'infoModal.shortcuts.s3Desc': 'Abre o Editor de Capa integrado ao lado do preview no PC (ou em painel no celular).',
      'infoModal.shortcuts.s4Key': 'Duplo clique no slider',
      'infoModal.shortcuts.s4Desc': 'Restaura apenas aquele controle específico para o valor padrão.',
      'infoModal.shortcuts.s5Key': 'Arrastar e soltar',
      'infoModal.shortcuts.s5Desc': 'Arraste até 10 imagens do computador diretamente sobre o Preview 1280×720.',

      'infoModal.changelog.badge': 'Histórico de Versões',
      'infoModal.changelog.title': 'Novidades do Aplicativo',
      'infoModal.changelog.v5bTitle': 'v2.0 (Fase 5B) — Kit YouTube, Rascunhos IndexedDB & Preferências',
      'infoModal.changelog.v5bDesc': 'Gerador completo de Títulos SEO, Descrição em inglês com timestamps automáticos e Enquete para Comunidade; Rascunhos locais com mini preview 384×216 e duplicação A/B; tela de Preferências completa.',
      'infoModal.changelog.v5aTitle': 'v1.5 (Fase 5A) — Estúdio Dark Preto & Cinza + Layout Pro',
      'infoModal.changelog.v5aDesc': 'Estética neutra Preto & Cinza, Sidebar recolhível no PC, Barra Inferior nativa no celular, Estúdio lado a lado, seletor A/B de Faixa Branca/Preta e Editor integrado na coluna direita no PC.',
      'infoModal.changelog.v4Title': 'v1.4 (Fase 4) — Download Individual, Claro/Escuro, PT/EN e PWA',
      'infoModal.changelog.v4Desc': 'Modal de download individual de capas (PNG/JPG), botão Sol/Lua, tradução instantânea PT-BR/EN e funcionamento offline instalável.',
      'infoModal.changelog.v3Title': 'v1.3 (Fases 1 a 3) — Grade 5×2, Catálogo e Editor Não-Destrutivo',
      'infoModal.changelog.v3Desc': 'Renderização pixel-perfect 1280×720, catálogo local de capas de Phonk e editor por espaço com preset Phonk Boost e nitidez em tempo real.',

      'infoModal.terms.badge': 'Termos de Uso',
      'infoModal.terms.title': 'Termos de Uso',
      'infoModal.terms.p1': 'O zERO Thumb Maker é uma ferramenta gratuita disponibilizada para agilizar a montagem visual de thumbnails 1280×720 para vídeos e mixes musicais.',
      'infoModal.terms.p2': 'Todas as artes e capas musicais pertencem aos seus respectivos artistas, produtores e selos. O usuário é integralmente responsável pelos arquivos que carrega, edita e publica.',

      'infoModal.privacy.badge': '100% Local & Privado',
      'infoModal.privacy.title': 'Política de Privacidade',
      'infoModal.privacy.p1': 'Processamento 100% local no seu dispositivo: todas as imagens carregadas são processadas exclusivamente dentro do seu próprio navegador via HTML5 Canvas.',
      'infoModal.privacy.p2': 'Nenhuma imagem, capa ou texto é enviado para servidores externos. O app utiliza apenas o armazenamento local do navegador (localStorage, IndexedDB e Cache PWA) para salvar idioma, preferências, rascunhos e suporte offline.',

      'infoModal.install.badge': 'Aplicativo PWA',
      'infoModal.install.title': 'Instalar o zERO Thumb Maker',
      'infoModal.install.alreadyInstalled': 'O zERO Thumb Maker já está instalado e rodando como aplicativo no seu dispositivo!',
      'infoModal.install.p1': 'Instale o zERO Thumb Maker no PC ou celular para abrir em janela dedicada, sem barra de navegador e com acesso rápido offline.',
      'infoModal.install.stepDesktop': 'No PC (Chrome / Edge): clique no botão "Instalar Aplicativo Agora" abaixo ou no ícone de instalação na barra de endereços.',
      'infoModal.install.stepAndroid': 'No Android (Chrome): abra o menu ⋮ do navegador e toque em "Instalar aplicativo" ou "Adicionar à tela inicial".',
      'infoModal.install.stepIos': 'No iPhone / iPad (Safari): toque em Compartilhar e escolha "Adicionar à Tela de Início".',
      'infoModal.install.installNowBtn': 'Instalar Aplicativo Agora',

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
      'toast.discordNotConfigured': 'Configure o link do Discord na aba Preferências (ou em ./js/config.js)',
      'toast.youtubeNotConfigured': 'Configure o link do YouTube na aba Preferências (ou em ./js/config.js)',
      'toast.appInstalled': 'zERO Thumb Maker instalado com sucesso!',
      'toast.copiedTitle': 'Título SEO copiado para a área de transferência!',
      'toast.copiedDesc': 'Descrição completa copiada para a área de transferência!',
      'toast.copiedPollText': 'Texto do post copiado!',
      'toast.copiedPollOption': 'Opção {n} da enquete copiada!',
      'toast.copiedPollAll': 'Post e opções da enquete copiados!',
      'toast.copyError': 'Não foi possível copiar automaticamente. Selecione o texto manualmente.',
      'toast.timestampsRecalculated': 'Timestamps recalculados automaticamente!',
      'toast.tracksSynced': 'Nomes das músicas sincronizados com o Estúdio!',
      'toast.draftSaved': 'Rascunho "{name}" salvo com sucesso!',
      'toast.draftLoaded': 'Projeto "{name}" aberto no Estúdio!',
      'toast.draftDuplicated': 'Variação "{name}" duplicada!',
      'toast.draftRenamed': 'Rascunho renomeado para "{name}"!',
      'toast.draftDeleted': 'Rascunho excluído.',
      'toast.draftNameRequired': 'Digite um nome para o projeto.',
      'toast.draftError': 'Não foi possível acessar os rascunhos locais neste navegador.',
      'toast.linksSaved': 'Links do canal salvos e aplicados!',
      'toast.prefsReset': 'Preferências padrão restauradas (rascunhos mantidos)!',
    },

    en: {
      'meta.title': 'zERO Thumb Maker — 1280×720 Builder',

      // Responsive Navigation (PC Sidebar + Mobile Bottom Bar)
      'nav.primaryAria': 'Primary navigation',
      'nav.mobileAria': 'Bottom navigation',
      'nav.studio': 'Studio',
      'nav.library': 'Library',
      'nav.kit': 'YouTube Kit',
      'nav.kitShort': 'YT Kit',
      'nav.drafts': 'Drafts',
      'nav.preferences': 'Preferences',
      'nav.preferencesShort': 'Prefs',
      'nav.collapseSidebar': 'Collapse sidebar',
      'nav.expandSidebar': 'Expand sidebar',
      'nav.version': 'zERO • v2.0',

      // Top Header (PC & Mobile)
      'header.brand': 'zERO Thumb Maker',
      'header.brandShort': 'zERO',
      'header.brandSub': 'Thumb Maker',
      'header.logoCode': 'z0',
      'header.subtitle': 'Automatic 5×2 grid • Exact 1280×720 output',
      'header.viewTitle.studio': 'Studio',
      'header.viewSubtitle.studio': 'Automatic 5×2 grid • Exact 1280×720 output',
      'header.viewTitle.library': 'Cover Library',
      'header.viewSubtitle.library': 'Ready-to-use Phonk & Funk catalog to fill your grid or download',
      'header.viewTitle.kit': 'YouTube Kit',
      'header.viewSubtitle.kit': 'SEO titles, full description with timestamps, and community poll post',
      'header.viewTitle.drafts': 'Drafts',
      'header.viewSubtitle.drafts': 'Projects and combinations saved locally in your browser (IndexedDB)',
      'header.viewTitle.preferences': 'Preferences',
      'header.viewSubtitle.preferences': 'Appearance, export defaults, channel links, and PWA install',
      'header.coversCount': '{count} / 10 covers',
      'header.themeToLight': 'Switch to light mode',
      'header.themeToDark': 'Switch to dark mode',

      // Section 1: Live Preview & Download
      'preview.title': 'Live Preview (1280×720)',
      'preview.hintNormal': 'Click an empty slot to upload, a cover to edit, or drag 10 photos',
      'preview.hintSwap': 'Swap Mode active: click two covers in the preview or thumbnails',
      'preview.dragDrop': 'Drop your covers here to fill the grid',
      'preview.emptySlotCanvas': '+ Cover',
      'preview.ytDurationSample': '12:00',
      'preview.downloadPng': 'Download PNG Thumb (1280×720)',
      'preview.downloadJpg': 'Download JPG (Light < 2MB)',
      'preview.saveDraftQuick': 'Save draft',
      'preview.saveDraftQuickTitle': 'Save current project to browser Drafts',
      'preview.shortcutHint': 'PC shortcut: Ctrl+S downloads PNG Thumb • Esc closes dialogs/editor',

      // Section 2: Upload Covers & Open Library
      'upload.title': '1. Load Covers',
      'upload.formats': 'JPG, PNG, WEBP',
      'upload.tabDevice': 'Device Upload',
      'upload.tabLibrary': 'Cover Library',
      'upload.batchBtn': 'Select up to 10 covers from device',
      'upload.openLibraryBtn': 'Cover Library',
      'upload.openLibraryHint': 'Open full-screen catalog',
      'upload.help': 'Auto-fit without distortion. On desktop, you can also drag up to 10 photos directly onto the preview.',
      'upload.shuffle': 'Shuffle',
      'upload.clearAll': 'Clear all',

      // Cover Library (Dedicated Screen — Phase 2 / Phase 4 / Phase 5A)
      'library.screenHeading': 'Cover Library',
      'library.screenDesc': 'Select up to 10 covers to populate your thumbnail, or click the download button on any card to save it individually.',
      'library.availableCountAria': '{count} covers available in library',
      'library.searchPlaceholder': 'Search Phonk by name...',
      'library.searchAria': 'Search Phonk cover by name',
      'library.clearSearchAria': 'Clear search',
      'library.fillEmpty': 'Fill empty',
      'library.fillEmptyTitle': 'Fill empty slots with random covers from current filter',
      'library.goStudioBtn': 'Go to Studio',
      'library.floatingBarAria': 'Selected covers quick bar',
      'library.categoriesAria': 'Filter covers by category',
      'library.categoryAll': 'All',
      'library.categoryGeneral': 'General',
      'library.cardAddAria': 'Add cover {name} to grid',
      'library.cardRemoveAria': 'Remove cover {name} from slot #{n}',
      'library.cardDownloadAria': 'Preview and download cover {name}',
      'library.cardDownloadTitle': 'Preview and download {name} (PNG / JPG)',
      'library.slotBadgeTitle': 'Selected in slot #{n} (click to remove)',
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

      // Center Banner Title + White / Black Banner Selector (A/B Test)
      'banner.title': '2. Center Banner Title',
      'banner.autoFit': 'Auto-fit active',
      'banner.placeholder': 'Enter thumbnail title...',
      'banner.colorLabel': 'Center Banner Color (A/B Test):',
      'banner.whiteStrip': 'White Banner',
      'banner.blackStrip': 'Black Banner',
      'banner.presetsLabel': 'zERO channel quick presets:',
      'banner.presetViral2026': 'VIRAL 2026',
      'banner.presetChristmas2026': '🎄 CHRISTMAS 2026',
      'banner.presetViral2027': '🔥 VIRAL 2027',

      // Section 3: Grid Actions & 10 Slots Manager
      'slots.title': '3. Grid & Quick Actions',
      'slots.descNormal': 'Click an empty slot to upload or an occupied cover to edit.',
      'slots.descSwapPickFirst': 'Click the 1st cover and then the 2nd cover to swap their positions.',
      'slots.descSwapPickSecond': 'Now click the destination slot to swap with cover #{n}.',
      'slots.openEditorBtn': 'Edit covers',
      'slots.openEditorTitle': 'Open image editor for uploaded covers',
      'slots.swapBtn': 'Swap position',
      'slots.swapActive': 'Swap Mode: ON',
      'slots.swapWith': 'Swap #{n} with...',
      'slots.coverAlt': 'Cover #{n}',
      'slots.editCoverTitle': 'Click to edit cover #{n}',
      'slots.editedBadgeTitle': 'Custom adjustments applied',
      'slots.removeTitle': 'Remove cover #{n}',
      'slots.emptyLabel': 'Cover',

      // Non-Destructive Cover Editor (Integrated in Right Column on PC / Modal on Mobile)
      'editor.dialogAria': 'Cover image editor',
      'editor.backToControls': '← Back to controls',
      'editor.backToControlsAria': 'Back to Studio controls',
      'editor.title': 'Edit Cover #{n}',
      'editor.closeAria': 'Close editor',
      'editor.doneBtn': 'Done editing',
      'editor.quickSlotsLabel': 'Covers:',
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
      'fine.subtitle': 'Font, banner height, dividers, and 12:00 guide',
      'fine.fontLabel': 'Title Font',
      'fine.fontAnton': 'Anton (Default Condensed)',
      'fine.fontOswald': 'Oswald Bold',
      'fine.fontBebas': 'Bebas Neue',
      'fine.fontMontserrat': 'Montserrat Black',
      'fine.fontImpact': 'Impact / Arial Black',
      'fine.bannerThemeLabel': 'Center Banner Theme',
      'fine.themeWhite': 'White Banner',
      'fine.themeBlack': 'Black Banner',
      'fine.fontSize': 'Font size',
      'fine.bannerHeight': 'Banner height',
      'fine.divider': 'Black divider',
      'fine.ytBadgeTitle': 'Simulate YouTube duration badge (12:00)',
      'fine.ytBadgeDesc': 'Visual guide only in preview to check cover #10 (never included in downloaded image).',

      // =========================================================
      // SCREEN 3: YOUTUBE KIT (PHASE 5B)
      // =========================================================
      'kit.sourceBannerLabel': 'Synced with Studio:',
      'kit.sourceUntitled': 'Untitled banner',
      'kit.editInStudioBtn': 'Back to Studio',
      'kit.vibeCardTitle': '1. Mix Style / Vibe',
      'kit.vibeCardDesc': 'Automatically tailors SEO titles, English intro hook, and hashtags.',
      'kit.vibeViral': '🔥 Viral',
      'kit.vibeChristmas': '🎄 Christmas',
      'kit.vibeGym': '💀 Gym / Aggressive',
      'kit.vibeSlowed': '🌙 Slowed & Reverb',
      'kit.timingCardTitle': '2. Duration & Tracklist (#1 to #10)',
      'kit.timingCardDesc': 'Track names pulled live from Studio covers. Edit any timestamp or add artist credits.',
      'kit.avgDurationLabel': 'Average track duration (mm:ss)',
      'kit.avgDurationAria': 'Average track duration in minutes and seconds',
      'kit.recalcBtn': 'Recalculate times',
      'kit.recalcTitle': 'Automatically recalculate 00:00 timestamps from average duration',
      'kit.syncNamesBtn': 'Pull Studio names',
      'kit.syncNamesTitle': 'Restore original names from covers currently loaded in Studio',
      'kit.timestampInputAria': 'Track #{n} timestamp',
      'kit.trackInputAria': 'Track #{n} title',
      'kit.trackPlaceholder': 'Track {n}',
      'kit.slotLoadedTitle': 'Cover loaded in slot #{n}',
      'kit.slotEmptyTitle': 'Slot #{n} empty in Studio (using editable placeholder)',

      'kit.seoBlockTitle': 'YouTube SEO Title',
      'kit.seoBlockSubtitle': 'Click one of the 3 variations below or customize before copying',
      'kit.seoVariationBadge': 'Variation {n}',
      'kit.seoSelectedLabel': 'Selected title to copy:',
      'kit.seoSelectedAria': 'Selected YouTube SEO title',
      'kit.copyTitleBtn': 'Copy Title',

      'kit.descBlockTitle': 'Full Video Description (English)',
      'kit.descBlockSubtitle': 'Includes vibe hook, channel links, 00:00 chapters, copyright notice, and hashtags',
      'kit.descLinksHint': 'Manage links (Spotify / Discord / YouTube)',
      'kit.descTextareaAria': 'Generated full YouTube description',
      'kit.copyDescBtn': 'Copy Description',

      'kit.pollBlockTitle': 'Community Tab Post / Poll',
      'kit.pollBlockSubtitle': 'Engagement post + 4 poll options automatically pulled from your top tracks',
      'kit.pollTextLabel': 'Community poll post text:',
      'kit.pollTextAria': 'Community tab post text',
      'kit.copyPollTextBtn': 'Copy Post Text',
      'kit.pollOptionsLabel': '4 poll options (click to copy individually):',
      'kit.pollOptionBadge': 'Option {n}',
      'kit.copyOptionBtn': 'Copy',
      'kit.copyPollAllBtn': 'Copy Post + Options',

      // =========================================================
      // SCREEN 4: DRAFTS / SAVED PROJECTS (PHASE 5B — IndexedDB)
      // =========================================================
      'drafts.topTitle': 'Browser Saved Projects',
      'drafts.topDesc': 'Save A/B test variations (White vs Black Banner), titles, and all 10 cover color/zoom edits with full offline support.',
      'drafts.countZero': '0 projects',
      'drafts.countSingle': '1 saved project',
      'drafts.countMultiple': '{count} saved projects',
      'drafts.sidebarCountAria': '{count} saved drafts',
      'drafts.saveCurrentBtn': 'Save current project',
      'drafts.emptyTitle': 'No saved drafts yet',
      'drafts.emptyDesc': 'Build your 5×2 grid in the Studio and save your first thumbnail here to test A/B banner variations, compare titles, or resume later.',
      'drafts.emptySaveBtn': 'Save current Studio project',
      'drafts.emptyGoStudioBtn': 'Go to Studio',
      'drafts.cardCoversBadge': '{count}/10 covers',
      'drafts.cardWhiteBanner': 'White Banner',
      'drafts.cardBlackBanner': 'Black Banner',
      'drafts.cardUpdated': 'Saved {date}',
      'drafts.openBtn': 'Open in Studio',
      'drafts.duplicateBtn': 'Duplicate',
      'drafts.duplicateTitle': 'Duplicate project to create an A/B test variation',
      'drafts.renameBtn': 'Rename',
      'drafts.renameTitle': 'Rename this draft',
      'drafts.deleteBtn': 'Delete',
      'drafts.deleteTitle': 'Permanently delete this draft',
      'drafts.copySuffix': '(Copy)',
      'drafts.defaultName': 'zERO Project',

      // Drafts Modals (Save / Rename / Delete)
      'drafts.modalSaveTitle': 'Save Project to Drafts',
      'drafts.modalSaveDesc': 'Stores the mini preview, banner title, strip color, and all 10 covers with their editor adjustments.',
      'drafts.modalRenameTitle': 'Rename Draft',
      'drafts.modalRenameDesc': 'Choose a clear name to easily identify this project variation.',
      'drafts.modalNameLabel': 'Project name',
      'drafts.modalNamePlaceholder': 'e.g., TOP 10 VIRAL 2027 (Black Banner)',
      'drafts.modalCancelBtn': 'Cancel',
      'drafts.modalConfirmSaveBtn': 'Save draft',
      'drafts.modalConfirmRenameBtn': 'Save name',
      'drafts.modalDeleteTitle': 'Delete draft?',
      'drafts.modalDeleteDesc': 'Are you sure you want to delete "{name}"? This will remove the saved project from this browser.',
      'drafts.modalConfirmDeleteBtn': 'Yes, delete',

      // =========================================================
      // SCREEN 5: PREFERENCES (PHASE 5B — localStorage)
      // =========================================================
      'prefs.card1Title': '1. Appearance & Language',
      'prefs.card1Desc': 'Instantly synced with the top header and desktop footer controls.',
      'prefs.themeLabel': 'Interface Theme',
      'prefs.themeDark': 'Dark Mode',
      'prefs.themeLight': 'Light Mode',
      'prefs.langLabel': 'Application Language',
      'prefs.langPt': 'Português (BR)',
      'prefs.langEn': 'English (EN)',

      'prefs.card2Title': '2. Studio & Export',
      'prefs.card2Desc': 'Configure default live preview guides and JPG compression quality.',
      'prefs.ytBadgeTitle': 'Show "12:00" duration badge on preview',
      'prefs.ytBadgeDesc': 'Bottom-right visual guide to protect cover #10 (never appears in exported files).',
      'prefs.jpgQualityLabel': 'Default JPG export quality',
      'prefs.jpgQualityDesc': 'Controls the balance between maximum sharpness and lightweight file size (< 2MB for YouTube). Default: 92%.',
      'prefs.defaultBannerLabel': 'Default center banner color on startup / clear',
      'prefs.defaultBannerDesc': 'Sets the banner color applied when launching the app or clearing the grid.',
      'prefs.bannerWhite': 'White Banner',
      'prefs.bannerBlack': 'Black Banner',

      'prefs.card3Title': '3. Channel Links',
      'prefs.card3Desc': 'Used for the Desktop Footer social icons and automatically inserted into YouTube Kit descriptions.',
      'prefs.youtubeLabel': 'YouTube Channel URL',
      'prefs.youtubePlaceholder': 'https://www.youtube.com/@yourchannel',
      'prefs.discordLabel': 'Discord Server URL',
      'prefs.discordPlaceholder': 'https://discord.gg/yourinvite',
      'prefs.spotifyLabel': 'Spotify Playlist URL',
      'prefs.spotifyPlaceholder': 'https://open.spotify.com/playlist/...',
      'prefs.linkStatusCustom': 'Custom',
      'prefs.linkStatusDefault': 'Default (config.js)',
      'prefs.linkStatusEmpty': 'Not configured',
      'prefs.saveLinksBtn': 'Save channel links',
      'prefs.autoSaveHint': 'Changes are saved and applied automatically.',

      'prefs.card4Title': '4. App (PWA) & Storage',
      'prefs.card4Desc': 'Install as a standalone app and manage your local preferences.',
      'prefs.pwaTitle': 'Install Application (PWA)',
      'prefs.pwaInstalledBadge': 'Installed',
      'prefs.pwaReadyBadge': 'Available',
      'prefs.pwaManualBadge': 'PWA',
      'prefs.pwaReadyDesc': 'Install zERO Thumb Maker in a dedicated window for instant launch and 100% offline access.',
      'prefs.pwaInstalledDesc': 'zERO Thumb Maker is already installed and running as a standalone app on this device.',
      'prefs.pwaManualDesc': 'To install in this browser, open your browser menu ("Install app" in Chrome/Edge or "Add to Home Screen" in Safari/iOS).',
      'prefs.installAppBtn': 'Install App (PWA)',
      'prefs.installGuideBtn': 'View install instructions',
      'prefs.resetTitle': 'Restore Default Preferences',
      'prefs.resetDesc': 'Resets only theme, JPG quality, default banner color, and custom link overrides without deleting any saved drafts.',
      'prefs.resetBtn': 'Restore default preferences',
      'prefs.resetModalTitle': 'Restore default preferences?',
      'prefs.resetModalDesc': 'Your appearance, export, and custom link preferences will be reset to their original defaults. Your saved drafts will NOT be deleted.',
      'prefs.resetConfirmBtn': 'Restore defaults',

      // Desktop-Only Footer (Phase 5A / 5B)
      'footer.tagline': 'zERO Thumb Maker • 100% local browser processing',
      'footer.langHeading': 'LANGUAGE',
      'footer.langLabel': 'Language:',
      'footer.langSelectAria': 'Select interface language',
      'footer.langPtOption': 'Português (Brasil)',
      'footer.langEnOption': 'English',
      'footer.switchPt': 'Portuguese (PT-BR)',
      'footer.switchEn': 'English (EN)',
      'footer.colProject': 'Project',
      'footer.colPolicy': 'Policy',
      'footer.colSocial': 'Social',
      'footer.linkAbout': 'About',
      'footer.linkShortcuts': 'Shortcuts',
      'footer.linkChangelog': 'What’s New',
      'footer.linkTerms': 'Terms',
      'footer.linkPrivacy': 'Privacy',
      'footer.linkInstall': 'Install App',
      'footer.discordAria': 'Open Discord',
      'footer.youtubeAria': 'Open YouTube',
      'footer.copyright': '© 2026 zERO Thumb Maker • 100% local on-device processing',

      // Desktop Footer Info Modals
      'infoModal.closeAria': 'Close dialog',
      'infoModal.closeBtn': 'Close',

      'infoModal.about.badge': 'zERO • v2.0',
      'infoModal.about.title': 'About zERO Thumb Maker',
      'infoModal.about.p1': 'zERO Thumb Maker is a Progressive Web App (PWA) studio designed for Phonk and Funk mix creators to build 5×2 grid thumbnails with exact 1280×720 pixel output.',
      'infoModal.about.p2': 'Features an integrated Cover Library, per-slot non-destructive image editor, White/Black Banner A/B selector, YouTube Kit with automatic tracklist & timestamps, IndexedDB local Drafts, and customizable Preferences.',

      'infoModal.shortcuts.badge': 'Desktop Productivity',
      'infoModal.shortcuts.title': 'Keyboard Shortcuts & Quick Actions',
      'infoModal.shortcuts.s1Key': 'Ctrl + S / Cmd + S',
      'infoModal.shortcuts.s1Desc': 'Immediately exports and downloads the PNG thumbnail (1280×720).',
      'infoModal.shortcuts.s2Key': 'Esc',
      'infoModal.shortcuts.s2Desc': 'Closes open modals, returns from the Cover Editor to Studio controls, or exits Swap Mode.',
      'infoModal.shortcuts.s3Key': 'Click on cover',
      'infoModal.shortcuts.s3Desc': 'Opens the integrated Cover Editor beside the preview on PC (or in a sheet on mobile).',
      'infoModal.shortcuts.s4Key': 'Double-click slider',
      'infoModal.shortcuts.s4Desc': 'Resets only that specific adjustment back to its default value.',
      'infoModal.shortcuts.s5Key': 'Drag & Drop',
      'infoModal.shortcuts.s5Desc': 'Drop up to 10 images from your computer straight onto the 1280×720 Preview.',

      'infoModal.changelog.badge': 'Release History',
      'infoModal.changelog.title': 'What’s New',
      'infoModal.changelog.v5bTitle': 'v2.0 (Phase 5B) — YouTube Kit, IndexedDB Drafts & Preferences',
      'infoModal.changelog.v5bDesc': 'Full SEO Title generator, English description builder with automatic timestamps, and Community Poll generator; local Drafts with 384×216 mini previews and A/B duplication; full Preferences screen.',
      'infoModal.changelog.v5aTitle': 'v1.5 (Phase 5A) — Dark Black & Gray Studio + Pro Layout',
      'infoModal.changelog.v5aDesc': 'Neutral Black & Gray aesthetic, collapsible PC Sidebar, native mobile Bottom Bar, side-by-side Studio, A/B White/Black Banner selector, and integrated right-column Editor on PC.',
      'infoModal.changelog.v4Title': 'v1.4 (Phase 4) — Individual Download, Light/Dark, PT/EN & PWA',
      'infoModal.changelog.v4Desc': 'Individual cover preview & download modal (PNG/JPG), Sun/Moon theme toggle, instant PT-BR/EN translation, and offline installable PWA.',
      'infoModal.changelog.v3Title': 'v1.3 (Phases 1 to 3) — 5×2 Grid, Catalog & Non-Destructive Editor',
      'infoModal.changelog.v3Desc': 'Pixel-perfect 1280×720 rendering, local Phonk cover catalog, and per-slot editor with Phonk Boost preset and real-time sharpness.',

      'infoModal.terms.badge': 'Terms of Use',
      'infoModal.terms.title': 'Terms of Use',
      'infoModal.terms.p1': 'zERO Thumb Maker is a free tool provided to streamline the visual creation of 1280×720 thumbnails for music videos and mixes.',
      'infoModal.terms.p2': 'All musical artwork and covers belong to their respective artists, producers, and labels. Users are solely responsible for the files they upload, edit, and publish.',

      'infoModal.privacy.badge': '100% Local & Private',
      'infoModal.privacy.title': 'Privacy Policy',
      'infoModal.privacy.p1': '100% local on-device processing: every uploaded image is processed exclusively inside your own browser via HTML5 Canvas.',
      'infoModal.privacy.p2': 'No images, covers, or text are ever sent to external servers. The app only uses browser local storage (localStorage, IndexedDB, and PWA Cache) to remember language, preferences, saved drafts, and offline access.',

      'infoModal.install.badge': 'PWA Application',
      'infoModal.install.title': 'Install zERO Thumb Maker',
      'infoModal.install.alreadyInstalled': 'zERO Thumb Maker is already installed and running as an app on your device!',
      'infoModal.install.p1': 'Install zERO Thumb Maker on desktop or mobile to launch it in a dedicated window without browser bars and with fast offline access.',
      'infoModal.install.stepDesktop': 'On Desktop (Chrome / Edge): click the "Install App Now" button below or the install icon in your address bar.',
      'infoModal.install.stepAndroid': 'On Android (Chrome): open the browser ⋮ menu and tap "Install app" or "Add to Home screen".',
      'infoModal.install.stepIos': 'On iPhone / iPad (Safari): tap Share and select "Add to Home Screen".',
      'infoModal.install.installNowBtn': 'Install App Now',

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
      'toast.discordNotConfigured': 'Configure your Discord link in Preferences (or ./js/config.js)',
      'toast.youtubeNotConfigured': 'Configure your YouTube link in Preferences (or ./js/config.js)',
      'toast.appInstalled': 'zERO Thumb Maker installed successfully!',
      'toast.copiedTitle': 'SEO title copied to clipboard!',
      'toast.copiedDesc': 'Full description copied to clipboard!',
      'toast.copiedPollText': 'Community post text copied!',
      'toast.copiedPollOption': 'Poll option {n} copied!',
      'toast.copiedPollAll': 'Community post and poll options copied!',
      'toast.copyError': 'Could not copy automatically. Please select and copy manually.',
      'toast.timestampsRecalculated': 'Timestamps automatically recalculated!',
      'toast.tracksSynced': 'Track names synced from Studio!',
      'toast.draftSaved': 'Draft "{name}" saved successfully!',
      'toast.draftLoaded': 'Project "{name}" opened in Studio!',
      'toast.draftDuplicated': 'Variation "{name}" duplicated!',
      'toast.draftRenamed': 'Draft renamed to "{name}"!',
      'toast.draftDeleted': 'Draft deleted.',
      'toast.draftNameRequired': 'Please enter a project name.',
      'toast.draftError': 'Could not access local drafts storage in this browser.',
      'toast.linksSaved': 'Channel links saved and applied!',
      'toast.prefsReset': 'Default preferences restored (saved drafts kept)!',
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

    updateLangControlsUI();
  }

  function updateLangControlsUI() {
    const isPt = currentLang === 'pt';

    const ptBtn = document.getElementById('langPtBtn');
    const enBtn = document.getElementById('langEnBtn');
    if (ptBtn && enBtn) {
      const activeClass =
        'px-2.5 py-1 rounded-md text-xs font-bold bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-[#09090b] transition-all';
      const inactiveClass =
        'px-2.5 py-1 rounded-md text-xs font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-all';

      ptBtn.className = isPt ? activeClass : inactiveClass;
      enBtn.className = !isPt ? activeClass : inactiveClass;
      ptBtn.setAttribute('aria-pressed', String(isPt));
      enBtn.setAttribute('aria-pressed', String(!isPt));
    }

    const footerSelect = document.getElementById('footerLangSelect');
    if (footerSelect && footerSelect.value !== currentLang) {
      footerSelect.value = currentLang;
    }
  }

  function setLang(lang) {
    if (lang !== 'pt' && lang !== 'en') return;
    if (currentLang === lang) {
      updateLangControlsUI();
      return;
    }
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

  function bindLangControls() {
    const ptBtn = document.getElementById('langPtBtn');
    const enBtn = document.getElementById('langEnBtn');
    const footerSelect = document.getElementById('footerLangSelect');

    if (ptBtn) {
      ptBtn.addEventListener('click', () => setLang('pt'));
    }
    if (enBtn) {
      enBtn.addEventListener('click', () => setLang('en'));
    }
    if (footerSelect) {
      footerSelect.value = currentLang;
      footerSelect.addEventListener('change', (e) => {
        setLang(e.target.value);
      });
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
      bindLangControls();
      applyTranslations();
    },
  };
})();
