#!/usr/bin/env python3
# ============================================================================
# Dalet Estudos — import_interlinear.py (Fase 2)
# Gera o interlinear completo da Bíblia (MorphHB + MorphGNT) para a tabela
# public.interlinear_words, em lotes SQL para o SQL Editor do Supabase.
# ----------------------------------------------------------------------------
# FONTES (todas abertas; nenhuma chave, nenhum dado inventado):
#   AT — MorphHB / Open Scriptures Hebrew Bible (OSHB):
#     github.com/openscriptures/morphhb (texto WLC, domínio público;
#     lema + morfologia CC BY 4.0). 39 arquivos XML em wlc/ + VerseMap.xml.
#   NT — MorphGNT / SBLGNT:
#     github.com/morphgnt/sblgnt (texto SBLGNT CC BY 4.0; morfologia
#     CC BY-SA 3.0). 27 arquivos *-morphgnt.txt, uma palavra por linha.
#   Strong — Open Scriptures Strong's (github.com/openscriptures/strongs):
#     usado SÓ para resolver número Strong grego por lema, para o glossário
#     curto (kjv_def), a pronúncia hebraica e o lema hebraico. Mesma fonte
#     da Fase 1 (14.197 verbetes já importados no Supabase do usuário).
#
# O QUE O SCRIPT FAZ (por padrão, sem tocar em nenhum banco):
#   1. Baixa as fontes (ou usa --sources com cópias já baixadas).
#   2. Parseia MorphHB (XML) e MorphGNT (TXT), remapeia os versículos
#      hebraicos WLC -> versificação KJV/ARC via VerseMap.xml (1.971
#      remaps "full"; os 7 "partial" ficam com a numeração WLC e são
#      listados no relatório).
#   3. Resolve o Strong de cada token:
#        hebraico: 1º segmento numérico do lema OSHB (ex.: "c/853" -> H0853);
#                   5.977 tokens são só morfemas funcionais (preposição +
#                   sufixo pronominal etc.) e ficam com strong_number NULL.
#        grego:    lema MorphGNT -> Strong (match exato, depois normalizado,
#                   depois tabela de aliases verificados). ~98% resolvido.
#   4. Gera transliteração por regra (SBL simplificada, marcada como gerada
#      e não revisada) e original_unpointed. NÃO inventa tradução PT por
#      palavra: portuguese_text fica NULL (Fase 2b).
#   5. Valida tudo (contagens por livro/testamento, Strong válidos contra
#      strong_entries, referências dentro do cânone de dalet_books,
#      token_order contínuo por versículo, sem duplicatas) e TRAVA se
#      houver Strong inválido ou referência fora do cânone.
#   6. Gera data/interlinear_part_*.sql (lotes de 10.000 tokens, INSERT ...
#      ON CONFLICT DO NOTHING — seguro rodar 2x), amostras
#      data/sample_genesis_1.sql e data/sample_john_1.sql, e
#      data/interlinear_import_report.json com contagens e hashes.
#
# MODO DIRETO (opcional, só com service_role — NUNCA com anon key):
#   SUPABASE_URL=https://<ref>.supabase.co \
#   SUPABASE_SERVICE_ROLE_KEY=<service_role> \
#     python3 import_interlinear.py --direct
#   O script recusa anon key (decodifica o `role` do JWT e aborta se não
#   for service_role) e nunca imprime a chave.
#
# USO:
#   python3 import_interlinear.py [--sources DIR] [--out DIR]
#     [--batch-size N] [--force] [--direct]
# Requer Python 3.10+ (só biblioteca padrão). Geração completa leva
# ~1-3 minutos numa máquina comum.
# ============================================================================
import collections
import hashlib
import json
import os
import re
import subprocess
import sys
import unicodedata
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))  # .../phase2-interlinear
DEFAULT_SOURCES = "/tmp/dalet-phase2-sources"
DEFAULT_OUT = os.path.join(SCRIPT_DIR, "data")
BATCH_DEFAULT = 10000

URLS = {
    "morphhb_git": "https://github.com/openscriptures/morphhb.git",
    "sblgnt_git": "https://github.com/morphgnt/sblgnt.git",
    "strong_greek": "https://raw.githubusercontent.com/openscriptures/strongs/master/greek/strongs-greek-dictionary.js",
    "strong_hebrew": "https://raw.githubusercontent.com/openscriptures/strongs/master/hebrew/strongs-hebrew-dictionary.js",
}

# --- Catálogo de livros (ids de dalet_books, migration 001) ------------------
# (id, testamento, capítulos) — copiado de 001_strong_base.sql.
DALET_BOOKS = [
    ("gen", "AT", 50), ("exo", "AT", 40), ("lev", "AT", 27), ("num", "AT", 36),
    ("deu", "AT", 34), ("jos", "AT", 24), ("jui", "AT", 21), ("rut", "AT", 4),
    ("1sa", "AT", 31), ("2sa", "AT", 24), ("1re", "AT", 22), ("2re", "AT", 25),
    ("1cr", "AT", 29), ("2cr", "AT", 36), ("esd", "AT", 10), ("nee", "AT", 13),
    ("est", "AT", 10), ("jo", "AT", 42), ("sal", "AT", 150), ("pro", "AT", 31),
    ("ecl", "AT", 12), ("can", "AT", 8), ("isa", "AT", 66), ("jer", "AT", 52),
    ("lam", "AT", 5), ("eze", "AT", 48), ("dan", "AT", 12), ("ose", "AT", 14),
    ("joe", "AT", 3), ("amo", "AT", 9), ("oba", "AT", 1), ("jon", "AT", 4),
    ("miq", "AT", 7), ("nau", "AT", 3), ("hab", "AT", 3), ("sof", "AT", 3),
    ("age", "AT", 2), ("zac", "AT", 14), ("mal", "AT", 4),
    ("mat", "NT", 28), ("mar", "NT", 16), ("luc", "NT", 24), ("joa", "NT", 21),
    ("ato", "NT", 28), ("rom", "NT", 16), ("1co", "NT", 16), ("2co", "NT", 13),
    ("gal", "NT", 6), ("efe", "NT", 6), ("fil", "NT", 4), ("col", "NT", 4),
    ("1te", "NT", 5), ("2te", "NT", 3), ("1ti", "NT", 6), ("2ti", "NT", 4),
    ("tit", "NT", 3), ("flm", "NT", 1), ("heb", "NT", 13), ("tia", "NT", 5),
    ("1pe", "NT", 5), ("2pe", "NT", 3), ("1jo", "NT", 5), ("2jo", "NT", 1),
    ("3jo", "NT", 1), ("jud", "NT", 1), ("apo", "NT", 22),
]
BOOK_CHAPTERS = {b: c for b, _, c in DALET_BOOKS}
BOOK_TESTAMENT = {b: t for b, t, _ in DALET_BOOKS}
BOOK_ORDER = {b: i + 1 for i, (b, _, _) in enumerate(DALET_BOOKS)}

# MorphHB: nome do arquivo XML -> id dalet_books.
OSIS2DALET = {
    "Gen": "gen", "Exod": "exo", "Lev": "lev", "Num": "num", "Deut": "deu",
    "Josh": "jos", "Judg": "jui", "Ruth": "rut", "1Sam": "1sa", "2Sam": "2sa",
    "1Kgs": "1re", "2Kgs": "2re", "1Chr": "1cr", "2Chr": "2cr", "Ezra": "esd",
    "Neh": "nee", "Esth": "est", "Job": "jo", "Ps": "sal", "Prov": "pro",
    "Eccl": "ecl", "Song": "can", "Isa": "isa", "Jer": "jer", "Lam": "lam",
    "Ezek": "eze", "Dan": "dan", "Hos": "ose", "Joel": "joe", "Amos": "amo",
    "Obad": "oba", "Jonah": "jon", "Mic": "miq", "Nah": "nau", "Hab": "hab",
    "Zeph": "sof", "Hag": "age", "Zech": "zac", "Mal": "mal",
}
# MorphGNT: nº do livro no ref (BBCCVV) -> id dalet_books.
GNT2DALET = {
    1: "mat", 2: "mar", 3: "luc", 4: "joa", 5: "ato", 6: "rom", 7: "1co",
    8: "2co", 9: "gal", 10: "efe", 11: "fil", 12: "col", 13: "1te",
    14: "2te", 15: "1ti", 16: "2ti", 17: "tit", 18: "flm", 19: "heb",
    20: "tia", 21: "1pe", 22: "2pe", 23: "1jo", 24: "2jo", 25: "3jo",
    26: "jud", 27: "apo",
}

SOURCE_AT = "MorphHB (OSHB/WLC) — CC BY 4.0"
SOURCE_NT = "MorphGNT (SBLGNT CC BY 4.0; morfologia CC BY-SA 3.0)"

