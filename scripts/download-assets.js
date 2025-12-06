const fs = require('fs-extra');
const path = require('path');

// Dynamic import for node-fetch
let fetch;

async function getFetch() {
  if (!fetch) {
    const fetchModule = await import('node-fetch');
    fetch = fetchModule.default;
  }
  return fetch;
}

function sanitizeComponent(component) {
  return component || 'unknown_component';
}

function getFileExtension(url) {
  const parsed = new URL(url);
  const pathname = parsed.pathname;
  return path.extname(pathname).split('?')[0];
}

async function downloadAndReplaceAsset(node, jsonName, component) {
  const fetchFn = await getFetch();
  
  const id = node.id;
  const fileUrl = node.filename;
  
  if (!fileUrl || !fileUrl.startsWith('http')) return;
  
  const ext = getFileExtension(fileUrl);
  const assetFilename = `${id}${ext}`;
  const localRelativePath = `images/${jsonName}/${component}/${assetFilename}`;
  const localFullPath = path.join('public', localRelativePath);
  
  // Download and save file
  const res = await fetchFn(fileUrl);
  if (!res.ok) {
    console.warn(`⚠️ Failed to download ${fileUrl}: ${res.status}`);
    return;
  }
  
  const buffer = await res.buffer();
  await fs.ensureDir(path.dirname(localFullPath));
  await fs.writeFile(localFullPath, buffer);
  
  // Update path in original node
  node.filename = '/' + localRelativePath.replace(/\\/g, '/');
}

async function processNode(node, jsonName, componentPath = []) {
  if (Array.isArray(node)) {
    await Promise.all(node.map((item) => processNode(item, jsonName, componentPath)));
  } else if (typeof node === 'object' && node !== null) {
    if (node.fieldtype === 'asset' && node.id) {
      const component = sanitizeComponent(node.component || componentPath[componentPath.length - 2]);
      await downloadAndReplaceAsset(node, jsonName, component);
    }
    
    for (const key of Object.keys(node)) {
      await processNode(node[key], jsonName, [...componentPath, key]);
    }
  }
}

async function downloadAssets(jsonPath) {
  const jsonName = path.basename(jsonPath, '.json');
  const outputPath = path.join('public', 'data', `${jsonName}.json`);
  
  const rawJson = await fs.readJson(jsonPath);
  await processNode(rawJson, jsonName);
  
  await fs.ensureDir(path.dirname(outputPath));
  await fs.writeJson(outputPath, rawJson, { spaces: 2 });
  console.log(`✅ Saved updated JSON to ${outputPath}`);
}

if (require.main === module) {
  const inputPathArg = process.argv[2];
  if (!inputPathArg) {
    console.error('❌ Please provide a path to the input JSON file.');
    console.error('Usage: node download-assets.js ./path/to/input.json');
    process.exit(1);
  }
  
  downloadAssets(inputPathArg).catch((err) => {
    console.error('❌ Error processing assets:', err);
    process.exit(1);
  });
}

module.exports = { downloadAssets };