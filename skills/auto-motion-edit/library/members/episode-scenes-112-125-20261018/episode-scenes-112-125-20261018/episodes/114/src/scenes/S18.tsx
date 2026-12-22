// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S18（v2）：上传只要一句话。
// 首帧：S17 的 RepoCard 在后面继续退（缩小+失焦+淡出），上传录屏窗口从近处压上来（scale 1.12→1，0.5s）。
// 录屏规则：推近到提示词可读（黑框圈出“一句话”）→ 快放：仓库建议、确认仓库名、创建并推送成功 → T09k 文件过滤（保留）
// → 刷新后的仓库页，镜头推到文件列表三行（= S19 首帧）。录屏全屏无角标，“完全访问”继续遮挡。
import React from 'react';
import { Sequence } from 'remotion';
import { clamp, mix, q } from '../kit/theme';
import { Frame, Sfx, useT } from '../kit/ui';
import { cue } from '../lib/shell';
import { Plate, Shot, camAt, markV } from '../components/v2c-kit';
import { RepoCardV } from '../components/v2c-RepoCard';
import { FileFilter } from '../components/v2c-FileFilter';
import maskUpload from '../masks/upload.json';

const ID = 'S18';
const c = (n: number) => cue(ID, n);
const SRC = 'media/ep114-upload.mp4';
const UW = 2496, UH = 1458;
/** S18 末 / S19 首：仓库页静帧与镜头 */
export const S18_END = { from: 17.45, cam: { x: 0.363, y: 0.654, z: 1.45 } };

export const S18: React.FC = () => {
  const t = useT();
  const A = c(2);                       // 3.09 新建一个仓库
  const R = c(5) - 0.06;                // 10.55 刷新一下
  // Fred（v2 成片）：T09k 少了“3 个文件传进去”约 2 秒——录屏快放加速（1.22→1.9），过滤组件提前到 R-4.1 开始，完整演完
  const FF = R - 4.1;                   // 6.45 文件过滤开始
  const FAST = 1.9;
  const press = q(t, 0, 0.5);
  const recA = q(t, FF - 0.35, FF);
  const mask = maskUpload as never;

  const camA = camAt(t, { x: 0.5, y: 0.5, z: 1 }, [{ t: 0.55, x: 0.6, y: 0.152, z: 1.56 }]);
  const camB = camAt(t, { x: 0.6, y: 0.5, z: 1.15 }, []);
  const camC = camAt(t - R, { x: 0.5, y: 0.45, z: 1 }, [{ t: 0.8, x: S18_END.cam.x, y: S18_END.cam.y, z: S18_END.cam.z }]);

  return <Frame brand={false}>
    {/* S17 的 RepoCard 继续向后退 */}
    {t < 0.5 && <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 500px', transform: `scale(${mix(0.86, 0.74, press)})`, filter: `blur(${mix(6, 18, press)}px)`, opacity: 1 - press }}>
      <RepoCardV t={10} />
    </div>}

    {/* ① 提示词：慢放到可读，黑框圈出 */}
    {t < A + 0.1 && <Shot from={0} to={A + 0.1}>
      <Plate src={SRC} srcW={UW} srcH={UH} from={0} rate={0.5} masks={mask} cam={camA}
        transform={`scale(${mix(1.12, 1, press)})`}
        marks={[{ x: 1100, y: 120, w: 1106, h: 202, v: markV(t, c(1) + 0.15) }]} />
    </Shot>}

    {/* ② 快放：建议 → 确认仓库名 → 创建并推送成功 */}
    {t >= A && t < FF + 0.1 && <Shot from={A} to={FF + 0.1}>
      <Plate src={SRC} srcW={UW} srcH={UH} from={8.6} rate={FAST} masks={mask} cam={camB}
        tint={{ color: '#fff', a: recA * 0.78 }} filter={recA > 0 ? `blur(${recA * 14}px)` : undefined} transform={`scale(${mix(1, 0.94, recA)})`} />
    </Shot>}

    {/* ③ 文件过滤（T09k 保留） */}
    <Sequence from={Math.round(FF * 60)} durationInFrames={Math.round((R - FF) * 60)} layout="none">
      <FileFilter enter="grow" cues={[0.4, 1.35, 1.95]} folder="apple-style-todo-list" repoName="apple-style-todo-list"
        files={[
          { name: 'index.html', preview: '<!doctype html>' },
          { name: 'README.md', preview: '# Apple Style Todo List' },
          { name: '.env', preview: 'API_KEY=••••••••••', block: true },
          { name: '.gitignore', preview: 'node_modules/' },
          { name: 'todo-backup.json', preview: '{ "tasks": [ … ] }', block: true },
          { name: 'demo.mp4', preview: '大视频 · 186 MB', block: true },
        ]} />
    </Sequence>

    {/* ④ 刷新后的仓库页：推到文件列表 */}
    {t >= R && <Shot from={R} to={99}>
      <Plate src={SRC} srcW={UW} srcH={UH} from={16.05} rate={1} freezeAt={S18_END.from - 16.05} masks={mask} cam={camC}
        transform={`scale(${mix(1.06, 1, q(t, R, R + 0.45))})`} opacity={clamp((t - R) / 0.12)} />
    </Shot>}

    <Sfx name="woosh" at={0} volume={0.45} />
    <Sfx name="pop" at={c(1) + 0.15} volume={0.35} />
    <Sfx name="whoosh-short" at={A} volume={0.4} />
    <Sfx name="message" at={A + (13.2 - 8.6) / FAST} volume={0.35} />
    <Sfx name="whoosh-short" at={R} volume={0.4} />
    <Sfx name="woosh" at={R + 0.8} volume={0.35} />
  </Frame>;
};
