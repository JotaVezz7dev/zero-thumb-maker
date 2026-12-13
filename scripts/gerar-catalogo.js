#!/usr/bin/env node
/**
 * zERO Thumb Maker — Otimizador Automático de Capas + Gerador de Catálogo
 *
 * Otimiza imagens dentro de "./capas/" para WebP leve (máx. 600x600, quality 82)
 * com nomes de arquivo ASCII seguros para URL, preservando o nome legível para
 * exibição no "./capas/capas.json".
 *
 * Uso:
 *   node scripts/gerar-catalogo.js
 */

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Evita manter descritores de arquivo abertos no Windows/OneDrive
sharp.cache(false);

const ROOT_DIR = path.resolve(__dirname, '..');
const CAPAS_DIR = path.join(ROOT_DIR, 'capas');
const OUTPUT_JSON = path.join(CAPAS_DIR, 'capas.json');
const VALID_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const MAX_FILE_BYTES = 150 * 1024; // 150 KB
const MAX_DIMENSION = 600;         // 600x600 px
const WEBP_QUALITY = 82;

/**
 * Converte qualquer caminho do sistema operacional para barra normal "/"
 */
function toPosixPath(filePath) {
  return String(filePath).replace(/\\/g, '/');
}

/**
 * Formata bytes em unidade legível (B, KB ou MB)
 */
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

/**
 * Remove uma ou mais extensões de imagem no final do nome do arquivo
 * (trata tanto ".png" quanto extensões duplicadas do Windows como ".png.png")
 */
function stripImageExtensions(fileName) {
  const base = path.basename(fileName);
  const stripped = base.replace(/(?:\.(?:png|jpe?g|webp))+$/i, '');
  return stripped || path.parse(base).name;
}

/**
 * Formata o nome de uma subpasta como Categoria (ex.: "natal" -> "Natal", "drift-phonk" -> "Drift Phonk")
 */
