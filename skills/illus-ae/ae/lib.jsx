// illus-ae 的 AE 函数库。用法（经 aftereffects-plus 的 execute-script）：
//   var PROJ = "D:/xxx/项目/";          // 本片工作目录（末尾带 /），cut/、caps.json 等都在这里
//   var SFX = "D:/xxx/sfx/";            // 可选：音效目录，文件名不带 .wav 传给 sfx()
//   var PAPER_TEX = "D:/xxx/paper.jpg"; // 可选：纸纹
//   $.evalFile(new File("C:/Users/deeply/.claude/skills/illus-ae/ae/lib.jsx"));
//   $.evalFile(new File(PROJ + "build.jsx")); return build();
// 所有帧号都是 30fps 的整数帧；keys() 收 [[帧, 值], ...]。
var FPS = 30, W = 1920, H = 1080;   // vertical: set W = 1080; H = 1920; right after loading this file
var C_PAPER = [0.937, 0.914, 0.867], C_INK = [0.11, 0.11, 0.11], C_RED = [0.851, 0.271, 0.169],
    C_GOLD = [0.878, 0.647, 0.149], C_WHITE = [1, 1, 1];
var F_BODY = "MiSans-Bold", F_TITLE = "MiSans-Bold";
if (typeof PROJ == "undefined") var PROJ = "";
if (typeof SFX == "undefined") var SFX = "";
if (typeof PAPER_TEX == "undefined") var PAPER_TEX = "";

function f2t(f) { return f / FPS; }
function P(x, y) { return [x - W / 2, y - H / 2]; }          // comp px -> local px of a centred rig (anchor 0,0)

var _footCache = {};
function foot(path) {
    if (_footCache[path]) return _footCache[path];
    var it = app.project.importFile(new ImportOptions(new File(path)));
    _footCache[path] = it; return it;
}
function seqFoot(firstFramePath) {
    var io = new ImportOptions(new File(firstFramePath)); io.sequence = true;
    var it = app.project.importFile(io); it.mainSource.conformFrameRate = FPS; return it;
}
function findItem(name) { for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name == name) return app.project.item(i); return null; }
function newComp(name, frames, w, h) {
    for (var i = app.project.numItems; i >= 1; i--) if (app.project.item(i).name == name) app.project.item(i).remove();
    var c = app.project.items.addComp(name, w || W, h || H, 1, frames / FPS, FPS);
    c.motionBlur = true; c.shutterAngle = 180; return c;
}

function ease(prop, inf) {
    inf = inf || 70;
    for (var k = 1; k <= prop.numKeys; k++) {
        if (prop.keyInInterpolationType(k) == KeyframeInterpolationType.HOLD) continue;
        for (var n = 1; n <= 3; n++) {
            var arr = []; for (var i = 0; i < n; i++) arr.push(new KeyframeEase(0, inf));
            try { prop.setTemporalEaseAtKey(k, arr, arr); break; } catch (e) {}
        }
    }
}
function keys(prop, list, inf) { for (var i = 0; i < list.length; i++) prop.setValueAtTime(f2t(list[i][0]), list[i][1]); ease(prop, inf); return prop; }
function hold(prop) { for (var k = 1; k <= prop.numKeys; k++) prop.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD, KeyframeInterpolationType.HOLD); }
// straight-line spatial path (no auto-bezier overshoot). Position may be 2- or 3-D.
function straight(prop) {
    for (var k = 1; k <= prop.numKeys; k++) {
        var z = prop.value.length == 3 ? [0, 0, 0] : [0, 0];
        try { prop.setSpatialTangentsAtKey(k, z, z); } catch (e) {}
    }
}