# --- Aliases grego verificados (lema MorphGNT -> Strong) ----------------------
# Cada alias foi verificado contra a entrada Strong indicada (lema/translit/
# definição da fonte Open Scriptures). Motivo documentado por alias.
# Regras gerais (aplicadas antes da tabela): retirar "(ς)"/"(ν)" do fim do
# lema (letra móvel) e, para 'τις' sem acento, usar G5100 (indefinido
# enclítico; o interrogativo τίς com acento agudo resolve por match exato).
GREEK_ALIASES = {
    # lema MorphGNT: (Strong, motivo)
    "οἶδα": ("G1492", "perfeito de εἴδω; Strong G1492: 'in the perfect tense only, to know'"),
    "φοβέομαι": ("G5399", "forma média/passiva de φοβέω; Strong G5399: '(passively) to be alarmed'"),
    "Μωϋσῆς": ("G3475", "variante ortográfica de Μωσεύς (Moisés); Strong G3475: 'Moseus, Moses'"),
    "Δαυίδ": ("G1138", "Strong grafa o nome com β: Δαβίδ (Dabíd); mesmo nome"),
    "λοιπός": ("G3062", "Strong lista o verbete no plural: λοιποί 'remaining ones'"),
    "δείκνυμι": ("G1166", "forma em -μι de δεικνύω; Strong G1166: 'to show'"),
    "ἐλεάω": ("G1653", "variante de ἐλεέω; Strong G1653: 'to compassionate'"),
    "ἐπικαλέω": ("G1941", "forma ativa de ἐπικαλέομαι; Strong G1941: 'to invoke, call upon'"),
    "Μαριάμ": ("G3137", "forma hebraica de Μαρία; Strong G3137: 'Maria or Mariam'"),
    "μιμνῄσκομαι": ("G3403", "forma média de μιμνήσκω; Strong G3403: '(middle voice) to recall'"),
    "τεσσεράκοντα": ("G5062", "variante ortográfica de τεσσαράκοντα (quarenta)"),
    "γρηγορέω": ("G1127", "forma contraída de γρηγορεύω; Strong G1127: 'to keep awake'"),
    "ἕνεκεν": ("G1752", "variante de ἕνεκα; Strong G1752: 'on account of'"),
    "κοιμάομαι": ("G2837", "forma média/passiva de κοιμάω; Strong G2837: '(passively) to slumber'"),
    "χρυσοῦς": ("G5552", "forma contraída de χρύσεος 'made of gold'"),
    "Καφαρναούμ": ("G2584", "variante ortográfica de Καπερναούμ (Cafarnaum)"),
    "δεσμός": ("G1199", "Strong lista o verbete no acusativo: δεσμόν 'a band, bond'"),
    "ἐπαγγέλλομαι": ("G1861", "forma média de ἐπαγγέλλω; Strong G1861: '(reflexively) to engage'"),
    "συνίστημι": ("G4921", "forma em -μι de συνιστάω; Strong G4921: 'to set together, commend'"),
    "ὀψία": ("G3798", "substantivo feminino de ὄψιος 'late; (as noun) evening'"),
    "ἀμφότεροι": ("G297", "Strong lista o verbete no singular: ἀμφότερος"),
    "τις": ("G5100", "forma sem acento = indefinido enclítico τὶς; interrogativo τίς resolve por match exato"),
    "οὔ": ("G3756", "forma acentuada da partícula negativa οὐ (G3756); οὗ (G3757) é relativo"),
    # Lote 2 (verificado contra Strong em 11 dez 2026):
    "κράβαττος": ("G2895", "variante ortográfica de κράββατος ('a mattress')"),
    "νοέω": ("G3539", "variante ortográfica de νοιέω ('to comprehend')"),
    "ἔνατος": ("G1766", "variante ortográfica de ἔννατος ('ninth')"),
    "Σαμαρίτης": ("G4541", "variante ortográfica de Σαμαρείτης ('a Samarite')"),
    "ἄρσην": ("G730", "Strong grafa ἄῤῥην ('male'); G704 ἀρήν é 'cordeiro', outro sentido"),
    "ἐγκακέω": ("G1573", "variante ortográfica de ἐκκακέω ('to be weak, fail')"),
    "ἐραυνάω": ("G2045", "variante ortográfica de ἐρευνάω ('to investigate')"),
    "εἴπερ": ("G1512", "Strong grafa o lema com espaço: 'εἴ περ' ('if perhaps')"),
    "Μαθθαῖος": ("G3156", "variante ortográfica de Ματθαῖος ('Matthæus')"),
    "δάκρυον": ("G1144", "Strong lista o verbete como δάκρυ ('a tear'); G1145 é o verbo 'chorar'"),
    "μέλει": ("G3199", "3ª pessoa impessoal de μέλω; Strong G3199: 'only 3rd person singular... it matters'"),
    "ἕλκω": ("G1670", "variante ortográfica de ἑλκύω ('to drag, draw')"),
    "γαμίζω": ("G1061", "forma em -ίζω de γαμίσκω ('give in marriage')"),
    "στάδιος": ("G4712", "MorphGNT lemmatiza no masculino; o substantivo é στάδιον ('a stade, furlong')"),
    # Lote 3 (verificado contra Strong em 11 dez 2026):
    "μεταμέλομαι": ("G3338", "Strong grafa μεταμέλλομαι (λ duplo) 'to care afterwards, regret'"),
    "ἥμισυς": ("G2255", "Strong lista o verbete no neutro: ἥμισυ ('half')"),
    "ἐμπίμπλημι": ("G1705", "Strong grafa ἐμπίπλημι ('to fill up'); mesmo alternância λ/ρ de πίμπλημι"),
    "σωτήριος": ("G4992", "Strong lista o verbete no neutro: σωτήριον ('defence, salvation')"),
    "ἀνεκτός": ("G414", "Strong lista o verbete no comparativo: ἀνεκτότερος ('more tolerable')"),
    "διαρρήγνυμι": ("G1284", "Strong lista o verbo pela forma διαῤῥήσσω ('to tear asunder'); derivação cita ῥήγνυμι"),
}
# Regras por (lema, POS) ou (lema, referência) para lemas ambíguos.
# 'μήν': substantivo (mês) G3375 vs partícula G3376 — decide pela classe (POS).
GREEK_POS_RULES = {
    ("μήν", "N-"): "G3375",
    ("μήν", "X-"): "G3376",
    ("ὦ", "N-"): "G5598",   # Ὦ como substantivo = a letra Ômega (Ap 1:8 etc.)
    ("ὦ", "I-"): "G5600",   # interjeição "Ó!"
    ("ὦ", "X-"): "G5600",
    ("Ὦ", "N-"): "G5598",
}
# Regras por referência (verbo/termo cujo sentido depende do versículo).
# βάτος: arbusto (Mc 12:26; Lc 20:37) G942 vs medida "bato" (Lc 16:6) G943.
# Ἠλί: "meu Deus" (Mt 27:46) G2241 vs Heli, nome na genealogia (Lc 3:23) G2242.
# ῥέω: "fluir" (Jo 7:38) G4482 (G4483 = "proferir" não ocorre no corpus).
GREEK_REF_RULES = {
    ("βάτος", "luc", 16, 6): "G943",
    ("βάτος", None, None, None): "G942",
    ("Ἠλί", "mat", 27, 46): "G2241",
    ("Ἠλί", "luc", 3, 23): "G2242",
    ("ῥέω", "joa", 7, 38): "G4482",
}
# Lema grego SEM entrada Strong correspondente direta (verificado): fica NULL.
# πίμπλημι ("encher", 24 ocorrências) — Strong G4092 πίμπρημι é OUTRO verbo
# ("queimar, inflamar"); não mapear para não trocar o sentido.
GREEK_NO_STRONG_NOTE = "πίμπλημι: sem entrada Strong correspondente direta (G4092 πίμπρημι = 'queimar', outro verbo)"


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sha256_text(text):
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def sql_literal(value):
    if value is None:
        return "NULL"
    return "'" + str(value).replace("'", "''") + "'"


def strip_hebrew_pointing(word):
    return re.sub(r"[\u0591-\u05C7]", "", word or "")


def strip_greek_accents(word):
    return "".join(
        c for c in unicodedata.normalize("NFD", word or "")
        if unicodedata.category(c) != "Mn"
    ).replace("ς", "σ")


def norm_greek_lemma(word):
    """Normalização para match de lema grego: sem acentos, minúsculo, ς->σ."""
    s = unicodedata.normalize("NFD", word or "")
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("ς", "σ").lower()


def parse_strong_js(raw, var_name):
    start = raw.index(var_name)
    eq = raw.index("=", start)
    end = raw.index("module.exports", eq)
    return json.loads(raw[eq + 1:end].strip().rstrip(";"))

# ============================================================================
# Transliteração (gerada por regra — SBL simplificada, NÃO revisada)
# ----------------------------------------------------------------------------
# A transliteração NÃO existe nas fontes (MorphHB/MorphGNT não trazem
# transliteração por palavra). Ela é gerada aqui por regra, de forma
# determinística, e deve ser tratada como "não revisada" no app.
# Convenções: vogais longas com mácron (qamats ā, tsere ē, hiriq ī, qubuts ū,
# holam ō), shewa sempre ə, dagesh forte duplica a consoante (dagesh lene
# não duplica), guturais e resh nunca duplicam, ו + holam = ō,
# ו + qubuts = ū, י mater lectionis após vogal não é transliterado,
# ה final após ā não é transliterado (após outras vogais, sim: mōšeh).
# Limitações conhecidas: qamats qatan/gadol indistinguíveis pelo codepoint
# (sempre ā); shewa vocálico/mudo indistinguíveis (sempre ə).
# ============================================================================
HEB_CONSONANTS = {
    "א": "ʼ", "ב": "b", "ג": "g", "ד": "d", "ה": "h", "ו": "w", "ז": "z",
    "ח": "ḥ", "ט": "ṭ", "י": "y", "כ": "k", "ך": "k", "ל": "l", "מ": "m",
    "ם": "m", "נ": "n", "ן": "n", "ס": "s", "ע": "ʿ", "פ": "p", "ף": "p",
    "צ": "ṣ", "ץ": "ṣ", "ק": "q", "ר": "r", "ש": "š", "ת": "t",
}
HEB_VOWELS = {
    "\u05B0": "ə",  # shewa
    "\u05B1": "ĕ",  # hatef segol
    "\u05B2": "ă",  # hatef patah
    "\u05B3": "ŏ",  # hatef qamats
    "\u05B4": "ī",  # hiriq
    "\u05B5": "ē",  # tsere
    "\u05B6": "e",  # segol
    "\u05B7": "a",  # patah
    "\u05B8": "ā",  # qamats
    "\u05B9": "ō",  # holam
    "\u05BB": "ū",  # qubuts
}
HEB_VOWEL_SET = set(HEB_VOWELS.values())
HEB_GUTTURALS = {"ʼ", "h", "ḥ", "ʿ", "r"}  # nunca recebem dagesh forte
HEB_SKIP = set(
    list("\u0591\u0592\u0593\u0594\u0595\u0596\u0597\u0598\u0599\u059A\u059B\u059C"
         "\u059D\u059E\u059F\u05A0\u05A1\u05A2\u05A3\u05A4\u05A5\u05A6\u05A7"
         "\u05A8\u05A9\u05AA\u05AB\u05AC\u05AD\u05AE\u05AF")  # acentos massoréticos
    + ["\u05BD",  # meteg
       "\u05BF",  # rafe
       "\u05C0",  # paseq
       "\u05C3",  # sof pasuq
       "\u05BE",  # maqqef
       "\u05C6",  # nun hafukha
       "\u05F3",  # geresh
       "/"]       # divisor de morfemas OSHB
)


def transliterate_hebrew(surface):
    """Transliteração SBL simplificada de uma palavra hebraica pontuada."""
    chars = list(surface or "")
    out = []  # lista de caracteres latinos emitidos
    i = 0
    n = len(chars)
    while i < n:
        ch = chars[i]
        if ch in HEB_SKIP:
            i += 1
            continue
        if ch == "\u05BC":  # dagesh / mappiq
            # No texto NFD, o dagesh vem DEPOIS do ponto vocálico da
            # consoante (ordem: consoante, vogal, dagesh) ou logo após a
            # consoante (quando ela não tem ponto vocálico próprio).
            # Dagesh FORTE duplica a consoante quando ela é precedida por
            # vogal (ex.: הַשָּׁ -> haššā; וַיַּ -> wayy). Dagesh LENE
            # (consoante no início da palavra ou após consoante) NÃO
            # duplica (ex.: בָּרָא -> bārāʼ). Guturais e resh nunca duplicam.
            if out:
                if out[-1] in HEB_VOWEL_SET:
                    # ... VOGAL C VOGAL: C é out[-2], precedida por out[-3]
                    if len(out) >= 3 and out[-2] not in HEB_VOWEL_SET \
                            and out[-2] not in HEB_GUTTURALS \
                            and out[-3] in HEB_VOWEL_SET:
                        out.insert(len(out) - 1, out[-2])
                else:
                    # ... VOGAL C: C é out[-1], precedida por out[-2]
                    if len(out) >= 2 and out[-1] not in HEB_GUTTURALS \
                            and out[-2] in HEB_VOWEL_SET:
                        out.append(out[-1])
            i += 1
            continue
        if ch == "ש":  # shin/sin: olha o ponto seguinte
            nxt = chars[i + 1] if i + 1 < n else ""
            if nxt == "\u05C2":
                out.append("ś")
                i += 2
                continue
            if nxt == "\u05C1":
                out.append("š")
                i += 2
                continue
            out.append("š")
            i += 1
            continue
        if ch in HEB_VOWELS:
            if ch == "\u05B0":  # shewa: vocálico ou mudo?
                # Mudo (não transliterado) só quando fecha sílaba: após
                # vogal CURTA + consoante (ex.: וַיַּרְא -> wayyarʼ,
                # מַלְכֵּי -> malkē). Nos demais casos é vocálico (ə):
                # início de palavra, após vogal longa, após outro shewa.
                if len(out) >= 2 and out[-1] not in HEB_VOWEL_SET \
                        and out[-2] in ("a", "e", "ă", "ĕ", "ŏ"):
                    i += 1
                    continue
                out.append("ə")
                i += 1
                continue
            out.append(HEB_VOWELS[ch])
            i += 1
            continue
        if ch == "ו":  # vav: vogal (ō/ū) ou consoante (w)
            nxt = chars[i + 1] if i + 1 < n else ""
            if nxt == "\u05B9":
                out.append("ō")
                i += 2
                continue
            if nxt in ("\u05BB", "\u05BC"):
                # qubuts ou dagesh após vav = shureq (ū), ex.: הָלְכוּ.
                out.append("ū")
                i += 2
                continue
            out.append("w")
            i += 1
            continue
        if ch == "י":  # yod mater lectionis: silencioso só após ī/ē/e
            # (־ִי = ī, ־ֵי = ē, ־ֶי = e) e sem ponto vocálico ou dagesh
            # próprio. Após a/ā/ō/ū, ou com ponto/dagesh, é consoante 'y'
            # (ex.: חַי -> ḥay; וַיְהִי -> wayhī; בְּנֵי -> bənē).
            nxt = chars[i + 1] if i + 1 < n else ""
            if out and out[-1] in ("ī", "ē", "e") \
                    and nxt not in HEB_VOWELS and nxt != "\u05BC":
                i += 1
                continue
            out.append("y")
            i += 1
            continue
        if ch == "ה":  # he final após ā: silencioso (mater); senão 'h'
            nxt = chars[i + 1] if i + 1 < n else ""
            if i == n - 1 and out and out[-1] == "ā":
                i += 1
                continue
            out.append("h")
            i += 1
            continue
        if ch in HEB_CONSONANTS:
            out.append(HEB_CONSONANTS[ch])
            i += 1
            continue
        # Qualquer outro codepoint (ex.: ponto final hebraico): ignora.
        i += 1
    result = "".join(out)
    # Primeira letra maiúscula se a palavra original começa com maiúscula
    # (não se aplica ao hebraico; mantido por simetria com o grego).
    return result


GRK_SINGLE = {
    "α": "a", "β": "b", "γ": "g", "δ": "d", "ε": "e", "ζ": "z", "η": "ē",
    "θ": "th", "ι": "i", "κ": "k", "λ": "l", "μ": "m", "ν": "n", "ξ": "x",
    "ο": "o", "π": "p", "ρ": "r", "σ": "s", "ς": "s", "τ": "t", "υ": "y",
    "φ": "ph", "χ": "ch", "ψ": "ps", "ω": "ō",
}
GRK_DIPHTHONGS = {
    ("α", "ι"): "ai", ("ε", "ι"): "ei", ("ο", "ι"): "oi",
    ("α", "υ"): "au", ("ε", "υ"): "eu", ("ο", "υ"): "ou",
    ("η", "υ"): "ēu", ("υ", "ι"): "ui",
}


def transliterate_greek(word):
    """Transliteração SBL simplificada de uma palavra grega (sem acento
    de intensidade: 'logos', não 'lógos'). Espírito áspero -> h inicial;
    γ antes de κ/γ/χ/ξ -> n; ditongos preservados; iota subscrito -> i."""
    # Decompõe: base + marcas (espírito, acento, iota subscrito, trema).
    units = []
    for ch in unicodedata.normalize("NFD", word or ""):
        cat = unicodedata.category(ch)
        if cat.startswith("L"):
            units.append({"base": ch, "rough": False, "subscript": False,
                          "diaeresis": False})
        elif units:
            if ch == "\u0314":
                units[-1]["rough"] = True
            elif ch == "\u0345":
                units[-1]["subscript"] = True
            elif ch == "\u0308":
                units[-1]["diaeresis"] = True
            # acentos (0300/0301/0342 etc.) e espírito lenis (0313): ignorados
    out = []
    i = 0
    while i < len(units):
        u = units[i]
        b = u["base"].lower()
        # Ditongo: vogal + ι/υ sem trema na 2ª, sem espírito áspero na 2ª.
        if i + 1 < len(units) and not u["diaeresis"]:
            b2 = units[i + 1]["base"].lower()
            if (b, b2) in GRK_DIPHTHONGS and not units[i + 1]["diaeresis"]:
                chunk = GRK_DIPHTHONGS[(b, b2)]
                if u["rough"]:
                    chunk = "h" + chunk
                out.append(chunk)
                i += 2
                continue
        if b == "γ" and i + 1 < len(units) \
                and units[i + 1]["base"].lower() in ("κ", "γ", "χ", "ξ"):
            out.append("n")
        elif b == "ρ" and u["rough"]:
            out.append("rh")
        else:
            chunk = GRK_SINGLE.get(b, b)
            if u["rough"] and b in ("α", "ε", "η", "ι", "ο", "υ", "ω"):
                chunk = "h" + chunk
            out.append(chunk)
        # Iota subscrito (ᾳ/ῃ/ῳ) NÃO é transliterado neste esquema
        # simplificado (a morfologia preserva o caso); cf. demo 'archē'.
        i += 1
    result = "".join(out)
    if word and word[0].isupper() and result:
        result = result[0].upper() + result[1:]
    return result


