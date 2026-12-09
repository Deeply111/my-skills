// 三扇门 · 插画版 20.13s 之后约 33 秒（part2 全部 + part3 前两句）。本地帧 0 = 全片 20.13s
// 依赖 illus-ae/ae/lib.jsx；PROJ = 本目录；ILL = 前 20 秒的素材目录
var ILL = PROJ + "../illus/", CUT = PROJ + "cut/";
var LEN = 1004, P3 = 698;                   // part3 starts at local frame 698
function L2(f) { return f; }

// ---------- the doors stage (same geometry as D_ILL_SCREEN so the cut is invisible) ----------
function stageGeom() {
    var info = readJSON(ILL + "cut_info.json"), sc0 = W / info.bg_size[0], sr = info.screen;
    var sw = (sr[2] - sr[0]) * sc0, shh = (sr[3] - sr[1]) * sc0, SW = 1920, SH = Math.round(1920 * shh / sw);
    return { info: info, sc0: sc0, sx0: sr[0] * sc0, sy0: sr[1] * sc0, sw: sw, shh: shh, SW: SW, SH: SH, FLOOR: SH - 150, DOORH: 560 };
}
function doorRig(comp, g, i, x, open) {
    var info = g.info, di = info["door" + i], dw = di.size[0], dh = di.size[1], pb = di.panel, S = g.DOORH / dh * 100;
    var n = rigNull(comp, "door_rig" + i, [x, g.FLOOR]); n.transform.scale.setValue([S, S]);
    var fr = footLayer(comp, ILL + "cut_frame" + i + ".png", "frame" + i); fr.parent = n; fr.transform.scale.setValue([100, 100]);
    fr.transform.anchorPoint.setValue([dw / 2, dh]); fr.transform.position.setValue([0, 0]); shadow(fr, 14, 40, 0.35);
    var ox = (pb[0] + pb[2]) / 2 - dw / 2, ow = pb[2] - pb[0], oh = pb[3] - pb[1];
    var gl = lightPool(comp, "glow" + i, ow, oh, null, n); gl.transform.position.setValue([ox, pb[3] - dh - oh / 2]); gl.transform.opacity.setValue(open ? 55 : 0);
    var piles = ["pile_m", "pile_s", "pile_l"];
    var pl = footLayer(comp, ILL + "cut_" + piles[i] + ".png", "pile" + i); pl.parent = n;
    var pw = pl.source.width, ph = pl.source.height, ps = Math.min(ow * 0.86 / pw, oh * 0.5 / ph) * 100 * (i == 1 ? 0.75 : 1);
    pl.transform.anchorPoint.setValue([pw / 2, ph]); pl.transform.scale.setValue([ps, ps]); pl.transform.position.setValue([ox, pb[3] - dh - 40]);
    var pn = footLayer(comp, ILL + "cut_panel" + i + ".png", "panel" + i); pn.parent = n; pn.threeDLayer = true;
    pn.transform.scale.setValue([100, 100, 100]); pn.transform.anchorPoint.setValue([0, oh / 2]); pn.transform.position.setValue([pb[0] - dw / 2, (pb[1] + pb[3]) / 2 - dh, 0]);
    pn.transform.yRotation.setValue(open ? -104 : 0);
    var bc = pn.property("ADBE Effect Parade").addProperty("ADBE Brightness & Contrast 2");
    try { bc.property(1).expression = "-45*Math.min(1,Math.abs(thisLayer.transform.yRotation)/104)"; } catch (e) {}
    shadow(pn, 10, 30, 0.35);
    return { rig: n, S: S, frame: fr, glow: gl, pile: pl, panel: pn, x: x, ow: ow, oh: oh, ox: ox, pb: pb, dh: dh };
}
function tagText(comp, g, str, i, x, col) {
    var tg = textLayer(comp, "tag" + i, str, 92, col, F_TITLE, { stroke: C_WHITE, strokeW: 10 });
    tg.transform.position.setValue([x, g.FLOOR - g.DOORH - 70]); tg.transform.rotation.setValue((i - 1) * 2.5); return tg;
}
// door shrinks to k (relative), staying on the floor
function doorScale(d, f, k, inf) { d.rig.transform.scale.setValueAtTime(f2t(f), [d.S * k, d.S * k]); }

