#!/usr/bin/env python3
"""Gera os lotes SQL de referências cruzadas a partir do dataset
OpenBible.info (Bible Cross References, CC BY 4.0).

Fonte: https://www.openbible.info/labs/cross-references/
Download: https://a.openbible.info/data/cross-references.zip
Arquivo interno: cross_references.txt
  (cabeçalho "#www.openbible.info CC-BY 2026-12-07" na cópia usada;
   sha256 do .txt: c197915cdf9bed531d84ea602fce46ff7c1ac7cb01155b0ec701d26fb15636dc)

Uso:
  python3 generate_cross_references.py [caminho/cross_references.txt]

Saída: data/xref_lote_01.sql … xref_lote_18.sql
  - 20.000 referências por lote (último menor), ordenadas por livro/
    capítulo/versículo de origem e votos desc — a importação parcial
    já deixa livros inteiros prontos, na ordem da Bíblia.
  - Cada arquivo fica abaixo de ~600 KB: menor que os lotes do
    interlinear (~620–870 KB) que já rodaram no SQL Editor pelo
    celular. Um INSERT por arquivo, ON CONFLICT DO NOTHING
    (idempotente: rodar 2x não duplica nem quebra).
  - Livros gravados como book_order (1–66) de dalet_books.
"""
import re
import sys
from pathlib import Path

# OSIS (OpenBible) -> (book_order, dalet_id, nome PT) — conferido contra
# dalet_books (migration 001) / src/dalet/data/biblicalBooks.ts.
BOOKS = {
    "Gen": (1, "gen", "Gênesis"), "Exod": (2, "exo", "Êxodo"),
    "Lev": (3, "lev", "Levítico"), "Num": (4, "num", "Números"),
    "Deut": (5, "deu", "Deuteronômio"), "Josh": (6, "jos", "Josué"),
    "Judg": (7, "jui", "Juízes"), "Ruth": (8, "rut", "Rute"),
    "1Sam": (9, "1sa", "1 Samuel"), "2Sam": (10, "2sa", "2 Samuel"),
    "1Kgs": (11, "1re", "1 Reis"), "2Kgs": (12, "2re", "2 Reis"),
    "1Chr": (13, "1cr", "1 Crônicas"), "2Chr": (14, "2cr", "2 Crônicas"),
    "Ezra": (15, "esd", "Esdras"), "Neh": (16, "nee", "Neemias"),
    "Esth": (17, "est", "Ester"), "Job": (18, "jo", "Jó"),
    "Ps": (19, "sal", "Salmos"), "Prov": (20, "pro", "Provérbios"),
    "Eccl": (21, "ecl", "Eclesiastes"), "Song": (22, "can", "Cantares"),
    "Isa": (23, "isa", "Isaías"), "Jer": (24, "jer", "Jeremias"),
    "Lam": (25, "lam", "Lamentações"), "Ezek": (26, "eze", "Ezequiel"),
    "Dan": (27, "dan", "Daniel"), "Hos": (28, "ose", "Oséias"),
    "Joel": (29, "joe", "Joel"), "Amos": (30, "amo", "Amós"),
    "Obad": (31, "oba", "Obadias"), "Jonah": (32, "jon", "Jonas"),
    "Mic": (33, "miq", "Miquéias"), "Nah": (34, "nau", "Naum"),
    "Hab": (35, "hab", "Habacuque"), "Zeph": (36, "sof", "Sofonias"),
    "Hag": (37, "age", "Ageu"), "Zech": (38, "zac", "Zacarias"),
    "Mal": (39, "mal", "Malaquias"), "Matt": (40, "mat", "Mateus"),
    "Mark": (41, "mar", "Marcos"), "Luke": (42, "luc", "Lucas"),
    "John": (43, "joa", "João"), "Acts": (44, "ato", "Atos"),
    "Rom": (45, "rom", "Romanos"), "1Cor": (46, "1co", "1 Coríntios"),
    "2Cor": (47, "2co", "2 Coríntios"), "Gal": (48, "gal", "Gálatas"),
    "Eph": (49, "efe", "Efésios"), "Phil": (50, "fil", "Filipenses"),
    "Col": (51, "col", "Colossenses"),
    "1Thess": (52, "1te", "1 Tessalonicenses"),
    "2Thess": (53, "2te", "2 Tessalonicenses"),
    "1Tim": (54, "1ti", "1 Timóteo"), "2Tim": (55, "2ti", "2 Timóteo"),
    "Titus": (56, "tit", "Tito"), "Phlm": (57, "flm", "Filemom"),
    "Heb": (58, "heb", "Hebreus"), "Jas": (59, "tia", "Tiago"),
    "1Pet": (60, "1pe", "1 Pedro"), "2Pet": (61, "2pe", "2 Pedro"),
    "1John": (62, "1jo", "1 João"), "2John": (63, "2jo", "2 João"),
    "3John": (64, "3jo", "3 João"), "Jude": (65, "jud", "Judas"),
    "Rev": (66, "apo", "Apocalipse"),
}

