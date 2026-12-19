/**
 * ============================================================================
 * zERO Thumb Maker — Configurações Rápidas de Links e Imagens da UI (Fase 5A)
 * ============================================================================
 *
 * COMO EDITAR SEUS LINKS SOCIAIS:
 * 1. Cole o link completo (com https://) entre as aspas de `discordUrl` e `youtubeUrl`.
 * 2. Se um link ficar vazio (""), clicar no ícone exibirá um aviso discreto na tela.
 * 3. Se estiver preenchido, clicar no ícone abrirá o link em uma nova aba com segurança.
 *
 * COMO TROCAR LOGOS E ÍCONES SEM MEXER NO CÓDIGO:
 * Basta colar seus arquivos PNG na pasta "./assets/ui/" com os nomes:
 *   - logo-sidebar.png  (Logo do topo da barra lateral no PC)
 *   - logo-rodape.png   (Logo do rodapé no PC)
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
  },

  uiAssets: {
    logoSidebar: "./assets/ui/logo-sidebar.png",
    logoFooter: "./assets/ui/logo-rodape.png",
    iconDiscord: "./assets/ui/icon-discord.png",
    iconYoutube: "./assets/ui/icon-youtube.png",
  },
};
