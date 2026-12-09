// 插画版前 11.6 秒（全片 0–348 帧）+ 接上 D_ILLUS 成完整 20 秒。先 evalFile lib.jsx 和 v4_doors.jsx
var F_LEN = 356;
function rigNull(comp, name, pos) { var n = comp.layers.addNull(); n.name = name; n.transform.anchorPoint.setValue([0, 0]); n.transform.position.setValue(pos || [W / 2, H / 2]); return n; }
// sprite parented to rig: anchor in px, pos in rig space, scale %
function spr(comp, file, name, par, anc, pos, sc) {
    var L = footLayer(comp, ILL + file, name); if (par) L.parent = par;
    L.transform.anchorPoint.setValue(anc); L.transform.position.setValue(pos); L.transform.scale.setValue([sc, sc]); return L;
}
function rough(L, border) {
    var fx = L.property("ADBE Effect Parade").addProperty("ADBE Roughen Edges");
    try { fx.property(2).setValue(border || 4); } catch (e) {}
    try { fx.property(5).setValue(30); } catch (e) {}
}

function buildFront() {
    var info = readJSON(ILL + "cut2_info.json"), dinfo = readJSON(ILL + "cut_info.json");
    for (var i = app.project.numItems; i >= 1; i--) if (app.project.item(i).name == "I_FRONT") app.project.item(i).remove();
    var comp = app.project.items.addComp("I_FRONT", W, H, 1, F_LEN / FPS, FPS); comp.motionBlur = true; comp.shutterAngle = 180;
    comp.layers.addSolid(C_PAPER, "paper", W, H, 1);
    var tex = footLayer(comp, AS + "paper.jpg", "paper_tex"); tex.transform.scale.setValue([60, 60]); tex.blendingMode = BlendingMode.MULTIPLY; tex.transform.opacity.setValue(45);
    function P(x, y) { return [x - W / 2, y - H / 2]; }
    function section(name, fin, fout) {
        var n = rigNull(comp, name), p = n.transform.position, lst = [];
        if (fin > 0) lst.push([fin - 9, [W / 2 + W, H / 2]], [fin, [W / 2, H / 2]]);
        if (fout) lst.push([fout, [W / 2, H / 2]], [fout + 9, [W / 2 - W, H / 2]]);
        if (lst.length) keys(p, lst, 85);
        n.comment = fin + "," + (fout || 0); return n;
    }

    // ================= A: 0–162  删微信 / 换工作 =================
    var rA = section("rig_A", 0, 162);
    keys(rA.transform.scale, [[0, [100, 100]], [160, [104, 104]]], 30);
    // phone (illustrated body + real WeChat screen sequence)
    var ph = info.phone, PH = 780, sP = PH / ph.size[1] * 100, sr = ph.screen;
    var phone = spr(comp, "cut2_phone.png", "phone", rA, [ph.size[0] / 2, ph.size[1] / 2], P(540, 560), sP);
    shadow(phone, 20, 50, 0.4);
    var io = new ImportOptions(new File(CMP + "web/phone_seq/phone_0000.png")); io.sequence = true;
    var seqItem = app.project.importFile(io); seqItem.mainSource.conformFrameRate = FPS;
    var scr = comp.layers.add(seqItem); scr.name = "phone_screen"; scr.parent = phone;
    var sw = sr[2] - sr[0], sh = sr[3] - sr[1], ss = Math.max(sw / 1080, sh / 2240);
    scr.transform.anchorPoint.setValue([540, 1120]); scr.transform.position.setValue([(sr[0] + sr[2]) / 2, (sr[1] + sr[3]) / 2]); scr.transform.scale.setValue([ss * 100, ss * 100]);
    var mw = sw / ss, mh = sh / ss, m = scr.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), msh = new Shape();
    msh.vertices = [[540 - mw / 2, 1120 - mh / 2], [540 + mw / 2, 1120 - mh / 2], [540 + mw / 2, 1120 + mh / 2], [540 - mw / 2, 1120 + mh / 2]]; msh.closed = true;
    m.property("ADBE Mask Shape").setValue(msh);
    keys(phone.transform.rotation, [[0, -3], [80, -3], [94, -70]], 70);
    keys(phone.transform.position, [[0, P(540, 575)], [60, P(540, 560)], [80, P(540, 560)], [94, P(380, 1600)]], 70);
    // button (删除联系人) in comp px, phone tilted -3°
    var bx = (sr[0] + sr[2]) / 2 - ph.size[0] / 2, by = (sr[1] + sr[3]) / 2 + (1586 - 1120) * ss - ph.size[1] / 2;
    bx *= sP / 100; by *= sP / 100; var a = -3 * Math.PI / 180;
    var btn = [540 + bx * Math.cos(a) - by * Math.sin(a), 560 + bx * Math.sin(a) + by * Math.cos(a)];
    var hp = info.hand_point, sHand = 560 / hp.size[1] * 100;
    var hand = spr(comp, "cut2_hand_point.png", "hand_point", rA, hp.tip, P(btn[0] + 120, 1500), sHand); shadow(hand, 12, 30, 0.3);
    hand.transform.rotation.setValue(-22);
    keys(hand.transform.position, [[0, P(btn[0] + 260, 1500)], [8, P(btn[0] + 260, 1500)], [22, P(btn[0] + 6, btn[1] + 4)], [26, P(btn[0] + 4, btn[1] + 10)],
        [40, P(btn[0] + 14, btn[1] + 30)], [46, P(btn[0] + 40, btn[1] + 90)], [62, P(btn[0] + 320, 1520)]], 75);
    keys(hand.transform.rotation, [[8, -30], [22, -22], [40, -18], [62, -8]], 60);
    // tear-off calendar: 犹豫 第 N 天
    var cal = info.calendar, cf = cal.face, sC = 400 / cal.size[1] * 100;
    var calL = spr(comp, "cut2_calendar.png", "calendar", rA, [cal.size[0] / 2, cal.size[1]], P(960, 520), sC); shadow(calL, 12, 30, 0.3);
    keys(calL.transform.scale, [[0, [0, 0]], [56, [0, 0]], [62, [sC * 1.12, sC * 1.12]], [66, [sC, sC]], [88, [sC, sC]], [94, [0, 0]]], 75);
    keys(calL.transform.rotation, [[56, -12], [66, 4]], 60);
    var fw = cf[2] - cf[0], fcx = (cf[0] + cf[2]) / 2;
    var cap1 = textLayer(comp, "cal_label", "犹豫", fw * 0.15, C_INK, F_BODY); cap1.parent = calL; cap1.transform.position.setValue([fcx, cf[1] + (cf[3] - cf[1]) * 0.2]);
    var num = textLayer(comp, "cal_day", "第1天", fw * 0.25, C_RED, F_TITLE); num.parent = calL;
    var numY = cf[1] + (cf[3] - cf[1]) * 0.6; num.transform.position.setValue([fcx, numY]);
    var days = [[62, 1], [66, 3], [69, 7], [72, 15], [75, 30], [78, 47]];
    for (var d = 0; d < days.length; d++) {
        setText(num, days[d][0], "第" + days[d][1] + "天");
        if (d > 0) { var f = days[d][0]; num.transform.scale.setValueAtTime(f2t(f - 1), [100, 100]); num.transform.scale.setValueAtTime(f2t(f), [100, 30]); num.transform.scale.setValueAtTime(f2t(f + 2), [100, 100]); }
    }
    hold(num.property("ADBE Text Properties").property("ADBE Text Document"));
    num.transform.scale.setValueAtTime(f2t(80), [100, 100]); num.transform.scale.setValueAtTime(f2t(82), [125, 125]); num.transform.scale.setValueAtTime(f2t(86), [100, 100]);
    // 换工作: briefcase rises, 安稳 stone crashes down and flattens it
    var bc = info.briefcase, sB = 330 / bc.size[1] * 100, BY = 830;
    var brief = spr(comp, "cut2_briefcase.png", "briefcase", rA, [bc.size[0] / 2, bc.size[1]], P(620, BY), sB); shadow(brief, 14, 35, 0.35);
    keys(brief.transform.scale, [[0, [sB, 0]], [84, [sB, 0]], [94, [sB, sB * 1.12]], [99, [sB, sB]], [123, [sB, sB]], [126, [sB * 1.18, sB * 0.32]], [130, [sB * 1.14, sB * 0.36]]], 75);
    var tag = textLayer(comp, "tag_job", "换工作", 76, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); tag.parent = rA;
    tag.transform.position.setValue(P(620, BY - 420)); pop(tag, 90, 120);
    keys(tag.transform.rotation, [[90, -8], [100, -3]]);
    var st = info.stone, sS = 360 / st.size[1] * 100, sf = st.face;
    var stone = spr(comp, "cut2_stone.png", "stone", rA, [st.size[0] / 2, st.size[1]], P(620, -500), sS); shadow(stone, 22, 45, 0.45);
    var topBrief = BY - 330, flat = BY - 330 * 0.32;
    keys(stone.transform.position, [[0, P(620, -500)], [108, P(620, -500)], [123, P(620, topBrief)], [126, P(620, flat)], [129, P(620, flat - 10)], [132, P(620, flat)]], 40);
    stone.transform.position.setInterpolationTypeAtKey(3, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
    var anw = textLayer(comp, "stone_txt", "安稳", (sf[2] - sf[0]) * 0.3, C_INK, F_TITLE, { tracking: 80 }); anw.parent = stone; anw.transform.scale.setValue([100, 100]);
    anw.transform.position.setValue([(sf[0] + sf[2]) / 2, (sf[1] + sf[3]) / 2]); anw.blendingMode = BlendingMode.MULTIPLY; anw.transform.opacity.setValue(85); rough(anw, 3);
    keys(rA.transform.rotation, [[123, 0], [125, 1.2], [127, -0.8], [130, 0.3], [133, 0]], 30);
    // 正 tally in red brush strokes
    var strokes = [[[150, 16], [0, -70]], [[16, 140], [0, -6]], [[70, 16], [36, -10]], [[16, 70], [-40, 26]], [[180, 16], [0, 62]]], tf = [128, 132, 136, 140, 145];
    for (var s = 0; s < 5; s++) {
        var sl = shapeLayer(comp, "tally_" + (s + 1), "rect", strokes[s][0], C_RED, null, 0, 6); sl.parent = rA; rough(sl, 5);
        sl.transform.position.setValue(P(1000 + strokes[s][1][0] * 1.2, 440 + strokes[s][1][1] * 1.2)); sl.transform.rotation.setValue(s == 1 || s == 3 ? 0 : -2);
        var horiz = strokes[s][0][0] > strokes[s][0][1];
        keys(sl.transform.scale, [[0, horiz ? [0, 120] : [120, 0]], [tf[s], horiz ? [0, 120] : [120, 0]], [tf[s] + 4, [120, 120]]], 80);
    }
    var tl = textLayer(comp, "tally_label", "压下去", 44, C_RED, F_BODY); tl.parent = rA; tl.transform.position.setValue(P(1000, 590)); pop(tl, 128);
    // presenter: first frame is a person talking (large frame, not full screen)
    var pr = presenter(comp, [1460, 520], 820);
    pr.rig.transform.anchorPoint.setValue([0, 0]); pr.rig.parent = rA; pr.rig.transform.position.setValue(P(1460, 520));
    keys(pr.rig.transform.rotation, [[0, 2.5], [150, 1]], 50);

    // ================= B: 168–271  不只是你 / MIT 学霸 / 栽 =================
    var rB = section("rig_B", 168, 271);
    keys(rB.transform.scale, [[168, [100, 100]], [271, [104, 104]]], 30);
    var nt = textLayer(comp, "not_only_you", "不只是你", 140, C_RED, F_TITLE, { tracking: 40 }); nt.parent = rB;
    nt.transform.position.setValue(P(960, 170)); shadow(nt, 6, 10, 0.2);
    var an = nt.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Scale 3D").setValue([0, 0, 100]);
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
    var sel = an.property("ADBE Text Selectors").addProperty("ADBE Text Selector");
    keys(sel.property("ADBE Text Percent Start"), [[167, 0], [180, 100]], 40);
    var sd = info.students, sSt = 560 / sd.size[1] * 100;
    var stu = spr(comp, "cut2_students.png", "students", rB, [sd.size[0] / 2, sd.size[1]], P(600, 990), sSt); shadow(stu, 12, 30, 0.3);
    keys(stu.transform.scale, [[0, [sSt, 0]], [186, [sSt, 0]], [195, [sSt, sSt * 1.1]], [200, [sSt, sSt]]], 75);
    keys(stu.transform.rotation, [[236, 0], [240, -9], [244, -6], [248, -7]], 70);
    keys(stu.transform.position, [[236, P(600, 990)], [240, P(570, 1030)], [244, P(580, 1020)]], 70);
    var page = footLayer(comp, AS + "footage/paper_p1.png", "paper_page"); page.parent = rB; shadow(page, 24, 55, 0.4);
    keys(page.transform.position, [[174, P(1330, -900)], [184, P(1330, 600)], [236, P(1330, 600)], [244, P(1370, 640)]], 70);
    keys(page.transform.scale, [[174, [70, 70]], [184, [44, 44]], [187, [46, 46]], [190, [44, 44]]], 70);
    keys(page.transform.rotation, [[174, 16], [184, 3], [236, 3], [244, 10]], 70);
    var ring = shapeLayer(comp, "stamp_ring", "ellipse", [250, 250], null, C_RED, 14); ring.parent = page;
    var st1 = textLayer(comp, "stamp_mit", "MIT", 84, C_RED, F_TITLE); st1.parent = ring;
    var st2 = textLayer(comp, "stamp_year", "2004", 46, C_RED, F_BODY); st2.parent = ring;
    ring.transform.position.setValue([1300, 820]); st1.transform.position.setValue([0, -18]); st2.transform.position.setValue([0, 52]);
    ring.transform.rotation.setValue(-14); rough(ring, 4); ring.blendingMode = BlendingMode.MULTIPLY;
    keys(ring.transform.scale, [[0, [0, 0]], [208, [0, 0]], [209, [260, 260]], [213, [150, 150]], [215, [160, 160]]], 60);
    keys(ring.transform.opacity, [[208, 0], [209, 90]]);
    var xb = textLayer(comp, "xueba", "学霸", 64, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); xb.parent = rB; xb.transform.position.setValue(P(600, 380)); pop(xb, 200);
    keys(xb.transform.rotation, [[200, -6], [236, -3], [242, -18]], 60);

    // ================= C: 272–348  少赚钱 / 关不上的门 → 钻进门里 =================
    var rC = section("rig_C", 272, 0);
    var piles = ["pile_l", "pile_m", "pile_s"], pf = [[0, 284], [284, 298], [298, 999]], pileLs = [];
    for (var q = 0; q < 3; q++) {
        var pfile = foot(ILL + "cut_" + piles[q] + ".png"), pw = pfile.width, phh = pfile.height, psc = 330 / Math.max(pw, phh * 1.2) * 100;
        var pl = spr(comp, "cut_" + piles[q] + ".png", piles[q], rC, [pw / 2, phh], P(520, 820), psc);
        var ol = q == 0 ? [[0, 100]] : [[0, 0], [pf[q][0] - 1, 0], [pf[q][0], 100]]; if (pf[q][1] < 999) ol.push([pf[q][1] - 1, 100], [pf[q][1], 0]); keys(pl.transform.opacity, ol);
        hold(pl.transform.opacity); shadow(pl, 8, 20, 0.25); pileLs.push(pl);
    }
    var coin = foot(ILL + "cut_coin.png");
    for (var k = 0; k < 7; k++) {
        var cn = comp.layers.add(coin); cn.name = "drop" + k; cn.parent = rC; cn.motionBlur = true;
        var f0 = 278 + k * 3, sx = 470 + (k % 3) * 50, sy = 640 + (k % 2) * 40;
        cn.transform.scale.setValue([12, 12]);
        keys(cn.transform.position, [[f0, P(sx, sy)], [f0 + 6, P(sx - 120 - k * 25, sy - 60)], [f0 + 16, P(sx - 260 - k * 40, 1250)]], 30);
        keys(cn.transform.rotation, [[f0, 0], [f0 + 16, -240]], 30);
        keys(cn.transform.opacity, [[0, 0], [f0 - 1, 0], [f0, 100]]); hold(cn.transform.opacity);
    }
    var lm = textLayer(comp, "less_money", "少赚钱", 96, C_INK, F_TITLE); lm.parent = rC; lm.transform.position.setValue(P(520, 380)); pop(lm, 276, 330);
    var mn = textLayer(comp, "minus_money", "-¥", 80, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 8 }); mn.parent = rC; mn.transform.position.setValue(P(730, 520)); pop(mn, 288, 330);
    // the door (illustrated door 0)
    var di = dinfo.door0, dw = di.size[0], dh = di.size[1], pb = di.panel, DS = 660 / dh * 100, DX = 1260, DY = 920;
    var dn = rigNull(comp, "door_rig", [0, 0]); dn.parent = rC; dn.transform.position.setValue(P(DX, DY)); dn.transform.scale.setValue([DS, DS]);
    var frm = footLayer(comp, ILL + "cut_frame0.png", "door_frame"); frm.parent = dn; frm.transform.scale.setValue([100, 100]);
    frm.transform.anchorPoint.setValue([dw / 2, dh]); frm.transform.position.setValue([0, 0]); shadow(frm, 14, 40, 0.35);
    var ow = pb[2] - pb[0], oh = pb[3] - pb[1], ox = (pb[0] + pb[2]) / 2 - dw / 2;
    var gl = comp.layers.addSolid([1, 0.78, 0.4], "door_glow", Math.round(ow), Math.round(oh), 1); gl.parent = dn;
    gl.transform.scale.setValue([100, 100]); gl.transform.position.setValue([ox, pb[3] - dh - oh / 2]); gl.blendingMode = BlendingMode.ADD; gl.transform.opacity.setValue(30);
    var gm = gl.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), es = new Shape(), kk = 0.5523, rx = ow * 0.45, ry = oh * 0.35, cx = ow / 2, cy = oh * 0.7;
    es.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    es.inTangents = [[-rx * kk, 0], [0, -ry * kk], [rx * kk, 0], [0, ry * kk]]; es.outTangents = [[rx * kk, 0], [0, ry * kk], [-rx * kk, 0], [0, -ry * kk]]; es.closed = true;
    gm.property("ADBE Mask Shape").setValue(es); gm.property("ADBE Mask Feather").setValue([ow * 0.4, ow * 0.4]);
    var pn = footLayer(comp, ILL + "cut_panel0.png", "door_panel"); pn.parent = dn; pn.threeDLayer = true;
    pn.transform.scale.setValue([100, 100, 100]); pn.transform.anchorPoint.setValue([0, oh / 2]); pn.transform.position.setValue([pb[0] - dw / 2, (pb[1] + pb[3]) / 2 - dh, 0]);
    var ROT = [[0, -82], [308, -82], [326, -6], [332, -72], [337, -60], [341, -64]];
    keys(pn.transform.yRotation, ROT, 70);
    var bcfx = pn.property("ADBE Effect Parade").addProperty("ADBE Brightness & Contrast 2");
    try { bcfx.property(1).expression = "-40*Math.min(1,Math.abs(thisLayer.transform.yRotation)/100)"; } catch (e) {}
    shadow(pn, 10, 30, 0.35);
    // push hand: palm meets the panel's free edge (approx. projected width = panelW*cos)
    var hpu = info.hand_push, sPu = 380 / hpu.size[1] * 100, hingeX = DX + (pb[0] - dw / 2) * DS / 100, edgeY = DY + ((pb[1] + pb[3]) / 2 - dh) * DS / 100;
    function edge(deg, off) { return P(hingeX + ow * DS / 100 * Math.cos(deg * Math.PI / 180) + (off || 0), edgeY); }
    var pu = spr(comp, "cut2_hand_push.png", "hand_push", rC, hpu.tip, P(2300, edgeY), sPu); shadow(pu, 12, 30, 0.3);
    pu.transform.scale.setValue([-sPu, sPu]);
    keys(pu.transform.position, [[296, P(2300, edgeY + 60)], [308, edge(-82, 4)], [326, edge(-6, 4)], [332, edge(-72, 30)], [346, P(2300, edgeY + 80)]], 70);
    var kg = textLayer(comp, "wont_close", "关不上", 84, C_RED, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); kg.parent = rC; kg.transform.position.setValue(P(DX, 160)); pop(kg, 329);
    keys(kg.transform.rotation, [[329, 10], [339, -4]]);
    // dive into the doorway (dark interior) at the end
    var Lq = P(DX + (ox + ow * 0.38) * DS / 100, DY + (pb[1] + pb[3]) / 2 * DS / 100 - dh * DS / 100);
    var zs = [[336, 100, 0], [342, 300, 0.5], [348, 1100, 1]], zp = rC.transform.position, zsc = rC.transform.scale;
    for (var z = 0; z < zs.length; z++) {
        var sv = zs[z][1] / 100; zp.setValueAtTime(f2t(zs[z][0]), [W / 2 + (1 - zs[z][2]) * Lq[0] - sv * Lq[0], H / 2 + (1 - zs[z][2]) * Lq[1] - sv * Lq[1]]);
        zsc.setValueAtTime(f2t(zs[z][0]), [zs[z][1], zs[z][1]]);
    }
    for (var z2 = 1; z2 <= zsc.numKeys; z2++) { zsc.setInterpolationTypeAtKey(z2, KeyframeInterpolationType.LINEAR); }
    for (var z3 = 1; z3 <= zp.numKeys; z3++) if (zp.keyTime(z3) > f2t(330)) { zp.setSpatialTangentsAtKey(z3, [0, 0, 0], [0, 0, 0]); zp.setInterpolationTypeAtKey(z3, KeyframeInterpolationType.LINEAR); }

    // trim each section's layers to its window
    for (var li = 1; li <= comp.numLayers; li++) {
        var L = comp.layer(li), q2 = L, rig = null;
        while (q2.parent) { q2 = q2.parent; if (/^rig_/.test(q2.name)) rig = q2; }
        if (!rig) continue;
        var ioo = rig.comment.split(","), fi = +ioo[0], fo = +ioo[1];
        if (fi > 0) L.inPoint = f2t(fi - 10);
        if (fo) L.outPoint = f2t(fo + 10);
    }
    grade(comp);
    return comp;
}

