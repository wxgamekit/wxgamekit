#!/usr/bin/env node
/**
 * 微信小游戏工程静态体检（零依赖，Node 18+）
 * 用法：node check_minigame.mjs <项目根目录>
 * 只做静态扫描，不替代真机验证。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.argv[2];
if (!ROOT || !fs.existsSync(ROOT)) {
  console.error('用法: node check_minigame.mjs <项目根目录>');
  process.exit(2);
}

const P0 = [], P1 = [], P2 = [], OK = [];
const MB = 1024 * 1024;
const KB = 1024;

const read = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
const readJson = (p) => { const t = read(p); if (!t) return null; try { return JSON.parse(t); } catch { return { __parseError: true }; } };
const walk = (dir, out = []) => {
  let items = [];
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const it of items) {
    if (it.name === 'node_modules' || it.name === '.git') continue;
    const full = path.join(dir, it.name);
    if (it.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
};

// ── 1. 配置 ─────────────────────────────────────────────
const pcPath = path.join(ROOT, 'project.config.json');
const pc = readJson(pcPath);
if (!pc) P0.push('缺少 project.config.json');
else if (pc.__parseError) P0.push('project.config.json 不是合法 JSON');
else {
  if (pc.compileType !== 'game') P0.push(`project.config.json 的 compileType=${pc.compileType ?? '未设置'}（应为 game）`);
  else OK.push('compileType=game');
  if (!pc.appid) P0.push('project.config.json 缺 appid（无法上传）');
  else if (pc.appid === 'touristappid') P1.push('appid 是测试号 touristappid，只能本地预览，不能上传');
  else OK.push(`appid=${pc.appid}`);
  const rootField = pc.miniprogramRoot || pc.gameRoot;
  if (rootField) {
    const abs = path.join(ROOT, rootField.replace(/^\.?\//, ''));
    if (!fs.existsSync(abs)) P0.push(`代码根目录不存在：${rootField}`);
  }
}

const gameJsonPath = path.join(ROOT, (pc && (pc.miniprogramRoot || pc.gameRoot)) || '', 'game.json');
const gj = readJson(gameJsonPath);
if (!gj) P1.push('缺少 game.json（deviceOrientation 等配置不明确）');
else if (gj.__parseError) P0.push('game.json 不是合法 JSON');
else {
  if (!gj.deviceOrientation) P2.push('game.json 未设置 deviceOrientation（默认竖屏可能不符预期）');
  else OK.push(`deviceOrientation=${gj.deviceOrientation}`);
  const subs = gj.subpackages || gj.subPackages || [];
  for (const s of subs) {
    const abs = path.join(path.dirname(gameJsonPath), s.root || '');
    if (!s.root || !fs.existsSync(abs)) P0.push(`分包 root 不存在：${s.root ?? '(空)'} → 运行时必 404`);
  }
  if (subs.length) OK.push(`分包 ${subs.length} 个`);
}

// ── 2. 包体（先扣掉 packOptions.ignore，才算真实进包体积）──────────
const all = walk(ROOT);
const stat = (f) => { try { return fs.statSync(f); } catch { return { size: 0 }; } };
const relOf = (f) => path.relative(ROOT, f).replace(/\\/g, '/');

const ignoreRules = [];
if (pc && !pc.__parseError && pc.packOptions && Array.isArray(pc.packOptions.ignore)) {
  for (const r of pc.packOptions.ignore) {
    const v = r && typeof r === 'object' ? r.value : r;
    if (!v || v === '*.md') { if (v) ignoreRules.push(String(v).replace(/^\*?\*?\//, '').replace(/\/$/, '')); continue; }
    ignoreRules.push(String(v).replace(/\\/g, '/').replace(/^\.?\//, '').replace(/^\*?\*?\//, '').replace(/\/$/, ''));
  }
}
const ignored = (rel) => ignoreRules.some(r => rel === r || rel.startsWith(r + '/') || (r.includes('*') && new RegExp('^' + r.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(rel)));

const subRoots = [];
if (gj && !gj.__parseError) {
  for (const s of (gj.subpackages || gj.subPackages || [])) {
    if (s.root) subRoots.push(path.resolve(path.dirname(gameJsonPath), s.root));
  }
}
const inSub = (f) => subRoots.some(r => path.resolve(f).startsWith(r));

let mainBytes = 0, ignoredBytes = 0, subBytes = 0;
const packed = [];
for (const f of all) {
  const size = stat(f).size;
  const rel = relOf(f);
  if (inSub(f)) { subBytes += size; continue; }
  if (ignored(rel)) { ignoredBytes += size; continue; }
  mainBytes += size;
  packed.push({ f: rel, size });
}
const totalBytes = mainBytes + subBytes;

const fmt = (b) => (b / MB).toFixed(2) + ' MB';
const MAIN_LIMIT = 4 * MB, TOTAL_LIMIT = 30 * MB;
const DEV_DIRS = /^(preview|screenshots?|docs?|design|designs?|\.idea|\.vscode|test|tests|mock|备份|素材源文件)\//i;
const devBytes = packed.filter(p => DEV_DIRS.test(p.f)).reduce((n, p) => n + p.size, 0);

if (mainBytes > MAIN_LIMIT) {
  if (devBytes > 0.3 * MB) {
    P0.push(`主包 ${fmt(mainBytes)} 超 4MB，其中 ${fmt(devBytes)} 是开发资料（preview/screenshots/docs 等），它们会被打进包：加进 project.config.json 的 packOptions.ignore，或移出工程目录`);
  } else {
    P0.push(`主包 ${fmt(mainBytes)} 超过 4MB 限制（以官方当期为准），先看下面的大文件分布`);
  }
} else {
  OK.push(`主包 ${fmt(mainBytes)}${ignoredBytes > 0 ? `（已排除 ignore 的 ${fmt(ignoredBytes)}）` : ''}`);
}
if (totalBytes > TOTAL_LIMIT) P0.push(`整包 ${fmt(totalBytes)} 超过 30MB 限制`);
else OK.push(`整包 ${fmt(totalBytes)}`);
if (subBytes > 0) OK.push(`分包合计 ${fmt(subBytes)}`);
if (ignoredBytes > 0) P2.push(`packOptions.ignore 已排除 ${fmt(ignoredBytes)} 开发资料，上传不会进包（确认这些确实不需要）`);

const bigFiles = packed.sort((a, b) => b.size - a.size).slice(0, 10);


// ── 3. JS 风险模式 ──────────────────────────────────────
const jsFiles = all.filter(f => /\.(js|mjs|cjs|ts)$/.test(f));
const hits = { alloc: [], sync: [], log: [], gradient: [] };
for (const f of jsFiles) {
  const text = read(f) || '';
  const lines = text.split('\n');
  let inLoop = false, depth = 0;
  lines.forEach((line, i) => {
    const at = `${path.relative(ROOT, f)}:${i + 1}`;
    if (/function\s+(render|update|step|tick|loop|fixedUpdate)\s*\(|setAnimationLoop|requestAnimationFrame/.test(line)) inLoop = true;
    if (inLoop && /\bnew\s+(Object|Array)?\s*[[{]/.test(line)) hits.alloc.push(at + '  ' + line.trim().slice(0, 70));
    if (inLoop && /setStorageSync|JSON\.parse/.test(line)) hits.sync.push(at + '  ' + line.trim().slice(0, 70));
    if (/console\.log/.test(line)) hits.log.push(at);
    if (/createLinearGradient|createRadialGradient/.test(line)) hits.gradient.push(at);
  });
}
if (hits.alloc.length) P1.push(`渲染/逻辑循环内创建对象 ${hits.alloc.length} 处（GC 抖动风险）`);
if (hits.sync.length) P1.push(`循环内同步存储/JSON 解析 ${hits.sync.length} 处（阻塞主线程）`);
if (hits.gradient.length > 3) P2.push(`渐变对象创建 ${hits.gradient.length} 处，建议缓存`);
if (hits.log.length > 0) P2.push(`console.log 残留 ${hits.log.length} 处`);

// ── 4. 异常兜底 ─────────────────────────────────────────
const allJsText = jsFiles.map(f => read(f) || '').join('\n');
if (!/wx\.onError|onUnhandledRejection|addEventListener\(['"]error/.test(allJsText))
  P1.push('未见全局错误捕获（wx.onError / onUnhandledRejection），线上崩溃将无痕迹');
if (/loadSubpackage/.test(allJsText) && !/loadSubpackage[\s\S]{0,400}?fail/.test(allJsText))
  P1.push('分包加载未见 fail 回调，加载失败会静默黑屏');
if (!/try\s*{[\s\S]{0,200}?setStorageSync/.test(allJsText) && /setStorageSync/.test(allJsText))
  P2.push('本地存储读写未见 try/catch，存储异常会中断流程');

// dpr 限制
if (/pixelRatio/.test(allJsText) && !/Math\.min\([^)]*pixelRatio/.test(allJsText))
  P2.push('像素比未见上限限制（建议 Math.min(devicePixelRatio, 2)）');

// ── 5. 审核残留词 ───────────────────────────────────────
const residual = [];
for (const f of all.filter(f => /\.(js|json|wxml|wxss|html)$/.test(f))) {
  const t = read(f) || '';
  for (const w of ['TODO', 'FIXME', '测试数据', 'debugger']) {
    if (t.includes(w)) residual.push(`${path.relative(ROOT, f)} 含 "${w}"`);
  }
}
if (residual.length) P2.push(`界面/代码残留调试痕迹 ${residual.length} 处`);

// ── 输出 ────────────────────────────────────────────────
const out = [];
out.push('微信小游戏工程体检 · ' + path.resolve(ROOT));
out.push('='.repeat(56));
out.push(`文件 ${all.length} 个 ｜ JS ${jsFiles.length} 个 ｜ 主包 ${fmt(mainBytes)} ｜ 整包 ${fmt(totalBytes)}`);
out.push('');
out.push('前 10 大文件（超包体先看这里）');
bigFiles.forEach(b => out.push(`  ${(b.size / KB).toFixed(1).padStart(9)} KB  ${b.f}`));
out.push('');

const sec = (title, arr, icon) => {
  out.push(`${icon} ${title}（${arr.length}）`);
  arr.slice(0, 15).forEach(x => out.push('   - ' + x));
  if (arr.length > 15) out.push(`   … 还有 ${arr.length - 15} 条`);
  out.push('');
};
sec('P0 阻断项', P0, '❌');
sec('P1 高优项', P1, '⚠️');
sec('P2 规范项', P2, '·');
out.push(`✅ 通过项（${OK.length}）`);
OK.slice(0, 12).forEach(x => out.push('   - ' + x));
out.push('');
out.push(P0.length ? '结论：别发，先清 P0' : P1.length ? '结论：修完再发' : '结论：静态检查通过，仍需真机验证');

console.log(out.join('\n'));
process.exit(P0.length ? 1 : 0);
