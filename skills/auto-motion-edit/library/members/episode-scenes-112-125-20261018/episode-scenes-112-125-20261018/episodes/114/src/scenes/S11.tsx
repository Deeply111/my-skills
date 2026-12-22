// FredTalk 2.5 distribution: episode-scenes-112-125-20261018
// S11 第二步：下载哪个？（保留 v1 的 T12i，Fred 认可）
// 首：S10 收拢成的黑窗就是 T12i 的黑窗（第 0 帧已立住），“第二步”小胶囊 + “下载哪个？”砸下、问号弹出。
// 读完后：黑窗原位扩成整屏，露出 B-roll（两个盒子：做好的软件 vs 一堆零件），全屏 + 角标，B-roll 原声 0.25 保留。
// 末：B-roll 继续（S12 开头接着播，同一时钟）。
import React from 'react';
import { OffthreadVideo, Sequence, staticFile } from 'remotion';
import { cue, segSec } from '../lib/shell';
import { S, mix, q } from '../kit/theme';
import { Brand, Sfx, useT } from '../kit/ui';
import { Stage } from '../lib/shell';
import { QuestionBeat, questionBeatPanel } from '../components/v2b-T12i-QuestionBeat';

const ID = 'S11';
export const S11_EXPAND = 3.3;                // 黑窗扩成整屏的时刻（S12 用它算 B-roll 的接续时间）
export const S11_BROLL_SEC = () => segSec(ID) - S11_EXPAND;

export const S11: React.FC = () => {
  const t = useT();
  const P = questionBeatPanel('下载哪个？', '第二步');
  const ex = q(t, S11_EXPAND, S11_EXPAND + 0.5);
  const box = { x: mix(P.x, 0, ex), y: mix(P.y, 0, ex), w: mix(P.w, 1920, ex), h: mix(P.h, 1080, ex) };
  const vidOp = Math.min(1, Math.max(0, (t - S11_EXPAND) / 0.22));
  const qAt = cue(ID, 1) - 0.05;
  return <>
    <div style={{ position: 'absolute', inset: 0, background: '#fff' }} />
    <Stage>
        {/* 黑窗：T12i 面板 → 扩成整屏窗口（clip），里面是全屏 B-roll */}
        <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: mix(48, 0, ex), overflow: 'hidden', background: S.dark,
          boxShadow: ex < 1 ? S.capsuleShadow : undefined, zIndex: 0 }}>
          {t >= S11_EXPAND && <Sequence from={Math.round(S11_EXPAND * 60)} layout="none">
            <OffthreadVideo src={staticFile('broll/S11.mp4')} volume={0.25}
              style={{ position: 'absolute', left: -box.x, top: -box.y, width: 1920, height: 1080, objectFit: 'cover', opacity: vidOp }} />
          </Sequence>}
        </div>
    </Stage>
    <QuestionBeat question="下载哪个？" label="第二步" cues={[qAt, qAt + 0.5]} panelAt0 hidePanel silentIn transparent textOut={S11_EXPAND - 0.05} />
    {/* 角标：黑窗阶段用浅底版；B-roll 全屏后换浅色（白字）版，与 S12 开头一致（Fred：动画用浅色角标） */}
    <Stage><Brand dark={t >= S11_EXPAND + 0.5} /></Stage>
    <Sfx name="woosh" at={S11_EXPAND} volume={0.45} />
  </>;
};
