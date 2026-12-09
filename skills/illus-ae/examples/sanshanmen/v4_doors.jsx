// 三扇门段重做：B = Blender 3D 版，I = 插画版。本地帧 0-255 = 全片 11.6s 起
// 先 $.evalFile(lib.jsx)
var D_START = 348, D_LEN = 256;
var CL = [157, 174, 190], CL_DOOR = [0, 2, 1], CL_ADD = [3, 7, 4];
var OPEN = [108, 120, 132], RISE = [-5, 0, 5];
var ILL = CMP + "illus/";

function dComp(name, w, h) {
    for (var i = app.project.numItems; i >= 1; i--) if (app.project.item(i).name == name) app.project.item(i).remove();
    var c = app.project.items.addComp(name, w || W, h || H, 1, D_LEN / FPS, FPS);
    c.motionBlur = true; c.shutterAngle = 180; return c;
}
function dAudio(comp) {
    audioLayer(comp, AS + "voice.wav", 0, -f2t(D_START));
    audioLayer(comp, AS + "music.wav", -16, -f2t(D_START));
    var s = [["fold_1", 0, -10], ["fold_2", 5, -10], ["fold_3", 10, -10], ["rustle_1", 66, -8],
             ["draw_1", 106, -10], ["draw_2", 118, -10], ["draw_1", 130, -10],
             ["tap_2", 157, -3], ["tap_3", 174, -3], ["tap_4", 190, -3],
             ["tick_1", 171, -8], ["tick_2", 188, -8], ["tick_3", 204, -8], ["thump_1", 204, -3]];
    for (var i = 0; i < s.length; i++) sfx(comp, s[i][0], s[i][1], s[i][2]);
}
function dCaptions(comp) {
    var caps = readJSON(CMP + "ae/caps.json"), off = f2t(D_START);
    for (var i = 0; i < caps.length; i++) {
        var c = caps[i]; if (c.t1 <= off) continue;
        var t0 = Math.max(0, c.t0 - off), t1 = c.t1 - off;
        var L = textLayer(comp, "cap_" + i, c.text, 54, C_INK, F_BODY, { stroke: C_WHITE, strokeW: 10, tracking: 20 });
        L.transform.position.setValue([W / 2, 1000]); L.inPoint = t0; L.outPoint = t1;
    }
}
// experiment UI: title, click counter, earnings, "/ 100" slam
function dUI(comp, cw, ch, vis) {
    var out = [];
    var ttl = textLayer(comp, "ui_title", "三扇门实验", 78, C_INK, F_TITLE, { tracking: 60 });
    ttl.transform.position.setValue([cw / 2, 92]); pop(ttl, 11); out.push(ttl);
    var bar = shapeLayer(comp, "ui_title_bar", "rect", [300, 8], C_RED, null, 0, 4);
    bar.transform.position.setValue([cw / 2, 148]);
    keys(bar.transform.scale, [[0, [0, 100]], [16, [0, 100]], [24, [100, 100]]], 80); out.push(bar);
    var ck = textLayer(comp, "ui_clicks", "已点击 0", 52, C_INK, F_BODY);
    ck.transform.anchorPoint.setValue([ck.sourceRectAtTime(0, false).left, ck.transform.anchorPoint.value[1]]);
    ck.transform.position.setValue([250, 92]); pop(ck, 146);
    for (var i = 0; i < CL.length; i++) setText(ck, CL[i], "已点击 " + (i + 1));
    hold(ck.property("ADBE Text Properties").property("ADBE Text Document")); out.push(ck);
    var hund = textLayer(comp, "ui_100", "/ 100", 76, C_RED, F_TITLE);
    hund.transform.anchorPoint.setValue([hund.sourceRectAtTime(0, false).left, hund.transform.anchorPoint.value[1]]);
    hund.transform.position.setValue([480, 88]);
    keys(hund.transform.scale, [[0, [0, 0]], [203, [0, 0]], [204, [320, 320]], [209, [88, 88]], [213, [104, 104]], [217, [100, 100]]], 80);
    keys(hund.transform.rotation, [[204, -14], [212, 3], [217, 0]]);
    glow(hund, 25, 0.6); out.push(hund);
    var mn = textLayer(comp, "ui_money", "收益 ¥0", 52, C_INK, F_BODY);
    var r = mn.sourceRectAtTime(0, false);
    mn.transform.anchorPoint.setValue([r.left + r.width, mn.transform.anchorPoint.value[1]]);
    mn.transform.position.setValue([cw - 250, 92]); pop(mn, 146);
    var tot = 0;
    for (var j = 0; j < CL.length; j++) { tot += CL_ADD[j]; setText(mn, CL[j] + 14, "收益 ¥" + tot); }
    hold(mn.property("ADBE Text Properties").property("ADBE Text Document"));
    for (var k = 0; k < CL.length; k++) {   // money counter bumps when coins arrive
        var f = CL[k] + 14;
        mn.transform.scale.setValueAtTime(f2t(f), [100, 100]); mn.transform.scale.setValueAtTime(f2t(f + 3), [122, 122]); mn.transform.scale.setValueAtTime(f2t(f + 8), [100, 100]);
    }
    ease(mn.transform.scale, 70); out.push(mn);
    // shake the counters on the 100 slam
    if (vis) for (var v = 0; v < out.length; v++) {
        var o = out[v].transform.opacity;
        for (var q = 0; q < vis.length; q++) o.setValueAtTime(f2t(vis[q][0]), vis[q][1]);
    }
    return out;
}
function grade(comp) {
    var adj = comp.layers.addSolid([1, 1, 1], "grade", W, H, 1); adj.adjustmentLayer = true;
    var n = adj.property("ADBE Effect Parade").addProperty("ADBE Noise");
    try { n.property(1).setValue(3.5); n.property(2).setValue(0); } catch (e) {}
    var vg = comp.layers.addSolid([0.18, 0.12, 0.08], "vignette", W, H, 1);
    var m = vg.property("ADBE Mask Parade").addProperty("ADBE Mask Atom");
    var sh = new Shape(), k = 0.5523, rx = W * 0.66, ry = H * 0.78, cx = W / 2, cy = H / 2;
    sh.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    sh.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]];
    sh.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]]; sh.closed = true;
    m.property("ADBE Mask Shape").setValue(sh); m.inverted = true; m.property("ADBE Mask Feather").setValue([380, 380]);
    vg.transform.opacity.setValue(40); vg.blendingMode = BlendingMode.MULTIPLY;
}
function arrowCursor(comp) {
    var L = comp.layers.addShape(); L.name = "cursor";
    var g = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    var p = g.addProperty("ADBE Vector Shape - Group"); var s = new Shape();
    s.vertices = [[0, 0], [0, 62], [15, 48], [26, 74], [37, 69], [26, 44], [46, 44]]; s.closed = true;
    p.property("ADBE Vector Shape").setValue(s);
    var st = g.addProperty("ADBE Vector Graphic - Stroke"); st.property("ADBE Vector Stroke Color").setValue(C_INK); st.property("ADBE Vector Stroke Width").setValue(5);
    var fl = g.addProperty("ADBE Vector Graphic - Fill"); fl.property("ADBE Vector Fill Color").setValue(C_WHITE);
    L.transform.scale.setValue([150, 150]); shadow(L, 6, 12, 0.35); L.motionBlur = true;
    return L;
}
// cursor path: list of [frame, [x,y]] + press frames
function cursorAnim(L, path, presses, base) {
    keys(L.transform.position, path, 65);
    var lst = [[0, [base, base]]];
    for (var i = 0; i < presses.length; i++) { var f = presses[i]; lst.push([f - 2, [base, base]], [f, [base * 0.82, base * 0.82]], [f + 4, [base, base]]); }
    keys(L.transform.scale, lst, 70);
    keys(L.transform.opacity, [[0, 0], [142, 0], [147, 100], [232, 100], [240, 0]]);
}