# ============================================================================
# Classes gramaticais (part_of_speech, em português)
# ============================================================================
HEB_POS_LETTER = {
    "N": "Substantivo", "V": "Verbo", "A": "Adjetivo", "R": "Preposição",
    "D": "Advérbio", "C": "Conjunção", "P": "Pronome", "T": "Artigo",
    "S": "Sufixo", "I": "Partícula",
}
GRK_POS_CODE = {
    "A-": "Adjetivo", "C-": "Conjunção", "D-": "Advérbio",
    "I-": "Interjeição", "N-": "Substantivo", "P-": "Preposição",
    "RA": "Artigo definido", "RD": "Pronome demonstrativo",
    "RI": "Pronome interrogativo/indefinido", "RP": "Pronome pessoal",
    "RR": "Pronome relativo", "V-": "Verbo", "X-": "Partícula",
}


def _heb_strip_lang(seg):
    """Remove o marcador de língua do início do segmento: 'H' (hebraico)
    ou 'A' (aramaico, ex.: 'AC' = aramaico + conjunção). Não remove o
    'A' de adjetivos ('Aamsa'), que é classe gramatical."""
    if seg.startswith("H"):
        return seg[1:]
    if re.match(r"^A[CRTDP]+$", seg):
        return seg[1:]
    return seg


def _heb_prefix_labels(letters):
    """Expande um segmento de prefixos em rótulos ('C' -> Conjunção;
    'Td' -> Artigo; 'To'/'Tn'/'Tm'/'Ta'/'Tr'/'Tj'/'Ti' -> Partícula)."""
    labels = []
    i = 0
    while i < len(letters):
        two = letters[i:i + 2]
        if two == "Td":
            labels.append("Artigo")
            i += 2
            continue
        if two in ("To", "Tn", "Tm", "Ta", "Tr", "Tj", "Ti"):
            labels.append("Partícula")
            i += 2
            continue
        labels.append(HEB_POS_LETTER.get(letters[i], "Partícula"))
        i += 1
    return labels


def _heb_is_prefix_like(seg):
    """Segmento formado só por prefixos (letras C/R/D/P/I ou códigos T*)."""
    letters = _heb_strip_lang(seg)
    return bool(re.fullmatch(r"(C|R|D|P|I|Td|To|Tn|Tm|Ta|Tr|Tj|Ti)+", letters or ""))


def hebrew_pos(morph):
    """Compõe part_of_speech a partir do código OSHB.
    Ex.: 'HR/Ncfsa' -> 'Preposição + Substantivo'; 'HTd/Ncmpa' ->
    'Artigo + Substantivo'; 'Vqrmsc/Sp1cs' -> 'Verbo + Sufixo';
    'HTo' -> 'Partícula' (אֵת é marcador de objeto, não artigo);
    'HC/Tn' -> 'Conjunção + Partícula' (לֹא é partícula negativa).
    O morfema principal é o último segmento N/V/A; sem ele, o último
    segmento não-sufixo. Prefixos entram na ordem; sufixos 'S*' viram
    'Sufixo'. Códigos T* depois do principal (artigo aramaico sufixado)
    entram como 'Artigo'."""
    segments = (morph or "").split("/")
    if not segments:
        return "Não classificado"
    suffixes = [s for s in segments if s.startswith("S")]
    core = [s for s in segments if not s.startswith("S")]
    if not core:
        return "Sufixo"
    main_idx = None
    for idx, seg in enumerate(core):
        letters = _heb_strip_lang(seg)
        if letters and letters[0] in ("N", "V", "A"):
            main_idx = idx
    if main_idx is None:
        main_idx = len(core) - 1
    labels = []
    for seg in core[:main_idx]:
        if _heb_is_prefix_like(seg):
            labels.extend(_heb_prefix_labels(_heb_strip_lang(seg)))
    main_letters = _heb_strip_lang(core[main_idx])
    if main_letters.startswith("Td"):
        labels.append("Artigo")
    elif main_letters.startswith("T"):
        labels.append("Partícula")
    else:
        first = main_letters[0] if main_letters else ""
        labels.append(HEB_POS_LETTER.get(first, "Não classificado"))
    for seg in core[main_idx + 1:]:
        if _heb_is_prefix_like(seg):
            labels.extend(_heb_prefix_labels(_heb_strip_lang(seg)))
    if suffixes:
        labels.append("Sufixo")
    dedup = []
    for lab in labels:
        if not dedup or dedup[-1] != lab:
            dedup.append(lab)
    return " + ".join(dedup)


def greek_robinson(pos, parsing):
    """Converte o código MorphGNT (POS + parsing de 8 posições) para o
    código compacto estilo Robinson que o frontend já usa nos demos
    (ex.: 'V- 3IAI-S--' -> 'V-IAI-3S'; 'N- ----NSM-' -> 'N-NSM';
    'RA ----NSM-' -> 'T-NSM'). Posições do parsing: 1 pessoa, 2 tempo,
    3 voz, 4 modo, 5 caso, 6 número, 7 gênero, 8 grau."""
    p = (parsing or "").ljust(8, "-")[:8]
    person, tense, voice, mood, case, number, gender = p[0], p[1], p[2], p[3], p[4], p[5], p[6]
    if pos == "V-":
        base = "V-" + "".join(c for c in (tense, voice, mood) if c != "-")
        if mood == "P":  # particípio: caso+número+gênero
            tail = "".join(c for c in (case, number, gender) if c != "-")
            return base + "-" + tail if tail else base
        if mood == "N":  # infinitivo: sem pessoa/número
            return base
        tail = "".join(c for c in (person, number) if c != "-")
        return base + "-" + tail if tail else base
    if pos in ("N-", "A-", "RA", "RD", "RI", "RP", "RR"):
        prefix = {"N-": "N-", "A-": "A-", "RA": "T-",
                  "RD": "P-", "RI": "P-", "RP": "P-", "RR": "P-"}[pos]
        tail = "".join(c for c in (case, number, gender) if c != "-")
        return prefix + tail
    return {"P-": "PREP", "C-": "CONJ", "D-": "ADV",
            "X-": "PRT", "I-": "INJ"}.get(pos, pos)

# ============================================================================
# Fontes: download (ou reuso local) e carregamento do Strong
# ============================================================================
def ensure_sources(sources_dir):
    """Garante as fontes em sources_dir. Reusa o que já existir; baixa o
    resto (git clone --depth 1 para MorphHB/MorphGNT, HTTPS para Strong).
    Devolve dict com os caminhos. NÃO baixa nada se tudo já existir."""
    os.makedirs(sources_dir, exist_ok=True)
    morphhb = os.path.join(sources_dir, "morphhb")
    sblgnt = os.path.join(sources_dir, "sblgnt")
    gr_js = os.path.join(sources_dir, "strongs-greek.js")
    hb_js = os.path.join(sources_dir, "strongs-hebrew.js")
    if not (os.path.isdir(os.path.join(morphhb, "wlc"))
            and os.path.isfile(os.path.join(morphhb, "wlc", "Gen.xml"))):
        print(f"Baixando MorphHB (git clone --depth 1) em {morphhb} ...")
        subprocess.run(["git", "clone", "--depth", "1", URLS["morphhb_git"], morphhb],
                       check=True)
    else:
        print(f"MorphHB já presente em {morphhb} (reuso local).")
    if not (os.path.isdir(sblgnt)
            and glob_files(sblgnt, "*-morphgnt.txt")):
        print(f"Baixando MorphGNT (git clone --depth 1) em {sblgnt} ...")
        subprocess.run(["git", "clone", "--depth", "1", URLS["sblgnt_git"], sblgnt],
                       check=True)
    else:
        print(f"MorphGNT já presente em {sblgnt} (reuso local).")
    for path, url in ((gr_js, URLS["strong_greek"]), (hb_js, URLS["strong_hebrew"])):
        if os.path.isfile(path):
            print(f"Strong já presente: {path} (reuso local).")
        else:
            print(f"Baixando {url} ...")
            urllib.request.urlretrieve(url, path)
    return {"morphhb": morphhb, "sblgnt": sblgnt,
            "strong_greek": gr_js, "strong_hebrew": hb_js}


def glob_files(directory, pattern):
    import glob as _glob
    return sorted(_glob.glob(os.path.join(directory, pattern)))