function buildScreen(g) {
    var SW = g.SW, SH = g.SH, FLOOR = g.FLOOR, DOORH = g.DOORH;
    var scr = newComp("P2_SCREEN", LEN, SW, SH);
    scr.layers.addSolid(C_PAPER, "screen_paper", SW, SH, 1);
    if (PAPER_TEX) { var tex = footLayer(scr, PAPER_TEX, "screen_tex"); tex.transform.scale.setValue([60, 60]); tex.blendingMode = BlendingMode.MULTIPLY; tex.transform.opacity.setValue(45); }
    var XS = [SW / 2 - 470, SW / 2, SW / 2 + 470];
    var D = [doorRig(scr, g, 0, XS[0], true), doorRig(scr, g, 1, XS[1], true), doorRig(scr, g, 2, XS[2], true)];
    var tags = [tagText(scr, g, "¥0~7", 0, XS[0], C_RED), tagText(scr, g, "¥1~5", 1, XS[1], C_GOLD), tagText(scr, g, "¥2~10", 2, XS[2], C_INK)];
    // floor (hides doors that sink) + line
    var fl = scr.layers.addSolid([0.86, 0.82, 0.74], "floor_fill", SW, SH - FLOOR, 1); fl.transform.position.setValue([SW / 2, FLOOR + (SH - FLOOR) / 2]);
    if (PAPER_TEX) { var ft = footLayer(scr, PAPER_TEX, "floor_tex"); ft.transform.scale.setValue([60, 60]); ft.blendingMode = BlendingMode.MULTIPLY; ft.transform.opacity.setValue(55);
        var fm = scr.layers.addSolid([1, 1, 1], "floor_matte", SW, SH - FLOOR, 1); fm.transform.position.setValue([SW / 2, FLOOR + (SH - FLOOR) / 2]); ft.moveAfter(fm); try { ft.setTrackMatte(fm, TrackMatteType.ALPHA); } catch (e) {} fm.enabled = false; }
    var fline = shapeLayer(scr, "floor_line", "rect", [SW, 6], [0.55, 0.45, 0.35], null, 0, 0); fline.transform.position.setValue([SW / 2, FLOOR]); fline.transform.opacity.setValue(45);

    // ---- UI (continues 已点击 3 / 100, 收益 ¥14) ----
    var ttl = textLayer(scr, "ui_title", "三扇门实验", 78, C_INK, F_TITLE, { tracking: 60 }); ttl.transform.position.setValue([SW / 2, 92]);
    var bar = shapeLayer(scr, "ui_title_bar", "rect", [300, 8], C_RED, null, 0, 4); bar.transform.position.setValue([SW / 2, 148]);
    var ck = textLayer(scr, "ui_clicks", "已点击 3", 52, C_INK, F_BODY);
    ck.transform.anchorPoint.setValue([ck.sourceRectAtTime(0, false).left, ck.transform.anchorPoint.value[1]]); ck.transform.position.setValue([250, 92]);
    var hund = textLayer(scr, "ui_100", "/ 100", 76, C_RED, F_TITLE);
    hund.transform.anchorPoint.setValue([hund.sourceRectAtTime(0, false).left, hund.transform.anchorPoint.value[1]]); hund.transform.position.setValue([480, 88]); glow(hund, 25, 0.6);
    var mn = textLayer(scr, "ui_money", "收益 ¥14", 52, C_INK, F_BODY);
    var r = mn.sourceRectAtTime(0, false); mn.transform.anchorPoint.setValue([r.left + r.width, mn.transform.anchorPoint.value[1]]); mn.transform.position.setValue([SW - 250, 92]);
    var ui = [ttl, bar, ck, hund, mn]; setText(ck, 0, "已点击 3"); setText(mn, 0, "收益 ¥14");
    hund.transform.position.expression = "var c=thisComp.layer('ui_clicks'); var r=c.sourceRectAtTime(time,false); [250 + r.width*c.transform.scale[0]/100 + 24, value[1]]";
    var clicks = 3, money = 14;
    function click(f, d, add) {
        clicks++; setText(ck, f, "已点击 " + clicks);
        var nn = D[d].rig, s = nn.transform.scale.valueAtTime(f2t(f), false)[0];
        nn.transform.scale.setValueAtTime(f2t(f - 1), [s, s]); nn.transform.scale.setValueAtTime(f2t(f + 2), [s * 0.95, s * 0.95]); nn.transform.scale.setValueAtTime(f2t(f + 6), [s * 1.03, s * 1.03]); nn.transform.scale.setValueAtTime(f2t(f + 9), [s, s]);
        if (add) { money += add; setText(mn, f + 8, "收益 ¥" + money); mn.transform.scale.setValueAtTime(f2t(f + 8), [100, 100]); mn.transform.scale.setValueAtTime(f2t(f + 10), [118, 118]); mn.transform.scale.setValueAtTime(f2t(f + 14), [100, 100]); }
    }
    // cursor (illustrated hand)
    var cu = footLayer(scr, ILL + "cut_cursor.png", "cursor"); cu.transform.anchorPoint.setValue([cu.source.width * 0.3, 10]); shadow(cu, 8, 16, 0.35);
    var TY = FLOOR - DOORH * 0.45, cpath = [[0, [SW - 300, SH + 100]]], presses = [];

    // ===== S1 0–152: 不点的门变小，12 次后消失 =====
    // cursor alternates door0 / door2; door1 is never clicked
    var cf = [], seq = [];
    for (var k = 0; k < 12; k++) { cf.push(14 + Math.round(k * (118 - 14) / 11)); seq.push(k % 2 == 0 ? 0 : 2); }
    for (var k2 = 0; k2 < 12; k2++) {
        var f = cf[k2], d = seq[k2];
        cpath.push([f - 4, [XS[d] + 40, TY]], [f + 2, [XS[d] + 40, TY]]); presses.push(f);
        click(f, d, k2 % 3 == 0 ? (d == 2 ? 6 : 3) : 0);
        doorScale(D[1], f, 1 - 0.045 * (k2 + 1));
    }
    cpath.push([128, [XS[2] + 300, SH + 120]]); keys(cu.transform.position, cpath, 65);
    var cs = [[0, [26, 26]]]; for (var pq = 0; pq < presses.length; pq++) cs.push([presses[pq] - 2, [26, 26]], [presses[pq], [21, 21]], [presses[pq] + 4, [26, 26]]);
    keys(cu.transform.scale, cs, 70);
    var miss = textLayer(scr, "miss_count", "没点 0 次", 56, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 8 });
    miss.transform.position.setValue([XS[1], FLOOR - DOORH * 0.55]); pop(miss, 12, 140);
    for (var k3 = 0; k3 < 12; k3++) setText(miss, cf[k3], "没点 " + (k3 + 1) + " 次");
    hold(miss.property("ADBE Text Properties").property("ADBE Text Document"));
    keys(D[1].glow.transform.opacity, [[14, 55], [118, 20]]);
    // 消失 (f131): sinks into the floor with a dust puff
    var r1 = D[1].rig.transform.position;
    keys(r1, [[128, [XS[1], FLOOR]], [131, [XS[1], FLOOR - 20]], [137, [XS[1], FLOOR + DOORH + 60]]], 60);
    doorScale(D[1], 131, 1 - 0.045 * 12);
    keys(tags[1].transform.scale, [[0, [100, 100]], [124, [100, 100]], [130, [0, 0]]], 70);
    var dI = readJSON(CUT + "cut_info.json"), du = dI.dust;
    var dust = spr(scr, CUT + "dust.png", "dust", null, [du.size[0] / 2, du.size[1] * 0.8], [XS[1], FLOOR], 30);
    keys(dust.transform.scale, [[0, [0, 0]], [131, [0, 0]], [135, [34, 26]], [148, [44, 36]], [156, [40, 30]]], 60);
    keys(dust.transform.opacity, [[131, 100], [148, 90], [160, 0]]);
    var gone = textLayer(scr, "gone", "消失", 110, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); gone.transform.position.setValue([XS[1], FLOOR - 260]); pop(gone, 132, 156);
    keys(gone.transform.rotation, [[132, -10], [142, -4]]);

    // ===== S2 157–361: 学霸明明试出最高回报，还是来回切换 =====
    // door1 comes back (the experiment lets you revive it)
    keys(r1, [[150, [XS[1], FLOOR + DOORH + 60]], [160, [XS[1], FLOOR - 24]], [165, [XS[1], FLOOR]]], 75);
    doorScale(D[1], 150, 0.6); doorScale(D[1], 162, 1.04); doorScale(D[1], 166, 1);
    keys(tags[1].transform.scale, [[160, [0, 0]], [166, [112, 112]], [170, [100, 100]]], 70);
    keys(D[1].glow.transform.opacity, [[160, 20], [168, 55]]);
    // the running student
    var ru = dI.runner, RS = fitH(ru, 330);
    var run = spr(scr, CUT + "runner.png", "runner", null, [ru.size[0] / 2, ru.size[1]], [-200, FLOOR], RS); shadow(run, 8, 20, 0.3);
    // [frame, x, facing(+1 right)]
    var stops = [[166, -200, 1], [180, XS[0] - 150, 1], [198, XS[2] - 150, 1], [228, XS[2] - 150, 1], [262, XS[0] + 150, -1], [282, XS[1] - 150, 1],
                 [296, XS[2] - 150, 1], [310, XS[0] + 150, -1], [326, XS[2] - 150, 1], [346, XS[0] + 150, -1], [356, XS[1] + 150, -1], [380, XS[1] + 150, -1]];
    var rp = run.transform.position, rs = run.transform.scale;
    for (var s = 0; s < stops.length; s++) {
        rp.setValueAtTime(f2t(stops[s][0]), [stops[s][1], FLOOR]);
        rs.setValueAtTime(f2t(stops[s][0]), [RS * stops[s][2], RS]);
    }
    hold(rs); ease(rp, 55); straight(rp);
    run.transform.position.expression = "var v=thisProperty.velocityAtTime(time)[0]; [value[0], value[1]-Math.abs(Math.sin(time*20))*Math.min(14,Math.abs(v)/80)]";
    keys(run.transform.rotation, [[166, 6], [228, 6], [232, 0], [262, 8], [356, 8], [362, 0]], 60);
    // students click as they arrive
    var sClicks = [[198, 2, 7], [262, 0, 3], [282, 1, 4], [296, 2, 0], [310, 0, 0], [326, 2, 0], [346, 0, 0], [356, 1, 0]];
    for (var c = 0; c < sClicks.length; c++) click(sClicks[c][0], sClicks[c][1], sClicks[c][2]);
    // 最高 (f226): the black door is the best one
    keys(tags[2].transform.scale, [[0, [100, 100]], [222, [100, 100]], [228, [140, 140]], [234, [125, 125]]], 70);
    var best = textLayer(scr, "best", "回报最高", 60, C_GOLD, F_TITLE, { stroke: C_INK, strokeW: 8 }); best.transform.position.setValue([XS[2], FLOOR - DOORH * 0.62]); pop(best, 226, 380);
    glow(best, 25, 0.6);
    keys(D[2].glow.transform.opacity, [[222, 55], [228, 100], [240, 70]]);
    // doors not visited shrink a bit until visited again (来回切换 / 生怕哪扇门关上)
    var vis = { 0: [262, 310, 346], 1: [282, 356], 2: [198, 296, 326] };
    for (var di = 0; di < 3; di++) {
        var lst = vis[di], last = 240;
        for (var v = 0; v < lst.length; v++) {
            if (lst[v] - last > 20) { doorScale(D[di], last + 4, 1); doorScale(D[di], lst[v] - 2, Math.max(0.72, 1 - (lst[v] - last) * 0.004)); }
            last = lst[v] + 9;
        }
    }
    var panic = textLayer(scr, "panic", "别关！", 88, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); panic.transform.position.setValue([XS[1], FLOOR - DOORH * 0.6]); pop(panic, 346, 376);
    keys(panic.transform.rotation, [[346, 12], [352, -6], [358, 4], [364, 0]], 50);
    var sw = textLayer(scr, "switch", "来回切换", 64, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 8 }); sw.transform.position.setValue([SW / 2, FLOOR - DOORH * 0.62]); pop(sw, 287, 340);

    // ===== S3 370–462: 点击耗在留门上，钱反而少赚 =====
    var fast = [370, 374, 378, 382, 385, 388, 391, 394, 397, 400, 403, 406];
    for (var q = 0; q < fast.length; q++) { clicks += 3; setText(ck, fast[q], "已点击 " + clicks); }
    hold(ck.property("ADBE Text Properties").property("ADBE Text Document")); hold(mn.property("ADBE Text Properties").property("ADBE Text Document"));
    ease(mn.transform.scale, 70);
    keys(ck.transform.scale, [[368, [100, 100]], [372, [108, 108]], [406, [108, 108]], [412, [100, 100]]], 60);
    var keep = textLayer(scr, "keep", "全耗在留门上", 50, C_RED, F_BODY); keep.transform.anchorPoint.setValue([keep.sourceRectAtTime(0, false).left, keep.transform.anchorPoint.value[1]]);
    // comparison card rises from the floor
    var card = shapeLayer(scr, "cmp_card", "rect", [1100, 520], [0.96, 0.94, 0.9], null, 0, 18); shadow(card, 20, 50, 0.4);
    keep.parent = card; keep.transform.scale.setValue([100, 100]); keep.transform.position.setValue([-500, -200]); pop(keep, 420); keep.moveBefore(card);
    keys(card.transform.position, [[0, [SW / 2, SH + 400]], [408, [SW / 2, SH + 400]], [418, [SW / 2, SH / 2 + 90]], [458, [SW / 2, SH / 2 + 90]], [466, [SW / 2, SH + 400]]], 75);
    var pL = foot(ILL + "cut_pile_l.png"), pM = foot(ILL + "cut_pile_m.png"), pS = foot(ILL + "cut_pile_s.png");
    function cardPile(item, name, x, h) { var L = scr.layers.add(item); L.name = name; L.parent = card; L.transform.anchorPoint.setValue([item.width / 2, item.height]); var s = h / item.height * 100; L.transform.scale.setValue([s, s]); L.transform.position.setValue([x, 150]); return L; }
    var could = cardPile(pL, "could", -260, 260), real = cardPile(pM, "real", 260, 210), real2 = cardPile(pS, "real_small", 260, 150);
    keys(real.transform.opacity, [[0, 100], [437, 100], [438, 0]]); hold(real.transform.opacity);
    keys(real2.transform.opacity, [[0, 0], [437, 0], [438, 100]]); hold(real2.transform.opacity);
    keys(real2.transform.scale, [[438, [real2.transform.scale.value[0] * 1.2, real2.transform.scale.value[0] * 0.8]], [444, real2.transform.scale.value]], 60);
    var lb1 = textLayer(scr, "lb_could", "本可以赚", 50, [0.45, 0.42, 0.38], F_BODY); lb1.parent = card; lb1.transform.position.setValue([-260, 205]);
    var lb2 = textLayer(scr, "lb_real", "实际赚到", 50, C_RED, F_BODY); lb2.parent = card; lb2.transform.position.setValue([260, 205]);
    var less = textLayer(scr, "less", "少赚了", 96, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); less.parent = card; less.transform.position.setValue([260, -200]); less.transform.scale.setValue([100, 100]); pop(less, 437);
    keys(less.transform.rotation, [[437, -12], [445, -6]]);
    // the student stops, sweating (stands at door1)
    // ===== S5 596–698: 只剩回报低的那扇门 → 烂门（S4 的真人段盖在上面时换场） =====
    // nulls don't have visible opacity: hide door layers instead
    var hideList = [D[0], D[2]];
    for (var hh = 0; hh < 2; hh++) { var dd = hideList[hh]; var ls = [dd.frame, dd.glow, dd.pile, dd.panel]; for (var z = 0; z < ls.length; z++) ls[z].outPoint = f2t(591); }
    tags[0].outPoint = f2t(591); tags[2].outPoint = f2t(591); run.outPoint = f2t(470); cu.outPoint = f2t(470); best.outPoint = f2t(470);
    for (var u = 0; u < ui.length; u++) ui[u].outPoint = f2t(591);
    keys(r1, [[590, [SW / 2, FLOOR]], [591, [SW / 2, FLOOR + 40]], [700, [SW / 2, FLOOR + 40]]], 50);
    doorScale(D[1], 590, 1); doorScale(D[1], 591, 1.35); doorScale(D[1], 700, 1.42); ease(D[1].rig.transform.scale, 50);
    keys(tags[1].transform.position, [[590, tags[1].transform.position.value], [591, [SW / 2 + 380, 330]]]); hold(tags[1].transform.position); keys(tags[1].transform.scale, [[590, [100, 100]], [591, [0, 0]], [604, [0, 0]], [610, [125, 125]], [614, [110, 110]]], 70);
    var low = textLayer(scr, "low", "回报低", 60, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 8 }); low.transform.position.setValue([SW / 2 + 380, 430]); pop(low, 612);
    // 消耗你的 (641): coins get sucked into the doorway
    var coin = foot(ILL + "cut_coin.png"), mouth = [SW / 2, FLOOR + 40 - g.DOORH * 1.35 * 0.45];
    for (var m = 0; m < 10; m++) {
        var cn = scr.layers.add(coin); cn.name = "suck" + m; cn.motionBlur = true;
        var a0 = [m % 2 ? -150 : SW + 150, 300 + (m * 97) % 500], f0 = 632 + m * 3;
        flyArc(cn, a0, [(a0[0] + mouth[0]) / 2, a0[1] - 220], mouth, f0, 14, 11);
        cn.transform.scale.expression = "var s=value[1]; [s*Math.cos(time*22+" + m + "), s]";
    }
    var drain = textLayer(scr, "drain", "一直消耗你", 60, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 8 }); drain.transform.position.setValue([SW / 2 - 400, 330]); pop(drain, 641);
    // the door goes grey and dull
    var dls = [D[1].frame, D[1].panel, D[1].pile];
    for (var t = 0; t < dls.length; t++) {
        var tf = dls[t].property("ADBE Effect Parade").addProperty("ADBE Tint");
        try { keys(tf.property(3), [[0, 0], [645, 0], [672, 75]], 60); } catch (e) {}
    }
    keys(D[1].glow.transform.opacity, [[640, 55], [672, 0]]);
    keys(D[1].panel.transform.yRotation, [[0, -104], [596, -104], [600, -60]], 60);
    // 烂门 stamp (678)
    var ring = shapeLayer(scr, "rotten_ring", "rect", [420, 200], null, C_RED, 16, 14); rough(ring, 5);
    var rt = textLayer(scr, "rotten_txt", "烂门", 140, C_RED, F_TITLE, { tracking: 120 }); rt.parent = ring; rt.transform.position.setValue([0, 0]); rough(rt, 1);
    ring.transform.position.setValue([SW / 2, FLOOR - 300]); ring.transform.rotation.setValue(-12); ring.blendingMode = BlendingMode.MULTIPLY;
    keys(ring.transform.scale, [[0, [0, 0]], [677, [0, 0]], [678, [280, 280]], [682, [92, 92]], [685, [100, 100]]], 60);
    keys(ring.transform.opacity, [[677, 0], [678, 95]]);
    trimAll(scr, [miss, gone, dust], 170);
    return scr;
}
function trimAll(comp, layers, out) { for (var i = 0; i < layers.length; i++) layers[i].outPoint = f2t(out); }

