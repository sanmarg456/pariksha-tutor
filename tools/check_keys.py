"""Checks the answer keys used by the app.

UPSC and APSC print four booklets (series A, B, C, D) with the same questions
in a different order, moved around in blocks. So one series' key, cut into
blocks, must rebuild another series' key exactly. Both were read from the
scanned official keys separately, so a misread letter shows up here.

USED   the key of the booklet each commission put online (the one the app links)
OTHER  another series of the same paper, used only for checking

Run:  python tools/check_keys.py            check only
      python tools/check_keys.py --write    also write data/keys.js
"""
import sys
from collections import Counter
from pathlib import Path

USED = {
    # UPSC Civil Services (Preliminary): the booklets online are all series A
    "upsc-2026-1": "DACBBADACCDACBBBADDB BBDDCCADCBABBBBBCBBC CBCBBCBBCBCABDBBACDA DDAXDABACABCDBCCBBCC CACAACACCDACBBACCDAA",
    "upsc-2026-2": "ADCDAAABDDDBDABDADBC BBBABBDBCBDADCBAABBC CCBDCCCDBDACDCDDDBCD CBABABBAAADBCCDCDABD",
    "upsc-2025-1": "BAABDCAAAACCBAB CBDBCBCDDCCACCC BCBAACDCBBCDCCB BCDDACCAACDDADB DADCACCABDBCBAC BAACDAABBAACDDA DDCDADAAAB",
    "upsc-2025-2": "CDDCCDCBDADADACCBCDC ADADCDBDBCDABBBBBBCB BACBDCCDDCBCDDCADBBC ACCCCBADDDBDDBDCCAAC",
    "upsc-2024-1": "DADACBABABAADCD BDBCXCADAAADACA BDABDADCDCDCDDB CBCDAAXDBBAXBAC DACCBDACDADABDC DDCACCDCBCDBACD ADABCCDDBB",
    "upsc-2024-2": "BCCDBDCCDBAABCBADCBC DCDCABDBADDBCADBACDC CDAABBDADCBCCCCCDDCC ADCCCDADCDDDACDDADBB",
    "upsc-2023-1": "ABBADDCADDCCAACDBCBC DABABBCCBCAACXADBBBC ABBDDBBACDBCACBADDBC ACDDCDACAABCDBBCBDCA ABADCCCDADBBDCBBDDCC",
    "upsc-2023-2": "ADCDBBAADCCABADADACA BBBACBACBCDCBCBCDDCD AAACDCACABDAABBDCADB DDBCDCDDCBBBDDDADAAC",
    # APSC Combined Competitive (Preliminary): series A, except 2022 which is series D
    "apsc-2025-1": "CBABCABCDDCBDACDADCBACCDA BAAAADBDAADDBBBDBCBCCADAA ABBBCBDADBBBCDCCBDCABCADD BAAAABDCDCCAACDCBDCBCAABC",
    "apsc-2025-2": "CBBDBCBCBADCBDBBCAAD ACBBAABBDCAABDCACBBA ACDABCDCAACDCBDADDAD BACCDBDCBCDCBBBDBCDB",
    "apsc-2024-1": "ABDCBABCBACABCBBBADCAABAB DBACACADDBADDCDBCCCDBCDCA ADDBADBAACBBABDDBADAABBCA BABBCBDDDCABCADDAABDCDCAD",
    "apsc-2024-2": "AABCDBDACBADBDBABDCA DBCABDAACBCAADDADBDA BAACCDADBBABCDBBCDDA DAAADDCACCBDBBCCBDCD",
    "apsc-2023-1": "DCBADCBADBBDCDDCCBBDDCBBA BDBDCBACCCACDDBCCDCBDCCCC DCDDACCBABBBBACDBCBCDDAAB BABDBBBCBCBCDBDBDDDCDCADC",
    "apsc-2023-2": "BCACCDBBDCACBABDDACD BBDCDADBBDCADABDDADB DDBADCACDBAABBACDDCD ABDABCDCADBCADDCBAAB",
    "apsc-2022-1": "AABDDDCCDBBADBBBBCCBCABAA DDDDCBBCBBBBDBCCBCCCDDDDC ABABBDCBACAADABABACCXCABD CDBDABCABDCDABAXCAADACDBD",
    "apsc-2022-2": "CDDCBCADCCDCBDCDDCCC CADCACACAACDBBDAABBC ACAACCDCABBADCCDABDB ACCBCABDCDCBAABDADBC",
}
OTHER = {
    "upsc-2026-1": "BBDDCCADCBABBBBBCBBC DACBBADACCDACBBBADDB CABDBBACDADDAXDABACA BCDBCCBBCCCACAACACCD ACBBACCDAACBCBBCBBCB",
    "upsc-2026-2": "DBCCDCDABDCBABABBAAA ACDCDDDBCDCCBDCCCDBD DADCBAABBCBBBABBDBCB DBDABDADBCADCDAAABDD",
    "upsc-2025-1": "CDCCBBCDDABCBAA CDCBBCCBABCBDBC BAABDCAAAABCDDC CACCCDDCDADAAAB AABBAACDDADADCA CCABDCCAACDDADB BCBACBAACD",
    "upsc-2025-2": "DABBBBBBCBADADCDBDBC DADACCBCDCCDDCCDCBDA BDDBDCCAACACCCCBADDD BCDDCADBBCBACBDCCDDC",
    "upsc-2024-1": "DCDDBCBCDABDABD ADCDCAADCDBDBCX DADACBABABCADAA ADACAADABCCDDBB CDCBCDBACDDACCB DACDAAXDBBAXBAC DABDCDDCAC",
    "upsc-2024-2": "DBCADBACDCDCDCABDBAD AABCBADCBCBCCDBDCCDB DDACDDADBBADCCCDADCD BCCCCCDDCCCDAABBDADC",
    "upsc-2023-1": "ABBDDBBACDAACXADBBBC CCAACDBCBCABBADDCADD DABABBCCBCBBDCBBDDCC ABADCCCDADACDDCDACAA BCACBADDBCBCDBBCBDCA",
    "upsc-2023-2": "DCBCBCDDCDBBBACBACBC CABADADACAADCDBBAADC BBDDDADAACDDBCDCDDCB DAABBDCADBAAACDCACAB",
    "apsc-2025-1": "CBDCABCADDBAAAABDCDCCAACD CBDCBCAABCCBABCABCDDCBDAC DADCBACCDABAAAADBDAADDBBB DBCBCCADAAABBBCBDADBBBCDC",
    "apsc-2025-2": "BBAABBCBBDBCBCBADCBD BBCAADACCBCDCBBBDBCD BDCAABDCACBBAACDABCD CAACDCBDADDADBACCDBD",
    "apsc-2024-1": "CABABBCBDDDCABCADDAABDCDC ADABDCBABCBACABCBBBADCAAB ABDBACACADDBADDCDBCCCDBCD CAADDBADBAACBBABDDBADAABB",
    "apsc-2024-2": "DDCACCBDBBCCBDCDBCAB DAACBCAADDADBDABAACC DADBBABCDBBCDDADAAAA ABCDBDACBADBDBABDCAD",
    "apsc-2023-1": "BDBBBCBCBCDBDBDDDCDCADCDC BADCBADBBDCDDCCBBDDCBBABD BDCBACCCACDDBCCDCBDCCCCDC DDACCBABBBBACDBCBCDDAABBA",
    "apsc-2023-2": "DCACBABCACCDBBCDCADB CADDCBAABBDDACDBBDCD ADBBDCADABDDADBDDBAD CACDBAABBACDDCDABDAB",
    "apsc-2022-1": "BDCDBDABCABDCDABAXCAADACD BDAABDDDCCDBBADBBBBCCBCAB AADDDDCBBCBBBBDBCCBCCCDDD DCABABBDCBACAADABABACCXCA",
    "apsc-2022-2": "BDCDCDDCBCADCCDCBDCD CBAABDADBCDCCCCADCAC ACAACDBBDAABBCACAACC DCABBADCCDABDBACCBCA",
}
# questions dropped (UPSC) or given to everyone as grace marks (APSC), from the keys
DROPPED = {"upsc-2026-1": 1, "upsc-2024-1": 3, "upsc-2023-1": 1, "apsc-2022-1": 2}


