// 用法：REF=<参考帧目录> node tools/cmp.mjs S02 S03 ...  按参考片抽帧时刻（<REF>/<id>_NN.jpg，见 scripts/ref_frames.py）渲同一时刻，
// 拼左右对照图到 out/cmp/<id>.jpg。没有参考片时设 REF=none，只出本片的帧序列 out/cmp/<id>/r_NN.jpg。
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
// 优先用本机浏览器，避免 Remotion 第一次运行时自动下载约百 MB 的 Chrome Headless Shell（下载要先征得用户同意）。
// 可用环境变量 REMOTION_BROWSER 指定；都找不到才退回 Remotion 自己的下载。
const browserExecutable = [process.env.REMOTION_BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p)) ?? null;
const ids = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync('src/timing.json', 'utf8'));
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.tsx') });
try {
  for (const id of ids) {
    const pg = timing.pages.find((p) => p.stableId === id); const d = pg.frames / 30;
    const n = Math.max(4, Math.min(16, Math.floor(d / 0.8)));
    const comp = await selectComposition({ browserExecutable,  serveUrl, id, inputProps: {} });
    fs.mkdirSync(`out/cmp/${id}`, { recursive: true });
    const outs = [];
    for (let k = 0; k < n; k++) {
      const ts = 0.15 + k * (d - 0.3) / (n - 1);
      const f = Math.min(pg.frames - 1, Math.round(ts * 30));
      const o = `out/cmp/${id}/r_${String(k).padStart(2, '0')}.jpg`;
      await renderStill({ browserExecutable,  composition: comp, serveUrl, output: o, frame: f, imageFormat: 'jpeg', scale: 0.5 });
      outs.push(o);
    }
    if (process.env.REF !== 'none') execFileSync('python', ['tools/pair.py', id, String(n)], { stdio: 'inherit' });
  }
} finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }
