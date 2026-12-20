/* Phần LÝ THUYẾT của mỗi trang cấp: kiến thức của xuexi_hanyu (zh-svo · phân tích câu và
   zh-chunks · học theo từ) chia theo cấp HSK.

   Trang nạp trước: data/lythuyet-hskN.js (LY_THUYET), data/hanyu-pos.js (HANYU_POS),
   assets/hanyu-syntax.js (HanyuSyntax). File này dựng vào <div id="ly-thuyet">:
     · Bảng nhãn phân tích câu (chủ ngữ, vị ngữ, tân ngữ, bổ ngữ…)
     · Bài học (giáo trình HSK1), Ngữ pháp, Động từ, Luyện nói — mỗi nhóm một khối mở/đóng
   Mỗi câu: từng từ một ô, pinyin trên từng chữ, nhãn chức vụ dưới từ (bật/tắt được),
   khung câu (S 是 O…) và bản dịch. Câu chỉ được phân tích khi mở khối, cho trang nhẹ.
   Trang không có bài luyện tập (không có LEVEL) thì file này tự dựng mục lục. */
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

  // Bộ nhãn của zh-svo (graph.js). req: core nòng cốt · req bắt buộc · opt tùy ý · fn từ chức năng.
  const FUNC = {
    subj:  { zh: "主语", vi: "chủ ngữ", req: "core", ex: "<b>我</b>是学生 · <b>那个杯子</b>十八块钱", note: "ai hay cái gì" },
    pred:  { zh: "谓语", vi: "vị ngữ", req: "core", ex: "我<b>是</b>学生 · 她很<b>漂亮</b> · 今天<b>星期一</b>", note: "động từ, tính từ, danh từ đều làm vị ngữ được, không cần 是" },
    aux:   { zh: "能愿动词", vi: "năng nguyện", req: "fn", ex: "我<b>会</b>说汉语 · 我<b>想</b>喝茶", note: "đứng ngay trước động từ: muốn, biết, có thể" },
    asp:   { zh: "动态助词", vi: "động thái", req: "fn", ex: "我买<b>了</b>一些东西 · 我去<b>过</b>北京", note: "thay cho thì: đã xong, đã từng, đang kéo dài" },
    obj:   { zh: "宾语", vi: "tân ngữ", req: "req", ex: "我喝<b>茶</b> · 他叫<b>谢朋</b>", note: "cái chịu tác động, đứng sau động từ" },
    iobj:  { zh: "间接宾语", vi: "tân ngữ gián tiếp", req: "req", ex: "老师教<b>我们</b>汉语 · 给<b>我</b>一杯水", note: "người nhận, đứng trước tân ngữ chính" },
    topic: { zh: "主题", vi: "chủ đề", req: "req", ex: "<b>这件事</b>我来做 · <b>这么多菜</b>，我们吃得完吗", note: "cái được nói tới, đưa lên đầu câu, trước cả chủ ngữ" },
    comp:  { zh: "补语", vi: "bổ ngữ", req: "req", ex: "说得<b>很好</b> · 听<b>懂</b>了 · 请等<b>一下</b> · 住<b>在</b>北京", note: "mức độ, kết quả, số lượng, nơi chốn" },
    vcomp: { zh: "连动", vi: "động từ nối tiếp", req: "req", ex: "我去商店<b>买</b>东西 · 我喜欢<b>听</b>音乐 · 请<b>坐</b>", note: "động từ thứ hai, cùng chủ ngữ với động từ trước" },
    pobj:  { zh: "介词宾语", vi: "tân ngữ giới từ", req: "req", ex: "在<b>商店</b>工作 · 对<b>我</b>来说", note: "giới từ cũng đòi danh từ của nó" },
    attr:  { zh: "定语", vi: "định ngữ", req: "opt", ex: "<b>我</b>的朋友 · <b>中国</b>菜 · <b>最好</b>的方法", note: "đứng trước danh từ, thường có 的" },
    adv:   { zh: "状语", vi: "trạng ngữ", req: "opt", ex: "我<b>明天</b>去 · 他<b>在商店</b>工作 · <b>很</b>好", note: "thời gian, nơi chốn, mức độ — luôn đứng TRƯỚC động từ" },
    det:   { zh: "数量/指示", vi: "số, lượng, chỉ thị", req: "fn", ex: "<b>这个</b>杯子 · <b>三本</b>书 · <b>一些</b>东西", note: "danh từ đếm phải qua lượng từ" },
    de:    { zh: "结构助词", vi: "trợ từ kết cấu", req: "fn", ex: "我<b>的</b>书 · 说<b>得</b>很好 · 我是坐飞机来<b>的</b>", note: "" },
    sfp:   { zh: "语气助词", vi: "ngữ khí", req: "fn", ex: "你好<b>吗</b> · 我们走<b>吧</b> · 他在做什么<b>呢</b>", note: "cuối câu: hỏi, rủ, nhấn giọng" },
    mark:  { zh: "关联词", vi: "từ nối", req: "fn", ex: "<b>因为</b>…<b>所以</b> · <b>如果</b>…<b>就</b> · <b>和</b>", note: "nối hai vế hay hai danh từ" },
    conj:  { zh: "分句", vi: "vế sau", req: "opt", ex: "很抱歉，我<b>来</b>晚了", note: "vị ngữ của vế sau, treo vào vị ngữ vế đầu" },
    voc:   { zh: "独立语", vi: "lời gọi", req: "opt", ex: "<b>老兄</b>，好久不见 · <b>喂</b>，你在哪儿", note: "lời gọi, thán từ, đứng tách khỏi câu" }
  };
  const REQ = { core: "nòng cốt", req: "bắt buộc — bỏ đi câu sai", opt: "tùy ý — bỏ đi câu vẫn đúng", fn: "từ chức năng" };
  const fi = f => FUNC[f] || { zh: "", vi: f || "", req: "fn" };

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

  // Câu → các ô từ. root: chỉ số từ làm gốc khung (trang động từ: chính động từ đang học).
  function sentence(s, root) {
    const W = parse(s);
    let wi = 0, html = "";
    s.t.forEach(t => {
      if (t[3] === "p") { html += `<span class="lt-p">${esc(t[0])}</span>`; return; }
      const w = W[wi++] || { func: "", vi: "", py: t[1] };
      const f = fi(w.func), syl = String(t[1]).split(" "), chars = [...t[0]];
      const ruby = t[3] === "x"
        ? `<ruby>${esc(t[0])}<rt>${esc(String(t[1]).replace(/ /g, ""))}</rt></ruby>`
        : chars.map((c, i) => `<ruby>${esc(c)}<rt>${esc(syl[i] || "")}</rt></ruby>`).join("");
      const title = `${String(t[1]).replace(/ /g, "")}${w.vi ? " — " + w.vi : ""}${w.func ? " · " + f.vi + (f.zh ? " " + f.zh : "") : ""}`;
      html += `<span class="lt-w r-${f.req}${t[2] ? " on" : ""}" title="${esc(title)}"><span class="lt-z" lang="zh-CN">${ruby}</span><span class="lt-f">${esc(f.vi)}</span></span>`;
    });
    let pat = "";
    try { pat = HS.hs_pattern(W, root ?? null); } catch (e) { /* câu lạ: bỏ khung */ }
    if (root != null && root < 0) pat = HS.hs_pattern(W);
    const py = s.gen ? genPy(s) : s.py;
    const spk = s.spk ? `<span class="lt-spk">${esc(s.spk)}</span>` : "";
    return `<div class="lt-s">${spk}<div class="lt-line">${html}</div>
      <div class="lt-meta">${pat ? `<span class="lt-pat" title="Khung câu: S chủ ngữ · O tân ngữ · C bổ ngữ · T chủ đề · V₂ động từ nối tiếp">${esc(pat)}</span>` : ""}
        <span class="lt-py">${esc(py)}</span>${s.vi ? `<span class="lt-vi">${esc(s.vi)}</span>` : ""}${s.gen ? `<span class="lt-note">Pinyin ghép theo từ điển, chưa chỉnh biến điệu.</span>` : ""}</div></div>`;
  }

  // ------------------------------------------------------------ khối nhóm
  const byG = {};
  D.sents.forEach(s => (byG[s.g] ??= []).push(s));
  const KIND = {
    lesson:   { ten: "Bài học", no: "课", nhan: g => "Bài " + pad2(g.no), lede: "15 bài giáo trình HSK 1: hội thoại, câu dùng trên lớp và ví dụ ngữ pháp của từng bài. Từ in đậm (nền sáng) là từ mới của bài." },
    practice: { ten: "Ngữ pháp", no: "法", nhan: g => "Mục " + pad2(g.no), lede: "Mỗi mục một điểm ngữ pháp, kèm từ thông dụng của mục và câu luyện tách sẵn từng từ. Từ in đậm (nền sáng) là điểm ngữ pháp của câu." },
    verbs:    { ten: "Động từ", no: "动", nhan: g => "Nhóm " + pad2(g.no), lede: "Động từ theo nhóm nghĩa, mỗi động từ hai câu. Khung câu dựng quanh chính động từ đang học (S chủ ngữ, O tân ngữ, C bổ ngữ…)." },
    speak:    { ten: "Luyện nói", no: "说", nhan: g => "Bài " + pad2(g.no), lede: "Đoạn hội thoại luyện nói theo tình huống." }
  };
  const chip = w => {
    const d = D.dict[w] || {};
    return `<span class="lt-chip" title="${d.n ? "Số thứ tự trong 500 từ thông dụng: #" + d.n : ""}"><span class="zh" lang="zh-CN">${esc(w)}</span> <span class="py">${esc(d.py || "")}</span> <span class="vi">${esc(gloss(d.vi))}</span>${d.n ? ` <small>#${d.n}</small>` : ""}</span>`;
  };

  function body(g) {
    const rows = byG[g.id] || [];
    if (g.kind === "verbs") {
      // Mỗi động từ: câu có chính động từ ấy in đậm; không có thì câu 2i, 2i+1 (như zh-svo).
      const used = new Set();
      return g.words.map((v, i) => {
        let mine = [];
        rows.forEach((s, k) => { if (!used.has(k) && s.t.some(t => t[2] && t[0] === v)) mine.push(k); });
        if (!mine.length) mine = [2 * i, 2 * i + 1].filter(k => k < rows.length && !used.has(k));
        mine.forEach(k => used.add(k));
        const d = D.dict[v] || {};
        const sents = mine.map(k => {
          const s = rows[k], toks = s.t.filter(t => t[3] !== "p");
          const W = parse(s), ti = toks.findIndex(t => t[0] === v);
          const root = ti >= 0 ? (W[ti].func === "aux" ? W[ti].head : ti) : null;
          return sentence(s, root);
        }).join("");
        return `<div class="lt-verb"><h4><span class="zh" lang="zh-CN">${esc(v)}</span> <span class="py">${esc(d.py || "")}</span> <span class="vi">— ${esc(gloss(d.vi))}</span></h4>${sents}</div>`;
      }).join("") + (rows.length > used.size ? `<h4 class="lt-subh">Câu khác</h4>` + rows.filter((_, k) => !used.has(k)).map(s => sentence(s)).join("") : "");
    }
    const words = g.words && g.words.length ? `<div class="lt-words"><span class="lt-lbl">Từ của ${g.kind === "lesson" ? "bài" : "mục"}</span>${g.words.map(chip).join("")}</div>` : "";
    if (g.kind === "lesson" || g.kind === "speak") {
      const subs = new Map();
      rows.forEach(s => { const k = subName(String(s.sub)); if (!subs.has(k)) subs.set(k, []); subs.get(k).push(s); });
      return words + [...subs].map(([k, ss]) => `<h4 class="lt-subh">${esc(k)}</h4>${ss.map(s => sentence(s)).join("")}`).join("");
    }
    return words + rows.map(s => sentence(s)).join("");
  }

  function groupHtml(g) {
    const k = KIND[g.kind] || { nhan: () => "" };
    const n = (byG[g.id] || []).length;
    const lv = g.level && g.level !== "HSK" + D.cap ? ` <span class="lt-lv">${esc(g.level)}</span>` : "";
    return `<details class="lt-g" id="lt-${esc(g.id)}" data-g="${esc(g.id)}"><summary>
      <span class="lt-no">${esc(k.nhan(g))}</span>
      <span class="lt-t"${hasHan(g.title) ? ' lang="zh-CN"' : ""}>${esc(g.title)}</span>
      ${g.sub ? `<span class="lt-sub">${esc(g.sub)}</span>` : ""}${lv}
      <span class="lt-n">${n} câu</span></summary><div class="lt-body"></div></details>`;
  }

  // ------------------------------------------------------------ bảng nhãn
  function bangNhan() {
    const nhom = [["core", "Nòng cốt — chủ ngữ, vị ngữ"], ["req", "Bắt buộc — tân ngữ, bổ ngữ: bỏ ra thì câu hỏng hoặc đổi hẳn nghĩa"],
      ["opt", "Tùy ý — định ngữ, trạng ngữ: bỏ ra câu vẫn đúng (gạch chân nét đứt)"], ["fn", "Từ chức năng"]];
    const rows = nhom.map(([r, t]) => `<tr class="lt-grp"><th colspan="3">${esc(t)}</th></tr>` +
      Object.values(FUNC).filter(f => f.req === r).map(f =>
        `<tr><td><span class="lt-w r-${f.req}"><span class="lt-z">${esc(f.vi)}</span></span> <span class="zh" lang="zh-CN">${f.zh}</span></td><td class="zh" lang="zh-CN">${f.ex}</td><td>${esc(f.note)}</td></tr>`).join("")).join("");
    return `<details class="lt-g" id="lt-bang-nhan"><summary><span class="lt-no">Bảng nhãn</span><span class="lt-t">Cách đọc phân tích câu</span>
      <span class="lt-sub">主语 chủ ngữ · 谓语 vị ngữ · 宾语 tân ngữ · 补语 bổ ngữ · 定语 định ngữ · 状语 trạng ngữ</span></summary>
      <div class="lt-body lt-static">
        <p>Một phép thử tách đôi mọi thứ đứng quanh động từ: bỏ nó ra, câu còn đúng không? Còn đúng thì là phần bổ nghĩa (định ngữ, trạng ngữ); hỏng thì là bổ ngữ. Dưới cùng là nòng cốt: chủ ngữ, vị ngữ, tân ngữ.
          Vị ngữ là gốc câu, mọi thứ khác treo vào nó; vị ngữ tiếng Trung có thể là động từ, tính từ, cả danh từ. Trạng ngữ tiếng Trung luôn đứng <b>trước</b> động từ, ngược với tiếng Việt: <span class="zh" lang="zh-CN">我明天去</span> — tôi đi ngày mai.</p>
        <div class="table-wrap"><table class="lt-tab"><thead><tr><th>Nhãn</th><th>Ví dụ</th><th>Ghi chú</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="lt-note">Khung câu dưới mỗi câu: <b>S</b> chủ ngữ · <b>O</b> tân ngữ · <b>O₁</b> tân ngữ gián tiếp · <b>C</b> bổ ngữ · <b>T</b> chủ đề · <b>V₂</b> động từ nối tiếp, quanh vị ngữ của câu.
          Câu được tách từ và gán nhãn tự động bằng luật: đúng với phần lớn câu ngắn, câu dài nhiều vế chỉ là gần đúng. Pinyin lấy từ chính câu nên giữ đúng biến điệu.</p>
      </div></details>`;
  }

  // ------------------------------------------------------------ dựng trang
  const kinds = ["lesson", "practice", "verbs", "speak"].filter(k => D.groups.some(g => g.kind === k));
  const tongCau = D.sents.length;
  const LS = "hskgo-ly-thuyet";
  let opt = { svo: true, py: true, vi: true };
  try { Object.assign(opt, JSON.parse(localStorage.getItem(LS) || "{}")); } catch (e) { /* bỏ qua */ }
  const intro = `<section id="lt" data-title="Bảng nhãn"><h2><span class="no">理</span>Lý thuyết HSK ${D.cap}</h2>
    <p class="lede">${D.groups.length} mục, ${tongCau} câu tách sẵn từng từ, pinyin trên từng chữ, nhãn chức vụ dưới mỗi từ (theo zh-svo) và từ của mỗi mục kèm nghĩa (theo zh-chunks). Bấm vào một mục để mở. Rê chuột lên một từ để xem pinyin, nghĩa và chức vụ.</p>
    ${D.lead || ""}
    <div class="vbar no-print lt-bar">
      <button class="btn" type="button" data-o="svo">Phân tích câu</button>
      <button class="btn" type="button" data-o="py">Pinyin</button>
      <button class="btn" type="button" data-o="vi">Bản dịch</button>
      <button class="btn" type="button" id="lt-open">Mở tất cả</button>
      <button class="btn" type="button" id="lt-close">Đóng tất cả</button>
    </div>${bangNhan()}</section>`;
  box.innerHTML = intro + kinds.map(k => {
    const gs = D.groups.filter(g => g.kind === k);
    return `<section id="lt-${k}" data-title="${KIND[k].ten}"><h2><span class="no">${KIND[k].no}</span>${KIND[k].ten}</h2>
      <p class="lede">${KIND[k].lede}</p>${gs.map(groupHtml).join("")}</section>`;
  }).join("");

  const apply = () => {
    box.classList.toggle("no-svo", !opt.svo); box.classList.toggle("no-py", !opt.py); box.classList.toggle("no-vi", !opt.vi);
    box.querySelectorAll(".lt-bar [data-o]").forEach(b => { b.classList.toggle("active", !!opt[b.dataset.o]); });
  };
  apply();
  box.querySelectorAll(".lt-bar [data-o]").forEach(b => b.addEventListener("click", () => {
    opt[b.dataset.o] = !opt[b.dataset.o];
    try { localStorage.setItem(LS, JSON.stringify(opt)); } catch (e) { /* bỏ qua */ }
    apply();
  }));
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