function buildFullIllus() {
    var front = buildFront();
    var doors = null;
    for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name == "D_ILLUS") doors = app.project.item(i);
    if (!doors) { buildDoorsI(); for (var j = 1; j <= app.project.numItems; j++) if (app.project.item(j).name == "D_ILLUS") doors = app.project.item(j); }
    for (var k = app.project.numItems; k >= 1; k--) if (app.project.item(k).name == "FULL_ILLUS") app.project.item(k).remove();
    var comp = app.project.items.addComp("FULL_ILLUS", W, H, 1, DUR, FPS);
    var fl = comp.layers.add(front); fl.outPoint = f2t(352);
    var dl = comp.layers.add(doors); dl.startTime = f2t(D_START);
    keys(dl.transform.opacity, [[D_START, 0], [D_START + 4, 100]]);
    // front captions + audio (D_ILLUS carries its own from 11.6 s)
    var caps = readJSON(CMP + "ae/caps.json"), cut = f2t(D_START);
    for (var c = 0; c < caps.length; c++) {
        var cp = caps[c]; if (cp.t0 >= cut) continue;
        var L = textLayer(comp, "cap_" + c, cp.text, 54, C_INK, F_BODY, { stroke: C_WHITE, strokeW: 10, tracking: 20 });
        L.transform.position.setValue([W / 2, 1000]); L.inPoint = cp.t0; L.outPoint = Math.min(cp.t1, cut + f2t(4)); L.moveToBeginning();
    }
    var v = audioLayer(comp, AS + "voice.wav", 0); v.outPoint = cut;
    var mu = audioLayer(comp, AS + "music.wav", -16); mu.outPoint = cut;
    var s = [["tap_1", 22, -6], ["tick_1", 62, -10], ["tick_2", 66, -10], ["tick_3", 69, -10], ["tick_1", 72, -10], ["tick_2", 75, -10], ["tick_3", 78, -8],
             ["rustle_1", 80, -10], ["fold_1", 86, -8], ["thump_1", 123, -2], ["press_1", 128, -10], ["press_2", 136, -10], ["press_1", 145, -10],
             ["rustle_1", 160, -10], ["flop_1", 184, -6], ["fold_2", 188, -8], ["press_2", 209, -3], ["flop_2", 238, -4],
             ["rustle_2", 266, -10], ["tap_1", 278, -10], ["tap_2", 284, -10], ["tap_3", 290, -10], ["thump_1", 326, -6], ["rustle_2", 340, -8]];
    for (var q = 0; q < s.length; q++) sfx(comp, s[q][0], s[q][1], s[q][2]);
    comp.openInViewer();
    return "full ok";
}
