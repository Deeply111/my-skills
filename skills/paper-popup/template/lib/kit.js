// kit.js —— 纸面立体书的常用动作。场景代码只写"什么东西、什么时候、怎么动"，这些手法统一从这里取。
// 用法（index.html 里，Stage3D.install 之后）：
//   const K = Kit.use(tl);
//   K.popUp(el, t)            立体书：纸片从纸面翻起来（rotationX 0 → 90），翻起前隐藏
//   K.foldDown(el, t)         倒回纸面并隐藏（离场）
//   K.fadeIn(el, t)           影子、平铺件淡入
//   K.printFlat(el, t)        平铺在纸面上、从上往下看读得正（2D 段落里的字；rotationX 180）
//   K.standUp(el, t)          从"印在纸上"翻成立着（配合 2D → 2.5D 的镜头下压）
//   K.block(parent, x, z, w, d, h, frontBg)   纸盒（正面 + 顶面 + 右侧面），底边前沿中心在 (x,z)
//   K.actor(el, inner, shadow, x, z)          角色（小方块等）：返回 {at, hop, squash, …表演}
//     表演：idle(t0,t1) 呼吸+眨眼 / blink / look(t,dx,dy) / crouch 预备 / startle 吓一跳 / tremble 发抖 / sag 泄气 / perk 振作
//           handsOut(t,"l"|"r"|"both") 伸出纸片小手 / handsIn / wave 挥手
//   K.doll(x, z, {scale, view:"stand"|"flat"})  纸片小人（默认的"你"）：立着的和平躺的两份同步动作
//     view(t,"flat"|"stand") / go(t,X,Z,d,{lift}) 走、跑、跳 / place(X,Z,h)+steps(t,d) 自己算路径时用 / pose / rest / reach / hug / cover 抱头 / crouch / startle / tremble / sag / perk / idle / look / blink / mouth
//   K.sway(el, t0, t1, prop, amt)             场景小动静：门、挂牌、纸角来回轻晃
//   K.debris(x, z, t, n)                      撞击、撕开、倒下时扬起一撮纸屑
//   K.captions(caps, keys, endT)              底部字幕：逐字由灰变黑，关键词变强调色
//   K.word(id, ch, n)                         取"第 id 句里第 n 次出现的字 ch"开口的时刻（秒）
// 画面层次和字（都放在 #page 里，靠离镜头的远近分层）：
//   K.mk(cls, html)                           在纸面上建一个元素
//   K.bgBlock(x, z, w, d, h) / K.bgCard(x, z, w, h, yaw)    背景：浅色、细线、低对比
//   K.fgCard(x, z, w, h, yaw) / K.fgFlat(x, z, w, d, lift, rot)   前景：暗、虚、靠边；lift > 0 = 悬在纸面上方（俯视时的前景）
//   K.tag(text, x, z, w, h, {acc, yaw, lift}) 立着的字牌（之后用 popUp 翻起）
//   K.print(text, x, z, w, h)                 印在纸面上的字（之后用 printFlat 印出）
//   K.arrow(x0, x1, z) + K.drawIn(el, t)      纸面上的虚线箭头，从起点画出来
//   K.dropIn(g, t)                            纸盒从上方落下（不在 3D 组上加透明度，免得被拍扁）
// 真素材（实物照片、历史图、网页截图、书页、自己拍的片段；见 references/footage.md）：
//   K.footage(src, x, z, w, h, {view:"stand"|"flat", kind:"photo"|"cut"|"page", note, rot, yaw, lift})
//       src 是图片路径，或页面里写好的 <video>/<img> 元素（视频要写在 HTML 里带 data-start，和主持人 video 一样）
//       photo = 白边照片 + 底部手写出处；cut = 剪报/截图，撕边无白框；page = 书页，米色纸、无框
//       stand 立着（之后 popUp 翻起）；flat 平铺读得正（之后 K.lay 放到纸面上）
//   K.lay(el, t)                              平铺的素材从上方落到纸面，带一点歪
//   K.mark(el, t, {x, y, w, h, shape:"circle"|"line"})   在素材上用橙笔圈出或划线（坐标是素材内的百分比）
//   K.hero(el, t, {x, z, w, h, from, d})      素材亮相：从高处砸到纸面（影子变大、落地一压、冲击框、纸屑、扫光），点名的真东西出场用；配合镜头 shake
//   K.stamp(el, t)                            像盖章一样拍到纸面上（标题牌 .htitle / .htitle.v 竖排、章印）
// 剪辑层（屏幕层，不跟镜头；少用，只用在段落切换和最重的一句）：
//   K.punch(t, hold, amt)        重音轻推：整个画面快速推近一点，停一下，再缓缓回来
//   K.shade(t)                   一道纸影从左到右扫过（像一只手从纸面上方掠过），给段落切换一口气
//   K.lineRelay(t, y)            一笔墨线从左画到右再收走，带着视线去下一处
//   K.stripWipe(t) / stripIn / stripOut   三条纸条错开滑过、盖满再揭开；被盖住的那一刻可以硬切（两段片子的接缝也用它）
//   K.fillIn(el, t)              字先只有轮廓，再从左到右填实（用在印出的字、字牌上，配合 printFlat / popUp）
window.Kit = (() => {
  function use(tl) {
    const { stand, flat, side } = Stage3D;
    const CAPS = window.CAPS || [];
    const word = (id, ch, n = 1) => {
      const c = CAPS.find((x) => x.id === id);
      if (!c) throw Error(`字幕里没有 ${id}`);
      const hit = c.u.filter((x) => x[0][0] === ch)[n - 1];
      if (!hit) throw Error(`${id} 里找不到第 ${n} 个「${ch}」`);
      return hit[1];
    };
    const popUp = (el, t, d = 0.5) => {
      tl.fromTo(el, { rotationX: 0 }, { rotationX: 90, duration: d, ease: "back.out(1.6)" }, t);
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, t);
    };
    const foldDown = (el, t, d = 0.35) => {
      tl.to(el, { rotationX: 0, duration: d, ease: "power2.in" }, t);
      tl.to(el, { autoAlpha: 0, duration: 0.05 }, t + d);
    };
    // Presenter frames live in the flat HUD layer: a soft fade + 14px rise, nothing flashier.
    const presenterIn = (el, t) => tl.fromTo(el, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, t);
    const presenterOut = (el, t) => tl.to(el, { autoAlpha: 0, duration: 0.25, ease: "power1.in" }, t);
    const fadeIn = (el, t, d = 0.4) => tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: d }, t);
    const printFlat = (el, t, d = 0.35) =>
      tl.fromTo(el, { rotationX: 180, autoAlpha: 0, scale: 1.25 }, { rotationX: 180, autoAlpha: 1, scale: 1, duration: d, ease: "power3.in" }, t);
    const standUp = (el, t, d = 0.7) => tl.to(el, { rotationX: 90, duration: d, ease: "back.out(1.3)" }, t);
    function block(parent, x, z, w, d, h, frontBg = "linear-gradient(#fefdf9,#ece6da)") {
      const g = document.createElement("div"); g.className = "g3"; parent.appendChild(g);
      const f = document.createElement("div"); f.className = "front"; f.style.background = frontBg; g.appendChild(f); stand(f, x, z, w, h);
      const tp = document.createElement("div"); tp.className = "top"; g.appendChild(tp); flat(tp, x, z - d / 2, w, d); gsap.set(tp, { z: -h });
      const sd = document.createElement("div"); sd.className = "sideF"; g.appendChild(sd); side(sd, x + w / 2, z, z - d, h);
      return g;
    }
    // An actor stands at (x,z) on the floor; at(X,Z) converts a floor point to its offsets; hop() jumps it there.
    function actor(el, inner, shadow, x, z, w = 72, h = 72) {
      stand(el, x, z, w, h); flat(shadow, x, z, w * 1.5, w * 1.25);
      gsap.set(inner, { transformOrigin: "50% 100%" });
      const at = (X, Z) => ({ x: X - x, y: -(Z - z) });
      const squash = (t, sy = 0.75, sx = 1.15) => {
        tl.to(inner, { scaleY: sy, scaleX: sx, duration: 0.08 }, t);
        tl.to(inner, { scaleY: 1, scaleX: 1, duration: 0.3, ease: "elastic.out(1,0.45)" }, t + 0.08);
      };
      // jump to floor point (X,Z); lift = arc height; landH = height of what it lands on (a step's top)
      const hop = (t, X, Z, lift = 130, d = 0.36, landH = 0) => {
        const p = at(X, Z);
        tl.to(inner, { scaleY: 0.75, scaleX: 1.15, duration: 0.09, ease: "power2.in" }, t - 0.09);
        tl.to([el, shadow], { x: p.x, y: p.y, duration: d, ease: "none" }, t);
        tl.to(el, { z: -(lift + landH), duration: d / 2, ease: "power2.out" }, t);
        tl.to(inner, { scaleY: 1.1, scaleX: 0.92, duration: d / 2 }, t);
        tl.to(el, { z: -landH, duration: d / 2, ease: "power2.in" }, t + d / 2);
        squash(t + d, 0.8, 1.15);
      };
      // ---- acting: the character is alive between beats, not only on stressed words ----
      const eyes = inner.querySelectorAll(".eye");
      // idle: a slow breath (y bob) and a blink every couple of seconds, from t0 to t1
      const idle = (t0, t1) => {
        const n = Math.max(1, Math.floor((t1 - t0) / 1.4));
        tl.fromTo(inner, { y: 0 }, { y: -4, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1, immediateRender: false }, t0);
        for (let t = t0 + 0.9; t < t1 - 0.2; t += 2.3) blink(t);
      };
      const blink = (t) => { tl.to(eyes, { scaleY: 0.1, duration: 0.06 }, t); tl.to(eyes, { scaleY: 1, duration: 0.1 }, t + 0.08); };
      const look = (t, dx = 0, dy = 0, d = 0.18) => tl.to(eyes, { x: dx, y: dy, duration: d, ease: "power2.out" }, t);
      // anticipate: crouch before a move (call a few tenths before the hop)
      const crouch = (t, d = 0.25) => tl.to(inner, { scaleY: 0.7, scaleX: 1.18, duration: d, ease: "power2.out" }, t);
      // startle: a small jump with big eyes
      const startle = (t) => {
        tl.to(inner, { y: -40, duration: 0.12, ease: "power2.out" }, t); tl.to(inner, { y: 0, duration: 0.22, ease: "bounce.out" }, t + 0.12);
        tl.to(eyes, { scaleY: 1.6, scaleX: 1.3, duration: 0.08 }, t); tl.to(eyes, { scaleY: 1, scaleX: 1, duration: 0.4 }, t + 0.5);
      };
      // tremble: a fast shiver for d seconds
      const tremble = (t, d = 0.6, a = 3) => tl.fromTo(inner, { x: -a }, { x: a, duration: 0.045, repeat: Math.round(d / 0.045), yoyo: true, ease: "none", immediateRender: false }, t);
      const sag = (t, d = 0.5) => { tl.to(inner, { scaleY: 0.86, scaleX: 1.06, duration: d, ease: "sine.inOut" }, t); look(t, 0, 5, d); };
      const perk = (t) => { tl.to(inner, { scaleY: 1, scaleX: 1, duration: 0.35, ease: "back.out(2)" }, t); look(t, 0, 0); };
      // paper hands: little tabs that pop out of its sides (hold, push, hug, reach)
      const hands = ["l", "r"].map((s) => { const h = document.createElement("i"); h.className = "hand " + s; inner.appendChild(h); gsap.set(h, { scale: 0 }); return h; });
      const handsOut = (t, which = "both") => tl.to(which === "both" ? hands : hands[which === "l" ? 0 : 1], { scale: 1, duration: 0.2, ease: "back.out(2.5)" }, t);
      const handsIn = (t) => tl.to(hands, { scale: 0, duration: 0.15 }, t);
      const wave = (t, n = 3) => tl.to(hands, { rotation: 30, duration: 0.12, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut" }, t);
      return { at, hop, squash, idle, blink, look, crouch, startle, tremble, sag, perk, handsOut, handsIn, wave, hands };
    }
    // ---- the paper doll: the default "you". Two copies share every pose: a standing one (2.5D) and one lying on the page (2D top view) ----
    // Rotations of arms/legs: 0 = hanging down; positive turns clockwise on screen (left arm +90 points left, +170 up; right arm -90 points right).
    function doll(x, z, o = {}) {
      const HTML = '<div class="dIn"><i class="leg l"></i><i class="leg r"></i><i class="torso"></i><i class="arm l"></i><i class="arm r"></i><i class="head"><b class="eye l"></b><b class="eye r"></b><b class="mouth"></b></i></div>';
      const el = mk("doll", HTML), fl = mk("doll", HTML), sh = mk("sh");
      stand(el, x, z, 120, 200); flat(fl, x, z, 120, 200); flat(sh, x, z, 130, 70);
      gsap.set(fl, { rotationX: 180 });
      const q = (s) => [...el.querySelectorAll(s), ...fl.querySelectorAll(s)];
      const P = { dIn: q(".dIn"), dInS: el.querySelector(".dIn"), aL: q(".arm.l"), aR: q(".arm.r"), lL: q(".leg.l"), lR: q(".leg.r"), head: q(".head"), eyes: q(".eye"), mouth: q(".mouth") };
      gsap.set(P.dIn, { transformOrigin: "50% 100%", scale: o.scale || 1 });
      gsap.set(P.head, { transformOrigin: "50% 90%" });
      const view = (t, mode) => { const s = mode === "stand"; tl.set([el, sh], { autoAlpha: s ? 1 : 0 }, t); tl.set(fl, { autoAlpha: s ? 0 : 1 }, t); };
      gsap.set([el, sh], { autoAlpha: o.view === "flat" ? 0 : 1 }); gsap.set(fl, { autoAlpha: o.view === "flat" ? 1 : 0 });
      const at = (X, Z) => ({ x: X - x, y: -(Z - z) });
      const pose = (t, p, d = 0.25, ease = "back.out(1.6)") => {
        if (p.armL !== undefined) tl.to(P.aL, { rotation: p.armL, duration: d, ease }, t);
        if (p.armR !== undefined) tl.to(P.aR, { rotation: p.armR, duration: d, ease }, t);
        if (p.legL !== undefined) tl.to(P.lL, { rotation: p.legL, duration: d, ease }, t);
        if (p.legR !== undefined) tl.to(P.lR, { rotation: p.legR, duration: d, ease }, t);
        if (p.lean !== undefined) tl.to(P.dIn, { rotation: p.lean, duration: d, ease }, t);
        if (p.head !== undefined) tl.to(P.head, { rotation: p.head, duration: d, ease }, t);
      };
      const rest = (t, d = 0.3) => pose(t, { armL: 0, armR: 0, legL: 0, legR: 0, lean: 0, head: 0 }, d, "power2.out");
      const look = (t, dx = 0, dy = 0, d = 0.18) => tl.to(P.eyes, { x: dx, y: dy, duration: d, ease: "power2.out" }, t);
      const blink = (t) => { tl.to(P.eyes, { scaleY: 0.1, duration: 0.06 }, t); tl.to(P.eyes, { scaleY: 1, duration: 0.1 }, t + 0.08); };
      const mouth = (t, m) => tl.to(P.mouth, m === "frown" ? { rotation: 180, y: 4, scaleX: 1, duration: 0.2 } : m === "o" ? { rotation: 0, y: 0, scaleX: 0.6, duration: 0.15 } : { rotation: 0, y: 0, scaleX: 1, duration: 0.2 }, t);
      // walk / run to (X,Z) over d seconds: legs and arms swing, body bobs. lift > 0 makes it a jump.
      // place(X,Z,h): set position directly — for scenes that compute the path every frame (e.g. a rope tied to it)
      const place = (X, Z, h = 0) => { const p = at(X, Z); gsap.set([el, fl, sh], { x: p.x, y: p.y }); gsap.set(el, { z: -h }); };
      // steps(t,d): only the legs and arms of a walk (pair it with place() or your own movement)
      const steps = (t, d, step = 0.16) => go(t, null, null, d, { step });
      const go = (t, X, Z, d = 0.6, { lift = 0, walk = true, step = 0.16, ease = "power1.inOut" } = {}) => {
        if (X !== null) { const p = at(X, Z); tl.to([el, fl, sh], { x: p.x, y: p.y, duration: d, ease }, t); }
        if (lift) { tl.to(el, { z: -lift, duration: d / 2, ease: "power2.out" }, t); tl.to(el, { z: 0, duration: d / 2, ease: "power2.in" }, t + d / 2); }
        if (walk && !lift) {
          const n = Math.max(2, Math.round(d / step));
          tl.fromTo(P.lL, { rotation: -26 }, { rotation: 26, duration: d / n, yoyo: true, repeat: n - 1, ease: "sine.inOut", immediateRender: false }, t);
          tl.fromTo(P.lR, { rotation: 26 }, { rotation: -26, duration: d / n, yoyo: true, repeat: n - 1, ease: "sine.inOut", immediateRender: false }, t);
          tl.fromTo(P.aL, { rotation: 22 }, { rotation: -22, duration: d / n, yoyo: true, repeat: n - 1, ease: "sine.inOut", immediateRender: false }, t);
          tl.fromTo(P.aR, { rotation: 22 }, { rotation: -22, duration: d / n, yoyo: true, repeat: n - 1, ease: "sine.inOut", immediateRender: false }, t);
          tl.fromTo(P.dIn, { y: 0 }, { y: -6, duration: d / n / 2, yoyo: true, repeat: n * 2 - 1, ease: "sine.inOut", immediateRender: false }, t);
          rest(t + d, 0.15);
        }
        if (lift) { pose(t - 0.12, { armL: 150, armR: -150, legL: 20, legR: -20 }, 0.12); rest(t + d, 0.2); squash(t + d); }
      };
      const squash = (t, sy = 0.78, sx = 1.15) => { tl.to(P.dIn, { scaleY: sy * (o.scale || 1), scaleX: sx * (o.scale || 1), duration: 0.07 }, t); tl.to(P.dIn, { scaleY: o.scale || 1, scaleX: o.scale || 1, duration: 0.35, ease: "elastic.out(1,0.45)" }, t + 0.07); };
      const crouch = (t, d = 0.2) => { tl.to(P.dIn, { scaleY: 0.82 * (o.scale || 1), duration: d, ease: "power2.out" }, t); pose(t, { armL: -30, armR: 30, legL: -12, legR: 12 }, d); };
      const startle = (t) => {
        tl.to(P.dIn, { y: -40, duration: 0.12, ease: "power2.out" }, t); tl.to(P.dIn, { y: 0, duration: 0.25, ease: "bounce.out" }, t + 0.12);
        pose(t, { armL: 160, armR: -160, legL: 18, legR: -18 }, 0.1, "power3.out");
        tl.to(P.eyes, { scaleY: 1.6, scaleX: 1.3, duration: 0.08 }, t); tl.to(P.eyes, { scaleY: 1, scaleX: 1, duration: 0.4 }, t + 0.5); mouth(t, "o");
      };
      const tremble = (t, d = 0.6, a = 3) => tl.fromTo(P.dIn, { x: -a }, { x: a, duration: 0.045, repeat: Math.round(d / 0.045), yoyo: true, ease: "none", immediateRender: false }, t);
      const sag = (t, d = 0.5) => { pose(t, { armL: 4, armR: -4, head: 0, lean: 0 }, d, "sine.inOut"); tl.to(P.head, { y: 6, duration: d, ease: "sine.inOut" }, t); look(t, 0, 4, d); mouth(t, "frown"); };
      const perk = (t) => { tl.to(P.head, { y: 0, duration: 0.3, ease: "back.out(2)" }, t); look(t, 0, 0); mouth(t, "smile"); };
      const idle = (t0, t1) => {
        const n = Math.max(1, Math.floor((t1 - t0) / 1.4));
        tl.fromTo(P.head, { y: 0 }, { y: -3, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: n * 2 - 1, immediateRender: false }, t0);
        for (let t = t0 + 0.9; t < t1 - 0.2; t += 2.3) blink(t);
      };
      const reach = (t, side = "r", deg = 100) => pose(t, side === "r" ? { armR: -deg, lean: -6 } : { armL: deg, lean: 6 }, 0.25);
      const hug = (t, side = "l") => pose(t, side === "l" ? { armL: 85, armR: 105, lean: 10 } : { armL: -105, armR: -85, lean: -10 }, 0.3);
      const cover = (t) => pose(t, { armL: 168, armR: -168, legL: -6, legR: 6 }, 0.2, "power3.out");
      return { el, fl, sh, P, at, place, steps, view, pose, rest, look, blink, mouth, go, squash, crouch, startle, tremble, sag, perk, idle, reach, hug, cover };
    }
    // ---- ambient life for objects (between beats) ----
    // sway: a slow back-and-forth on one property while t0..t1 (doors on hinges, hanging signs, paper corners)
    const sway = (el, t0, t1, prop = "rotation", amt = 3, period = 1.6) => {
      const n = Math.max(1, Math.round((t1 - t0) / (period / 2)));
      tl.fromTo(el, { [prop]: -amt }, { [prop]: amt, duration: period / 2, ease: "sine.inOut", yoyo: true, repeat: n - 1, immediateRender: false }, t0);
    };
    // debris: a puff of paper bits at floor point (x,z) — impacts, tears, falls. Same seed = same bits every render.
    const debris = (x, z, t, n = 10, spread = 160, seed = 7) => {
      let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < n; i++) {
        const el = mk("bit"); const w = 10 + rnd() * 18;
        flat(el, x, z, w, w * (0.5 + rnd() * 0.6)); gsap.set(el, { autoAlpha: 0 });
        const a = rnd() * Math.PI * 2, r = spread * (0.4 + rnd() * 0.6), up = 60 + rnd() * 140, d = 0.5 + rnd() * 0.35;
        tl.set(el, { autoAlpha: 1, x: 0, y: 0, z: 0 }, t);
        tl.to(el, { x: Math.cos(a) * r, y: Math.sin(a) * r, rotation: rnd() * 540 - 270, rotationX: rnd() * 360, duration: d, ease: "power2.out" }, t);
        tl.to(el, { z: -up, duration: d * 0.4, ease: "power2.out" }, t); tl.to(el, { z: 0, duration: d * 0.6, ease: "bounce.out" }, t + d * 0.4);
        tl.to(el, { autoAlpha: 0, duration: 0.4 }, t + d + 0.6);
      }
    };
    function captions(keys = {}, endT, acc = "#E8430F", ink = "#141414") {
      const box = document.getElementById("caps");
      // Line-end ，。、；： are dropped; mid-line ones become a space; ？！ stay (they carry tone).
      const SOFT = /[，。、；：,.;:…—]+/g;
      const tidy = (s, last) => (last ? s.replace(SOFT, "") : s.replace(SOFT, " "));
      CAPS.forEach((c, ci) => {
        const el = document.createElement("div"); el.className = "cap"; box.appendChild(el);
        el.innerHTML = c.u.map((u, i) => `<span class="c">${tidy(u[0], i === c.u.length - 1)}</span>`).join("");
        const next = CAPS[ci + 1], key = keys[c.id] || "";
        const prevEnd = ci ? CAPS[ci - 1].t1 : -1, gap = c.t0 - prevEnd < 0.3 ? 0.16 : 0;   // a breath between back-to-back lines
        tl.fromTo(el, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.18, ease: "power3.out" }, Math.max(0, c.t0 - 0.12 + gap));
        tl.to(el, { opacity: 0, duration: 0.12 }, next ? next.t0 - 0.14 : endT);
        [...el.children].forEach((s, i) => tl.to(s, { color: key.includes(c.u[i][0][0]) ? acc : ink, duration: 0.08 }, c.u[i][1]));
      });
    }
    const PG = document.getElementById("page");
    const mk = (cls, html = "") => { const el = document.createElement("div"); el.className = cls; el.innerHTML = html; PG.appendChild(el); return el; };
    const lines = (n, top = 26, gap = 22) => Array.from({ length: n }, (_, i) => `<i style="top:${top + i * gap}px"></i>`).join("");
    const bgBlock = (x, z, w, d, h) => {
      const g = block(PG, x, z, w, d, h, "linear-gradient(#f8f6f0,#ece7dc)");
      g.querySelectorAll("div").forEach((e) => { e.style.borderColor = "rgba(20,20,20,.16)"; e.style.borderWidth = "3px"; });
      g.querySelector(".sideF").style.background = "#e8e3d8"; return g;
    };
    const bgCard = (x, z, w, h, yaw = 0) => { const el = mk("bgc", lines(Math.max(2, Math.floor(h / 40)))); stand(el, x, z, w, h, { yaw }); return el; };
    const fgCard = (x, z, w, h, yaw = 0) => { const el = mk("fgc"); stand(el, x, z, w, h, { yaw }); return el; };
    const fgFlat = (x, z, w, d, lift = 0, rot = 0) => { const el = mk("fgf", lines(3, 30, 34)); flat(el, x, z, w, d); gsap.set(el, { z: -lift, rotation: rot }); return el; };
    const tag = (text, x, z, w, h, o = {}) => { const el = mk(o.acc ? "tag acc" : "tag", text); stand(el, x, z, w, h, { yaw: o.yaw || 0 }); if (o.lift) gsap.set(el, { z: -o.lift }); return el; };
    const print = (text, x, z, w, h) => { const el = mk("print", text); flat(el, x, z, w, h); gsap.set(el, { autoAlpha: 0 }); return el; };
    const arrow = (x0, x1, z) => {
      const w = x1 - x0, el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      el.setAttribute("viewBox", `0 0 ${w} 140`); el.style.overflow = "visible";
      el.innerHTML = `<path d="M10 70 H${w - 90} M${w - 130} 20 L${w - 40} 70 L${w - 130} 120" fill="none" stroke="#141414" stroke-opacity=".55" stroke-width="10" stroke-dasharray="26 18" stroke-linecap="round" stroke-linejoin="round"/>`;
      PG.appendChild(el); flat(el, (x0 + x1) / 2, z, w, 140); gsap.set(el, { autoAlpha: 0 }); return el;
    };
    const drawIn = (el, t, d = 0.45) => tl.fromTo(el, { scaleX: 0, autoAlpha: 0, transformOrigin: "0% 50%" }, { scaleX: 1, autoAlpha: 1, duration: d, ease: "power2.out" }, t);
    const dropIn = (g, t, from = 700, d = 0.38) => {
      gsap.set(g.children, { autoAlpha: 0 }); tl.set(g.children, { autoAlpha: 1 }, t);
      tl.fromTo(g, { z: -from }, { z: 0, duration: d, ease: "bounce.out" }, t);
    };
    // ---- real footage on paper: framed like the presenter's photo, so it belongs to the same world ----
    const footage = (src, x, z, w, h, o = {}) => {
      const kind = o.kind || "photo", el = mk("ftg " + kind, '<div class="in"></div>' + (o.note ? `<div class="note">${o.note}</div>` : ""));
      const media = typeof src === "string" ? Object.assign(document.createElement("img"), { src }) : src;
      el.querySelector(".in").appendChild(media);
      if ((o.view || "stand") === "flat") { flat(el, x, z, w, h); gsap.set(el, { rotationX: 180, rotation: o.rot || 0, z: -(o.lift || 0) }); }
      else { stand(el, x, z, w, h, { yaw: o.yaw || 0 }); if (o.lift) gsap.set(el, { z: -o.lift }); }
      gsap.set(el, { autoAlpha: 0 }); return el;
    };
    const lay = (el, t, d = 0.45) => {
      const r = gsap.getProperty(el, "rotation") || 0;
      tl.fromTo(el, { autoAlpha: 0, scale: 1.18, rotation: r - 5 }, { autoAlpha: 1, scale: 1, rotation: r, duration: d, ease: "power3.in" }, t);
    };
    const mark = (el, t, o = {}) => {
      const { x = 10, y = 40, w = 80, h = 20, shape = "circle", d = 0.5 } = o, sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      // drawn in the box's real pixel size (no non-uniform scaling), so pathLength + dash offset hide it until t
      const box = el.querySelector(".in") || el, BW = (box.offsetWidth || 100) * w / 100, BH = (box.offsetHeight || 100) * h / 100;
      const D0 = shape === "line" ? "M2 80 C 30 70, 70 88, 98 74" : "M60 6 C 20 2, 2 30, 6 55 C 10 88, 70 98, 92 70 C 104 48, 88 8, 40 10";
      let k = 0; const dPx = D0.replace(/-?\d+(\.\d+)?/g, (n) => ((k++ % 2 ? BH : BW) * n / 100).toFixed(1));
      sv.setAttribute("viewBox", `0 0 ${BW.toFixed(1)} ${BH.toFixed(1)}`); sv.setAttribute("class", "fmark");
      Object.assign(sv.style, { left: x + "%", top: y + "%", width: w + "%", height: h + "%" });
      sv.innerHTML = `<path d="${dPx}" pathLength="1"/>`;
      box.appendChild(sv);
      tl.fromTo(sv.querySelector("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: d, ease: "power2.inOut" }, t);
      return sv;
    };
    // hero: a named real thing makes an entrance — falls from high above the paper (its shadow grows under it),
    // lands with a squash, a shock outline and a puff of paper bits, then a light sweeps across it.
    // o: { x, z, w, h } where it lands (same as K.footage), from = height, d = fall time, bits, shine, bump (screen punch).
    // Pair with K.stamp on a title card and a camera shake at t + d.
    const hero = (el, t, o = {}) => {
      const { x, z, w = 300, h = 400, from = 900, d = 0.3, bits = 14, shine = true, bump = 0.025 } = o;
      const z0 = gsap.getProperty(el, "z") || 0, r = gsap.getProperty(el, "rotation") || 0;
      const sh = mk("hsh"); flat(sh, x, z, w, h); gsap.set(sh, { rotation: r, autoAlpha: 0, scale: 0.5 });
      tl.to(sh, { autoAlpha: 0.55, scale: 1.04, duration: d, ease: "power4.in" }, t);
      tl.to(sh, { autoAlpha: 0.3, scale: 1, duration: 0.3 }, t + d);
      tl.set(el, { autoAlpha: 1 }, t);
      tl.fromTo(el, { z: z0 - from, rotation: r - 9 }, { z: z0, rotation: r, duration: d, ease: "power4.in", immediateRender: false }, t);
      tl.to(el, { scale: 0.95, duration: 0.05, ease: "power2.out" }, t + d);
      tl.to(el, { scale: 1, duration: 0.35, ease: "back.out(3)" }, t + d + 0.05);
      const ring = mk("hring"); flat(ring, x, z, w, h); gsap.set(ring, { rotation: r, autoAlpha: 0 });
      tl.fromTo(ring, { autoAlpha: 0.85, scale: 1 }, { autoAlpha: 0, scale: 1.4, duration: 0.5, ease: "power2.out", immediateRender: false }, t + d);
      if (bits) debris(x, z, t + d, bits, Math.max(w, h) * 0.75, 11);
      if (bump) punch(t + d, 0.05, bump);
      if (shine) {
        const s = document.createElement("div"); s.className = "hshine"; (el.querySelector(".in") || el).appendChild(s);
        tl.fromTo(s, { left: "-60%" }, { left: "130%", duration: 0.6, ease: "power2.inOut", immediateRender: false }, t + d + 0.12);
      }
      return { shadow: sh, ring };
    };
    // stamp: an element slams down onto the paper like a rubber stamp (title cards, seals, verdicts)
    const stamp = (el, t, d = 0.16) => {
      tl.fromTo(el, { autoAlpha: 0, scale: 1.8 }, { autoAlpha: 1, scale: 1, duration: d, ease: "power4.in" }, t);
      tl.to(el, { scale: 0.96, duration: 0.05 }, t + d);
      tl.to(el, { scale: 1, duration: 0.3, ease: "back.out(3)" }, t + d + 0.05);
    };
    // ---- cut layer: lives on the screen, not in the 3D scene ----
    const ROOT = document.getElementById("root"), VIEW = document.getElementById("view");
    const hud = (css, html = "") => { const el = document.createElement("div"); el.style.cssText = "position:absolute;pointer-events:none;" + css; el.innerHTML = html; ROOT.appendChild(el); gsap.set(el, { autoAlpha: 0 }); return el; };
    const punch = (t, hold = 0.5, amt = 0.05) => {
      gsap.set(VIEW, { transformOrigin: "50% 46%" });
      tl.fromTo(VIEW, { scale: 1 }, { scale: 1 + amt, duration: 0.22, ease: "power3.out", immediateRender: false }, t);
      tl.fromTo(VIEW, { scale: 1 + amt }, { scale: 1, duration: 0.65, ease: "power2.inOut", immediateRender: false }, t + 0.22 + hold);
    };
    const shade = (t, d = 0.55) => {
      const el = hud("left:-1150px;top:0;width:1150px;height:1080px;z-index:6;background:linear-gradient(90deg,rgba(60,40,20,0),rgba(60,40,20,.3) 40%,rgba(60,40,20,.3) 60%,rgba(60,40,20,0))");
      tl.set(el, { autoAlpha: 1 }, t);
      tl.fromTo(el, { x: 0 }, { x: 3070, duration: d, ease: "power1.inOut", immediateRender: false }, t);
      tl.set(el, { autoAlpha: 0 }, t + d);
    };
    const lineRelay = (t, y = 880, color = "#141414") => {
      const el = hud(`left:0;top:${y - 40}px;width:1920px;height:80px;z-index:6`,
        `<svg viewBox="0 0 1920 80" width="1920" height="80" style="overflow:visible"><path d="M-20 44 C 500 30, 1200 52, 1840 40 M1790 10 L1860 40 L1790 70" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
      tl.set(el, { autoAlpha: 1 }, t);
      tl.fromTo(el, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.35, ease: "power3.out", immediateRender: false }, t);
      tl.fromTo(el, { scaleX: 1, transformOrigin: "100% 50%" }, { scaleX: 0, duration: 0.35, ease: "power3.in", immediateRender: false }, t + 0.55);
      tl.set(el, { autoAlpha: 0 }, t + 0.9);
    };
    let strips = null;
    const mkStrips = () => strips || (strips = [0, 1, 2].map((i) => hud(`left:-40px;top:${i * 360 - 6}px;width:2000px;height:372px;z-index:19;background:linear-gradient(#f6f2ea,#ece6d9);border-top:5px solid #141414;border-bottom:5px solid #141414;box-shadow:0 18px 30px rgba(60,40,20,.25);transform:rotate(${[-1, 0.6, -0.5][i]}deg)`)));
    const stripIn = (t, d = 0.38) => mkStrips().forEach((el, i) => {
      tl.set(el, { autoAlpha: 1 }, t + i * 0.07);
      tl.fromTo(el, { x: 2000 }, { x: 0, duration: d, ease: "power3.out", immediateRender: false }, t + i * 0.07);
    });
    const stripOut = (t, d = 0.38) => mkStrips().forEach((el, i) => {
      if (t <= 0) gsap.set(el, { autoAlpha: 1, x: 0 }); else tl.set(el, { autoAlpha: 1, x: 0 }, t);
      tl.to(el, { x: -2040, duration: d, ease: "power3.in" }, t + i * 0.07);
      tl.set(el, { autoAlpha: 0 }, t + i * 0.07 + d);
    });
    const stripWipe = (t) => { stripIn(t); stripOut(t + 0.6); return t + 0.52; };   // returns the moment the screen is fully covered
    const fillIn = (el, t, d = 0.45, stroke = 3) => {
      const html = el.innerHTML;
      el.innerHTML = `<span style="position:relative;display:inline-block"><span style="-webkit-text-fill-color:transparent;-webkit-text-stroke:${stroke}px currentColor">${html}</span><span class="k-fill" style="position:absolute;left:0;top:0;white-space:nowrap">${html}</span></span>`;
      tl.fromTo(el.querySelector(".k-fill"), { clipPath: "inset(-10% 100% -10% 0)" }, { clipPath: "inset(-10% 0% -10% 0)", duration: d, ease: "power2.inOut" }, t);
    };
    return { footage, lay, mark, hero, stamp, doll, sway, debris, punch, shade, lineRelay, stripIn, stripOut, stripWipe, fillIn, mk, lines, bgBlock, bgCard, fgCard, fgFlat, tag, print, arrow, drawIn, dropIn, word, presenterIn, presenterOut, popUp, foldDown, fadeIn, printFlat, standUp, block, actor, captions, stand, flat, side };
  }
  return { use };
})();