function shapeLayer(comp, name, kind, size, fill, stroke, strokeW, round) {
    var L = comp.layers.addShape(); L.name = name;
    var c = L.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
    if (kind == "rect") { var r = c.addProperty("ADBE Vector Shape - Rect"); r.property("ADBE Vector Rect Size").setValue(size); if (round) r.property("ADBE Vector Rect Roundness").setValue(round); }
    else c.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue(size);
    if (stroke) { var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Color").setValue(stroke); s.property("ADBE Vector Stroke Width").setValue(strokeW || 6); }
    if (fill) c.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(fill);
    L.motionBlur = true; return L;
}
function textLayer(comp, name, str, size, color, font, opts) {
    opts = opts || {};
    var L = comp.layers.addText(str); L.name = name;
    var sp = L.property("ADBE Text Properties").property("ADBE Text Document"), td = sp.value;
    td.resetCharStyle(); td.font = font || F_BODY; td.fontSize = size; td.fillColor = color; td.applyFill = true;
    td.justification = ParagraphJustification.CENTER_JUSTIFY;
    if (opts.stroke) { td.applyStroke = true; td.strokeColor = opts.stroke; td.strokeWidth = opts.strokeW || 8; td.strokeOverFill = false; } else td.applyStroke = false;
    if (opts.tracking) td.tracking = opts.tracking;
    sp.setValue(td);
    var r = L.sourceRectAtTime(0, false); L.transform.anchorPoint.setValue([r.left + r.width / 2, r.top + r.height / 2]);
    L.motionBlur = true; return L;
}
function setText(L, f, str) { var sp = L.property("ADBE Text Properties").property("ADBE Text Document"), td = sp.value; td.text = str; sp.setValueAtTime(f2t(f), td); }
// per-character pop-in between f0 and f1
function typeOn(L, f0, f1) {
    var an = L.property("ADBE Text Properties").property("ADBE Text Animators").addProperty("ADBE Text Animator");
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Scale 3D").setValue([0, 0, 100]);
    an.property("ADBE Text Animator Properties").addProperty("ADBE Text Opacity").setValue(0);
    keys(an.property("ADBE Text Selectors").addProperty("ADBE Text Selector").property("ADBE Text Percent Start"), [[f0, 0], [f1, 100]], 40);
}

function shadow(L, dist, soft, op) {
    var fx = L.property("ADBE Effect Parade").addProperty("ADBE Drop Shadow");
    try { fx.property("ADBE Drop Shadow-0002").setValue((op || 0.35) * 255); } catch (e) {}
    try { fx.property("ADBE Drop Shadow-0003").setValue(135); } catch (e) {}
    try { fx.property("ADBE Drop Shadow-0004").setValue(dist || 14); } catch (e) {}
    try { fx.property("ADBE Drop Shadow-0005").setValue(soft || 30); } catch (e) {}
    return fx;
}
function glow(L, radius, intensity) {
    var fx = L.property("ADBE Effect Parade").addProperty("ADBE Glo2");
    try { fx.property("ADBE Glo2-0003").setValue(radius || 30); } catch (e) {}
    try { fx.property("ADBE Glo2-0004").setValue(intensity || 0.8); } catch (e) {}
    return fx;
}
// hand-made edge for code-drawn SHAPES (brush strokes, stamp rings). On text it eats the glyphs into blobs:
// for text use border <= 1 only on very large type, otherwise just MULTIPLY blending.
function rough(L, border) {
    var fx = L.property("ADBE Effect Parade").addProperty("ADBE Roughen Edges");
    // props: 1 edge type, 2 edge colour, 3 border, 4 edge sharpness, 5 fractal influence, 6 scale
    try { fx.property(3).setValue(border || 4); } catch (e) {}
    try { fx.property(6).setValue(40); } catch (e) {}
}
// pop in at f with overshoot (and out at `out`); keeps the layer's own scale unless base is given
function pop(L, f, out, base) {
    base = base || L.transform.scale.value[0];
    var lst = [[0, [0, 0]], [f, [0, 0]], [f + 6, [base * 1.12, base * 1.12]], [f + 10, [base, base]]];
    if (out) lst.push([out, [base, base]], [out + 6, [0, 0]]);
    keys(L.transform.scale, lst, 75);
}

function footLayer(comp, path, name) { var L = comp.layers.add(foot(path)); L.name = name || L.name; L.motionBlur = true; return L; }
// null with anchor (0,0): children's positions are then exact offsets from the null's position
function rigNull(comp, name, pos) { var n = comp.layers.addNull(); n.name = name; n.transform.anchorPoint.setValue([0, 0]); n.transform.position.setValue(pos || [W / 2, H / 2]); return n; }
// sprite: parent FIRST, then set anchor/pos/scale (parenting to a scaled parent rewrites the child's scale)
function spr(comp, path, name, par, anchor, pos, sc) {
    var L = footLayer(comp, path, name); if (par) L.parent = par;
    L.transform.anchorPoint.setValue(anchor); L.transform.position.setValue(pos); L.transform.scale.setValue([sc, sc]); return L;
}
// scale % that makes a sprite `px` tall
function fitH(info, px) { return px / info.size[1] * 100; }

// a section of the film: a rig that whip-pans in from the right at fin and out to the left at fout
function section(comp, name, fin, fout) {
    var n = rigNull(comp, name), lst = [];
    if (fin > 0) lst.push([fin - 9, [W / 2 + W, H / 2]], [fin, [W / 2, H / 2]]);
    if (fout) lst.push([fout, [W / 2, H / 2]], [fout + 9, [W / 2 - W, H / 2]]);
    if (lst.length) keys(n.transform.position, lst, 85);
    n.comment = fin + "," + (fout || 0); return n;
}
// trim every layer under a section rig to the rig's window (keeps the timeline light)
function trimSections(comp) {
    for (var li = 1; li <= comp.numLayers; li++) {
        var L = comp.layer(li), q = L, rig = null;
        while (q.parent) { q = q.parent; if (q.comment && /^\d+,\d+$/.test(q.comment)) rig = q; }
        if (!rig) continue;
        var io = rig.comment.split(","), fi = +io[0], fo = +io[1];
        if (fi > 0) L.inPoint = f2t(fi - 10);
        if (fo) L.outPoint = f2t(fo + 10);
    }
}
// camera "dives" into point Lq (rig-local) between f0 and f1; Lq ends at frame centre
function diveInto(rig, Lq, f0, f1, endScale) {
    var zs = [[f0, 100, 0], [Math.round((f0 + f1) / 2), Math.sqrt(endScale * 100), 0.5], [f1, endScale, 1]];
    for (var z = 0; z < zs.length; z++) {
        var s = zs[z][1] / 100, u = zs[z][2];
        rig.transform.position.setValueAtTime(f2t(zs[z][0]), [W / 2 + (1 - u) * Lq[0] - s * Lq[0], H / 2 + (1 - u) * Lq[1] - s * Lq[1]]);
        rig.transform.scale.setValueAtTime(f2t(zs[z][0]), [zs[z][1], zs[z][1]]);
    }
    straight(rig.transform.position);
}
// sprite flies along a quadratic bezier from a to b (via ctrl) between f0 and f0+dur, spinning like a coin
function flyArc(L, a, ctrl, b, f0, dur, size) {
    var pp = L.transform.position, ss = L.transform.scale;
    ss.setValueAtTime(0, [0, 0]); ss.setValueAtTime(f2t(f0), [0, 0]); ss.setValueAtTime(f2t(f0 + 1), [size, size]);
    ss.setValueAtTime(f2t(f0 + dur - 2), [size * 0.7, size * 0.7]); ss.setValueAtTime(f2t(f0 + dur), [0, 0]);
    for (var s = 0; s <= 8; s++) {
        var u = s / 8, x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * ctrl[0] + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * ctrl[1] + u * u * b[1];
        pp.setValueAtTime(f2t(f0 + u * dur), [x, y]);
    }
}
// feathered elliptical light pool (ADD) — warm glow inside a doorway, under a lamp, behind a reveal
function lightPool(comp, name, w, h, color, par) {
    var gl = comp.layers.addSolid(color || [1, 0.78, 0.4], name, Math.round(w), Math.round(h), 1); if (par) gl.parent = par;
    gl.transform.scale.setValue([100, 100]); gl.blendingMode = BlendingMode.ADD;
    var m = gl.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), es = new Shape(), k = 0.5523, rx = w * 0.46, ry = h * 0.36, cx = w / 2, cy = h * 0.7;
    es.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    es.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]]; es.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]]; es.closed = true;
    m.property("ADBE Mask Shape").setValue(es); m.property("ADBE Mask Feather").setValue([w * 0.4, w * 0.4]);
    return gl;
}
// rectangular mask in layer px (crop a screen sequence to a device's screen rect)
function rectMask(L, x0, y0, x1, y1) {
    var m = L.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), s = new Shape();
    s.vertices = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; s.closed = true; m.property("ADBE Mask Shape").setValue(s); return m;
}