class StrongData:
    """Dicionários Strong carregados da mesma fonte da Fase 1."""

    def __init__(self, greek_js_path, hebrew_js_path):
        with open(greek_js_path, encoding="utf-8") as f:
            raw_gr = parse_strong_js(f.read(), "strongsGreekDictionary")
        with open(hebrew_js_path, encoding="utf-8") as f:
            raw_hb = parse_strong_js(f.read(), "strongsHebrewDictionary")
        self.greek = {}   # 'G3056' -> {lemma, translit, kjv_def, ...}
        for key, v in raw_gr.items():
            num = int(re.sub(r"\D", "", key))
            self.greek["G" + str(num).zfill(4)] = {
                "lemma": (v.get("lemma") or "").strip(),
                "translit": (v.get("translit") or "").strip(),
                "kjv_def": (v.get("kjv_def") or "").strip() or None,
            }
        self.hebrew = {}  # 'H1254' -> {...}
        for key, v in raw_hb.items():
            num = int(re.sub(r"\D", "", key))
            self.hebrew["H" + str(num).zfill(4)] = {
                "lemma": (v.get("lemma") or "").strip(),
                "translit": (v.get("xlit") or "").strip(),
                "pron": (v.get("pron") or "").strip() or None,
                "kjv_def": (v.get("kjv_def") or "").strip() or None,
            }
        # Índices de lema grego: exato e normalizado.
        self.greek_by_lemma_exact = {}
        self.greek_by_lemma_norm = collections.defaultdict(list)
        for code, e in self.greek.items():
            lem = e["lemma"]
            if lem:
                self.greek_by_lemma_exact.setdefault(lem, []).append(code)
                self.greek_by_lemma_norm[norm_greek_lemma(lem)].append(code)

    def resolve_greek(self, lemma, pos, book_id, chapter, verse):
        """Resolve o Strong de um lema grego MorphGNT.
        Devolve (code | None, status, note) — code sempre 'GNNNN'."""
        code, status, note = self._resolve_greek_inner(
            lemma, pos, book_id, chapter, verse)
        if code:
            code = code[0] + code[1:].zfill(4)
        return code, status, note

    def _resolve_greek_inner(self, lemma, pos, book_id, chapter, verse):
        """Lógica de resolução (códigos podem vir sem zero à esquerda)."""
        # 1. Regra por referência (bátos, Ἠλί, ῥέω).
        rule = GREEK_REF_RULES.get((lemma, book_id, chapter, verse))
        if rule:
            return rule, "alias", f"regra por referência {book_id} {chapter}:{verse}"
        rule = GREEK_REF_RULES.get((lemma, None, None, None))
        if rule:
            return rule, "alias", "regra por referência (padrão)"
        # 2. Match exato do lema (com acentos e maiúsculas — é o que
        #    distingue εἰς/εἷς, οὐ/οὗ, τίς/τὶς, Στέφανος/στέφανος...).
        #    Se houver MAIS DE UM código exato, NÃO desiste aqui: as
        #    regras de alias/POS abaixo podem desempatar (μήν, ὦ).
        exact = self.greek_by_lemma_exact.get(lemma, [])
        if len(exact) == 1:
            return exact[0], "resolved", ""
        # 3. Alias verificado (tabela GREEK_ALIASES).
        if lemma in GREEK_ALIASES:
            code, why = GREEK_ALIASES[lemma]
            return code, "alias", why
        # 3b. Letra móvel: retirar "(ς)"/"(ν)" e tentar de novo.
        stripped = re.sub(r"\((ς|ν)\)$", "", lemma)
        if stripped != lemma:
            exact2 = self.greek_by_lemma_exact.get(stripped, [])
            if len(exact2) == 1:
                return exact2[0], "alias", "letra móvel (ς)/(ν) retirada do lema"
        # 4. Regra por POS (μήν substantivo vs partícula; ὦ substantivo vs interjeição).
        rule = GREEK_POS_RULES.get((lemma, pos))
        if rule:
            return rule, "alias", f"regra por classe gramatical ({pos})"
        # 5. Forma média/passiva: MorphGNT lemmatiza o verbo na forma
        #    média (-ομαι/-μαι); Strong traz a forma ativa (-ω/-μι).
        #    Só usa quando a transformação dá UM ÚNICO código Strong;
        #    se der 2+ (ex.: τύφομαι -> τύφω G5188 ou τυφόω G5187),
        #    fica ambíguo (NULL) em vez de chutar.
        if lemma.endswith("ομαι") or lemma.endswith("μαι"):
            stems = []
            if lemma.endswith("ομαι"):
                stems.append(lemma[:-4] + "ω")
            if lemma.endswith("σταμαι"):
                # Alternância α/η da família ἵστημι: ἀφίσταμαι -> ἀφίστημι.
                stems.append(lemma[:-6] + "στημι")
            stems.append(lemma[:-3] + "μι")
            stems.append(lemma[:-3] + "ω")
            cands = set()
            for s in stems:
                cands.update(self.greek_by_lemma_exact.get(s, []))
                cands.update(self.greek_by_lemma_norm.get(norm_greek_lemma(s), []))
            if len(cands) == 1:
                return next(iter(cands)), "alias", "forma média/passiva; lema ativo correspondente"
            if len(cands) > 1:
                return None, "ambiguous", f"forma média com {len(cands)} ativos possíveis: {sorted(cands)}"
        # 6. Match normalizado único (sem acentos/maiúsculas).
        cands = self.greek_by_lemma_norm.get(norm_greek_lemma(lemma), [])
        if len(cands) == 1:
            return cands[0], "resolved", "match normalizado (sem acentos)"
        if len(exact) > 1 or len(cands) > 1:
            all_cands = sorted(set(exact) | set(cands))
            return None, "ambiguous", f"lema com {len(all_cands)} códigos: {all_cands}"
        return None, "unresolved", "lema sem entrada Strong correspondente"


def hebrew_strong_from_lemma(lemma):
    """Primeiro segmento numérico do lema OSHB -> 'HNNNN' ou None.
    Ex.: 'b/7225' -> H7225; '1254 a' -> H1254; 'c/853' -> H0853;
    '1008+' -> H1008 (o '+' marca palavra que faz parte de um nome
    composto de Strong, ex.: בֵּית de בֵּית־אֵל; o número é o do
    verbete composto); 'l' (só preposição + sufixo) -> None (morfema
    sem lexema)."""
    for seg in (lemma or "").split("/"):
        m = re.match(r"^\s*(\d{1,4})\s*[a-z]?\+?\s*$", seg)
        if m:
            return "H" + str(int(m.group(1))).zfill(4)
    return None


# ============================================================================
# Parsers das fontes
# ============================================================================
def _local(tag):
    return tag.split("}")[-1]


def load_verse_map(morphhb_dir):
    """VerseMap.xml: (livro OSIS, cap WLC, vers WLC) -> (cap KJV, vers KJV),
    só type='full'. Devolve (remap, partial_list)."""
    path = os.path.join(morphhb_dir, "wlc", "VerseMap.xml")
    root = ET.parse(path).getroot()
    remap = {}
    partial = []
    for book in root:
        osis = book.get("osisID")
        for v in book:
            wlc = v.get("wlc")
            kjv = v.get("kjv")
            typ = v.get("type")

            def parse(ref):
                m = re.match(r"^(\w+)\.(\d+)\.(\d+)(!.)?$", ref)
                return int(m.group(2)), int(m.group(3))

            wc, wv = parse(wlc)
            kc, kv = parse(kjv)
            if typ == "partial":
                partial.append((osis, wlc, kjv))
            else:
                remap[(osis, wc, wv)] = (kc, kv)
    return remap, partial