// ======================= B: Blender 3D =======================
function buildDoorsB() {
    var comp = dComp("D_BLENDER");
    var io = new ImportOptions(new File(CMP + "blender/render_doors/0001.png")); io.sequence = true;
    var seq = app.project.importFile(io); seq.mainSource.conformFrameRate = FPS;
    var bg = comp.layers.add(seq); bg.name = "blender_render";
    var vis = [[0, 100], [60, 100], [64, 0], [138, 0], [144, 100]];
    dUI(comp, W, H, vis);
    var tr = readJSON(CMP + "blender/doors_track.json");
    function dp(f, d) { var p = tr[String(f)][d]; return [p[0], p[1]]; }
    var cur = arrowCursor(comp);
    var path = [[142, [1500, 1000]], [153, dp(155, 0)], [158, dp(158, 0)], [170, dp(172, 2)], [176, dp(176, 2)], [186, dp(188, 1)], [192, dp(192, 1)], [215, [1350, 900]]];
    cursorAnim(cur, path, CL, 150);
    grade(comp); dCaptions(comp); dAudio(comp);
    return "B ok";
}

// ======================= I: illustration =======================
function buildDoorsI() {
    var info = readJSON(ILL + "cut_info.json");
    var bgW = info.bg_size[0], sc0 = W / bgW;                       // bg.png fills the frame width
    var sr = info.screen, sx0 = sr[0] * sc0, sy0 = sr[1] * sc0, sw = (sr[2] - sr[0]) * sc0, shh = (sr[3] - sr[1]) * sc0;
    var SW = 1920, SH = Math.round(1920 * shh / sw);
    // ---- the screen content ----
    var scr = dComp("D_ILL_SCREEN", SW, SH);
    var paper = scr.layers.addSolid([0.937, 0.914, 0.867], "screen_paper", SW, SH, 1);
    var tex = footLayer(scr, AS + "paper.jpg", "screen_tex"); tex.transform.scale.setValue([60, 60]); tex.blendingMode = BlendingMode.MULTIPLY; tex.transform.opacity.setValue(45);
    var FLOOR = SH - 150, DOORH = 560, S = DOORH / info.door0.size[1] * 100;
    var XS = [SW / 2 - 470, SW / 2, SW / 2 + 470];
    var piles = ["pile_m", "pile_s", "pile_l"], tagTxt = ["¥0~7", "¥1~5", "¥2~10"], tagCol = [C_RED, C_GOLD, C_INK];
    var nulls = [], glows = [];
    for (var i = 0; i < 3; i++) {
        var di = info["door" + i], dw = di.size[0], dh = di.size[1], pb = di.panel;
        var n = nullLayer(scr, "door_rig" + i, [XS[i], FLOOR]); n.transform.scale.setValue([S, S]);
        var fr = footLayer(scr, ILL + "cut_frame" + i + ".png", "frame" + i); fr.parent = n;
        fr.transform.scale.setValue([100, 100]); fr.transform.anchorPoint.setValue([dw / 2, dh]); fr.transform.position.setValue([0, 0]); shadow(fr, 14, 40, 0.35);
        // warm glow + coin pile inside the doorway
        var ox = (pb[0] + pb[2]) / 2 - dw / 2, ow = pb[2] - pb[0], oh = pb[3] - pb[1];
        var gl = scr.layers.addSolid([1, 0.78, 0.4], "glow" + i, Math.round(ow), Math.round(oh), 1); gl.parent = n;
        gl.transform.scale.setValue([100, 100]); gl.transform.position.setValue([ox, pb[3] - dh - oh / 2]); gl.blendingMode = BlendingMode.ADD;
        var gm = gl.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"); var es = new Shape(), k = 0.5523, rx = ow * 0.48, ry = oh * 0.38, cx = ow / 2, cy = oh * 0.72;
        es.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
        es.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]]; es.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]]; es.closed = true;
        gm.property("ADBE Mask Shape").setValue(es); gm.property("ADBE Mask Feather").setValue([ow * 0.4, ow * 0.4]);
        keys(gl.transform.opacity, [[0, 8], [OPEN[i] - 1, 8], [OPEN[i] + 6, 75], [OPEN[i] + 20, 55]]);
        glows.push(gl);
        var pl = footLayer(scr, ILL + "cut_" + piles[i] + ".png", "pile" + i); pl.parent = n;
        var pw = pl.source.width, ph = pl.source.height, ps = Math.min(ow * 0.86 / pw, oh * 0.5 / ph) * 100 * (i == 1 ? 0.75 : 1);
        pl.transform.anchorPoint.setValue([pw / 2, ph]); pl.transform.scale.setValue([ps, ps]); pl.transform.position.setValue([ox, pb[3] - dh - 40]);
        // the door panel swings toward the viewer (3D, hinge on the left)
        var pn = footLayer(scr, ILL + "cut_panel" + i + ".png", "panel" + i); pn.parent = n; pn.threeDLayer = true;
        pn.transform.scale.setValue([100, 100, 100]); pn.transform.anchorPoint.setValue([0, oh / 2]); pn.transform.position.setValue([pb[0] - dw / 2, (pb[1] + pb[3]) / 2 - dh, 0]);
        var f = OPEN[i];
        keys(pn.transform.yRotation, [[0, 0], [f - 4, 0], [f - 1, 5], [f + 7, -116], [f + 13, -97], [f + 18, -104]], 70);
        var bc = pn.property("ADBE Effect Parade").addProperty("ADBE Brightness & Contrast 2");
        try { keys(bc.property(1), [[f - 1, 0], [f + 10, -45]]); } catch (e) {}
        shadow(pn, 10, 30, 0.35);
        // rise from behind the floor with overshoot
        var r0 = RISE[i];
        var startY = FLOOR + DOORH + 80, lst = [];
        if (r0 >= 0) lst.push([0, [XS[i], startY]], [r0, [XS[i], startY]]);
        else lst.push([0, [XS[i], startY - (DOORH + 80) * (-r0) / 9]]);
        lst.push([r0 + 9, [XS[i], FLOOR - 30]], [r0 + 13, [XS[i], FLOOR + 6]], [r0 + 17, [XS[i], FLOOR]]);
        keys(n.transform.position, lst, 75);
        keys(n.transform.rotation, [[Math.max(r0, 0), -6 + 6 * i], [r0 + 12, 2 - 2 * i], [r0 + 18, 0]], 70);
        // price tag
        var tg = textLayer(scr, "tag" + i, tagTxt[i], 92, tagCol[i], F_TITLE, { stroke: C_WHITE, strokeW: 10 });
        tg.transform.position.setValue([XS[i], FLOOR - DOORH - 70]); pop(tg, f + 6);
        keys(tg.transform.rotation, [[f + 6, -8], [f + 16, (i - 1) * 2.5]]);
        nulls.push(n);
    }
    // floor in front hides the doors before they rise
    var fl = scr.layers.addSolid([0.86, 0.82, 0.74], "floor", SW, SH - FLOOR, 1);
    fl.transform.position.setValue([SW / 2, FLOOR + (SH - FLOOR) / 2]);
    var ftex = footLayer(scr, AS + "paper.jpg", "floor_tex"); ftex.transform.scale.setValue([60, 60]); ftex.blendingMode = BlendingMode.MULTIPLY; ftex.transform.opacity.setValue(55);
    try { ftex.setTrackMatte(fl, TrackMatteType.ALPHA); fl.enabled = false; var fl2 = scr.layers.addSolid([0.86, 0.82, 0.74], "floor_fill", SW, SH - FLOOR, 1); fl2.transform.position.setValue([SW / 2, FLOOR + (SH - FLOOR) / 2]); fl2.moveAfter(ftex); } catch (e) { ftex.remove(); }
    var fline = shapeLayer(scr, "floor_line", "rect", [SW, 6], [0.55, 0.45, 0.35], null, 0, 0); fline.transform.position.setValue([SW / 2, FLOOR]);
    fline.transform.opacity.setValue(45);
    // clicks: door pulse, glow flash, coins fly to the earnings counter, +N
    var coinSrc = foot(ILL + "cut_coin.png"), target = [SW - 400, 92];
    for (var c = 0; c < CL.length; c++) {
        var fc = CL[c], d = CL_DOOR[c], nn = nulls[d];
        nn.transform.scale.setValueAtTime(f2t(fc - 1), [S, S]); nn.transform.scale.setValueAtTime(f2t(fc + 2), [S * 0.95, S * 0.95]);
        nn.transform.scale.setValueAtTime(f2t(fc + 6), [S * 1.04, S * 1.04]); nn.transform.scale.setValueAtTime(f2t(fc + 10), [S, S]); ease(nn.transform.scale, 70);
        var go = glows[d].transform.opacity; go.setValueAtTime(f2t(fc), 55); go.setValueAtTime(f2t(fc + 3), 100); go.setValueAtTime(f2t(fc + 14), 55);
        var from = [XS[d], FLOOR - DOORH * 0.3];
        for (var k2 = 0; k2 < 8; k2++) {
            var cn = scr.layers.add(coinSrc); cn.name = "fly" + c + "_" + k2; cn.motionBlur = true;
            var t0 = fc + k2 * 1.2, dur = 15 + (k2 % 3), ctrl = [from[0] + (k2 - 3.5) * 60, from[1] - 380 - (k2 % 4) * 60];
            var sz = 13 - (k2 % 3) * 2;
            var pp = cn.transform.position, ss = cn.transform.scale;
            ss.setValueAtTime(0, [0, 0]); ss.setValueAtTime(f2t(t0), [0, 0]); ss.setValueAtTime(f2t(t0 + 1), [sz, sz]);
            ss.setValueAtTime(f2t(t0 + dur - 2), [sz * 0.7, sz * 0.7]); ss.setValueAtTime(f2t(t0 + dur), [0, 0]);
            for (var s2 = 0; s2 <= 8; s2++) {
                var u = s2 / 8, x = (1 - u) * (1 - u) * from[0] + 2 * (1 - u) * u * ctrl[0] + u * u * target[0];
                var y = (1 - u) * (1 - u) * from[1] + 2 * (1 - u) * u * ctrl[1] + u * u * target[1];
                pp.setValueAtTime(f2t(t0 + u * dur), [x, y]);
            }
            cn.transform.scale.expression = "var s=value[1]; [s*Math.cos(time*22+" + k2 + "), s]";
            keys(cn.transform.rotation, [[t0, 0], [t0 + dur, 200 + k2 * 40]]);
        }
        var pls = textLayer(scr, "plus" + c, "+" + CL_ADD[c], 110, C_GOLD, F_TITLE, { stroke: C_INK, strokeW: 10 });
        pls.transform.position.setValue([XS[d] + 120, FLOOR - DOORH * 0.65]);
        keys(pls.transform.scale, [[0, [0, 0]], [fc, [0, 0]], [fc + 4, [125, 125]], [fc + 8, [100, 100]], [fc + 22, [100, 100]], [fc + 28, [0, 0]]], 75);
        keys(pls.transform.position, [[fc, [XS[d] + 120, FLOOR - DOORH * 0.65]], [fc + 28, [XS[d] + 140, FLOOR - DOORH * 0.85]]], 40);
    }
    dUI(scr, SW, SH, null);
    // cursor (illustrated hand)
    var cu = footLayer(scr, ILL + "cut_cursor.png", "cursor"); cu.transform.anchorPoint.setValue([cu.source.width * 0.3, 10]); shadow(cu, 8, 16, 0.35);
    var ty = FLOOR - DOORH * 0.45;
    cursorAnim(cu, [[142, [SW - 300, SH + 100]], [153, [XS[0] + 40, ty]], [158, [XS[0] + 40, ty]], [170, [XS[2] + 40, ty]], [176, [XS[2] + 40, ty]], [186, [XS[1] + 40, ty]], [192, [XS[1] + 40, ty]], [215, [SW - 420, SH - 80]]], CL, 26);
    // ---- main comp: the monitor on the desk; camera dives in and out of the screen ----
    var comp = dComp("D_ILLUS");
    var bgl = footLayer(comp, ILL + "bg.png", "desk_bg"); bgl.transform.scale.setValue([sc0 * 100, sc0 * 100]); bgl.transform.position.setValue([W / 2, H / 2]);
    var sl = comp.layers.add(scr); sl.name = "screen"; var ssc = sw / SW * 100; sl.transform.scale.setValue([ssc, ssc]);
    var scx = sx0 + sw / 2, scy = sy0 + shh / 2; sl.transform.position.setValue([scx, scy]);
    var glare = comp.layers.addSolid([1, 1, 1], "screen_glare", Math.round(sw), Math.round(shh), 1); glare.transform.position.setValue([scx, scy]);
    glare.blendingMode = BlendingMode.SOFT_LIGHT; glare.transform.opacity.setValue(25);
    var gr = glare.property("ADBE Effect Parade").addProperty("ADBE Ramp");
    try { gr.property(1).setValue([0, 0]); gr.property(3).setValue([sw, shh]); gr.property(2).setValue([1, 1, 1]); gr.property(4).setValue([0.3, 0.3, 0.3]); } catch (e) {}
    var rig = nullLayer(comp, "camera_rig", [scx, scy]); bgl.parent = rig; sl.parent = rig; glare.parent = rig;
    var inS = Math.max(W / sw, H / shh) * 100 * 1.02;
    keys(rig.transform.scale, [[0, [inS * 1.08, inS * 1.08]], [60, [inS, inS]], [66, [inS, inS]], [98, [100, 100]], [106, [99, 99]], [140, [inS, inS]], [255, [inS * 1.02, inS * 1.02]]], 75);
    keys(rig.transform.position, [[0, [W / 2 + 30, H / 2 + 20]], [60, [W / 2, H / 2]], [66, [W / 2, H / 2]], [98, [scx, scy]], [106, [scx, scy + 4]], [140, [W / 2, H / 2]], [255, [W / 2 - 10, H / 2 + 10]]], 75);
    // a little shake on the 100 slam
    keys(rig.transform.rotation, [[203, 0], [205, 0.8], [207, -0.6], [210, 0.25], [214, 0]], 30);
    grade(comp); dCaptions(comp); dAudio(comp);
    return "I ok SH=" + SH;
}
