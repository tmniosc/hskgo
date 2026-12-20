/* Phần LÝ THUYẾT của mỗi trang cấp: kiến thức của xuexi_hanyu (zh-svo · phân tích câu và
   zh-chunks · học theo từ) chia theo cấp HSK, học THEO CÂU.

   Trang nạp trước: data/lythuyet-hskN.js (LY_THUYET), data/hanyu-pos.js (HANYU_POS),
   assets/hanyu-syntax.js (HanyuSyntax). File này dựng vào <div id="ly-thuyet">:
     · Bảng nhãn: các chức vụ, các khối, khung câu, thước 7±2
     · Bài học (giáo trình HSK1), Ngữ pháp, Động từ, Luyện nói — mỗi nhóm một khối mở/đóng
   Mỗi câu là trung tâm:
     · câu chia thành KHỐI chức vụ (S chủ ngữ · A trạng ngữ · V vị ngữ · O tân ngữ…, như zh-svo),
       mỗi khối đóng khung, bên trong là từng TỪ, pinyin trên từng chữ;
     · khung câu (S 是 O…), pinyin cả câu, bản dịch;
     · thước 7±2 (như zh-chunks): câu có bao nhiêu chữ, bao nhiêu từ, bao nhiêu khối;
     · THẺ TỪ của những từ cần học có trong câu (từ của bài / mục / nhóm động từ): pinyin,
       nghĩa, từ loại, thuộc khối nào trong câu này, số thứ tự trong 500 từ thông dụng.
   Ba cách đọc câu: Khối · Từ (nhãn chức vụ dưới từng từ) · Chữ. Câu chỉ được phân tích khi
   mở nhóm, cho trang nhẹ. Trang không có bài luyện tập (không có LEVEL) thì tự dựng mục lục. */