function formatCategoryName(folderName) {
  const cleaned = String(folderName || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Geral';

  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Preserva o nome legível para exibição em MAIÚSCULAS trocando apenas "-" e "_" por espaço
 * Ex.: "dança-do-verão.png" -> "DANÇA DO VERÃO"
 *      "it's-play-time-funk.png" -> "IT'S PLAY TIME FUNK"
 */
function formatTrackName(fileName) {
  const rawBase = stripImageExtensions(fileName);
  return rawBase
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

/**
 * Gera a base do nome de arquivo seguro em ASCII para URL:
 * - minúsculo
 * - sem acentos e sem "ç"
 * - remove apóstrofos ("'") e exclamações/pontuações coladas ("!") sem virar hífen extra
 * - mantém apenas letras a-z, números 0-9 e hífen "-"
 * Ex.: "dança-do-verão" -> "danca-do-verao"
 *      "it's-play-time-funk" -> "its-play-time-funk"
 *      "haha!" -> "haha"
 */
function buildSafeAsciiBase(rawText) {
  const safe = String(rawText || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`"!¡?¿]+/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');

  return safe || 'capa';
}

/**
 * Carrega nomes legíveis já salvos em capas.json para não perder acentos/apóstrofos
 * em execuções futuras quando apenas o ".webp" ASCII seguro existir no disco.
 */
function loadPreviousDisplayNames() {
  const map = new Map();
  if (!fs.existsSync(OUTPUT_JSON)) return map;

  try {
    const raw = fs.readFileSync(OUTPUT_JSON, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return map;

    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const file = toPosixPath(String(item.file || '').trim());
      const name = String(item.name || '').trim();
      if (file && name) {
        map.set(file, name);
      }
    }
  } catch {
    // Ignora capas.json inválido ou antigo; será sobrescrito ao final
  }

  return map;
}

/**
 * Percorre recursivamente um diretório coletando arquivos de imagem válidos
 */
function collectImageFiles(dirPath, accumulator = []) {
  if (!fs.existsSync(dirPath)) {
    return accumulator;
  }

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      collectImageFiles(fullPath, accumulator);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (VALID_EXTENSIONS.has(ext)) {
        accumulator.push(fullPath);
      }
    }
  }

  return accumulator;
}

/**
 * Remove um arquivo com pequenas tentativas extras para evitar bloqueio transitório do OneDrive/Windows
 */
async function unlinkWithRetry(filePath, maxAttempts = 4) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return;
    } catch (err) {
      if (attempt === maxAttempts) throw err;
      await new Promise((resolve) => setTimeout(resolve, 120 * attempt));
    }
  }
}

/**
 * Renomeia arquivo tratando diferença apenas de maiúsculas/minúsculas no Windows (NTFS)
 */
function renameCaseSafeSync(fromPath, toPath) {
  if (fromPath === toPath) return;
  if (fromPath.toLowerCase() === toPath.toLowerCase()) {
    const tempPath = `${toPath}.tmp-${process.pid}-${Date.now()}`;
    fs.renameSync(fromPath, tempPath);
    fs.renameSync(tempPath, toPath);
  } else {
    fs.renameSync(fromPath, toPath);
  }
}

async function generateCatalog() {
  if (!fs.existsSync(CAPAS_DIR)) {
    fs.mkdirSync(CAPAS_DIR, { recursive: true });
  }

  const previousNamesByFile = loadPreviousDisplayNames();
  const imageFiles = collectImageFiles(CAPAS_DIR).sort((a, b) => {
    const aIsCanonicalWebp =
      path.basename(a).toLowerCase() === `${buildSafeAsciiBase(stripImageExtensions(a))}.webp`;
    const bIsCanonicalWebp =
      path.basename(b).toLowerCase() === `${buildSafeAsciiBase(stripImageExtensions(b))}.webp`;
    if (aIsCanonicalWebp !== bIsCanonicalWebp) {
      return aIsCanonicalWebp ? -1 : 1;
    }
    return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });
  });

  const usedTargetPathsLower = new Set();
  const usedIds = new Set();
  const rawItems = [];

  let totalBytesBefore = 0;
  let totalBytesAfter = 0;
  let optimizedCount = 0;
  let alreadyOptimizedCount = 0;

  for (const fullPath of imageFiles) {
    const dirOfFile = path.dirname(fullPath);
    const originalFileName = path.basename(fullPath);
    const strippedBase = stripImageExtensions(originalFileName);
    const safeBase = buildSafeAsciiBase(strippedBase);

    // Garante que dois arquivos diferentes na mesma execução nunca colidam no mesmo destino .webp
    let candidateBase = safeBase;
    let targetPath = path.join(dirOfFile, `${candidateBase}.webp`);
    let collisionSuffix = 2;
    while (usedTargetPathsLower.has(path.resolve(targetPath).toLowerCase())) {
      candidateBase = `${safeBase}-${collisionSuffix++}`;
      targetPath = path.join(dirOfFile, `${candidateBase}.webp`);
    }
    usedTargetPathsLower.add(path.resolve(targetPath).toLowerCase());

    const safeFileName = path.basename(targetPath);
    const relTargetFromCapas = toPosixPath(path.relative(CAPAS_DIR, targetPath));
    const posixCatalogFile = `./capas/${relTargetFromCapas}`;

    // Determina o nome legível para exibição:
    // Se o arquivo atual já é o .webp ASCII de uma execução anterior, reaproveita o nome com acentos/apóstrofos do capas.json
    let displayName = formatTrackName(originalFileName);
    if (originalFileName === safeFileName && previousNamesByFile.has(posixCatalogFile)) {
      const prevName = previousNamesByFile.get(posixCatalogFile);
      if (buildSafeAsciiBase(prevName) === safeBase) {
        displayName = prevName;
      }
    }

    // Lê o arquivo em memória para evitar lock de arquivo pelo libvips no Windows
    const inputBuffer = fs.readFileSync(fullPath);
    const beforeSize = inputBuffer.length;
    totalBytesBefore += beforeSize;

    const ext = path.extname(originalFileName).toLowerCase();
    const metadata = await sharp(inputBuffer).metadata();

    const isWebp = ext === '.webp' && metadata.format === 'webp';
    const isWithinSize = beforeSize <= MAX_FILE_BYTES;
    const isWithinDimensions =
      (metadata.width || 0) <= MAX_DIMENSION &&
      (metadata.height || 0) <= MAX_DIMENSION;

    const needsSharpOptimization = !isWebp || !isWithinSize || !isWithinDimensions;
    const isSamePhysicalFile =
      path.resolve(fullPath).toLowerCase() === path.resolve(targetPath).toLowerCase();

    let afterSize = beforeSize;

    if (needsSharpOptimization) {
      const outputBuffer = await sharp(inputBuffer)
        .rotate()
        .resize(MAX_DIMENSION, MAX_DIMENSION, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: WEBP_QUALITY })
        .toBuffer();

      if (isSamePhysicalFile) {
        fs.writeFileSync(fullPath, outputBuffer);
        if (fullPath !== targetPath) {
          renameCaseSafeSync(fullPath, targetPath);
        }
      } else {
        fs.writeFileSync(targetPath, outputBuffer);
        await unlinkWithRetry(fullPath);
      }

      afterSize = outputBuffer.length;
      optimizedCount++;
    } else {
      // Já é .webp otimizado (<= 150 KB e <= 600x600); apenas garante o nome ASCII seguro
      if (!isSamePhysicalFile) {
        fs.writeFileSync(targetPath, inputBuffer);
        await unlinkWithRetry(fullPath);
      } else if (fullPath !== targetPath) {
        renameCaseSafeSync(fullPath, targetPath);
      }
      alreadyOptimizedCount++;
    }

    totalBytesAfter += afterSize;

    // Monta metadados do item para capas.json
    const segments = relTargetFromCapas.split('/').filter(Boolean);
    const hasSubfolder = segments.length > 1;
    const category = hasSubfolder ? formatCategoryName(segments[0]) : 'Geral';

    const relWithoutExt = relTargetFromCapas.replace(/\.webp$/i, '');
    const idSeed = hasSubfolder ? relWithoutExt : `geral-${relWithoutExt}`;
    const baseId = buildSafeAsciiBase(idSeed.replace(/\//g, '-')) || 'capa';

    let uniqueId = baseId;
    let idSuffix = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseId}-${idSuffix++}`;
    }
    usedIds.add(uniqueId);

    rawItems.push({
      id: uniqueId,
      name: displayName,
      category,
      file: posixCatalogFile,
    });
  }

  // Ordena alfabeticamente por categoria e depois por nome
  rawItems.sort((a, b) => {
    const catCompare = a.category.localeCompare(b.category, 'pt-BR', {
      sensitivity: 'base',
    });
    if (catCompare !== 0) return catCompare;

    const nameCompare = a.name.localeCompare(b.name, 'pt-BR', {
      sensitivity: 'base',
      numeric: true,
    });
    if (nameCompare !== 0) return nameCompare;

    return a.file.localeCompare(b.file);
  });

  fs.writeFileSync(OUTPUT_JSON, `${JSON.stringify(rawItems, null, 2)}\n`, 'utf8');

  // Resumo por categoria e economia de tamanho no console
  const categoryCounts = new Map();
  for (const item of rawItems) {
    categoryCounts.set(item.category, (categoryCounts.get(item.category) || 0) + 1);
  }

  const savedBytes = Math.max(0, totalBytesBefore - totalBytesAfter);
  const savedPercent =
    totalBytesBefore > 0 ? ((savedBytes / totalBytesBefore) * 100).toFixed(1) : '0.0';

  console.log('====================================================');
  console.log(' zERO Thumb Maker — Catálogo de Capas Otimizado');
  console.log('====================================================');
  console.log(` Total de capas indexadas : ${rawItems.length}`);
  console.log(`   • Otimizadas agora     : ${optimizedCount}`);
  console.log(`   • Já otimizadas        : ${alreadyOptimizedCount}`);
  console.log(` Total de categorias      : ${categoryCounts.size}`);
  if (categoryCounts.size > 0) {
    for (const [cat, count] of categoryCounts.entries()) {
      console.log(`   • ${cat}: ${count} capa(s)`);
    }
  }
  console.log('----------------------------------------------------');
  console.log(` Tamanho antes            : ${formatBytes(totalBytesBefore)} (${totalBytesBefore.toLocaleString('pt-BR')} bytes)`);
  console.log(` Tamanho depois           : ${formatBytes(totalBytesAfter)} (${totalBytesAfter.toLocaleString('pt-BR')} bytes)`);
  console.log(` Economia total           : ${formatBytes(savedBytes)} (-${savedPercent}%)`);
  console.log('----------------------------------------------------');
  console.log(' Arquivo gerado           : ./capas/capas.json');
  console.log('====================================================');
}

generateCatalog().catch((err) => {
  console.error('Erro ao otimizar capas e gerar catálogo:', err);
  process.exit(1);
});
