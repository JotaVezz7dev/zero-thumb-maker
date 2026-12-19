/**
 * ============================================================================
 * zERO Thumb Maker — Configurações Rápidas de Links e Imagens da UI (v2.0)
 * ============================================================================
 *
 * COMO EDITAR SEUS LINKS SOCIAIS:
 * 1. Cole o link completo (com https://) entre as aspas de `discordUrl`,
 *    `youtubeUrl` e `spotifyUrl` (ou configure diretamente na tela Preferências).
 * 2. Se um link for preenchido na tela "Preferências", ele sobrescreve o valor
 *    abaixo automaticamente no Rodapé e no Kit YouTube.
 * 3. Se ficar vazio (""), clicar no ícone exibirá um aviso discreto na tela.
 *
 * COMO TROCAR LOGOS E ÍCONES SEM MEXER NO CÓDIGO:
 * Basta colar seus arquivos na pasta "./assets/ui/" com os nomes:
 *   - logo-sidebar.jpg  (ou logo-sidebar.png — ícone quadrado da Sidebar PC e Header Mobile)
 *   - logo-rodape.png   (Logo horizontal com letras brancas e fundo transparente para o rodapé PC)
 *   - icon-discord.png  (Ícone PNG branco com fundo transparente)
 *   - icon-youtube.png  (Ícone PNG branco com fundo transparente)
 *
 * IMPORTANTE PARA GITHUB PAGES:
 * Mantenha sempre "./" no início dos caminhos locais (nunca use "/" sozinho no começo).
 */
window.ZERO_CONFIG = {
  social: {
    // Exemplo: "https://discord.gg/seuconvite"
    discordUrl: "https://discord.gg/8Z9WstczZm",

    // Exemplo: "https://www.youtube.com/@seucanal"
    youtubeUrl: "https://youtube.com/@zseven_yt?si=vSNXi9ye-ZdCQN9U",

    // Exemplo: "https://open.spotify.com/playlist/..."
    spotifyUrl: "",
  },

  uiAssets: {
    logoSidebar: "./assets/ui/logo-sidebar.jpg",
    logoFooter: "./assets/ui/logo-rodape.png",
    iconDiscord: "./assets/ui/icon-discord.png",
    iconYoutube: "./assets/ui/icon-youtube.png",
  },
};
