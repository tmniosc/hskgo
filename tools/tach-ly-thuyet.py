"""Tách kho câu của xuexi_hanyu (hanyu/data.json) thành phần lý thuyết cho từng trang cấp.

    python tools/tach-ly-thuyet.py <đường dẫn tới data.json>

Mỗi nhóm trong data.json có cấp ("HSK1", "HSK2–4", "HSK1–3"…). Nhóm được đặt vào trang
của cấp thấp nhất nó ghi (HSK2–4 → trang HSK 2). Ghi ra src/data/lythuyet-hskN.js:

    const LY_THUYET = {cap, groups, sents, dict}

  groups  [{id, kind: lesson|practice|verbs|speak, no, title, sub, level, words}]
  sents   [{g, sub, spk, py, vi, gen?, t: [[chữ, pinyin từng âm tiết, đậm 0/1, loại h|x|p]]}]
  dict    {từ: {py, vi, n?, l?, pos?, ps}} chỉ những từ các câu và nhóm của cấp này dùng

Giữ nguyên mọi trường của bản gốc, chỉ bỏ id câu và cờ ok (trang không dùng).
"""
import json
import re
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "src" / "data"


def cap_of(level):
    m = re.search(r"\d", level or "")
    return int(m.group()) if m else 1


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    d = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    by_cap = {}
    for g in d["groups"]:
        by_cap.setdefault(cap_of(g.get("level")), []).append(g)
    # Từ có trong từ điển mà không câu, không nhóm nào dùng: để ở cấp thấp nhất cho khỏi mất.
    used = {t[0] for s in d["sents"] for t in s["t"] if t[3] != "p"} | {w for g in d["groups"] for w in g.get("words", [])}
    le = {w for w in d["dict"] if w not in used}
    for cap, groups in sorted(by_cap.items()):
        ids = {g["id"] for g in groups}
        sents = []
        for s in d["sents"]:
            if s["g"] not in ids:
                continue
            row = {k: s[k] for k in ("g", "sub", "spk", "py", "vi") if k in s}
            if s.get("gen"):
                row["gen"] = True
            row["t"] = s["t"]
            sents.append(row)
        words = {t[0] for s in sents for t in s["t"] if t[3] != "p"}
        words |= {w for g in groups for w in g.get("words", [])}
        if cap == min(by_cap):
            words |= le
        dic ={w: v for w, v in d["dict"].items() if w in words}
        data = {"cap": cap, "groups": groups, "sents": sents, "dict": dic}
        body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
        path = OUT / f"lythuyet-hsk{cap}.js"
        path.write_text(
            f"/* Lý thuyết HSK {cap}: nhóm, câu và từ điển tách từ kho câu xuexi_hanyu (tools/tach-ly-thuyet.py). */\n"
            f"const LY_THUYET = {body};\n",
            encoding="utf-8", newline="\n")
        kinds = {}
        for g in groups:
            kinds[g["kind"]] = kinds.get(g["kind"], 0) + 1
        print(f"{path.name}: {len(groups)} nhóm {kinds}, {len(sents)} câu, {len(dic)} từ, {len(body) // 1024} KB")


if __name__ == "__main__":
    main()
