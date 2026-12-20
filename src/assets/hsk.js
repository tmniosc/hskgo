/* Phần chạy chung cho các trang Luyện tập HSK (hskgo).
   Trang nạp trước: dữ liệu bài B1…B9, B4_BANK, B8_TEXT, B8_VI, B8_TITLE và cấu hình LEVEL (xem src/hsk1/index.html). */
/* =========================================================================
   DỰNG TRANG
   ========================================================================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const zh = s => `<span class="zh" lang="zh-CN">${esc(s)}</span>`;
const py = s => `<span class="py">${esc(s)}</span>`;
const say = s => `<button class="say" type="button" data-say="${esc(s)}" title="Nghe đọc">NGHE</button>`;
// Ô trống là span/div có role="button" (không dùng <button> vì bên trong có thể chứa nút NGHE)
const blank = (ans, cls = '') => {
  const tag = /\bline\b/.test(cls) ? 'div' : 'span';
  return `<${tag} class="blank ${cls}" role="button" tabindex="0" aria-expanded="false" aria-label="Bấm để xem đáp án"><span class="q"></span><span class="a">${ans}</span></${tag}>`;
};
// Số bài hiện trên trang: Bài 1 là Luyện gõ từ mới, các bài b1…b9 hiện là Bài 2…10 (id giữ nguyên).
const SO_BAI = id => id === 'luyen-go' ? 1 : +id.slice(1) + 1;
const sec = (id, no, title, lede, body) =>
  `<section id="${id}" data-title="${esc(title)}"><h2><span class="no">${SO_BAI(id)}</span>${esc(title)}</h2><p class="lede">${lede}</p>${body}</section>`;

const parts = [];

// b1 · hiện là Bài 2
parts.push(sec('b1', 1, 'Nối từ với nghĩa tiếng Việt', 'Nối từ tiếng Trung ở cột A với nghĩa tương ứng ở cột B. Bấm ô trống để xem chữ cái đúng.',
  `<div class="match"><div>
     <div class="colhead">Cột A</div>
     ${B1.a.map(([w, p], i) => `<div class="item"><span class="k">${i + 1}.</span>${zh(w)}${blank(`<b>${B1.key[i]}</b> · ${esc(B1.b[B1.key[i].charCodeAt(0) - 65])} · ${py(p)}`)}</div>`).join('')}
   </div><div>
     <div class="colhead">Cột B</div>
     ${B1.b.map((m, i) => `<div class="item"><span class="k">${String.fromCharCode(65 + i)}.</span><span>${esc(m)}</span></div>`).join('')}
   </div></div>`));

// b2 · hiện là Bài 3
parts.push(sec('b2', 2, 'Điền chữ Hán còn thiếu', 'Điền chữ Hán dựa vào pinyin và nghĩa tiếng Việt.',
  `<div class="table-wrap"><table><thead><tr><th class="num">STT</th><th>Pinyin</th><th>Nghĩa tiếng Việt</th><th>Chữ Hán</th></tr></thead><tbody>
   ${B2.map(([p, v, h], i) => `<tr><td class="num">${i + 1}</td><td>${py(p)}</td><td>${esc(v)}</td><td>${blank(zh(h))}</td></tr>`).join('')}
   </tbody></table></div>`));

// b3 · hiện là Bài 4
parts.push(sec('b3', 3, 'Chọn đáp án đúng', 'Chọn A, B, C hoặc D. Bấm phương án để thử, hoặc bấm ô trống để xem đáp án.',
  B3.map(([q, opts, k], i) => `<div class="mcq" data-key="${k}"><div class="stem"><span class="n">${i + 1}.</span><span>${esc(q)}</span>${blank(`<b>${'ABCD'[k]}</b> · ${zh(opts[k])}`)}</div>
    <div class="opts">${opts.map((o, j) => `<button class="opt${j === k ? ' key' : ''}" type="button" data-j="${j}"><b>${'ABCD'[j]}</b>${zh(o)}</button>`).join('')}</div></div>`).join('')));

// b4 · hiện là Bài 5
parts.push(sec('b4', 4, 'Điền từ thích hợp vào câu', 'Chọn từ trong khung để hoàn thành câu. Mỗi từ chỉ dùng một lần.',
  `<div class="callout"><div class="label">Từ cho sẵn</div><div class="bank">${B4_BANK.map(w => `<span class="chip" data-w="${esc(w)}">${zh(w)}</span>`).join('')}</div></div>
   <ol class="qlist">${B4.map(([a, w, b]) => `<li>${zh(a)}${blank(zh(w), 'b4')}${zh(b)}</li>`).join('')}</ol>`));

// b5 · hiện là Bài 6
parts.push(sec('b5', 5, 'Tìm và sửa lỗi sai', 'Mỗi câu có một lỗi sai về từ vựng hoặc ngữ pháp. Tìm và sửa lại.',
  `<ol class="qlist">${B5.map(([sai, dung, why]) => `<li>${zh(sai)}${blank(`${zh(dung)}<span class="why">${esc(why)}</span>`, 'line')}</li>`).join('')}</ol>`));

// b6 · hiện là Bài 7
parts.push(sec('b6', 6, 'Sắp xếp từ thành câu hoàn chỉnh', 'Sắp xếp các từ sau thành câu đúng.',
  `<ol class="qlist">${B6.map(([w, a, p, note]) => `<li><div class="chips">${w.split(' / ').map(x => `<span class="chip">${zh(x)}</span>`).join('')}</div>
     ${blank(`${zh(a)} ${py(p)}${note ? `<span class="why">${esc(note)}</span>` : ''}`, 'line')}</li>`).join('')}</ol>`));

// b7 · hiện là Bài 8
parts.push(sec('b7', 7, 'Dịch câu tiếng Việt sang tiếng Trung', 'Dịch các câu sau, dùng từ vựng trong bảng từ mới.',
  `<ol class="qlist">${B7.map(([v, a, p, note]) => `<li><span class="vi">${esc(v)}</span>
     ${blank(`${zh(a)} ${say(a)} ${py(p)}${note ? `<span class="why">${esc(note)}</span>` : ''}`, 'line')}</li>`).join('')}</ol>`));

// b8 · hiện là Bài 9
parts.push(sec('b8', 8, 'Đọc đoạn văn và trả lời câu hỏi', 'Đọc đoạn văn, rồi trả lời câu hỏi bằng tiếng Trung.',
  `<div class="reading"><h4>${zh(B8_TITLE)} ${say(B8_TEXT.join(''))}</h4>${B8_TEXT.map(t => `<p>${zh(t)}</p>`).join('')}
     ${blank(`<span class="vi"><b>Bản dịch:</b> ${esc(B8_VI)}</span>`, 'line block')}</div>
   <ol class="qlist">${B8.map(([q, a]) => `<li>${zh(q)} ${say(q)}${blank(zh(a), 'line')}</li>`).join('')}</ol>`));

// b9 · hiện là Bài 10
parts.push(sec('b9', 9, 'Vận dụng: viết đoạn văn', 'Viết đoạn văn tiếng Trung theo 3 chủ đề. Ô từ bắt buộc sẽ sáng lên khi bạn đã dùng tới.',
  B9.map((t, i) => `<div class="write" data-min="${t.min}" data-max="${t.max}">
     <h3>Chủ đề ${i + 1}: ${zh(t.zh)} – ${esc(t.vi)}</h3>
     <div>Viết khoảng <strong>${t.len} chữ</strong>, sử dụng các từ:</div>
     <div class="chips">${t.words.map(w => `<span class="chip" data-w="${esc(w)}">${zh(w)}</span>`).join('')}</div>
     <textarea lang="zh-CN" placeholder="在这里写… (Viết vào đây)"></textarea>
     <div class="count">Số chữ Hán: <b>0</b> / ${t.len} · Đã dùng <b>0</b>/${t.words.length} từ bắt buộc</div>
     ${blank(`<p>${zh(t.mau)} ${say(t.mau)}</p><p class="vi">${esc(t.dich)}</p>`, 'line block')}
   </div>`).join('')));

// Từ mới: các bộ từ lấy từ LEVEL.bo. Bộ có "sheet" là danh sách theo HSK Sheet
// ([chữ Hán, pinyin, nghĩa, tiếng Anh, ví dụ?, dịch?]); bộ có "g" thì đã đúng dạng hàng dưới đây.
// Hàng của mọi bộ: [chữ Hán, pinyin, dòng chữ nhỏ dưới nghĩa, nghĩa, câu ví dụ?, dịch?]
const tuSheet = s => s.map(([g, rows]) => [g, rows.map(([h, p, vi, en, ex, exVi]) => [h, p, en, vi, ex, exVi])]);
const demTu = g => g.reduce((s, x) => s + x[1].length, 0);
const BO_TU = {};
Object.entries(LEVEL.bo).forEach(([k, b]) => {
  const g = b.g || tuSheet(b.sheet);
  BO_TU[k] = { ...b, g, ten: `${b.ten} (${demTu(g)})` };
});
const partsLT = [];   // Từ mới, Mẹo nhớ chữ Hán: thuộc Phần 1 · Lý thuyết
// Bảng từ mới dựng cho hai mục: "Từ mới" (xem để học, ở Lý thuyết) và "Luyện gõ từ mới" (gõ để tự kiểm tra, ở Luyện tập).
// Hai mục dùng chung kết quả gõ (st.kq): bảng xem tô xanh/đỏ theo kết quả gõ.
const bangTuHtml = (id, go) => `<section id="${id}" class="bang-tu" data-title="${go ? 'Luyện gõ từ mới' : 'Từ mới'}"><h2><span class="no">${go ? SO_BAI('luyen-go') : '词'}</span>${go ? 'Luyện gõ từ mới' : 'Từ mới'}</h2>
  <p class="lede"><span class="v-lede"></span> ${go
    ? 'Đọc nghĩa rồi gõ chữ Hán, hoặc gõ pinyin nếu máy chưa có bộ gõ tiếng Trung. Bấm <b>Enter</b> để chấm và sang từ kế tiếp. Kết quả được lưu trên máy này.'
    : 'Xem để học; bấm <b>Che nghĩa</b> hoặc <b>Che pinyin</b> để tự nhớ. Tự kiểm tra bằng cách gõ ở mục <a href="#luyen-go">Luyện gõ từ mới</a> trong phần Luyện tập.'}</p>
  <div class="vbar no-print">
    <select class="v-set" aria-label="Bộ từ">${Object.entries(BO_TU).map(([k, b]) => `<option value="${k}">${esc(b.ten)}</option>`).join('')}</select>
    <select class="v-group" aria-label="Chủ đề"></select>
    <input class="v-search" type="search" placeholder="Tìm chữ Hán, pinyin hoặc nghĩa (gõ không dấu cũng được)…">
  </div>
  <div class="vbar no-print">
    ${go ? '' : '<button class="btn v-hide-mean" type="button">Che nghĩa</button>\n    <button class="btn v-hide-py" type="button">Che pinyin</button>'}
    <button class="btn v-weak" type="button">Chỉ từ chưa thuộc</button>
    <button class="btn v-shuffle" type="button">Xáo trộn</button>
    ${go ? '<button class="btn v-autosay" type="button">Tự đọc khi đúng: Bật</button>\n    <button class="btn v-reset" type="button">Đặt lại kết quả</button>' : ''}
  </div>
  <div class="vstat v-stat"></div>
  <div class="vocab-box"></div></section>`;
const tuMoiHtml = bangTuHtml('tu-moi', false);
parts.unshift(bangTuHtml('luyen-go', true));   // mục đầu của phần Luyện tập

// Mẹo nhớ chữ Hán (data/meo-chu-han.js)
partsLT.push(`<section id="meo" data-title="Mẹo nhớ chữ Hán"><h2><span class="no">字</span>Mẹo nhớ chữ Hán</h2>
  <p class="lede">${Object.keys(LEVEL.meo).length} ${LEVEL.meoLede}, xếp theo nhóm từ, chữ nào gặp trước đứng trước. Mỗi chữ có âm Hán Việt, các phần ghép thành chữ và một câu chuyện ngắn để nhớ. Câu chuyện là mẹo để nhớ, không phải lúc nào cũng là nguồn gốc thật của chữ. Bấm <b>Nhớ rồi</b> để đánh dấu, kết quả được lưu trên máy này.</p>
  <div class="vbar no-print">
    <input id="m-search" type="search" placeholder="Tìm chữ Hán, pinyin, âm Hán Việt hoặc nghĩa (gõ không dấu cũng được)…">
    <button class="btn" id="m-hide" type="button">Che mẹo</button>
    <button class="btn" id="m-weak" type="button">Chỉ chữ chưa nhớ</button>
    <button class="btn" id="m-reset" type="button">Đặt lại đã nhớ</button>
  </div>
  <div class="vstat" id="m-stat"></div>
  <div id="meo-list"></div></section>`);

$('#content').innerHTML = parts.join('');
// Lý thuyết xếp từ nhỏ đến lớn: chữ (Mẹo nhớ chữ Hán) → từ (Từ mới) → câu (Bảng nhãn, Ngữ pháp, Động từ) → bài (Bài học, Luyện nói)
partsLT.push(tuMoiHtml);
{ const lt = $('#ly-thuyet'); if (lt) lt.insertAdjacentHTML('beforebegin', partsLT.join('')); else $('#content').insertAdjacentHTML('afterbegin', partsLT.join('')); }

/* =========================================================================
   BẢNG TỪ MỚI: Xem / Luyện gõ (ý tưởng từ hsk.zira.vn, làm lại cho phiếu này)
   ========================================================================= */