def parse_morphhb(morphhb_dir, remap):
    """Parseia os 39 XMLs do MorphHB. Devolve (tokens, stats).
    Token bruto: dict com book_id, chapter, verse (já remapeados p/ KJV),
    wlc_ref (para auditoria), surface, lemma, morph, is_ketiv, qere_word.
    <seg> (maqqef, sof-pasuq...) NÃO é token. <w> dentro de <note> é a
    forma qere (lida, não escrita) — não vira token; vira qere_word do
    token ketiv anterior."""
    tokens = []
    stats = {
        "w_files": 0, "verses_wlc": 0, "ketiv": 0, "qere_words": 0,
        "qere_multi": 0, "ketiv_empty_qere": 0, "ketiv_phrase_second": 0,
        "notes_non_variant": 0, "merged_verses": 0,
    }
    wlc_dir = os.path.join(morphhb_dir, "wlc")
    for fname in sorted(os.listdir(wlc_dir)):
        if not fname.endswith(".xml") or fname == "VerseMap.xml":
            continue
        path = os.path.join(wlc_dir, fname)
        root = ET.parse(path).getroot()
        stats["w_files"] += 1
        for verse_el in root.iter():
            if _local(verse_el.tag) != "verse":
                continue
            osis = verse_el.get("osisID")
            if not osis:
                continue
            m = re.match(r"^(\w+)\.(\d+)\.(\d+)$", osis)
            if not m:
                raise ValueError(f"osisID inesperado em {fname}: {osis}")
            ob, ch, vs = m.group(1), int(m.group(2)), int(m.group(3))
            book_id = OSIS2DALET[ob]
            kc, kv = remap.get((ob, ch, vs), (ch, vs))
            stats["verses_wlc"] += 1
            # Percorre os filhos em ordem: <w> vira token; <note> logo
            # após um <w type="x-ketiv"> traz a forma qere.
            children = list(verse_el)
            # Ketiv/Qere: um "run" é uma sequência de <w type="x-ketiv">
            # (permitindo <seg> de maqqef e notas não-variantes entre
            # eles) seguida de <note type="variant"> com a leitura qere.
            # Casos: (1,1) um-para-um; (1,2) um ketiv -> duas palavras
            # qere (juntas com espaço); (2,2) um-para-um em ordem
            # (ex.: ketiv הוא־היא -> qere היא־הוא); (2,1) duas palavras
            # ketiv -> uma palavra qere (ex.: מ/בן + ימין -> בִּנְיָמִין:
            # a leitura fica no PRIMEIRO token do run); (1,0) qere
            # VAZIO (<rdg type="x-qere" /> — a palavra não é lida).
            ketiv_run = []  # índices em `tokens` do run atual
            for child in children:
                tag = _local(child.tag)
                if tag == "w":
                    surface = (child.text or "").replace("/", "")
                    lemma = child.get("lemma") or ""
                    morph = child.get("morph") or ""
                    is_ketiv = child.get("type") == "x-ketiv"
                    tok = {
                        "book_id": book_id, "testament": "AT",
                        "chapter": kc, "verse": kv,
                        "wlc_ref": f"{ob} {ch}:{vs}",
                        "surface": surface, "lemma": lemma, "morph": morph,
                        "is_ketiv": is_ketiv, "qere_word": None,
                    }
                    tokens.append(tok)
                    if is_ketiv:
                        stats["ketiv"] += 1
                        ketiv_run.append(len(tokens) - 1)
                    else:
                        ketiv_run = []
                elif tag == "note":
                    ntype = child.get("type")
                    if ntype == "variant":
                        qere_words = []
                        for w in child.iter():
                            if _local(w.tag) == "w":
                                qere_words.append((w.text or "").replace("/", ""))
                        stats["qere_words"] += len(qere_words)
                        if len(qere_words) > 1:
                            stats["qere_multi"] += 1
                        if ketiv_run:
                            if len(qere_words) == len(ketiv_run):
                                for idx, qw in zip(ketiv_run, qere_words):
                                    tokens[idx]["qere_word"] = qw
                            elif qere_words:
                                # Contagens diferentes: a leitura qere
                                # (frase) fica no primeiro token do run.
                                tokens[ketiv_run[0]]["qere_word"] = " ".join(qere_words)
                                stats["ketiv_phrase_second"] += len(ketiv_run) - 1
                            else:
                                # Qere vazio: a palavra não é lida.
                                stats["ketiv_empty_qere"] += len(ketiv_run)
                            ketiv_run = []
                    else:
                        # Nota editorial / alternativa / exegese: não quebra
                        # o run ketiv (ex.: Jo 38:1 tem nota n="M" entre
                        # dois ketiv). <w> dentro dessas notas são leituras
                        # variantes, não tokens do texto principal.
                        stats["notes_non_variant"] += 1
                elif tag == "seg":
                    # Pontuação/maqqef: não é token; não quebra o run.
                    continue
                else:
                    # Outros elementos: percorre recursivamente por segurança.
                    for sub in child.iter():
                        if _local(sub.tag) == "w":
                            raise ValueError(
                                f"Elemento inesperado <{tag}> com <w> em {fname} {osis}")
    return tokens, stats


def parse_morphgnt(sblgnt_dir):
    """Parseia os 27 arquivos MorphGNT. Devolve (tokens, stats).
    Linha: ref(6 dígitos BBCCVV) POS parsing text word normalized lemma.
    original_word = coluna 'word' (sem pontuação de frase, com apóstrofo
    de elisão ’ preservado)."""
    tokens = []
    stats = {"files": 0, "lines": 0}
    for path in glob_files(sblgnt_dir, "*-morphgnt.txt"):
        stats["files"] += 1
        with open(path, encoding="utf-8") as f:
            for line in f:
                parts = line.rstrip("\n").split(" ")
                if len(parts) < 7 or not parts[0]:
                    continue
                stats["lines"] += 1
                ref, pos, parsing = parts[0], parts[1], parts[2]
                word = parts[4]
                lemma = parts[6]
                bb, cc, vv = int(ref[0:2]), int(ref[2:4]), int(ref[4:6])
                book_id = GNT2DALET[bb]
                tokens.append({
                    "book_id": book_id, "testament": "NT",
                    "chapter": cc, "verse": vv,
                    "wlc_ref": f"{book_id} {cc}:{vv} (ref {ref})",
                    "surface": word, "lemma": lemma,
                    "pos": pos, "parsing": parsing,
                    "is_ketiv": False, "qere_word": None,
                })
    return tokens, stats

# ============================================================================
# Enriquecimento dos tokens -> linhas de interlinear_words
# ============================================================================
def build_rows(at_tokens, nt_tokens, strong):
    """Converte tokens brutos em linhas prontas para interlinear_words,
    em ordem canônica (livro, capítulo, versículo, token). Versículos
    fundidos pelo remap (ex.: título de salmo + versículo 1 -> mesmo
    versículo KJV) recebem token_order contínuo na ordem WLC."""
    rows = []
    stats = {
        "strong_resolved": 0, "strong_alias": 0, "strong_ambiguous": 0,
        "strong_unresolved": 0, "strong_no_lexeme": 0,
        "merged_verses": 0, "merged_extra_tokens": 0,
        "merged_sources_dist": collections.Counter(),
        "unresolved_lemmas": collections.Counter(),
        "ambiguous_lemmas": collections.Counter(),
        "ambiguous_notes": collections.Counter(),
    }
    # Agrupa por (livro, cap, vers) preservando a ordem de aparição.
    grouped = collections.OrderedDict()
    for tok in at_tokens + nt_tokens:
        key = (tok["book_id"], tok["chapter"], tok["verse"])
        grouped.setdefault(key, []).append(tok)
    for (book_id, chapter, verse), toks in grouped.items():
        testament = BOOK_TESTAMENT[book_id]
        # Versículo fundido? (2+ versículos WLC -> 1 KJV)
        wlc_refs = sorted({t["wlc_ref"] for t in toks})
        if len(wlc_refs) > 1:
            stats["merged_verses"] += 1
            stats["merged_sources_dist"][len(wlc_refs)] += 1
        for order, tok in enumerate(toks, start=1):
            if tok["testament"] == "AT":
                row = build_hebrew_row(tok, book_id, chapter, verse, order, strong, stats)
            else:
                row = build_greek_row(tok, book_id, chapter, verse, order, strong, stats)
            row["merged_from"] = wlc_refs if len(wlc_refs) > 1 else None
            rows.append(row)
    # Ordena canonicamente (o agrupamento já vem em ordem de leitura AT
    # depois NT; reordena por book_order para garantir).
    rows.sort(key=lambda r: (BOOK_ORDER[r["book_id"]], r["chapter"],
                             r["verse"], r["token_order"]))
    return rows, stats


def build_hebrew_row(tok, book_id, chapter, verse, order, strong, stats):
    code = hebrew_strong_from_lemma(tok["lemma"])
    entry = strong.hebrew.get(code) if code else None
    if code and entry:
        status, note = "resolved", ""
        stats["strong_resolved"] += 1
    elif code and not entry:
        # Não deve acontecer (validado: todos os números OSHB existem).
        status, note = "unresolved", f"Strong {code} fora da base"
        stats["strong_unresolved"] += 1
        code = None
    else:
        status, note = "no_lexeme", f"lema sem número: {tok['lemma']!r} (morfema funcional)"
        stats["strong_no_lexeme"] += 1
        stats["unresolved_lemmas"][f"AT:{tok['lemma']}"] += 1
    return {
        "book_id": book_id, "testament": "AT",
        "chapter": chapter, "verse": verse, "token_order": order,
        "original_word": tok["surface"],
        "original_unpointed": strip_hebrew_pointing(tok["surface"]),
        "transliteration": transliterate_hebrew(tok["surface"]),
        "pronunciation": entry["pron"] if entry else None,
        "strong_number": code,
        "lexical_meaning": entry["kjv_def"] if entry else None,
        "part_of_speech": hebrew_pos(tok["morph"]),
        "morphology": tok["morph"],
        "morphology_code": tok["morph"],
        "root_word": entry["lemma"] if entry else None,
        "portuguese_text": None, "portuguese_order": None,
        "source": SOURCE_AT,
        "qere_word": tok["qere_word"],
        "is_ketiv": tok["is_ketiv"],
        "strong_status": status,
        "_note": note,
    }


