// 竖屏 1080x1920 试做：三扇门前 9 秒（0–272 帧，到"也栽在同一件事上"）
// 抖音安全区：顶部 ~180、底部 ~420 会被界面挡住；字幕放在 y≈1420
// 出镜：大框、不满屏、镜框保持水平（不转、不用旋转震屏）
W = 1080; H = 1920;
var ILL = PROJ + "../illus/", AS = PROJ + "../../part1/assets/", LEN = 272, CAPY = 1460;
function vCaptions(comp, caps) {
    for (var i = 0; i < caps.length; i++) {
        var c = caps[i]; if (c.t0 >= LEN / FPS) continue;
        var L = textLayer(comp, "cap_" + i, c.text, 64, C_INK, F_BODY, { stroke: C_WHITE, strokeW: 12, tracking: 20 });
        L.transform.position.setValue([W / 2, CAPY]); L.inPoint = c.t0; L.outPoint = Math.min(c.t1, LEN / FPS);
    }
}
// impact shake by POSITION (keeps frames level)
function bump(rig, f, amp) { var p = rig.transform.position, v = p.valueAtTime(f2t(f), false);
    keys(p, [[f, v], [f + 2, [v[0] + amp, v[1] + amp * 0.6]], [f + 4, [v[0] - amp * 0.7, v[1] - amp * 0.4]], [f + 7, [v[0] + amp * 0.3, v[1]]], [f + 10, v]], 30); }

