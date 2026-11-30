const fs = require('fs');
const path = require('path');

// Extract the JS script block from index.html and evaluate the CAD engine in a sandbox
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error('Could not find script block');
  process.exit(1);
}

// Extract up to section 7 (before DOM bindings)
const fullScript = scriptMatch[1];
const cutIdx = fullScript.indexOf('// 4. INTERACTIVE 3D');
const exportIdx = fullScript.indexOf('// 6. NATIVE CAD EXPORTERS');
const domIdx = fullScript.indexOf('function triggerDownload');

const cadEngineCode =
  fullScript.slice(0, cutIdx) +
  '\n' +
  fullScript.slice(exportIdx, domIdx) +
  '\nmodule.exports = { ARCHETYPE_PRESETS, computeDerivedMetrics, evaluateDFMRules, generateClamshellCAD, setModel: (m) => { currentCADModel = m; }, exportBinarySTL, exportISO10303STEP };';

const modPath = path.join(__dirname, '_temp_engine.js');
fs.writeFileSync(modPath, cadEngineCode);
const engine = require(modPath);
fs.unlinkSync(modPath);

function checkWatertightManifold(solid) {
  // Quantize vertices to 1e-3 mm to check geometric edge pairing
  const vKey = (idx) => {
    const v = solid.vertices[idx];
    if (!v || v.some(x => !Number.isFinite(x))) {
      throw new Error(`Invalid vertex at ${idx}: ${JSON.stringify(v)}`);
    }
    return `${v[0].toFixed(3)},${v[1].toFixed(3)},${v[2].toFixed(3)}`;
  };

  const undirectedEdgeCounts = new Map();
  const directedEdgeCounts = new Map();
  let degenerateTris = 0;

  for (const [a, b, c] of solid.tris) {
    const ka = vKey(a), kb = vKey(b), kc = vKey(c);
    if (ka === kb || kb === kc || kc === ka) {
      degenerateTris++;
      continue;
    }
    const edges = [[ka, kb], [kb, kc], [kc, ka]];
    for (const [u, v] of edges) {
      const dKey = `${u}->${v}`;
      directedEdgeCounts.set(dKey, (directedEdgeCounts.get(dKey) || 0) + 1);
      const uKey = u < v ? `${u}|${v}` : `${v}|${u}`;
      undirectedEdgeCounts.set(uKey, (undirectedEdgeCounts.get(uKey) || 0) + 1);
    }
  }

  let openBoundaryEdges = 0;
  let nonManifoldEdges = 0;
  for (const [eKey, count] of undirectedEdgeCounts.entries()) {
    if (count === 1) openBoundaryEdges++;
    else if (count % 2 !== 0) nonManifoldEdges++;
  }

  let reversedOrientationPairs = 0;
  for (const [uKey, count] of undirectedEdgeCounts.entries()) {
    if (count === 2) {
      const [u, v] = uKey.split('|');
      const fwd = directedEdgeCounts.get(`${u}->${v}`) || 0;
      const rev = directedEdgeCounts.get(`${v}->${u}`) || 0;
      if (fwd !== 1 || rev !== 1) reversedOrientationPairs++;
    }
  }

  return {
    partName: solid.partName,
    vertices: solid.vertices.length,
    triangles: solid.tris.length,
    quads: solid.quads.length,
    degenerateTris,
    totalUniqueEdges: undirectedEdgeCounts.size,
    openBoundaryEdges,
    nonManifoldEdges,
    reversedOrientationPairs
  };
}

for (const [presetName, params] of Object.entries(engine.ARCHETYPE_PRESETS)) {
  const model = engine.generateClamshellCAD(params);
  engine.setModel(model);
  const botReport = checkWatertightManifold(model.bottomShell);
  const topReport = checkWatertightManifold(model.topShell);
  console.log(`\n=== PRESET: ${presetName} ===`);
  console.log('Bottom Shell:', JSON.stringify(botReport));
  console.log('Top Shell:   ', JSON.stringify(topReport));
  if (botReport.openBoundaryEdges > 0 || topReport.openBoundaryEdges > 0) {
    console.error('ERROR: Found open boundary edges!');
    process.exit(1);
  }
  if (botReport.reversedOrientationPairs > 0 || topReport.reversedOrientationPairs > 0) {
    console.warn(`Note: reversedOrientationPairs bot=${botReport.reversedOrientationPairs} top=${topReport.reversedOrientationPairs}`);
  }
}

// Also test exporting sample .STEP and .STL files for iot_pod
const defaultModel = engine.generateClamshellCAD(engine.ARCHETYPE_PRESETS.iot_pod);
engine.setModel(defaultModel);

const stlOut = engine.exportBinarySTL('assembly');
const stepOut = engine.exportISO10303STEP('assembly');

const outDir = path.join(__dirname, 'sample_exports');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'clamshell_assembly_88x56x24mm.stl'), Buffer.from(stlOut.buffer));
fs.writeFileSync(path.join(outDir, 'clamshell_assembly_88x56x24mm.step'), stepOut.stepContent);

console.log(`\nSample Binary STL written: ${stlOut.buffer.byteLength} bytes (${stlOut.totalTris} triangles)`);
console.log(`Sample ISO 10303-21 STEP written: ${stepOut.stepContent.length} bytes (${stepOut.totalBrepFaces} B-Rep faces, ${stepOut.totalEntities} entities)`);