(function () {
  "use strict";
  const D = window.LY_THUYET || (typeof LY_THUYET !== "undefined" ? LY_THUYET : null);
  const box = document.getElementById("ly-thuyet");
  if (!D || !box) return;
  const HS = window.HanyuSyntax;
  const POS = new Map();
  Object.entries(HANYU_POS).forEach(([p, ws]) => ws.split(" ").forEach(w => POS.set(w, p)));

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const hasHan = s => /[\u3400-\u9fff]/.test(s);
  const pad2 = n => String(n).padStart(2, "0");
  // Nghĩa gọn: bỏ nhãn từ loại "(đgt.)" đứng đầu (như zh-svo).
  const gloss = vi => String(vi ?? "").trim().replace(/^\(?\s*(đgt|đg|tt|đt|dt|pht|st|lt|gt)\.\s*\)?\s*/u, "");
  // "Hội thoại 1 — Ở trường" → "Hội thoại 1 · Ở trường"; "4. Từ vựng trên lớp (课堂用语)" → "Câu dùng trên lớp (课堂用语)".
  const subName = sub => sub === "" ? "Bài mẫu" : sub.includes("课堂用语") ? "Câu dùng trên lớp (课堂用语)" : sub.replace(/\s*—\s*/gu, " · ");

  // Bộ nhãn của zh-svo (graph.js). k: nhóm khối · req: core nòng cốt · req bắt buộc · opt tùy ý · fn từ chức năng.
  const FUNC = {
    subj:  { zh: "主语", vi: "chủ ngữ", k: "s", req: "core", ex: "<b>我</b>是学生 · <b>那个杯子</b>十八块钱", note: "ai hay cái gì" },
    pred:  { zh: "谓语", vi: "vị ngữ", k: "v", req: "core", ex: "我<b>是</b>学生 · 她很<b>漂亮</b> · 今天<b>星期一</b>", note: "động từ, tính từ, danh từ đều làm vị ngữ được, không cần 是" },
    aux:   { zh: "能愿动词", vi: "năng nguyện", k: "v", req: "fn", ex: "我<b>会</b>说汉语 · 我<b>想</b>喝茶", note: "đứng ngay trước động từ: muốn, biết, có thể" },
    asp:   { zh: "动态助词", vi: "động thái", k: "v", req: "fn", ex: "我买<b>了</b>一些东西 · 我去<b>过</b>北京", note: "thay cho thì: đã xong, đã từng, đang kéo dài" },
    obj:   { zh: "宾语", vi: "tân ngữ", k: "o", req: "req", ex: "我喝<b>茶</b> · 他叫<b>谢朋</b>", note: "cái chịu tác động, đứng sau động từ" },
    iobj:  { zh: "间接宾语", vi: "tân ngữ gián tiếp", k: "o", req: "req", ex: "老师教<b>我们</b>汉语 · 给<b>我</b>一杯水", note: "người nhận, đứng trước tân ngữ chính" },
    topic: { zh: "主题", vi: "chủ đề", k: "o", req: "req", ex: "<b>这件事</b>我来做 · <b>这么多菜</b>，我们吃得完吗", note: "cái được nói tới, đưa lên đầu câu, trước cả chủ ngữ" },
    comp:  { zh: "补语", vi: "bổ ngữ", k: "c", req: "req", ex: "说得<b>很好</b> · 听<b>懂</b>了 · 请等<b>一下</b> · 住<b>在</b>北京", note: "mức độ, kết quả, số lượng, nơi chốn" },
    vcomp: { zh: "连动", vi: "động từ nối tiếp", k: "c", req: "req", ex: "我去商店<b>买</b>东西 · 我喜欢<b>听</b>音乐 · 请<b>坐</b>", note: "động từ thứ hai, cùng chủ ngữ với động từ trước" },
    pobj:  { zh: "介词宾语", vi: "tân ngữ giới từ", k: "c", req: "req", ex: "在<b>商店</b>工作 · 对<b>我</b>来说", note: "giới từ cũng đòi danh từ của nó" },
    attr:  { zh: "定语", vi: "định ngữ", k: "m", req: "opt", ex: "<b>我</b>的朋友 · <b>中国</b>菜 · <b>最好</b>的方法", note: "đứng trước danh từ, thường có 的" },
    adv:   { zh: "状语", vi: "trạng ngữ", k: "m", req: "opt", ex: "我<b>明天</b>去 · 他<b>在商店</b>工作 · <b>很</b>好", note: "thời gian, nơi chốn, mức độ — luôn đứng TRƯỚC động từ" },
    det:   { zh: "数量/指示", vi: "số, lượng, chỉ thị", k: "m", req: "fn", ex: "<b>这个</b>杯子 · <b>三本</b>书 · <b>一些</b>东西", note: "danh từ đếm phải qua lượng từ" },
    de:    { zh: "结构助词", vi: "trợ từ kết cấu", k: "m", req: "fn", ex: "我<b>的</b>书 · 说<b>得</b>很好 · 我是坐飞机来<b>的</b>", note: "" },
    sfp:   { zh: "语气助词", vi: "ngữ khí", k: "m", req: "fn", ex: "你好<b>吗</b> · 我们走<b>吧</b> · 他在做什么<b>呢</b>", note: "cuối câu: hỏi, rủ, nhấn giọng" },
    mark:  { zh: "关联词", vi: "từ nối", k: "m", req: "fn", ex: "<b>因为</b>…<b>所以</b> · <b>如果</b>…<b>就</b> · <b>和</b>", note: "nối hai vế hay hai danh từ" },
    conj:  { zh: "分句", vi: "vế sau", k: "v", req: "opt", ex: "很抱歉，我<b>来</b>晚了", note: "vị ngữ của vế sau, treo vào vị ngữ vế đầu" },
    voc:   { zh: "独立语", vi: "lời gọi", k: "m", req: "opt", ex: "<b>老兄</b>，好久不见 · <b>喂</b>，你在哪儿", note: "lời gọi, thán từ, đứng tách khỏi câu" }
  };
  const fi = f => FUNC[f] || { zh: "", vi: f || "", k: "m", req: "fn" };
  // Viết tắt hiện dưới khối và dưới từ; tên đầy đủ hiện khi rê chuột và trong bảng nhãn.
  const AB = { subj: "S", pred: "V", obj: "O", iobj: "O₁", topic: "T", comp: "C", vcomp: "V₂", pobj: "Oₚ", conj: "V′",
    attr: "Att", adv: "A", det: "Det", aux: "Aux", asp: "Asp", de: "De", sfp: "Prt", mark: "Cj", voc: "Voc" };
  const ab = f => AB[f] || f || "";
  const tenDu = f => `${ab(f)} · ${fi(f).vi}${fi(f).zh ? " " + fi(f).zh : ""}`;
  const POS_VI = { PRON: "đại từ 代词", NOUN: "danh từ 名词", PROPN: "danh từ riêng 专有名词", VERB: "động từ 动词",
    AUX: "động từ năng nguyện 能愿动词", ADP: "giới từ 介词", NUM: "số từ 数词", CLF: "lượng từ 量词", TIME: "từ chỉ thời gian 时间词",
    PART: "trợ từ 助词", ADJ: "tính từ 形容词", ADV: "phó từ 副词", CCONJ: "liên từ 连词", SCONJ: "liên từ 连词", INTJ: "thán từ 叹词" };

  // ------------------------------------------------------------ khối (chunk) như zh-svo/graph.js
  const CHUNK_LAB = { topic: "T · chủ đề", voc: "lời gọi", subj: "S · chủ ngữ", pred: "V · vị ngữ", obj: "O · tân ngữ", iobj: "O₁ · tân ngữ gián tiếp",
    comp: "C · bổ ngữ", vcomp: "V₂ · động từ nối tiếp", adv: "A · trạng ngữ", conj: "vế sau", sfp: "ngữ khí", mark: "từ nối" };
  const MAJOR = new Set(["topic", "voc", "subj", "pred", "obj", "iobj", "comp", "vcomp", "adv", "conj", "sfp", "mark"]);
  // Trạng ngữ, trợ từ ngữ khí, từ nối chỉ thành khối riêng khi treo vào động từ; 最 trong
  // 我最好的朋友 treo vào tính từ làm định ngữ, nên thuộc khối tân ngữ.
  const CLAUSE_ONLY = new Set(["adv", "sfp", "mark"]);
  function isChunk(W, c) {
    const f = W[c].func;
    if (!MAJOR.has(f)) return false;
    if (!CLAUSE_ONLY.has(f) || W[c].head < 0) return true;
    const h = W[W[c].head];
    return h.head < 0 || ["pred", "conj", "vcomp"].includes(h.func) || ["VERB", "AUX"].includes(h.pos);
  }
  function chunkOf(W, i) {
    let c = i, guard = 0;
    while (!isChunk(W, c) && W[c].head >= 0 && guard++ < 20) c = W[c].head;
    return W[c].func;
  }

  // ------------------------------------------------------------ phân tích một câu
  function parse(s) {
    const W = HS.hs_parse(s.t, POS, D.dict);
    W.forEach(t => { if (t.pos !== "PROPN") t.py = t.py.toLowerCase(); t.vi = gloss(t.vi); });
    return W;
  }
  // Câu ví dụ ngữ pháp của bài không kèm pinyin: ghép theo từ điển (như zh-svo).
  function genPy(s) {
    const out = [];
    s.t.forEach(t => {
      if (t[3] === "p") return;
      const syl = String(t[1]).split(" "), name = syl.length > 1 && /^\p{Lu}/u.test(syl[1] || "");
      out.push(t[3] === "x" ? t[0] : syl.join(name ? " " : ""));
    });
    const p = out.filter(x => x !== "" && x !== "0").join(" ");
    return p.charAt(0).toUpperCase() + p.slice(1);
  }

  // Vị trí (trong các token không phải dấu câu) của từ w trong câu. Mẫu có chỗ trống như 太…了
  // khớp từng phần theo đúng thứ tự (như zh-chunks).
  function targetIdx(toks, w) {
    const idx = [];
    if (!w) return idx;
    if (w.includes("…")) {
      const parts = w.split("…").filter(Boolean);
      let p = 0;
      toks.forEach((t, i) => { if (p < parts.length && t[0] === parts[p]) { idx.push(i); p++; } });
      return p === parts.length ? idx : [];
    }
    toks.forEach((t, i) => { if (t[0] === w) idx.push(i); });
    return idx;
  }

  // Thẻ từ: một từ cần học, gắn vào câu chứa nó.
  function wordCard(w, W, toks) {
    const d = D.dict[w] || {};
    const hit = targetIdx(toks, w);
    const t0 = hit.length ? toks[hit[0]] : null;
    const py = d.py || (t0 ? String(t0[1]).replace(/ /g, "") : "");
    const tok = hit.length ? W[hit[0]] : null;
    const ck = hit.length ? `${ab(chunkOf(W, hit[0]))} · ${fi(chunkOf(W, hit[0])).vi}` : "";
    const pos = tok ? (POS_VI[tok.pos] || tok.pos) : "";
    return `<div class="lt-card"><div class="lt-ch"><span class="zh" lang="zh-CN">${esc(w)}</span><span class="py">${esc(py)}</span>${d.n ? `<span class="lt-rank" title="Số thứ tự trong 500 từ thông dụng">#${d.n}</span>` : ""}</div>
      <div class="lt-cv">${esc(gloss(d.vi))}</div>
      <div class="lt-cm">${pos ? `<span>${esc(pos)}</span>` : ""}${ck ? `<span>trong câu: <b>${esc(ck)}</b></span>` : ""}${tok && tok.func && !MAJOR.has(tok.func) ? `<span>${esc(fi(tok.func).vi)}</span>` : ""}</div></div>`;
  }

  // Thước 7±2: một ô cho mỗi chữ / mỗi từ / mỗi khối, trên nền dải 7±2 (như zh-chunks, thêm hàng khối).
  function meter(nChu, words, chunks) {
    const row = (cells, n, label, cls) => `<div class="lt-row ${cls}${n > 9 ? " over" : ""}"><span class="lt-band" aria-hidden="true"></span>${cells.join("")}<span class="lt-ml"><b>${n}</b> ${label}</span></div>`;
    const cc = [], wc = [], kc = [];
    words.forEach(x => { for (let i = 0; i < x.n; i++) cc.push(x.t ? '<i class="m t"></i>' : x.n > 1 ? '<i class="m"></i>' : "<i></i>"); wc.push(x.t ? '<i class="m t"></i>' : x.n > 1 ? '<i class="m"></i>' : "<i></i>"); });
    chunks.forEach(() => kc.push('<i class="m"></i>'));
    return `<div class="lt-meter" title="Trí nhớ làm việc giữ được khoảng 7±2 đơn vị: đọc theo khối, theo từ thì nhẹ hơn theo chữ">${row(cc, nChu, "chữ", "as-chu")}${row(wc, words.length, "từ", "as-tu")}${row(kc, chunks.length, "khối", "as-khoi")}</div>`;
  }

  // Một câu: khối chức vụ → từ → chữ (pinyin trên chữ); dưới là khung, pinyin, dịch, thước, thẻ từ.
  // learn: các từ cần học gắn vào câu này. root: gốc khung câu (nhóm động từ: chính động từ đang học).
  function sentence(s, learn, root) {
    const W = parse(s);
    const toks = s.t.filter(t => t[3] !== "p");
    const tgt = new Set();
    (learn || []).forEach(w => targetIdx(toks, w).forEach(i => tgt.add(i)));
    let html = "", wi = 0, open = null, nChu = 0;
    const words = [], chunks = [];
    const close = () => { if (open) { html += `<span class="lt-ckw">${open.html}</span><span class="lt-cl" title="${esc(tenDu(open.f))}">${esc(ab(open.f))}</span></span>`; open = null; } };
    // số, chữ Latinh không có pinyin: khoảng trắng cứng giữ chiều cao ô pinyin, để chữ và nhãn thẳng hàng
    const rt = x => x ? esc(x) : "&nbsp;";
    s.t.forEach(t => {
      if (t[3] === "p") { close(); html += `<span class="lt-p">${esc(t[0])}</span>`; return; }
      const i = wi++, w = W[i] || { func: "", vi: "", pos: "", head: -1 };
      const f = fi(w.func), syl = String(t[1]).split(" "), chars = [...t[0]];
      const ruby = t[3] === "x"
        ? `<span class="lt-c"><ruby>${esc(t[0])}<rt>${rt(String(t[1]).replace(/ /g, ""))}</rt></ruby></span>`
        : chars.map((c, k) => `<span class="lt-c"><ruby>${esc(c)}<rt>${rt(syl[k])}</rt></ruby></span>`).join("");
      const head = w.head >= 0 && W[w.head] ? " · gắn vào " + W[w.head].w : "";
      const title = `${String(t[1]).replace(/ /g, "")}${w.vi ? " — " + w.vi : ""}${w.pos ? " · " + (POS_VI[w.pos] || w.pos) : ""}${w.func ? " · " + f.vi + (f.zh ? " " + f.zh : "") : ""}${head}`;
      const n = t[3] === "x" ? 1 : chars.length;
      const cls = `lt-w r-${f.req}${n > 1 ? " m" : ""}${tgt.has(i) ? " t" : ""}${t[2] ? " on" : ""}`;
      const tile = `<span class="${cls}" title="${esc(title)}"><span class="lt-z" lang="zh-CN">${ruby}</span><span class="lt-f">${esc(ab(w.func))}</span></span>`;
      const ck = W.length ? chunkOf(W, i) : "";
      if (!open || open.f !== ck) {
        close();
        const info = fi(ck);
        open = { f: ck, html: "" };
        chunks.push(ck);
        html += `<span class="lt-ck k-${info.k}${info.req === "opt" ? " k-opt" : ""}">`;
      }
      open.html += tile;
      nChu += n;
      words.push({ n, t: tgt.has(i) });
    });
    close();
    let pat = "";
    try { pat = HS.hs_pattern(W, root ?? null); } catch (e) { /* câu lạ: bỏ khung */ }
    const py = s.gen ? genPy(s) : s.py;
    const spk = s.spk ? `<span class="lt-spk">${esc(s.spk)}</span>` : "";
    const cards = (learn || []).filter(w => targetIdx(toks, w).length).map(w => wordCard(w, W, toks)).join("");
    return `<div class="lt-s">${spk}<div class="lt-line">${html}</div>
      <div class="lt-meta">${pat ? `<span class="lt-pat" title="Khung câu: S chủ ngữ · O tân ngữ · C bổ ngữ · T chủ đề · V₂ động từ nối tiếp">${esc(pat)}</span>` : ""}
        <span class="lt-py">${esc(py)}</span>${s.vi ? `<span class="lt-vi">${esc(s.vi)}</span>` : ""}${s.gen ? `<span class="lt-note">Pinyin ghép theo từ điển, chưa chỉnh biến điệu.</span>` : ""}</div>
      ${meter(nChu, words, chunks)}${cards ? `<div class="lt-cards">${cards}</div>` : ""}</div>`;
  }

  // ------------------------------------------------------------ khối nhóm
  const byG = {};
  D.sents.forEach(s => (byG[s.g] ??= []).push(s));
  const KIND = {
    lesson:   { ten: "Bài học", no: "课", nhan: g => "Bài " + pad2(g.no), lede: "15 bài giáo trình HSK 1: hội thoại, câu dùng trên lớp và ví dụ ngữ pháp của từng bài. Từ mới của bài gắn thẻ ngay dưới câu đầu tiên có nó." },
    practice: { ten: "Ngữ pháp", no: "法", nhan: g => "Mục " + pad2(g.no), lede: "Mỗi mục một điểm ngữ pháp và các câu luyện. Từ in đậm (viền sáng) là điểm ngữ pháp của câu; từ của mục gắn thẻ ngay dưới câu đầu tiên có nó." },
    verbs:    { ten: "Động từ", no: "动", nhan: g => "Nhóm " + pad2(g.no), lede: "Động từ theo nhóm nghĩa, mỗi động từ hai câu. Khung câu dựng quanh chính động từ đang học; thẻ động từ gắn dưới câu đầu của nó." },
    speak:    { ten: "Luyện nói", no: "说", nhan: g => "Bài " + pad2(g.no), lede: "Đoạn hội thoại luyện nói theo tình huống." }
  };

  // Gắn mỗi từ cần học vào một câu của nhóm: câu đầu tiên có từ ấy in đậm, không có thì câu
  // đầu tiên có từ ấy (như zh-chunks chọn câu ví dụ). Từ không câu nào có: trả về riêng.
  function assign(g, rows) {
    const per = rows.map(() => []), left = [];
    (g.words || []).forEach(w => {
      const toksOf = s => s.t.filter(t => t[3] !== "p");
      let k = rows.findIndex(s => { const tk = toksOf(s); return targetIdx(tk, w).some(i => tk[i][2]); });
      if (k < 0) k = rows.findIndex(s => targetIdx(toksOf(s), w).length);
      if (k < 0) left.push(w); else per[k].push(w);
    });
    return { per, left };
  }
  const leftCards = ws => ws.length ? `<h4 class="lt-subh">Từ của nhóm chưa có câu ví dụ</h4><div class="lt-cards">${ws.map(w => wordCard(w, [], [])).join("")}</div>` : "";

  function body(g) {
    const rows = byG[g.id] || [];
    if (g.kind === "verbs") {
      // Câu của từng động từ: câu có chính động từ ấy in đậm; không có thì câu 2i, 2i+1 (như zh-svo).
      const used = new Set(), verbOf = {}, left = [];
      g.words.forEach((v, i) => {
        let mine = [];
        rows.forEach((s, k) => { if (!used.has(k) && s.t.some(t => t[2] && t[0] === v)) mine.push(k); });
        if (!mine.length) mine = [2 * i, 2 * i + 1].filter(k => k < rows.length && !used.has(k));
        mine.forEach((k, j) => { used.add(k); verbOf[k] = { v, first: j === 0 }; });
        if (!mine.length) left.push(v);
      });
      const out = [];
      rows.forEach((s, k) => {
        const vo = verbOf[k];
        if (vo && vo.first) {
          const d = D.dict[vo.v] || {};
          out.push(`<h4 class="lt-subh lt-vh"><span class="zh" lang="zh-CN">${esc(vo.v)}</span> ${esc(d.py || "")} — ${esc(gloss(d.vi))}</h4>`);
        } else if (!vo && !out.some(x => x.includes("lt-other"))) out.push(`<h4 class="lt-subh lt-other">Câu khác</h4>`);
        let root = null;
        if (vo) {
          const toks = s.t.filter(t => t[3] !== "p"), ti = toks.findIndex(t => t[0] === vo.v);
          if (ti >= 0) { const W = parse(s); root = W[ti].func === "aux" ? W[ti].head : ti; }
        }
        out.push(sentence(s, vo && vo.first ? [vo.v] : [], root));
      });
      return out.join("") + leftCards(left);
    }
    const { per, left } = assign(g, rows);
    if (g.kind === "lesson" || g.kind === "speak") {
      let html = "", last = null;
      rows.forEach((s, k) => {
        const name = subName(String(s.sub));
        if (name !== last) { html += `<h4 class="lt-subh">${esc(name)}</h4>`; last = name; }
        html += sentence(s, per[k]);
      });
      return html + leftCards(left);
    }
    return rows.map((s, k) => sentence(s, per[k])).join("") + leftCards(left);
  }

  function groupHtml(g) {
    const k = KIND[g.kind] || { nhan: () => "" };
    const n = (byG[g.id] || []).length, nw = (g.words || []).length;
    const lv = g.level && g.level !== "HSK" + D.cap ? ` <span class="lt-lv">${esc(g.level)}</span>` : "";
    return `<details class="lt-g" id="lt-${esc(g.id)}" data-g="${esc(g.id)}"><summary>
      <span class="lt-no">${esc(k.nhan(g))}</span>
      <span class="lt-t"${hasHan(g.title) ? ' lang="zh-CN"' : ""}>${esc(g.title)}</span>
      ${g.sub ? `<span class="lt-sub">${esc(g.sub)}</span>` : ""}${lv}
      <span class="lt-n">${n} câu${nw ? " · " + nw + " từ" : ""}</span></summary><div class="lt-body"></div></details>`;
  }

  // ------------------------------------------------------------ bảng nhãn
  function bangNhan() {
    const nhom = [["core", "Nòng cốt — chủ ngữ, vị ngữ"], ["req", "Bắt buộc — tân ngữ, bổ ngữ: bỏ ra thì câu hỏng hoặc đổi hẳn nghĩa"],
      ["opt", "Tùy ý — định ngữ, trạng ngữ: bỏ ra câu vẫn đúng (khung nét đứt)"], ["fn", "Từ chức năng"]];
    const rows = nhom.map(([r, t]) => `<tr class="lt-grp"><th colspan="4">${esc(t)}</th></tr>` +
      Object.entries(FUNC).filter(([, f]) => f.req === r).map(([k, f]) =>
        `<tr><td class="lt-ab"><span class="lt-tag r-${f.req}">${esc(ab(k))}</span></td><td>${esc(f.vi)} <span class="zh" lang="zh-CN">${f.zh}</span></td><td class="zh" lang="zh-CN">${f.ex}</td><td>${esc(f.note)}</td></tr>`).join("")).join("");
    return `<details class="lt-g" id="lt-bang-nhan"><summary><span class="lt-no">Bảng nhãn</span><span class="lt-t">Cách đọc một câu</span>
      <span class="lt-sub">khối chức vụ · từ · chữ · thẻ từ · thước 7±2</span></summary>
      <div class="lt-body lt-static">
        <p><b>Học theo câu.</b> Mỗi câu chia thành <b>khối</b> theo chức vụ: <b>S</b> chủ ngữ · <b>A</b> trạng ngữ · <b>V</b> vị ngữ · <b>O</b> tân ngữ · <b>C</b> bổ ngữ…
          Mỗi khối đóng khung, bên trong là từng <b>từ</b>, pinyin trên từng <b>chữ</b>. Khung liền là phần nòng cốt và bắt buộc, khung nét đứt là phần tháo ra được (trạng ngữ, lời gọi).
          Đọc theo khối: <span class="zh" lang="zh-CN">我的朋友 | 明天 | 去 | 北京</span> là bốn khối, nhẹ hơn nhiều so với chín chữ.</p>
        <p>Dưới câu: khung câu, pinyin, bản dịch, <b>thước 7±2</b> (câu có bao nhiêu chữ, từ, khối; trí nhớ làm việc giữ được khoảng 7±2 đơn vị, quá 9 thì tô đỏ)
          và <b>thẻ từ</b> của những từ cần học trong câu: pinyin, nghĩa, từ loại, nó nằm ở khối nào trong câu này. Từ có thẻ được tô đặc trong câu.
          Nút <b>Khối · Từ · Chữ</b> đổi cách xem: Từ hiện nhãn chức vụ dưới từng từ, Chữ tách từng chữ. Nhãn ghi bằng chữ viết tắt (cột <b>Viết tắt</b> trong bảng dưới); rê chuột lên nhãn để xem tên đầy đủ.</p>
        <p>Một phép thử tách đôi mọi thứ đứng quanh động từ: bỏ nó ra, câu còn đúng không? Còn đúng thì là phần bổ nghĩa (định ngữ, trạng ngữ); hỏng thì là bổ ngữ. Dưới cùng là nòng cốt: chủ ngữ, vị ngữ, tân ngữ.
          Vị ngữ là gốc câu, mọi thứ khác treo vào nó; vị ngữ tiếng Trung có thể là động từ, tính từ, cả danh từ. Trạng ngữ tiếng Trung luôn đứng <b>trước</b> động từ, ngược với tiếng Việt: <span class="zh" lang="zh-CN">我明天去</span> — tôi đi ngày mai.</p>
        <div class="table-wrap"><table class="lt-tab"><thead><tr><th>Viết tắt</th><th>Nhãn</th><th>Ví dụ</th><th>Ghi chú</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="lt-note">Khung câu: <b>S</b> chủ ngữ · <b>O</b> tân ngữ · <b>O₁</b> tân ngữ gián tiếp · <b>C</b> bổ ngữ · <b>T</b> chủ đề · <b>V₂</b> động từ nối tiếp, quanh vị ngữ của câu.
          Câu được tách từ và gán nhãn tự động bằng luật: đúng với phần lớn câu ngắn, câu dài nhiều vế chỉ là gần đúng. Pinyin lấy từ chính câu nên giữ đúng biến điệu.
          Rê chuột lên một từ để xem pinyin, nghĩa, từ loại, chức vụ và từ nó gắn vào.</p>
      </div></details>`;
  }

  // ------------------------------------------------------------ dựng trang
  // Thứ tự học từ nhỏ đến lớn: ngữ pháp (khung câu) → động từ (từ trong câu) → bài học (bài hoàn chỉnh) → luyện nói (vận dụng)
  const kinds = ["practice", "verbs", "lesson", "speak"].filter(k => D.groups.some(g => g.kind === k));
  const LS = "hskgo-ly-thuyet";
  let opt = { view: "khoi", py: true, nhan: true, vi: true, the: true, thuoc: true };
  try { Object.assign(opt, JSON.parse(localStorage.getItem(LS) || "{}")); } catch (e) { /* bỏ qua */ }
  if (!["khoi", "tu", "chu"].includes(opt.view)) opt.view = "khoi";
  const intro = `<section id="lt" data-title="Bảng nhãn"><h2><span class="no">标</span>Bảng nhãn</h2>
    <p class="lede">${D.groups.length} mục, ${D.sents.length} câu. Học theo câu: mỗi câu chia khối chức vụ (theo zh-svo), trong khối là từng từ có pinyin trên chữ, dưới câu là thẻ của từ cần học và thước 7±2 (theo zh-chunks). Bấm vào một mục để mở.</p>
    ${bangNhan()}</section>`;
  // Thanh công cụ của phần lý thuyết nằm ở cột Công cụ bên phải (không có cột phải thì đặt ngay đầu phần lý thuyết).
  const barBtns = `<span class="seg lt-seg" role="group" aria-label="Cách xem câu"><button class="btn" type="button" data-view="khoi">Khối</button><button class="btn" type="button" data-view="tu">Từ</button><button class="btn" type="button" data-view="chu">Chữ</button></span>
      <button class="btn" type="button" data-o="the">Thẻ từ</button>
      <button class="btn" type="button" data-o="thuoc">Thước 7±2</button>
      <button class="btn" type="button" data-o="py">Pinyin</button>
      <button class="btn" type="button" data-o="nhan">Nhãn</button>
      <button class="btn" type="button" data-o="vi">Bản dịch</button>
      <button class="btn" type="button" id="lt-open">Mở tất cả</button>
      <button class="btn" type="button" id="lt-close">Đóng tất cả</button>`;
  box.innerHTML = intro + kinds.map(k => {
    const gs = D.groups.filter(g => g.kind === k);
    return `<section id="lt-${k}" data-title="${KIND[k].ten}"><h2><span class="no">${KIND[k].no}</span>${KIND[k].ten}</h2>
      <p class="lede">${KIND[k].lede}</p>${gs.map(groupHtml).join("")}</section>`;
  }).join("");
  const aside = document.querySelector(".side.right");
  if (aside) {
    const lab = aside.querySelector(".label");
    if (lab && lab.textContent.trim() === "Công cụ")   // trang có luyện tập: Công cụ → Lý thuyết · Luyện tập
      lab.insertAdjacentHTML("afterend", `<div class="sub-label">Lý thuyết</div><div class="tools lt-bar no-print">${barBtns}</div><div class="sub-label">Luyện tập</div>`);
    else aside.insertAdjacentHTML("afterbegin", `<div class="label">Công cụ</div><div class="sub-label">Lý thuyết</div><div class="tools lt-bar no-print">${barBtns}</div>`);
  } else box.querySelector("#lt .lede").insertAdjacentHTML("afterend", `<div class="vbar no-print lt-bar">${barBtns}</div>`);

  const save = () => { try { localStorage.setItem(LS, JSON.stringify(opt)); } catch (e) { /* bỏ qua */ } };
  const apply = () => {
    ["khoi", "tu", "chu"].forEach(v => box.classList.toggle("v-" + v, opt.view === v));
    box.classList.toggle("no-py", !opt.py); box.classList.toggle("no-nhan", !opt.nhan); box.classList.toggle("no-vi", !opt.vi);
    box.classList.toggle("no-the", !opt.the); box.classList.toggle("no-thuoc", !opt.thuoc);
    document.querySelectorAll(".lt-bar [data-view]").forEach(b => b.classList.toggle("active", b.dataset.view === opt.view));
    document.querySelectorAll(".lt-bar [data-o]").forEach(b => b.classList.toggle("active", !!opt[b.dataset.o]));
  };
  apply();
  document.querySelectorAll(".lt-bar [data-view]").forEach(b => b.addEventListener("click", () => { opt.view = b.dataset.view; save(); apply(); }));
  document.querySelectorAll(".lt-bar [data-o]").forEach(b => b.addEventListener("click", () => { opt[b.dataset.o] = !opt[b.dataset.o]; save(); apply(); }));
  const GBY = Object.fromEntries(D.groups.map(g => [g.id, g]));
  const fill = det => {
    const b = det.querySelector(".lt-body");
    if (!b || b.dataset.done || !det.dataset.g) return;
    b.dataset.done = 1;
    b.innerHTML = body(GBY[det.dataset.g]);
  };
  box.addEventListener("toggle", e => { if (e.target.open) fill(e.target); }, true);
  document.getElementById("lt-open").addEventListener("click", () => box.querySelectorAll("details.lt-g").forEach(d => { d.open = true; fill(d); }));
  document.getElementById("lt-close").addEventListener("click", () => box.querySelectorAll("details.lt-g").forEach(d => { d.open = false; }));
  // Mở thẳng khối theo địa chỉ #lt-muc-19.
  const fromHash = () => { const d = location.hash && document.getElementById(location.hash.slice(1)); if (d && d.matches("details.lt-g")) { d.open = true; fill(d); } };
  window.addEventListener("hashchange", fromHash);
  fromHash();

  // Trang chỉ có lý thuyết (không có assets/hsk.js): tự dựng mục lục hai cấp, phần Luyện tập ghi "sắp có".
  if (typeof LEVEL === "undefined") {
    const toc = document.getElementById("toc");
    const secs = [...document.querySelectorAll("main section[id]")];
    if (toc) toc.innerHTML = `<a class="toc-h" href="#lt">Lý thuyết</a><ol>${secs.map(s => `<li><a href="#${s.id}">${esc(s.dataset.title)}</a></li>`).join("")}</ol>` +
      `<a class="toc-h" href="#luyen-tap">Luyện tập</a><ol><li><span class="toc-soon">Sắp có</span></li></ol>`;
    const links = [...document.querySelectorAll("#toc a")];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-10% 0px -75% 0px" });
    secs.forEach(s => io.observe(s));
  }
})();