// ---------- main comp ----------
function build() {
    var g = stageGeom(), scr = buildScreen(g);
    var comp = newComp("P2_ILLUS", LEN);
    var bgl = footLayer(comp, ILL + "bg.png", "desk_bg"); bgl.transform.scale.setValue([g.sc0 * 100, g.sc0 * 100]); bgl.transform.position.setValue([W / 2, H / 2]);
    var sl = comp.layers.add(scr); sl.name = "screen"; var ssc = g.sw / g.SW * 100; sl.transform.scale.setValue([ssc, ssc]);
    var scx = g.sx0 + g.sw / 2, scy = g.sy0 + g.shh / 2; sl.transform.position.setValue([scx, scy]);
    var glare = comp.layers.addSolid([1, 1, 1], "screen_glare", Math.round(g.sw), Math.round(g.shh), 1); glare.transform.position.setValue([scx, scy]); glare.blendingMode = BlendingMode.SOFT_LIGHT; glare.transform.opacity.setValue(25);
    var cam = nullLayer0(comp, [scx, scy]); bgl.parent = cam; sl.parent = cam; glare.parent = cam;
    var inS = Math.max(W / g.sw, H / g.shh) * 100 * 1.02;
    // starts exactly where the first 20 s ended, drifts, then pulls back on 你以为这只是个游戏
    keys(cam.transform.scale, [[0, [inS * 1.02, inS * 1.02]], [150, [inS * 1.06, inS * 1.06]], [400, [inS * 1.0, inS * 1.0]], [460, [inS * 1.04, inS * 1.04]], [600, [inS * 1.0, inS * 1.0]], [680, [inS * 1.08, inS * 1.08]],
        [P3 + 2, [inS * 1.08, inS * 1.08]], [P3 + 34, [100, 100]], [P3 + 40, [99, 99]]], 75);
    keys(cam.transform.position, [[0, [W / 2 - 10, H / 2 + 10]], [150, [W / 2 + 10, H / 2]], [400, [W / 2, H / 2]], [600, [W / 2, H / 2]], [680, [W / 2, H / 2 + 40]],
        [P3 + 2, [W / 2, H / 2 + 40]], [P3 + 34, [scx, scy]], [P3 + 40, [scx, scy + 4]]], 75);
    keys(cam.transform.rotation, [[677, 0], [679, 1.0], [681, -0.7], [684, 0.3], [688, 0]], 30);
    var game = textLayer(comp, "game_q", "只是个游戏？", 120, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 12 }); game.transform.position.setValue([W / 2, 140]); pop(game, 733, 752);
    keys(game.transform.rotation, [[733, -6], [745, -2]]);

    // ===== S4 466–596: 真人大框 + 攥紧的钥匙 =====
    var rS4 = section(comp, "rig_S4", 466, 594);
    var pS4 = comp.layers.addSolid(C_PAPER, "s4_paper", W * 3, H * 3, 1); pS4.parent = rS4; pS4.transform.position.setValue([0, 0]);
    if (PAPER_TEX) { var t4 = footLayer(comp, PAPER_TEX, "s4_tex"); t4.parent = rS4; t4.transform.position.setValue([0, 0]); t4.transform.scale.setValue([60, 60]); t4.blendingMode = BlendingMode.MULTIPLY; t4.transform.opacity.setValue(45); }
    keys(rS4.transform.scale, [[466, [100, 100]], [594, [104, 104]]], 30);
    var pr = presenter(comp, PROJ + "../../part2/assets/talk.mp4", [1380, 540], 880, rS4); pr.video.audioEnabled = false;
    pr.video.startTime = 0;   // part2 talk.mp4 is in sync with the part2 voice (local frame 0 = part2 0 s)
    keys(pr.rig.transform.rotation, [[466, -2], [594, -0.5]], 40);
    var ci = readJSON(CUT + "cut_info.json"), kf = ci.keys_fist, KS = fitH(kf, 560);
    var fist = spr(comp, CUT + "keys_fist.png", "keys_fist", rS4, [kf.size[0] / 2, kf.size[1] * 0.45], P(560, 600), KS); shadow(fist, 14, 35, 0.35);
    keys(fist.transform.position, [[466, P(560, 1400)], [480, P(560, 580)], [486, P(560, 610)], [492, P(560, 600)]], 70);
    keys(fist.transform.scale, [[536, [KS, KS]], [540, [KS * 0.93, KS * 1.04]], [544, [KS * 1.03, KS * 0.98]], [548, [KS, KS]]], 70);
    keys(fist.transform.rotation, [[536, 0], [539, -3], [542, 2.5], [545, -1.5], [549, 0]], 50);
    var nd = textLayer(comp, "not_need", "不是需要那两扇门", 50, C_INK, F_BODY); nd.parent = rS4; nd.transform.position.setValue(P(560, 170)); pop(nd, 470);
    var nd2 = shapeLayer(comp, "not_need_strike", "rect", [430, 8], C_RED, null, 0, 4); nd2.parent = rS4; nd2.transform.position.setValue(P(560, 172)); nd2.moveToBeginning();
    keys(nd2.transform.scale, [[0, [0, 100]], [524, [0, 100]], [532, [100, 100]]], 70);
    var cq = textLayer(comp, "choice", "选择权", 130, C_RED, F_TITLE, { tracking: 60 }); cq.parent = rS4; cq.transform.position.setValue(P(560, 300)); pop(cq, 560);
    keys(cq.transform.rotation, [[560, -10], [570, -4]]); shadow(cq, 6, 10, 0.25);

    // ===== S7 752–862: 一段烂了的关系 =====
    var rS7 = section(comp, "rig_S7", 760, 862);
    var p7 = comp.layers.addSolid(C_PAPER, "s7_paper", W * 3, H * 3, 1); p7.parent = rS7; p7.transform.position.setValue([0, 0]);
    if (PAPER_TEX) { var t7 = footLayer(comp, PAPER_TEX, "s7_tex"); t7.parent = rS7; t7.transform.position.setValue([0, 0]); t7.transform.scale.setValue([60, 60]); t7.blendingMode = BlendingMode.MULTIPLY; t7.transform.opacity.setValue(45); }
    keys(rS7.transform.scale, [[760, [100, 100]], [862, [105, 105]]], 30);
    var GY = 900;
    var fl7 = shapeLayer(comp, "s7_floor", "rect", [W * 1.6, 6], [0.55, 0.45, 0.35], null, 0, 0); fl7.parent = rS7; fl7.transform.position.setValue(P(960, GY)); fl7.transform.opacity.setValue(40);
    // a grey rotten door behind them, with a 关系 sign
    var info = g.info, d0 = info.door0, DS7 = 520 / d0.size[1] * 100;
    var bd = footLayer(comp, ILL + "cut_frame0.png", "rel_door"); bd.parent = rS7; bd.transform.anchorPoint.setValue([d0.size[0] / 2, d0.size[1]]); bd.transform.position.setValue(P(330, GY)); bd.transform.scale.setValue([DS7, DS7]);
    var bdp = footLayer(comp, ILL + "cut_panel0.png", "rel_panel"); bdp.parent = bd; bdp.transform.scale.setValue([100, 100]);
    bdp.transform.anchorPoint.setValue([0, 0]); bdp.transform.position.setValue([d0.panel[0], d0.panel[1]]);
    var tb = bd.property("ADBE Effect Parade").addProperty("ADBE Tint"); try { tb.property(3).setValue(55); } catch (e) {}
    var tbp = bdp.property("ADBE Effect Parade").addProperty("ADBE Tint"); try { tbp.property(3).setValue(55); } catch (e) {}
    shadow(bd, 12, 30, 0.3);
    var sg = ci.sign, SGS = fitH(sg, 150);
    var sign7 = spr(comp, CUT + "sign.png", "sign_rel", rS7, [sg.size[0] / 2, 0], P(330, 330), SGS);
    var st7 = textLayer(comp, "sign_rel_txt", "关系", sg.size[0] * 0.3, C_INK, F_TITLE); st7.parent = sign7; st7.transform.scale.setValue([100, 100]); st7.transform.position.setValue([sg.size[0] / 2, sg.size[1] * 0.64]); st7.blendingMode = BlendingMode.MULTIPLY;
    keys(sign7.transform.rotation, [[770, 14], [776, -8], [782, 5], [788, -2], [794, 0]], 50);
    // woman (left) holds a red thread tied to the man who's leaving (right)
    var wo = ci.woman, WS = fitH(wo, 560), ma = ci.man, MS = fitH(ma, 580);
    var woman = spr(comp, CUT + "woman.png", "woman", rS7, [wo.size[0] / 2, wo.size[1]], P(820, GY), WS); shadow(woman, 8, 20, 0.25);
    var man = spr(comp, CUT + "man.png", "man", rS7, [ma.size[0] / 2, ma.size[1]], P(1120, GY), MS); shadow(man, 8, 20, 0.25);
    // hands in rig space
    function handW() { return P(820 + (wo.tip_right[0] - wo.size[0] / 2) * WS / 100, GY + (wo.tip_right[1] - wo.size[1]) * WS / 100); }
    var MX = [[760, 1120], [806, 1120], [814, 1420], [822, 1440], [828, 1290], [834, 1320], [842, 1300], [862, 1310]];
    var mh = [2300 - ma.sheet_box[0], 1010 - ma.sheet_box[1]];
    function handM(x) { return P(x + (mh[0] - ma.size[0] / 2) * MS / 100, GY + (mh[1] - ma.size[1]) * MS / 100); }
    var mp = [];
    for (var i7 = 0; i7 < MX.length; i7++) mp.push([MX[i7][0], P(MX[i7][1], GY)]);
    keys(man.transform.position, mp, 65);
    keys(man.transform.rotation, [[806, 0], [814, 5], [822, 6], [828, -4], [834, 1], [842, 0]], 60);
    keys(woman.transform.rotation, [[822, 0], [828, 4], [836, 1]], 60);
    // thread: a 3-point path, sagging when loose, straight when pulled (舍不得)
    var th = comp.layers.addShape(); th.name = "red_thread"; th.parent = rS7;
    var tg = th.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var tp = tg.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape");
    var ts = tg.addProperty("ADBE Vector Graphic - Stroke"); ts.property("ADBE Vector Stroke Color").setValue(C_RED); ts.property("ADBE Vector Stroke Width").setValue(7);
    th.transform.position.setValue([0, 0]); th.transform.anchorPoint.setValue([0, 0]);
    tg = th.property("ADBE Root Vectors Group").property(1).property("ADBE Vectors Group"); tp = tg.property("ADBE Vector Shape - Group").property("ADBE Vector Shape");
    var hw = handW();
    for (var j = 0; j < MX.length; j++) {
        var hm = handM(MX[j][1]), f = MX[j][0], taut = (f >= 822 && f <= 834), sag = taut ? 4 : (f < 806 ? 90 : 40);
        var mid = [(hw[0] + hm[0]) / 2, (hw[1] + hm[1]) / 2 + sag], shp = new Shape();
        shp.vertices = [hw, mid, hm]; shp.inTangents = [[0, 0], [-(hm[0] - hw[0]) / 4, 0], [0, 0]]; shp.outTangents = [[0, 0], [(hm[0] - hw[0]) / 4, 0], [0, 0]]; shp.closed = false;
        tp.setValueAtTime(f2t(f), shp);
    }
    ease(tp, 65);
    var lbA = textLayer(comp, "pull_away", "想抽身", 64, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 8 }); lbA.parent = rS7; lbA.transform.position.setValue(P(1450, 300)); pop(lbA, 808, 858);
    var lbB = textLayer(comp, "attach", "依恋", 80, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); lbB.parent = rS7; lbB.transform.position.setValue(P(1060, 560)); pop(lbB, 840);

    // ===== S8 862–1004: 机会 vs 确定性 =====
    var rS8 = section(comp, "rig_S8", 866, 0);
    var p8 = comp.layers.addSolid(C_PAPER, "s8_paper", W * 3, H * 3, 1); p8.parent = rS8; p8.transform.position.setValue([0, 0]);
    if (PAPER_TEX) { var t8 = footLayer(comp, PAPER_TEX, "s8_tex"); t8.parent = rS8; t8.transform.position.setValue([0, 0]); t8.transform.scale.setValue([60, 60]); t8.blendingMode = BlendingMode.MULTIPLY; t8.transform.opacity.setValue(45); }
    keys(rS8.transform.scale, [[866, [100, 100]], [1004, [106, 106]]], 30);
    var fl8 = shapeLayer(comp, "s8_floor", "rect", [W * 1.6, 6], [0.55, 0.45, 0.35], null, 0, 0); fl8.parent = rS8; fl8.transform.position.setValue(P(960, GY)); fl8.transform.opacity.setValue(40);
    // opportunity: the golden door, glowing, ajar
    var d1 = info.door1, DS8 = 600 / d1.size[1] * 100, OX = 1500;
    var od = rigNull(comp, "opp_rig", [0, 0]); od.parent = rS8; od.transform.position.setValue(P(OX, GY)); od.transform.scale.setValue([DS8, DS8]);
    var odf = footLayer(comp, ILL + "cut_frame1.png", "opp_frame"); odf.parent = od; odf.transform.scale.setValue([100, 100]); odf.transform.anchorPoint.setValue([d1.size[0] / 2, d1.size[1]]); odf.transform.position.setValue([0, 0]); shadow(odf, 12, 30, 0.3);
    var pb1 = d1.panel, ow1 = pb1[2] - pb1[0], oh1 = pb1[3] - pb1[1], ox1 = (pb1[0] + pb1[2]) / 2 - d1.size[0] / 2;
    var og = lightPool(comp, "opp_glow", ow1, oh1, [1, 0.85, 0.5], od); og.transform.position.setValue([ox1, pb1[3] - d1.size[1] - oh1 / 2]);
    keys(og.transform.opacity, [[866, 20], [892, 20], [900, 100], [912, 80], [940, 95], [1004, 85]], 60);
    var odp = footLayer(comp, ILL + "cut_panel1.png", "opp_panel"); odp.parent = od; odp.threeDLayer = true; odp.transform.scale.setValue([100, 100, 100]);
    odp.transform.anchorPoint.setValue([0, oh1 / 2]); odp.transform.position.setValue([pb1[0] - d1.size[0] / 2, (pb1[1] + pb1[3]) / 2 - d1.size[1], 0]);
    keys(odp.transform.yRotation, [[866, -10], [892, -10], [900, -70], [906, -58]], 70);
    var bc8 = odp.property("ADBE Effect Parade").addProperty("ADBE Brightness & Contrast 2"); try { bc8.property(1).expression = "-40*Math.min(1,Math.abs(thisLayer.transform.yRotation)/100)"; } catch (e) {}
    var sign8 = spr(comp, CUT + "sign.png", "sign_opp", rS8, [sg.size[0] / 2, 0], P(OX, 220), SGS);
    var st8 = textLayer(comp, "sign_opp_txt", "机会", sg.size[0] * 0.3, C_RED, F_TITLE); st8.parent = sign8; st8.transform.scale.setValue([100, 100]); st8.transform.position.setValue([sg.size[0] / 2, sg.size[1] * 0.64]); st8.blendingMode = BlendingMode.MULTIPLY;
    keys(sign8.transform.scale, [[0, [0, 0]], [890, [0, 0]], [896, [SGS * 1.15, SGS * 1.15]], [900, [SGS, SGS]]], 70);
    keys(sign8.transform.rotation, [[892, -12], [898, 7], [904, -3], [910, 0]], 50);
    // the 安稳 stone from the opening, on the left
    var stI = readJSON(ILL + "cut2_info.json").stone, sdH = 560, STS = (GY - (GY - (1 - 310 / readJSON(CUT + "cut_info.json").strider.size[1]) * sdH) + 30) / stI.size[1] * 100;
    var stone = spr(comp, ILL + "cut2_stone.png", "stone", rS8, [stI.size[0], stI.size[1]], P(575, GY), STS); shadow(stone, 16, 35, 0.4);
    var sf = stI.face, anw = textLayer(comp, "stone_txt", "安稳", (sf[2] - sf[0]) * 0.3, C_INK, F_TITLE, { tracking: 80 }); anw.parent = stone; anw.transform.scale.setValue([100, 100]);
    anw.transform.position.setValue([(sf[0] + sf[2]) / 2, (sf[1] + sf[3]) / 2]); anw.blendingMode = BlendingMode.MULTIPLY; anw.transform.opacity.setValue(85);
    keys(anw.transform.scale, [[975, [100, 100]], [978, [116, 116]], [984, [100, 100]]], 60);
    // the man in mid-stride: back hand gripping the stone, front foot toward the door
    var sd = ci.strider, SDS = fitH(sd, 560), hand = [60, 310], HX = 560, HY = GY - (sd.size[1] - hand[1]) * SDS / 100;
    var stri = spr(comp, CUT + "strider.png", "strider", rS8, hand, P(HX, HY), SDS); shadow(stri, 8, 20, 0.25);
    // anchor = back hand, so the hand stays on the stone edge; the body leans by rotating around it
    keys(stri.transform.rotation, [[866, 0], [912, 0], [932, -9], [940, -7], [949, -7], [956, 4], [962, -1], [968, 0.5], [1004, 0]], 60);
    keys(stri.transform.scale, [[912, [SDS, SDS]], [932, [SDS * 1.06, SDS]], [949, [SDS * 1.06, SDS]], [956, [SDS * 0.96, SDS]], [962, [SDS, SDS]]], 60);
    var lbC = textLayer(comp, "go_for_it", "放手一搏", 70, C_GOLD, F_TITLE, { stroke: C_INK, strokeW: 8 }); lbC.parent = rS8; lbC.transform.position.setValue(P(1180, 200)); pop(lbC, 918, 958); glow(lbC, 20, 0.5);
    var lbD = textLayer(comp, "cant_let_go", "舍不得", 80, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); lbD.parent = rS8; lbD.transform.position.setValue(P(520, 300)); pop(lbD, 950);
    keys(lbD.transform.rotation, [[950, 10], [960, -3]]);

    trimSections(comp);
    // captions, audio, grade
    captions(comp, readJSON(PROJ + "caps.json"), 0, 1000);
    // caps.json is in segment time (0 = part2 start) -> no offset
    audioLayer(comp, PROJ + "voice.wav", 0, 0); audioLayer(comp, PROJ + "music.wav", -16, 0);
    var s = [["tap_2", 14, -6], ["tap_3", 24, -8], ["tap_4", 33, -8], ["tap_2", 43, -8], ["tap_3", 52, -8], ["tap_4", 62, -8], ["tap_2", 71, -8], ["tap_3", 81, -8], ["tap_4", 90, -8], ["tap_2", 99, -8], ["tap_3", 109, -8], ["tap_4", 118, -6],
             ["flop_1", 131, -2], ["fold_1", 152, -8], ["rustle_1", 176, -10], ["tick_1", 226, -6], ["tap_2", 262, -8], ["tap_3", 282, -8], ["tap_4", 296, -8], ["tap_2", 310, -8], ["tap_3", 326, -8], ["tap_4", 346, -6], ["press_1", 356, -8],
             ["tick_1", 372, -12], ["tick_2", 380, -12], ["tick_3", 388, -12], ["tick_1", 396, -12], ["tick_2", 404, -12], ["fold_2", 410, -8], ["thump_1", 437, -6],
             ["rustle_2", 458, -8], ["press_2", 538, -6], ["press_1", 560, -4], ["rustle_1", 588, -10], ["draw_1", 612, -10], ["tap_1", 634, -12], ["tap_2", 641, -12], ["tap_3", 648, -12], ["thump_1", 678, -2],
             ["rustle_2", 700, -10], ["press_2", 733, -6], ["rustle_1", 752, -10], ["fold_3", 770, -8], ["draw_2", 808, -8], ["flop_2", 824, -6], ["rustle_2", 858, -10], ["draw_1", 892, -8], ["fold_4", 918, -8], ["flop_3", 950, -4], ["press_1", 976, -8]];
    for (var q = 0; q < s.length; q++) sfx(comp, s[q][0], s[q][1], s[q][2]);
    grade(comp);
    comp.openInViewer();
    return "ok SH=" + g.SH;
}
function nullLayer0(comp, pos) { var n = comp.layers.addNull(); n.name = "camera_rig"; n.transform.position.setValue(pos); return n; }