const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const normPy = s => boDau(s).replace(/v/g, 'u').replace(/[\s'’·\-0-9]/g, '');
const secText = {};
['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8', 'b9'].forEach(id => { secText[id] = $('#' + id).textContent; });
const TAT_CA_TU = [...new Set(Object.values(BO_TU).flatMap(b => b.g.flatMap(g => g[1].map(w => w[0]))))];

// Câu ví dụ: lấy từ chính các bài trong phiếu (ưu tiên câu có bản dịch ở b7)
const VIDU = [
  ...B7.map(([v, a]) => ({ zh: a, vi: v, b: 7 })),
  ...B6.map(x => ({ zh: x[1], b: 6 })),
  ...B8.map(x => ({ zh: x[1], b: 8 })),
  ...B4.map(([a, w, b]) => ({ zh: a + w + b, b: 4 })),
  ...B5.map(x => ({ zh: x[1], b: 5 })),
  ...B8_TEXT.flatMap(t => t.split(/(?<=[。！？])/).filter(Boolean).map(z => ({ zh: z, b: 8 }))),
  ...B9.flatMap(t => t.mau.split(/(?<=[。！？])/).filter(Boolean).map(z => ({ zh: z, b: 9 })))
];
// Từ một chữ (vd. 上) không được tính khi nó chỉ nằm trong một từ khác (vd. 上午, 早上).
// Cụm ghép từ hai từ có sẵn (vd. 看+电影, 去+超市) thì vẫn tính cho cả hai.
const laCumGhep = (w, h) => (w.startsWith(h) && TAT_CA_TU.includes(w.slice(h.length))) ||
                            (w.endsWith(h) && TAT_CA_TU.includes(w.slice(0, -h.length)));
function coTu(cau, h, ngoai) {
  let c = cau;
  ngoai.forEach(w => { c = c.split(w).join('□'); });
  return c.includes(h);
}
const VIDU_CUA = {};
TAT_CA_TU.forEach(h => {
  const ngoai = h.length === 1 ? TAT_CA_TU.filter(w => w.length > 1 && w.includes(h) && !laCumGhep(w, h)) : [];
  const c = VIDU.filter(v => coTu(v.zh, h, ngoai));
  c.sort((a, b) => (!!b.vi - !!a.vi) || a.zh.length - b.zh.length);
  VIDU_CUA[h] = c[0] || null;
});

// Trạng thái, lưu trong trình duyệt
const LS_KEY = LEVEL.lsKey;
const st = { kq: {}, autosay: true, set: Object.keys(BO_TU)[0], setGo: Object.keys(BO_TU)[0], nho: {} };
try { Object.assign(st, JSON.parse(localStorage.getItem(LS_KEY) || '{}')); } catch (e) { /* bỏ qua */ }
delete st.fs; delete st.mode;   // cỡ chữ bảng từ giờ cố định; xem và gõ đã tách thành hai mục
const luu = () => { try { localStorage.setItem(LS_KEY, JSON.stringify(st)); } catch (e) { /* trình duyệt chặn lưu */ } };

// Mẹo của từng chữ trong một từ, để làm tooltip
const MEO_TIP = LEVEL.meoTip || LEVEL.meo;
const meoTip = h => [...h].filter(c => MEO_TIP[c]).map(c => `${c} (${MEO_TIP[c][1]}): ${MEO_TIP[c][2]}. ${MEO_TIP[c][3]}`).join('\n');

function viDuHtml(h, che, rieng) {
  const v = rieng || VIDU_CUA[h];
  const inb = Object.keys(secText).filter(id => secText[id].includes(h)).map(id => `<span class="tag">B${SO_BAI(id)}</span>`).join('');
  if (!v) return `<span class="tags">${inb}</span>`;
  const cau = esc(v.zh).split(h).join(che ? '＿'.repeat([...h].length) : `<u>${h}</u>`);
  return `<span class="zh" lang="zh-CN">${cau}</span>${v.vi ? `<span class="vi">${esc(v.vi)}</span>` : ''}<span class="tags">${inb}</span>`;
}

// Một bảng từ (xem hoặc gõ) gắn vào một mục; mỗi bảng nhớ bộ từ đang chọn riêng (st.set / st.setGo).
const BANG = [];
function taoBangTu(sec, go) {
  const q = s => sec.querySelector(s);
  const khoa = go ? 'setGo' : 'set';
  if (!BO_TU[st[khoa]]) st[khoa] = Object.keys(BO_TU)[0];
  const boTu = () => BO_TU[st[khoa]].g;
  const bat = s => !!q(s) && q(s).classList.contains('active');
  let xaoTron = null;   // null = thứ tự gốc; ngược lại: [nhóm][chỉ số đã xáo]
  const box = q('.vocab-box');

  function render() {
    const hideMean = bat('.v-hide-mean'), hidePy = bat('.v-hide-py');
    if (go) q('.v-autosay').textContent = 'Tự đọc khi đúng: ' + (st.autosay ? 'Bật' : 'Tắt');
    q('.v-set').value = st[khoa];
    q('.v-lede').innerHTML = BO_TU[st[khoa]].lede;
    let stt = 0;
    box.innerHTML = boTu().map(([nhom, list], gi) => {
      const thuTu = xaoTron ? xaoTron[gi] : list.map((_, i) => i);
      const head = go
        ? '<th class="num">#</th><th>Nghĩa</th><th>Gõ chữ Hán / pinyin</th><th class="ex">Ví dụ trong phiếu</th><th class="sp"></th>'
        : '<th class="num">#</th><th>Chữ Hán</th><th>Pinyin</th><th>Nghĩa</th><th class="ex">Ví dụ trong phiếu</th><th class="sp"></th>';
      const rows = thuTu.map(i => {
        const [h, p, t, m, ex, exVi] = list[i];
        const rieng = ex ? { zh: ex, vi: exVi } : null;
        stt++;
        const kq = st.kq[h];
        const cls = kq ? (kq.ok ? 'ok' : 'bad') : '';
        const key = boDau(`${h} ${p} ${m} ${t}`) + ' ' + normPy(p);
        const nghia = `${hideMean ? blank(esc(m)) : esc(m)}<span class="wt">${esc(t)}</span>`;
        const cells = go
          ? `<td class="mean">${esc(m)}<span class="wt">${esc(t)}</span></td>
             <td><div class="gocell"><input class="go" lang="zh-CN" autocomplete="off" spellcheck="false" data-h="${esc(h)}" data-p="${esc(p)}"
                   value="${kq ? esc(kq.v) : ''}" placeholder="chữ Hán / pinyin" aria-label="Gõ chữ Hán cho: ${esc(m)}">
                 <span class="mark ${cls}">${kq ? (kq.ok ? (kq.py ? '✓ PINYIN' : '✓') : '✗') : ''}</span>
                 ${blank(`${zh(h)} ${py(p)}`)}</div></td>
             <td class="ex">${viDuHtml(h, true, rieng)}</td>`
          : `<td class="hz" title="${esc(meoTip(h))}">${zh(h)}</td><td class="pyc">${hidePy ? blank(py(p)) : py(p)}</td>
             <td class="mean">${nghia}</td><td class="ex">${viDuHtml(h, false, rieng)}</td>`;
        return `<tr class="${cls}" data-h="${esc(h)}" data-k="${esc(key)}"><td class="num">${stt}</td>${cells}<td class="sp">${say(h)}</td></tr>`;
      }).join('');
      return `<h3 data-g="${gi}">${esc(nhom)} <span class="py">(${list.length})</span></h3>
        <div class="table-wrap" data-g="${gi}"><table class="vocab"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    }).join('');
    loc();
    thongKe();
    wireSay();
  }

  function loc() {
    const raw = q('.v-search').value.trim(), qq = boDau(raw), qp = normPy(raw);
    const g = q('.v-group').value, weak = bat('.v-weak');
    box.querySelectorAll('.table-wrap').forEach(wrap => {
      let shown = 0;
      const dungNhom = g === '' || wrap.dataset.g === g;
      wrap.querySelectorAll('tbody tr').forEach(tr => {
        const h = tr.dataset.h;
        const ok = dungNhom && (!raw || tr.dataset.k.includes(qq) || (qp && tr.dataset.k.includes(qp)) || h.includes(raw))
                   && !(weak && st.kq[h] && st.kq[h].ok);
        tr.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      wrap.style.display = shown ? '' : 'none';
      wrap.previousElementSibling.style.display = shown ? '' : 'none';
    });
  }

  function thongKe() {
    const ds = boTu().flatMap(g => g[1].map(w => w[0])), n = ds.length;
    const vals = ds.map(h => st.kq[h]).filter(Boolean);
    const dung = vals.filter(k => k.ok).length, sai = vals.length - dung;
    q('.v-stat').innerHTML = `<span><b>${n}</b> từ</span><span>Đã gõ <b>${vals.length}</b></span>
      <span>Đúng <b>${dung}</b></span><span class="bad">Sai <b class="bad">${sai}</b></span>
      <span>Đã thuộc <b>${Math.round(100 * dung / n)}%</b></span><span class="bar"><i style="width:${100 * dung / n}%"></i></span>`;
  }
  function napNhom() {
    q('.v-group').innerHTML = `<option value="">Tất cả chủ đề</option>` +
      boTu().map((g, i) => `<option value="${i}">${esc(g[0])} (${g[1].length})</option>`).join('');
  }
  // Bảng xem: tô lại một hàng khi kết quả gõ của từ đó đổi
  function danhDau(h) {
    if (go) return;
    const kq = st.kq[h];
    box.querySelectorAll(`tr[data-h="${CSS.escape(h)}"]`).forEach(tr => { tr.className = kq ? (kq.ok ? 'ok' : 'bad') : ''; });
  }

  q('.v-set').addEventListener('change', e => {
    st[khoa] = e.target.value; luu();
    xaoTron = null; q('.v-shuffle').classList.remove('active');
    napNhom(); render();
  });
  q('.v-search').addEventListener('input', loc);
  q('.v-group').addEventListener('change', loc);
  ['.v-hide-mean', '.v-hide-py'].forEach(s => q(s) && q(s).addEventListener('click', e => { e.currentTarget.classList.toggle('active'); render(); }));
  q('.v-weak').addEventListener('click', e => { e.currentTarget.classList.toggle('active'); loc(); });
  q('.v-shuffle').addEventListener('click', e => {
    const on = e.currentTarget.classList.toggle('active');
    xaoTron = on ? boTu().map(g => g[1].map((_, i) => i).sort(() => Math.random() - .5)) : null;
    render();
  });
  if (go) {
    q('.v-autosay').addEventListener('click', () => { st.autosay = !st.autosay; luu(); render(); });
    q('.v-reset').addEventListener('click', () => {
      if (!confirm('Xoá toàn bộ kết quả luyện gõ đã lưu trên máy này?')) return;
      st.kq = {}; luu(); BANG.forEach(b => b.render());
    });
    box.addEventListener('input', e => { if (e.target.matches('input.go') && !e.isComposing) cham(e.target, false); });
    box.addEventListener('compositionend', e => { if (e.target.matches('input.go')) cham(e.target, false); });
    box.addEventListener('change', e => { if (e.target.matches('input.go')) cham(e.target, true); });
    box.addEventListener('keydown', e => {
      if (!e.target.matches('input.go') || e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      cham(e.target, true);
      const all = [...box.querySelectorAll('input.go')].filter(x => x.offsetParent);
      const next = all[all.indexOf(e.target) + 1];
      if (next) next.focus();
    });
  }
  napNhom();
  render();
  return { render, thongKe, danhDau };
}

// Chấm một ô gõ. cuoi = true khi bấm Enter hoặc rời ô (lúc đó chấm cả pinyin).
function cham(inp, cuoi) {
  const h = inp.dataset.h, p = inp.dataset.p, v = inp.value.trim();
  const tr = inp.closest('tr'), mark = tr.querySelector('.mark');
  const xong = () => { luu(); BANG.forEach(b => { b.thongKe(); b.danhDau(h); }); };
  if (!v) { delete st.kq[h]; tr.className = ''; mark.className = 'mark'; mark.textContent = ''; xong(); return; }
  const coHan = /[\u3400-\u9fff]/.test(v);
  if (!cuoi && !(coHan && [...v.replace(/[\s，。,.？?！!]/g, '')].length >= [...h].length)) return;   // chờ gõ đủ chữ
  const truoc = st.kq[h];
  const ok = coHan ? v.replace(/[\s，。,.？?！!]/g, '') === h : normPy(v) === normPy(p);
  st.kq[h] = { v, ok, py: !coHan };
  tr.className = ok ? 'ok' : 'bad';
  mark.className = 'mark ' + (ok ? 'ok' : 'bad');
  mark.textContent = ok ? (coHan ? '✓' : '✓ PINYIN') : '✗';
  xong();
  if (ok && st.autosay && !(truoc && truoc.ok && truoc.v === v)) docTo(h);
}

/* =========================================================================
   MẸO NHỚ CHỮ HÁN: thẻ theo nhóm của HSK Sheet, chữ nào gặp trước đứng trước
   ========================================================================= */
const TU_CO_CHU = {};   // chữ → các từ (của cả hai bộ) có chứa chữ đó
Object.values(BO_TU).forEach(b => b.g.forEach(([, list]) => list.forEach(([h, , , m]) => [...h].forEach(c => {
  const ds = TU_CO_CHU[c] || (TU_CO_CHU[c] = []);
  if (!ds.some(x => x[0] === h)) ds.push([h, m]);
}))));
const NHOM_CHU = [];
const daXep = new Set();
LEVEL.meoNhom.forEach(([nhom, rows]) => {
  const chu = [];
  rows.forEach(r => [...r[0]].forEach(c => { if (LEVEL.meo[c] && !daXep.has(c)) { daXep.add(c); chu.push(c); } }));
  if (chu.length) NHOM_CHU.push([nhom, chu]);
});

function renderMeo() {
  const che = $('#m-hide').classList.contains('active');
  $('#meo-list').innerHTML = NHOM_CHU.map(([nhom, chu], gi) => `<h3 class="meo-grp" data-g="${gi}">${esc(nhom)} <span class="py">(${chu.length})</span></h3>
    <div class="meo-grid" data-g="${gi}">${chu.map(c => {
      const [p, hv, phan, chuyen] = LEVEL.meo[c];
      const tu = TU_CO_CHU[c] || [];
      const nho = !!st.nho[c];
      const key = boDau(`${c} ${p} ${hv} ${tu.map(t => t[0] + ' ' + t[1]).join(' ')}`) + ' ' + normPy(p);
      const noiDung = `<div class="parts">${esc(phan)}</div><p class="story">${esc(chuyen)}</p>`;
      return `<div class="meo${nho ? ' nho' : ''}" data-c="${c}" data-k="${esc(key)}">
        <div class="mhead"><span class="big" lang="zh-CN">${c}</span>
          <div><div class="py">${esc(p)}</div><div class="hv">${esc(hv)}</div></div>
          ${say(c)}<button class="btn mk${nho ? ' active' : ''}" type="button">${nho ? '✓ Đã nhớ' : 'Nhớ rồi'}</button></div>
        ${che ? blank(noiDung, 'line block') : noiDung}
        <div class="words">${tu.slice(0, 5).map(([h, m]) => `${zh(h)} ${esc(m.split(/[;,(]/)[0].trim())}`).join(' · ')}</div>
      </div>`;
    }).join('')}</div>`).join('');
  filterMeo();
  wireSay();
}
function filterMeo() {
  const raw = $('#m-search').value.trim(), q = boDau(raw), qp = normPy(raw);
  const weak = $('#m-weak').classList.contains('active');
  document.querySelectorAll('#meo-list .meo-grid').forEach(grid => {
    let shown = 0;
    grid.querySelectorAll('.meo').forEach(card => {
      const c = card.dataset.c;
      const ok = (!raw || card.dataset.k.includes(q) || (qp && card.dataset.k.includes(qp)) || raw.includes(c)) && !(weak && st.nho[c]);
      card.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    grid.style.display = shown ? '' : 'none';
    grid.previousElementSibling.style.display = shown ? '' : 'none';
  });
  const tong = Object.keys(LEVEL.meo).length, nho = Object.keys(LEVEL.meo).filter(c => st.nho[c]).length;
  $('#m-stat').innerHTML = `<span><b>${tong}</b> chữ</span><span>Đã nhớ <b>${nho}</b></span>
    <span>Còn <b>${tong - nho}</b></span><span class="bar"><i style="width:${100 * nho / tong}%"></i></span>`;
}
$('#meo-list').addEventListener('click', e => {
  const b = e.target.closest('.mk');
  if (!b) return;
  const card = b.closest('.meo'), c = card.dataset.c;
  if (st.nho[c]) delete st.nho[c]; else st.nho[c] = 1;
  luu();
  card.classList.toggle('nho', !!st.nho[c]);
  b.classList.toggle('active', !!st.nho[c]);
  b.textContent = st.nho[c] ? '✓ Đã nhớ' : 'Nhớ rồi';
  filterMeo();
});
$('#m-search').addEventListener('input', filterMeo);
$('#m-hide').addEventListener('click', e => { e.currentTarget.classList.toggle('active'); renderMeo(); });
$('#m-weak').addEventListener('click', e => { e.currentTarget.classList.toggle('active'); filterMeo(); });
$('#m-reset').addEventListener('click', () => {
  if (!confirm('Bỏ đánh dấu "đã nhớ" của tất cả chữ Hán trên máy này?')) return;
  st.nho = {}; luu(); renderMeo();
});

/* ---- ô trống ---- */
function updateMeter() {
  const all = [...document.querySelectorAll('main section[id^="b"] .blank')];   // chỉ tính ô của 9 bài, không tính bảng từ mới
  const on = all.filter(b => b.classList.contains('on')).length;
  $('#m-text').textContent = `Đã mở ${on}/${all.length} đáp án`;
  $('#m-bar').style.width = all.length ? (100 * on / all.length) + '%' : '0';
}
document.addEventListener('keydown', e => {
  const b = e.target.closest && e.target.closest('.blank');
  if (b && e.target === b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.click(); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('.blank');
  if (!b || e.target.closest('.say')) return;
  b.classList.toggle('on');
  b.setAttribute('aria-expanded', b.classList.contains('on'));
  // b4 (Bài 5): tô từ đã dùng trong khung
  if (b.classList.contains('b4')) markBank();
  // b3 (Bài 4): hiện đáp án thì tô luôn phương án đúng
  const mcq = b.closest('.mcq');
  if (mcq) mcq.querySelectorAll('.opt').forEach(o => o.classList.toggle('right', b.classList.contains('on') && o.classList.contains('key')));
  updateMeter();
});
function markBank() {
  const used = [...document.querySelectorAll('.blank.b4.on')].map(b => b.textContent.trim());
  document.querySelectorAll('#b4 .bank .chip').forEach(c => c.classList.toggle('used', used.includes(c.dataset.w)));
}

/* ---- b3 (Bài 4): bấm phương án ---- */
document.querySelectorAll('.mcq').forEach(m => m.addEventListener('click', e => {
  const o = e.target.closest('.opt');
  if (!o) return;
  const key = +m.dataset.key;
  m.querySelectorAll('.opt').forEach(x => x.classList.remove('right', 'wrong'));
  if (+o.dataset.j === key) o.classList.add('right'); else o.classList.add('wrong');
  if (+o.dataset.j !== key) return;
  m.querySelector('.blank').classList.add('on');
  updateMeter();
}));

/* ---- b9 (Bài 10): đếm chữ Hán và từ bắt buộc ---- */
document.querySelectorAll('.write').forEach(w => {
  const ta = w.querySelector('textarea'), bs = w.querySelectorAll('.count b');
  const min = +w.dataset.min, max = +w.dataset.max;
  ta.addEventListener('input', () => {
    const n = (ta.value.match(/[\u3400-\u9fff]/g) || []).length;
    bs[0].textContent = n;
    bs[0].style.color = n >= min && n <= max ? '#fff' : n > max ? 'var(--danger-text)' : '';
    let used = 0;
    w.querySelectorAll('.chip').forEach(c => { const u = ta.value.includes(c.dataset.w); c.classList.toggle('used', u); used += u; });
    bs[1].textContent = used;
  });
});

/* ---- nghe đọc (Web Speech, giọng zh-CN nếu máy có) ---- */
let zhVoice = null;
function pickVoice() {
  const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  zhVoice = vs.find(v => /^zh(-|_)CN/i.test(v.lang)) || vs.find(v => /^zh/i.test(v.lang)) || null;
  document.querySelectorAll('.say').forEach(b => { b.disabled = !zhVoice; b.title = zhVoice ? 'Nghe đọc' : 'Máy chưa có giọng đọc tiếng Trung'; });
}
function docTo(text) {
  if (!zhVoice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = zhVoice; u.lang = zhVoice.lang; u.rate = .8;
  speechSynthesis.speak(u);
}
function wireSay() {
  document.querySelectorAll('.say').forEach(b => {
    if (b.dataset.wired) return;
    b.dataset.wired = 1;
    b.disabled = !zhVoice;
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (!zhVoice) return;
      docTo(b.dataset.say);
    });
  });
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

/* ---- công cụ ---- */
$('#b-show').onclick = () => { document.querySelectorAll('main .blank').forEach(b => b.classList.add('on'));
  document.querySelectorAll('.mcq .opt.key').forEach(o => o.classList.add('right')); markBank(); updateMeter(); };
$('#b-hide').onclick = () => { document.querySelectorAll('main .blank').forEach(b => b.classList.remove('on'));
  document.querySelectorAll('.mcq .opt').forEach(o => o.classList.remove('right', 'wrong')); markBank(); updateMeter(); };

/* ---- mục lục hai cấp (Lý thuyết · Luyện tập) + đánh dấu mục đang đọc ---- */
const secs = [...document.querySelectorAll('main section[id]')];
const tocItem = s => {
  const n = s.querySelectorAll('.blank').length;
  const go = s.id === 'luyen-go', bai = go || /^b\d/.test(s.id);
  const no = bai ? `Bài ${SO_BAI(s.id)}. ` : '';
  const dem = go ? demTu(Object.values(BO_TU)[0].g) : n;   // Luyện gõ: số từ mới của cấp; bài khác: số ô trống
  return `<li><a href="#${s.id}">${no}${esc(s.dataset.title)}${bai ? `<small>${dem}</small>` : ''}</a></li>`;
};
const moc = $('#luyen-tap');
const secLT = secs.filter(s => moc && (s.compareDocumentPosition(moc) & Node.DOCUMENT_POSITION_FOLLOWING)), secLuyen = secs.filter(s => !secLT.includes(s));
$('#toc').innerHTML =
  (secLT.length ? `<a class="toc-h" href="#${secLT[0].id}">Lý thuyết</a><ol>${secLT.map(tocItem).join('')}</ol>` : '') +
  `<a class="toc-h" href="#luyen-tap">Luyện tập</a><ol>${secLuyen.map(tocItem).join('')}</ol>`;
const links = [...document.querySelectorAll('#toc a')];
const io = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); });
}, { rootMargin: '-10% 0px -75% 0px' });
secs.forEach(s => io.observe(s));

$('#f-count').textContent = B3.length + B2.length + B1.a.length + B4.length + B5.length + B6.length + B7.length + B8.length + B9.length;
if (LEVEL.facts) LEVEL.facts();
BANG.push(taoBangTu($('#tu-moi'), false), taoBangTu($('#luyen-go'), true));
renderMeo();
wireSay();
updateMeter();