def build_greek_row(tok, book_id, chapter, verse, order, strong, stats):
    code, status, note = strong.resolve_greek(
        tok["lemma"], tok["pos"], book_id, chapter, verse)
    entry = strong.greek.get(code) if code else None
    if status == "resolved":
        stats["strong_resolved"] += 1
    elif status == "alias":
        stats["strong_alias"] += 1
    elif status == "ambiguous":
        stats["strong_ambiguous"] += 1
        stats["ambiguous_lemmas"][tok["lemma"]] += 1
        stats["ambiguous_notes"][note] += 1
    else:
        stats["strong_unresolved"] += 1
        stats["unresolved_lemmas"][f"NT:{tok['lemma']}"] += 1
    if code and not entry:
        raise ValueError(f"Strong resolvido fora da base: {code} (lema {tok['lemma']!r})")
    return {
        "book_id": book_id, "testament": "NT",
        "chapter": chapter, "verse": verse, "token_order": order,
        "original_word": tok["surface"],
        "original_unpointed": strip_greek_accents(tok["surface"]),
        "transliteration": transliterate_greek(tok["surface"]),
        "pronunciation": None,  # Strong grego não traz pronúncia (Fase 1)
        "strong_number": code,
        "lexical_meaning": entry["kjv_def"] if entry else None,
        "part_of_speech": GRK_POS_CODE.get(tok["pos"], "Não classificado"),
        "morphology": f"{tok['pos']} {tok['parsing']}",
        "morphology_code": greek_robinson(tok["pos"], tok["parsing"]),
        "root_word": tok["lemma"],
        "portuguese_text": None, "portuguese_order": None,
        "source": SOURCE_NT,
        "qere_word": None,
        "is_ketiv": False,
        "strong_status": status,
        "_note": note,
    }


# ============================================================================
# Validação (trava o script se algo estiver errado)
# ============================================================================
def validate_rows(rows, strong, force=False):
    problems = []
    strong_codes = set(strong.hebrew) | set(strong.greek)
    seen = set()
    per_book = collections.Counter()
    per_testament = collections.Counter()
    for r in rows:
        per_book[r["book_id"]] += 1
        per_testament[r["testament"]] += 1
        key = (r["book_id"], r["chapter"], r["verse"], r["token_order"])
        if key in seen:
            problems.append(f"token duplicado: {key}")
        seen.add(key)
        if r["chapter"] < 1 or r["chapter"] > BOOK_CHAPTERS[r["book_id"]]:
            problems.append(
                f"capítulo fora do cânone: {r['book_id']} {r['chapter']}:{r['verse']}")
        if r["verse"] < 1:
            problems.append(f"versículo inválido: {key}")
        if r["strong_number"] and r["strong_number"] not in strong_codes:
            problems.append(f"Strong inválido: {r['strong_number']} em {key}")
        if not r["original_word"]:
            problems.append(f"token sem palavra original: {key}")
        if r["testament"] != BOOK_TESTAMENT[r["book_id"]]:
            problems.append(f"testamento inconsistente: {key}")
    # token_order contínuo por versículo (1..N sem buracos).
    by_verse = collections.defaultdict(list)
    for r in rows:
        by_verse[(r["book_id"], r["chapter"], r["verse"])].append(r["token_order"])
    for key, orders in by_verse.items():
        if sorted(orders) != list(range(1, len(orders) + 1)):
            problems.append(f"token_order com buraco/duplicata em {key}: {sorted(orders)[:5]}...")
    # Todos os 66 livros presentes.
    missing_books = [b for b, _, _ in DALET_BOOKS if per_book[b] == 0]
    if missing_books:
        problems.append(f"livros sem tokens: {missing_books}")
    if problems:
        print("VALIDAÇÃO FALHOU:")
        for p in problems[:30]:
            print("  - " + p)
        if len(problems) > 30:
            print(f"  ... e mais {len(problems) - 30} problemas.")
        if not force:
            print("Aborto. Corrija a fonte ou rode com --force (problemas registrados no relatório).")
            sys.exit(1)
        print("Continuando com --force (problemas registrados no relatório).")
    return {"per_book": dict(per_book), "per_testament": dict(per_testament),
            "verses": len(by_verse), "problems": problems}


# ============================================================================
# Escrita dos lotes SQL + relatório
# ============================================================================
INTERLINEAR_COLUMNS = (
    "book_id, testament, chapter, verse, token_order, original_word,\n"
    "   original_unpointed, transliteration, pronunciation, strong_number,\n"
    "   lexical_meaning, part_of_speech, morphology, morphology_code,\n"
    "   root_word, portuguese_text, portuguese_order, source, qere_word,\n"
    "   is_ketiv, strong_status"
)


def row_to_sql_values(r):
    return "(" + ", ".join([
        sql_literal(r["book_id"]),
        sql_literal(r["testament"]),
        str(r["chapter"]),
        str(r["verse"]),
        str(r["token_order"]),
        sql_literal(r["original_word"]),
        sql_literal(r["original_unpointed"]),
        sql_literal(r["transliteration"]),
        sql_literal(r["pronunciation"]),
        sql_literal(r["strong_number"]),
        sql_literal(r["lexical_meaning"]),
        sql_literal(r["part_of_speech"]),
        sql_literal(r["morphology"]),
        sql_literal(r["morphology_code"]),
        sql_literal(r["root_word"]),
        sql_literal(r["portuguese_text"]),
        sql_literal(r["portuguese_order"]),
        sql_literal(r["source"]),
        sql_literal(r["qere_word"]),
        "true" if r["is_ketiv"] else "false",
        sql_literal(r["strong_status"]),
    ]) + ")"


def write_lots(rows, out_dir, batch_size, generated_at):
    os.makedirs(out_dir, exist_ok=True)
    files = []
    for i in range(0, len(rows), batch_size):
        chunk = rows[i:i + batch_size]
        part_no = str(len(files) + 1).zfill(2)
        file_name = f"interlinear_part_{part_no}.sql"
        first, last = chunk[0], chunk[-1]
        ref_first = f"{first['book_id']} {first['chapter']}:{first['verse']}"
        ref_last = f"{last['book_id']} {last['chapter']}:{last['verse']}"
        header = (
            f"-- Dalet Estudos — {file_name}\n"
            f"-- Lote {len(files) + 1} do interlinear completo: {len(chunk)} tokens "
            f"({ref_first} – {ref_last}).\n"
            f"-- Fontes: MorphHB (OSHB/WLC, CC BY 4.0) e MorphGNT (SBLGNT, CC BY 4.0;\n"
            f"-- morfologia CC BY-SA 3.0); Strong via Open Scriptures (CC BY-SA).\n"
            f"-- Gerado por phase2-interlinear/import_interlinear.py em {generated_at}.\n"
            f"-- Rode APÓS 001_strong_base.sql, 002_strong_rpcs.sql e\n"
            f"-- phase2-interlinear/migrations/003_interlinear.sql, na ordem dos lotes.\n"
            f"-- Idempotente (ON CONFLICT DO NOTHING): pode rodar 2x.\n\n"
        )
        sql = (
            header
            + f"insert into public.interlinear_words\n  ({INTERLINEAR_COLUMNS})\nvalues\n"
            + ",\n".join(row_to_sql_values(r) for r in chunk)
            + "\non conflict (book_id, chapter, verse, token_order) do nothing;\n"
        )
        with open(os.path.join(out_dir, file_name), "w", encoding="utf-8") as f:
            f.write(sql)
        files.append({"file": file_name, "rows": len(chunk),
                      "first": ref_first, "last": ref_last,
                      "sha256": sha256_text(sql)})
    return files


def write_sample(rows, out_dir, book_id, chapter, generated_at):
    """Amostra de um capítulo inteiro (ex.: Gênesis 1, João 1)."""
    chunk = [r for r in rows if r["book_id"] == book_id and r["chapter"] == chapter]
    if not chunk:
        raise ValueError(f"Sem tokens para amostra {book_id} {chapter}")
    name = {"gen": "genesis_1", "joa": "john_1"}.get(book_id, f"{book_id}_{chapter}")
    file_name = f"sample_{name}.sql"
    header = (
        f"-- Dalet Estudos — {file_name} (AMOSTRA)\n"
        f"-- Capítulo completo: {book_id} {chapter} ({len(chunk)} tokens).\n"
        f"-- Mesmo formato dos lotes; rode APÓS 001, 002 e 003_interlinear.sql.\n"
        f"-- Gerado por phase2-interlinear/import_interlinear.py em {generated_at}.\n"
        f"-- Idempotente (ON CONFLICT DO NOTHING).\n\n"
    )
    sql = (
        header
        + f"insert into public.interlinear_words\n  ({INTERLINEAR_COLUMNS})\nvalues\n"
        + ",\n".join(row_to_sql_values(r) for r in chunk)
        + "\non conflict (book_id, chapter, verse, token_order) do nothing;\n"
    )
    with open(os.path.join(out_dir, file_name), "w", encoding="utf-8") as f:
        f.write(sql)
    return {"file": file_name, "rows": len(chunk), "sha256": sha256_text(sql)}


# ============================================================================
# Modo direto (REST com service_role — recusa anon key)
# ============================================================================
def jwt_role(key):
    try:
        import base64
        payload = key.split(".")[1]
        payload += "=" * (-len(payload) % 4)
        return json.loads(base64.urlsafe_b64decode(payload).decode("utf-8")).get("role")
    except Exception:
        return None