function build() {
    var info = readJSON(ILL + "cut2_info.json");
    var comp = newComp("V_FRONT9", LEN, W, H);
    paperBG(comp);
    // ================= A: 0–165 删微信 / 换工作（真人在右，大框、水平） =================
    var rA = section(comp, "rig_A", 0, 162);
    keys(rA.transform.scale, [[0, [100, 100]], [160, [103, 103]]], 30);
    var pr = presenter(comp, AS + "talk.mp4", [790, 840], 800, rA);       // 450 x 800 frame, never tilted
    // phone + real WeChat screen (left)
    var ph = info.phone, sP = fitH(ph, 800), sr = ph.screen, PX = 285, PY = 840;
    var phone = spr(comp, ILL + "cut2_phone.png", "phone", rA, [ph.size[0] / 2, ph.size[1] / 2], P(PX, PY), sP); shadow(phone, 18, 45, 0.4);
    var scr = comp.layers.add(seqFoot(PROJ + "../web/phone_seq/phone_0000.png")); scr.name = "phone_screen"; scr.parent = phone;
    var sw = sr[2] - sr[0], sh = sr[3] - sr[1], ss = Math.max(sw / 1080, sh / 2240);
    scr.transform.anchorPoint.setValue([540, 1120]); scr.transform.position.setValue([(sr[0] + sr[2]) / 2, (sr[1] + sr[3]) / 2]); scr.transform.scale.setValue([ss * 100, ss * 100]);
    rectMask(scr, 540 - sw / ss / 2, 1120 - sh / ss / 2, 540 + sw / ss / 2, 1120 + sh / ss / 2);
    keys(phone.transform.position, [[0, P(PX, PY + 20)], [60, P(PX, PY)], [80, P(PX, PY)], [94, P(PX - 120, 2400)]], 70);
    keys(phone.transform.rotation, [[80, 0], [94, -60]], 70);
    var bx = ((sr[0] + sr[2]) / 2 - ph.size[0] / 2) * sP / 100, by = ((sr[1] + sr[3]) / 2 + (1586 - 1120) * ss - ph.size[1] / 2) * sP / 100;
    var btn = [PX + bx, PY + by];
    var hp = info.hand_point, sHand = fitH(hp, 520);
    var hand = spr(comp, ILL + "cut2_hand_point.png", "hand_point", rA, hp.tip, P(btn[0] + 200, 2300), sHand); shadow(hand, 12, 30, 0.3);
    keys(hand.transform.position, [[0, P(btn[0] + 220, 2300)], [8, P(btn[0] + 220, 2300)], [22, P(btn[0] + 6, btn[1] + 4)], [26, P(btn[0] + 4, btn[1] + 10)],
        [40, P(btn[0] + 14, btn[1] + 30)], [46, P(btn[0] + 40, btn[1] + 90)], [62, P(btn[0] + 260, 2300)]], 75);
    keys(hand.transform.rotation, [[8, -30], [22, -22], [40, -18], [62, -8]], 60);
    // calendar on top: 犹豫 第 N 天
    var cal = info.calendar, cf = cal.face, sC = fitH(cal, 270);
    var calL = spr(comp, ILL + "cut2_calendar.png", "calendar", rA, [cal.size[0] / 2, cal.size[1]], P(540, 425), sC); shadow(calL, 12, 30, 0.3);
    keys(calL.transform.scale, [[0, [0, 0]], [56, [0, 0]], [62, [sC * 1.12, sC * 1.12]], [66, [sC, sC]], [90, [sC, sC]], [96, [0, 0]]], 75);
    var fw = cf[2] - cf[0], fcx = (cf[0] + cf[2]) / 2;
    var c1 = textLayer(comp, "cal_label", "犹豫", fw * 0.15, C_INK, F_BODY); c1.parent = calL; c1.transform.scale.setValue([100, 100]); c1.transform.position.setValue([fcx, cf[1] + (cf[3] - cf[1]) * 0.2]);
    var num = textLayer(comp, "cal_day", "第1天", fw * 0.25, C_RED, F_TITLE); num.parent = calL; num.transform.scale.setValue([100, 100]); num.transform.position.setValue([fcx, cf[1] + (cf[3] - cf[1]) * 0.6]);
    var days = [[62, 1], [66, 3], [69, 7], [72, 15], [75, 30], [78, 47]];
    for (var d = 0; d < days.length; d++) {
        setText(num, days[d][0], "第" + days[d][1] + "天");
        if (d > 0) { var f = days[d][0]; num.transform.scale.setValueAtTime(f2t(f - 1), [100, 100]); num.transform.scale.setValueAtTime(f2t(f), [100, 30]); num.transform.scale.setValueAtTime(f2t(f + 2), [100, 100]); }
    }
    setText(num, 0, "第1天"); hold(num.property("ADBE Text Properties").property("ADBE Text Document"));
    // 换工作: briefcase where the phone was; 安稳 stone crushes it
    var bc = info.briefcase, sB = fitH(bc, 300), BY = 1240, BX = 285;
    var brief = spr(comp, ILL + "cut2_briefcase.png", "briefcase", rA, [bc.size[0] / 2, bc.size[1]], P(BX, BY), sB); shadow(brief, 14, 35, 0.35);
    keys(brief.transform.scale, [[0, [sB, 0]], [84, [sB, 0]], [94, [sB, sB * 1.12]], [99, [sB, sB]], [123, [sB, sB]], [126, [sB * 1.18, sB * 0.32]], [130, [sB * 1.14, sB * 0.36]]], 75);
    var tag = textLayer(comp, "tag_job", "换工作", 70, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); tag.parent = rA; tag.transform.position.setValue(P(BX, BY - 380)); pop(tag, 90, 118);
    var st = info.stone, sS = fitH(st, 330), sf = st.face;
    var stone = spr(comp, ILL + "cut2_stone.png", "stone", rA, [st.size[0] / 2, st.size[1]], P(BX, -500), sS); shadow(stone, 22, 45, 0.45);
    var topB = BY - 300, flat = BY - 300 * 0.32;
    keys(stone.transform.position, [[0, P(BX, -500)], [108, P(BX, -500)], [123, P(BX, topB)], [126, P(BX, flat)], [129, P(BX, flat - 10)], [132, P(BX, flat)]], 40);
    stone.transform.position.setInterpolationTypeAtKey(3, KeyframeInterpolationType.LINEAR, KeyframeInterpolationType.LINEAR);
    var anw = textLayer(comp, "stone_txt", "安稳", (sf[2] - sf[0]) * 0.3, C_INK, F_TITLE, { tracking: 80 }); anw.parent = stone; anw.transform.scale.setValue([100, 100]);
    anw.transform.position.setValue([(sf[0] + sf[2]) / 2, (sf[1] + sf[3]) / 2]); anw.blendingMode = BlendingMode.MULTIPLY; anw.transform.opacity.setValue(85);
    bump(rA, 123, 14);
    // 正 tally on top (where the calendar was)
    var strokes = [[[150, 16], [0, -70]], [[16, 140], [0, -6]], [[70, 16], [36, -10]], [[16, 70], [-40, 26]], [[180, 16], [0, 62]]], tf = [128, 132, 136, 140, 145];
    for (var s = 0; s < 5; s++) {
        var sl = shapeLayer(comp, "tally_" + (s + 1), "rect", strokes[s][0], C_RED, null, 0, 6); sl.parent = rA; rough(sl, 3);
        sl.transform.position.setValue(P(540 + strokes[s][1][0] * 1.2, 300 + strokes[s][1][1] * 1.2));
        var hz = strokes[s][0][0] > strokes[s][0][1];
        keys(sl.transform.scale, [[0, hz ? [0, 120] : [120, 0]], [tf[s], hz ? [0, 120] : [120, 0]], [tf[s] + 4, [120, 120]]], 80);
    }
    var tl = textLayer(comp, "tally_label", "压下去多少次", 44, C_RED, F_BODY); tl.parent = rA; tl.transform.position.setValue(P(540, 440)); pop(tl, 128);

    // ================= B: 168–272 不只是你 / MIT 学霸 / 栽 =================
    var rB = section(comp, "rig_B", 168, 0);
    keys(rB.transform.scale, [[168, [100, 100]], [272, [104, 104]]], 30);
    var nt = textLayer(comp, "not_only_you", "不只是你", 150, C_RED, F_TITLE, { tracking: 40 }); nt.parent = rB; nt.transform.position.setValue(P(540, 290)); shadow(nt, 6, 10, 0.2);
    typeOn(nt, 167, 180);
    var page = footLayer(comp, AS + "footage/paper_p1.png", "paper_page"); page.parent = rB; shadow(page, 24, 55, 0.4);
    keys(page.transform.position, [[174, P(560, -700)], [184, P(560, 740)], [236, P(560, 740)], [244, P(600, 780)]], 70);
    keys(page.transform.scale, [[174, [70, 70]], [184, [56, 56]], [187, [58, 58]], [190, [56, 56]]], 70);
    keys(page.transform.rotation, [[174, 12], [184, 2], [236, 2], [244, 9]], 70);
    var ring = shapeLayer(comp, "stamp_ring", "ellipse", [250, 250], null, C_RED, 14); ring.parent = page;
    var st1 = textLayer(comp, "stamp_mit", "MIT", 84, C_RED, F_TITLE); st1.parent = ring;
    var st2 = textLayer(comp, "stamp_year", "2004", 46, C_RED, F_BODY); st2.parent = ring;
    ring.transform.position.setValue([1300, 470]); st1.transform.position.setValue([0, -18]); st2.transform.position.setValue([0, 52]);
    ring.transform.rotation.setValue(-14); rough(ring, 2); ring.blendingMode = BlendingMode.MULTIPLY;
    keys(ring.transform.scale, [[0, [0, 0]], [208, [0, 0]], [209, [260, 260]], [213, [150, 150]], [215, [160, 160]]], 60);
    keys(ring.transform.opacity, [[208, 0], [209, 90]]);
    var sd = info.students, sSt = fitH(sd, 500);
    var stu = spr(comp, ILL + "cut2_students.png", "students", rB, [sd.size[0] / 2, sd.size[1]], P(540, 1340), sSt); shadow(stu, 12, 30, 0.3);
    keys(stu.transform.scale, [[0, [sSt, 0]], [186, [sSt, 0]], [195, [sSt, sSt * 1.1]], [200, [sSt, sSt]]], 75);
    keys(stu.transform.rotation, [[236, 0], [240, -8], [244, -5], [248, -6]], 70);
    keys(stu.transform.position, [[236, P(540, 1340)], [240, P(510, 1380)], [244, P(520, 1370)]], 70);
    var xb = textLayer(comp, "xueba", "学霸", 64, C_INK, F_TITLE, { stroke: C_WHITE, strokeW: 10 }); xb.parent = rB; xb.transform.position.setValue(P(150, 1000)); pop(xb, 200);
    keys(xb.transform.rotation, [[200, -6], [236, -3], [242, -18]], 60);
    bump(rB, 238, 10);

    trimSections(comp);
    vCaptions(comp, readJSON(PROJ + "../ae/caps.json"));
    var v = audioLayer(comp, AS + "voice.wav", 0); var mu = audioLayer(comp, AS + "music.wav", -16);
    var sx = [["tap_1", 22, -6], ["tick_1", 62, -10], ["tick_2", 66, -10], ["tick_3", 69, -10], ["tick_1", 72, -10], ["tick_2", 75, -10], ["tick_3", 78, -8],
              ["rustle_1", 80, -10], ["fold_1", 86, -8], ["thump_1", 123, -2], ["press_1", 128, -10], ["press_2", 136, -10], ["press_1", 145, -10],
              ["rustle_1", 160, -10], ["flop_1", 184, -6], ["fold_2", 188, -8], ["press_2", 209, -3], ["flop_2", 238, -4]];
    for (var q = 0; q < sx.length; q++) sfx(comp, sx[q][0], sx[q][1], sx[q][2]);
    grade(comp);
    comp.openInViewer();
    return "ok";
}