// ---- background, presenter, captions, audio, grade ----
function paperBG(comp, texOpacity) {
    var bg = comp.layers.addSolid(C_PAPER, "paper", W, H, 1);
    if (PAPER_TEX) { var t = footLayer(comp, PAPER_TEX, "paper_tex"); t.transform.scale.setValue([60, 60]); t.blendingMode = BlendingMode.MULTIPLY; t.transform.opacity.setValue(texOpacity || 45); t.moveToEnd(); }
    bg.moveToEnd(); return bg;
}
// presenter in a white frame (large, never full screen). videoPath: 720x1280 talking-head clip in sync with the voice
function presenter(comp, videoPath, pos, h, par) {
    var v = footLayer(comp, videoPath, "presenter_video"), vw = v.source.width, vh = v.source.height;
    try { if (v.hasAudio) v.audioEnabled = false; } catch (e) {}   // the voice track is added separately
    var sc = h / vh * 100; v.transform.scale.setValue([sc, sc]);
    var fr = shapeLayer(comp, "presenter_frame", "rect", [vw * sc / 100 + 28, h + 28], C_WHITE, null, 0, 6); shadow(fr, 18, 45, 0.4);
    var n = rigNull(comp, "presenter_rig", pos); if (par) { n.parent = par; n.transform.position.setValue(P(pos[0], pos[1])); }
    v.parent = n; fr.parent = n; v.moveBefore(fr);
    v.transform.position.setValue([0, 0]); fr.transform.position.setValue([0, 0]);
    return { rig: n, video: v, frame: fr };
}
// caps: [{t0, t1, text}] in seconds; offset shifts them (for a comp that starts later in the film)
function captions(comp, caps, offset, y, size) {
    offset = offset || 0; var out = [];
    for (var i = 0; i < caps.length; i++) {
        var c = caps[i], t0 = c.t0 - offset, t1 = c.t1 - offset; if (t1 <= 0 || t0 >= comp.duration) continue;
        var L = textLayer(comp, "cap_" + i, c.text, size || 54, C_INK, F_BODY, { stroke: C_WHITE, strokeW: size ? Math.round(size / 5.4) : 10, tracking: 20 });
        L.transform.position.setValue([W / 2, y || 1000]); L.inPoint = Math.max(0, t0); L.outPoint = Math.min(t1, comp.duration); out.push(L);
    }
    return out;
}
function readJSON(path) { var f = new File(path); f.encoding = "UTF-8"; f.open("r"); var s = f.read(); f.close(); return eval("(" + s + ")"); }
function audioLayer(comp, path, db, start) {
    var L = comp.layers.add(foot(path)); L.startTime = start || 0;
    try { L.property("ADBE Audio Group").property("ADBE Audio Levels").setValue([db, db]); } catch (e) {}
    return L;
}
function sfx(comp, name, f, db) { return audioLayer(comp, SFX + name + ".wav", db || -6, f2t(f)); }
// film grain (no colour noise!) + warm vignette, as the top adjustment
function grade(comp) {
    var adj = comp.layers.addSolid([1, 1, 1], "grade", W, H, 1); adj.adjustmentLayer = true;
    var n = adj.property("ADBE Effect Parade").addProperty("ADBE Noise");
    try { n.property(1).setValue(3.5); n.property(2).setValue(0); } catch (e) {}   // prop 2 = colour noise OFF; never touch clipping (prop 3)
    var vg = comp.layers.addSolid([0.18, 0.12, 0.08], "vignette", W, H, 1);
    var m = vg.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"), sh = new Shape(), k = 0.5523, rx = W * 0.66, ry = H * 0.78, cx = W / 2, cy = H / 2;
    sh.vertices = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
    sh.inTangents = [[-rx * k, 0], [0, -ry * k], [rx * k, 0], [0, ry * k]]; sh.outTangents = [[rx * k, 0], [0, ry * k], [-rx * k, 0], [0, -ry * k]]; sh.closed = true;
    m.property("ADBE Mask Shape").setValue(sh); m.inverted = true; m.property("ADBE Mask Feather").setValue([380, 380]);
    vg.transform.opacity.setValue(40); vg.blendingMode = BlendingMode.MULTIPLY;
}
// impact shake by POSITION: keeps presenter frames level (the user doesn't want tilted frames, so never shake with rotation)
function bump(rig, f, amp) {
    var p = rig.transform.position, v = p.valueAtTime(f2t(f), false);
    keys(p, [[f, v], [f + 2, [v[0] + amp, v[1] + amp * 0.6]], [f + 4, [v[0] - amp * 0.7, v[1] - amp * 0.4]], [f + 7, [v[0] + amp * 0.3, v[1]]], [f + 10, v]], 30);
}
// path of aerender.exe next to the running AE (MCP render-aerender often can't find it)
function aerenderPath() { return Folder.appPackage.fsName + "\\aerender.exe"; }