def blocks(used, other, smallest=4):
    """Match the two keys block by block, longest first.
    Returns the block sizes and how many single letters are left over."""
    a, b, sizes = list(used), list(other), []
    size = len(a)
    while size >= smallest:
        hit = next(((i, j) for i in range(len(a) - size + 1) if None not in a[i:i + size]
                    for j in range(len(b) - size + 1) if a[i:i + size] == b[j:j + size]), None)
        if hit is None:
            size -= 1
            continue
        a[hit[0]:hit[0] + size] = b[hit[1]:hit[1] + size] = [None] * size
        sizes.append(size)
    return sizes, sum(c is not None for c in a)

ok = True
for name in USED:
    a, b = USED[name].replace(" ", ""), OTHER[name].replace(" ", "")
    want = 100 if name.endswith("-1") else 80
    sizes, left = blocks(a, b)
    tens = lambda k: Counter(k[i:i + 10] for i in range(0, len(k), 10))
    good = (len(a) == len(b) == want and set(a) <= set("ABCDX") and Counter(a) == Counter(b)
            and a.count("X") == DROPPED.get(name, 0)
            and (tens(a) == tens(b) or left <= 5))
    ok &= good
    print(f"{name:12} {'OK  ' if good else 'LOOK'} {len(a)}/{len(b)} questions, {a.count('X')} dropped, "
          + ("same blocks of ten" if tens(a) == tens(b) else f"rebuilt from blocks {sizes}, {left} single letters"))

if "--write" in sys.argv and ok:
    out = Path(__file__).resolve().parent.parent / "data" / "keys.js"
    out.parent.mkdir(exist_ok=True)
    rows = ",\n".join(f'  "{n}": "{USED[n].replace(" ", "")}"' for n in USED)
    out.write_text(
        "// Official answer keys (letters only) for the booklets the commissions put online.\n"
        "// X = question dropped by UPSC, or given to everyone as grace marks by APSC.\n"
        "// Written by tools/check_keys.py, which checks every key. Do not edit by hand.\n"
        "const KEYS = {\n" + rows + "\n};\n", encoding="utf-8", newline="\n")
    print("wrote", out)
sys.exit(0 if ok else 1)