def direct_upsert(rows, url):
    import base64
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    if not key:
        print("Modo --direct exige SUPABASE_SERVICE_ROLE_KEY no ambiente.")
        sys.exit(1)
    role = jwt_role(key)
    if role != "service_role":
        print(f"Chave recusada: role do JWT é '{role}', não 'service_role'. "
              "Use a service_role key (nunca a anon key) ou rode sem --direct.")
        sys.exit(1)
    base = url.rstrip("/")
    print("Upsert direto via REST (service_role confirmado; a chave não será exibida)...")
    sent = 0
    batch = 500
    for i in range(0, len(rows), batch):
        chunk = [{
            "book_id": r["book_id"], "testament": r["testament"],
            "chapter": r["chapter"], "verse": r["verse"],
            "token_order": r["token_order"],
            "original_word": r["original_word"],
            "original_unpointed": r["original_unpointed"],
            "transliteration": r["transliteration"],
            "pronunciation": r["pronunciation"],
            "strong_number": r["strong_number"],
            "lexical_meaning": r["lexical_meaning"],
            "part_of_speech": r["part_of_speech"],
            "morphology": r["morphology"],
            "morphology_code": r["morphology_code"],
            "root_word": r["root_word"],
            "portuguese_text": r["portuguese_text"],
            "portuguese_order": r["portuguese_order"],
            "source": r["source"],
            "qere_word": r["qere_word"],
            "is_ketiv": r["is_ketiv"],
            "strong_status": r["strong_status"],
        } for r in rows[i:i + batch]]
        req = urllib.request.Request(
            f"{base}/rest/v1/interlinear_words?on_conflict=book_id,chapter,verse,token_order",
            data=json.dumps(chunk).encode("utf-8"), method="POST",
            headers={"apikey": key, "Authorization": f"Bearer {key}",
                     "Content-Type": "application/json",
                     "Prefer": "resolution=merge-duplicates,return=minimal"})
        try:
            with urllib.request.urlopen(req) as resp:
                resp.read()
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", "replace")[:500]
            raise RuntimeError(f"Upsert direto falhou (HTTP {e.code}, lote {i // batch + 1}): {body}")
        sent += len(chunk)
        print(f"  upsert: {sent}/{len(rows)} tokens enviados.")
    return sent


# ============================================================================
# main
# ============================================================================
def parse_args(argv):
    args = {"sources": DEFAULT_SOURCES, "out": DEFAULT_OUT,
            "batch_size": BATCH_DEFAULT, "force": False, "direct": False}
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--sources":
            i += 1; args["sources"] = argv[i]
        elif a == "--out":
            i += 1; args["out"] = argv[i]
        elif a == "--batch-size":
            i += 1; args["batch_size"] = int(argv[i])
        elif a == "--force":
            args["force"] = True
        elif a == "--direct":
            args["direct"] = True
        elif a in ("--help", "-h"):
            print("Uso: python3 import_interlinear.py [--sources DIR] [--out DIR] "
                  "[--batch-size N] [--force] [--direct]")
            sys.exit(0)
        else:
            print(f"Argumento desconhecido: {a}")
            sys.exit(2)
        i += 1
    return args


def main():
    args = parse_args(sys.argv[1:])
    generated_at = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    paths = ensure_sources(args["sources"])
    print("Carregando dicionários Strong ...")
    strong = StrongData(paths["strong_greek"], paths["strong_hebrew"])
    print(f"  Strong: hebraico {len(strong.hebrew)}, grego {len(strong.greek)}.")
    print("Carregando VerseMap.xml ...")
    remap, partial = load_verse_map(paths["morphhb"])
    print(f"  remaps full: {len(remap)}; partial (mantidos com numeração WLC): {len(partial)}.")
    print("Parseando MorphHB (AT) ...")
    at_tokens, at_stats = parse_morphhb(paths["morphhb"], remap)
    print(f"  tokens AT (excl. formas qere): {len(at_tokens)}; "
          f"ketiv: {at_stats['ketiv']}; palavras qere: {at_stats['qere_words']}.")
    print("Parseando MorphGNT (NT) ...")
    nt_tokens, nt_stats = parse_morphgnt(paths["sblgnt"])
    print(f"  tokens NT: {len(nt_tokens)} (arquivos: {nt_stats['files']}).")
    print("Enriquecendo tokens (Strong, transliteração, morfologia) ...")
    rows, stats = build_rows(at_tokens, nt_tokens, strong)
    print(f"  total de tokens: {len(rows)}.")
    print("Validando ...")
    val = validate_rows(rows, strong, force=args["force"])
    print(f"  versículos com tokens: {val['verses']}; "
          f"livros com tokens: {len([b for b in val['per_book'] if val['per_book'][b] > 0])}/66.")
    print(f"  Strong: resolvidos {stats['strong_resolved']}, alias {stats['strong_alias']}, "
          f"ambíguos {stats['strong_ambiguous']}, sem resolver {stats['strong_unresolved']}, "
          f"sem lexema {stats['strong_no_lexeme']}.")
    print(f"  Versículos fundidos pelo remap: {stats['merged_verses']}.")
    print("Gerando lotes SQL ...")
    files = write_lots(rows, args["out"], args["batch_size"], generated_at)
    sample_gen = write_sample(rows, args["out"], "gen", 1, generated_at)
    sample_joa = write_sample(rows, args["out"], "joa", 1, generated_at)
    print(f"  {len(files)} lotes + 2 amostras em {args['out']}.")

    report = {
        "generated_at": generated_at,
        "generator": "phase2-interlinear/import_interlinear.py",
        "sources": {
            "morphhb": "Open Scriptures Hebrew Bible (MorphHB), github.com/openscriptures/morphhb — texto WLC domínio público; lema+morfologia CC BY 4.0",
            "morphgnt": "MorphGNT (SBLGNT), github.com/morphgnt/sblgnt — texto SBLGNT CC BY 4.0; morfologia CC BY-SA 3.0",
            "strong": "Open Scriptures Strong's (James Strong, 1890/1894) — domínio público; JSON CC BY-SA",
        },
        "source_sha256": {
            "strongs-greek.js": sha256_file(paths["strong_greek"]),
            "strongs-hebrew.js": sha256_file(paths["strong_hebrew"]),
        },
        "totals": {
            "tokens_total": len(rows),
            "tokens_at": val["per_testament"].get("AT", 0),
            "tokens_nt": val["per_testament"].get("NT", 0),
            "verses_with_tokens": val["verses"],
            "books_with_tokens": len([b for b in val["per_book"] if val["per_book"][b] > 0]),
        },
        "per_book": {b: val["per_book"].get(b, 0) for b, _, _ in DALET_BOOKS},
        "strong_resolution": {
            "resolved": stats["strong_resolved"],
            "alias": stats["strong_alias"],
            "ambiguous_null": stats["strong_ambiguous"],
            "unresolved_null": stats["strong_unresolved"],
            "no_lexeme_null": stats["strong_no_lexeme"],
        },
        "unresolved_lemmas_top": stats["unresolved_lemmas"].most_common(40),
        "ambiguous_lemmas_top": stats["ambiguous_lemmas"].most_common(20),
        "versemap": {
            "full_remaps": len(remap),
            "partial_kept_wlc": [[o, w, k] for o, w, k in partial],
            "merged_verses": stats["merged_verses"],
            "merged_sources_dist": {str(k): v for k, v in sorted(stats["merged_sources_dist"].items())},
            "merged_verse_list": sorted({
                (r["book_id"], r["chapter"], r["verse"]) for r in rows if r["merged_from"]
            }),
        },
        "ketiv_qere": {
            "ketiv_tokens": at_stats["ketiv"],
            "qere_words": at_stats["qere_words"],
            "qere_multi_word_notes": at_stats["qere_multi"],
            "ketiv_empty_qere_omission": at_stats["ketiv_empty_qere"],
            "ketiv_phrase_second_tokens_without_qere": at_stats["ketiv_phrase_second"],
            "notes_non_variant_skipped": at_stats["notes_non_variant"],
        },
        "validation_problems": val["problems"],
        "batch_size": args["batch_size"],
        "files": files,
        "samples": [sample_gen, sample_joa],
        "notes": [
            "portuguese_text/portuguese_order são NULL em todos os tokens (Fase 2b: alinhamento ARC<->original ou glosses PT). Nada inventado.",
            "transliteration é gerada por regra (SBL simplificada) e NÃO revisada; ver README_FASE2.md.",
            "lexical_meaning é o glossário curto KJV em inglês (short_definition_en de Strong).",
            "pronunciation: hebraico vem de Strong; grego é NULL (Strong grego não traz pronúncia).",
            "strong_status: resolved | alias | ambiguous | unresolved | no_lexeme (ver README_FASE2.md).",
        ],
    }
    with open(os.path.join(args["out"], "interlinear_import_report.json"),
              "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)
    print(f"Relatório: {os.path.join(args['out'], 'interlinear_import_report.json')}")

    if args["direct"]:
        url = os.environ.get("SUPABASE_URL")
        if not url:
            print("Modo --direct exige SUPABASE_URL no ambiente.")
            sys.exit(1)
        sent = direct_upsert(rows, url)
        report["direct_upsert"] = {"sent": sent, "at": generated_at}
        with open(os.path.join(args["out"], "interlinear_import_report.json"),
                  "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
        print(f"Upsert direto concluído: {sent} tokens.")

    print("\nPróximo passo: rodar os SQLs no SQL Editor do Supabase "
          "(ver README_FASE2.md).")


if __name__ == "__main__":
    main()