REF = re.compile(
    r"^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)"
    r"(?:-([1-3]?[A-Za-z]+)\.(\d+)\.(\d+))?$"
)
BATCH_SIZE = 20_000


def parse_ref(text):
    m = REF.match(text)
    if not m:
        raise ValueError(f"referência não reconhecida: {text!r}")
    book, chapter, verse = m.group(1), int(m.group(2)), int(m.group(3))
    if book not in BOOKS:
        raise ValueError(f"livro fora do cânon de 66: {book!r}")
    end_book = m.group(4) or book
    end_chapter = int(m.group(5)) if m.group(5) else chapter
    end_verse = int(m.group(6)) if m.group(6) else verse
    if end_book not in BOOKS:
        raise ValueError(f"livro de destino fora do cânon: {end_book!r}")
    return book, chapter, verse, end_book, end_chapter, end_verse


def main():
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("cross_references.txt")
    lines = src.read_text(encoding="utf-8").splitlines()
    header = lines[0]
    assert "openbible" in header.lower() and "CC-BY" in header, header

    rows = []
    seen = set()
    for line in lines[1:]:
        if not line.strip():
            continue
        from_text, to_text, votes_text = line.split("\t")
        fb, fc, fv, _, _, _ = parse_ref(from_text)
        tb, tc, tv, teb, tec, tev = parse_ref(to_text)
        row = (
            BOOKS[fb][0], fc, fv,
            BOOKS[tb][0], tc, tv,
            BOOKS[teb][0], tec, tev,
            int(votes_text),
        )
        key = row[:9]
        assert key not in seen, f"duplicada: {line}"
        seen.add(key)
        rows.append((row, from_text, to_text))

    # Ordem da Bíblia na origem; dentro do versículo, mais votadas antes.
    rows.sort(key=lambda r: (r[0][0], r[0][1], r[0][2], -r[0][9],
                             r[0][3], r[0][4], r[0][5]))
    total = len(rows)
    out_dir = Path(__file__).resolve().parent / "data"
    out_dir.mkdir(exist_ok=True)

    batches = [rows[i:i + BATCH_SIZE]
               for i in range(0, total, BATCH_SIZE)]
    cumulative = 0
    for idx, batch in enumerate(batches, start=1):
        cumulative += len(batch)
        first, last = batch[0], batch[-1]
        values = ",\n".join(
            "(" + ",".join(str(n) for n in row) + ")" for row, _, _ in batch
        )
        sql = f"""-- ============================================================================
-- xref_lote_{idx:02d}.sql — referências cruzadas, lote {idx} de {len(batches)}
-- Fonte: OpenBible.info Bible Cross References (CC BY 4.0)
--   https://www.openbible.info/labs/cross-references/
-- {len(batch)} referências: {first[1]} → {first[2]} até {last[1]} → {last[2]}
-- (ordenadas por livro/capítulo/versículo de origem, votos desc).
-- Pré-requisito: migration 008 aplicada e lotes anteriores rodados.
-- Idempotente (ON CONFLICT DO NOTHING): rodar 2x não duplica.
-- Depois de rodar, o total esperado é {cumulative}:
--   select count(*) from public.dalet_cross_references; -- {cumulative}
-- Fronteira (última referência do lote, tem que existir):
--   select count(*) from public.dalet_cross_references
--   where (from_book_order, from_chapter, from_verse,
--          to_book_order, to_chapter, to_verse_start)
--       = ({last[0][0]}, {last[0][1]}, {last[0][2]}, {last[0][3]}, {last[0][4]}, {last[0][5]}); -- 1
-- ============================================================================
begin;
insert into public.dalet_cross_references (
  from_book_order, from_chapter, from_verse,
  to_book_order, to_chapter, to_verse_start,
  to_book_end_order, to_chapter_end, to_verse_end, votes
) values
{values}
on conflict do nothing;
commit;

select count(*) as total_referencias_cruzadas
from public.dalet_cross_references;
"""
        path = out_dir / f"xref_lote_{idx:02d}.sql"
        path.write_text(sql, encoding="utf-8")
        print(f"lote {idx:02d}: {len(batch)} refs, acumulado {cumulative}, "
              f"{path.stat().st_size // 1024} KB, "
              f"{first[1]} .. {last[1]}")
    print(f"TOTAL: {total} referências em {len(batches)} lotes")


if __name__ == "__main__":
    main()
