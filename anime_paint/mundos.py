"""Mundos: cada uno es una paleta corta. Cambiar de mundo repinta personajes, escenario, cielo y niebla."""
from pintura import tono

MUNDOS = {
    "tinta": dict(  # sumi-e: negro, nieve, puente rojo y energía cian
        cielo=("#dbe5ec", "#7391a8"), niebla=("#a9b8c4", "#d3dde4", "#f4f7f9"), linea="#08080c", choque=("#fbfbf9", "#050508"),
        suelo=("#3a0910", "#a81f2b"), suelo2=("#33080e", "#9a1b27"), suelo3=("#420b13", "#b82632"), viga=("#23060b", "#8c1722"),
        rocas=(("#39424e", "#dfe6eb"), ("#74828f", "#e8edf1"), ("#a3b1bd", "#f1f4f6")),
        piel=("#a0686c", "#f4d6ca"), abrigo=("#3f4860", "#8a97ad", "#f7f7f5"), oscuro=("#08080c", "#1e2029", "#444b5c"), tela=("#04333d", "#0b8296", "#25d3e6"),
        pelo=("#060609", "#191a24", "#4a5468"), oro=("#4a3010", "#d9a53c"), madera=("#0b0a0f", "#33313c"), tinta=("#050508", "#15161f", "#48526a"),
        marca=("#07606f", "#2fe0f0"), hueso=("#8b909a", "#f7f7f5"), fauces=("#26040a", "#a01424"), iris="#1fc3d8", labio="#b3182a"),
    "dia": dict(
        cielo=("#7fa3cf", "#3f6db0"), niebla=("#8d97ab", "#b4bfd0", "#d3dae4"), linea="#120d14", choque=("#fbfaf6", "#07060a"),
        suelo=("#43262c", "#b98650"), suelo2=("#3d2329", "#ad7a48"), suelo3=("#4a2a30", "#c4935c"), viga=("#33191f", "#8f5636"),
        rocas=(("#4b4c5a", "#7b7c88"), ("#666b7d", "#9297a4"), ("#7f8ca6", "#a3aebf")),
        piel=("#a96a70", "#f2d0c2"), abrigo=("#474c6b", "#7d86a6", "#efece6"), oscuro=("#0f0e16", "#2b2b3b", "#50566f"), tela=("#430917", "#83131f", "#dd2c3c"),
        pelo=("#0c0b12", "#252636", "#5b6480"), oro=("#5c3a14", "#dca53e"), madera=("#260f14", "#6e2a2e"), tinta=("#07060a", "#212338", "#5a6485"),
        marca=("#7a0f1c", "#e3303f"), hueso=("#8a8790", "#efeae0"), fauces=("#1a0508", "#5d0f1b"), iris="#c0762b"),
    "neon": dict(
        cielo=("#1d4a5e", "#3b1c78"), niebla=("#2b6b6c", "#56a893", "#93dcbb"), linea="#0a0414", choque=("#ffeefc", "#0a0414"),
        suelo=("#5b2a78", "#d565bd"), suelo2=("#52256e", "#c958b1"), suelo3=("#643084", "#e078ca"), viga=("#241046", "#5a2c8c"),
        rocas=(("#1d1440", "#3a2670"), ("#24205a", "#45348a"), ("#2c2f6c", "#4f4a9c")),
        piel=("#5d3a5c", "#eab4d6"), abrigo=("#3d1f1a", "#8a5418", "#e2a932"), oscuro=("#0b0618", "#231544", "#4b3a86"), tela=("#123a4c", "#1f7a78", "#7fe6c4"),
        pelo=("#6a6fb4", "#d6dcff", "#ffffff"), oro=("#7a4a16", "#ffd45e"), madera=("#160a2a", "#43206c"), tinta=("#06030c", "#22143c", "#6a4aa6"),
        marca=("#1b6f73", "#7fffd0"), hueso=("#7d74a8", "#efe6ff"), fauces=("#1a0208", "#b0122a"), iris="#7fe6c4", brillo=("#7fffd0", .55)),
    "gris": dict(  # todo casi sin color: solo brilla la pintura
        cielo=("#8b9aa3", "#3c4a55"), niebla=("#5d6a72", "#87949b", "#b4bfc4"), linea="#06080b", choque=("#f3f6f7", "#05070a"),
        suelo=("#20272d", "#6d7b83"), suelo2=("#1c2329", "#65727a"), suelo3=("#242c32", "#77858d"), viga=("#12171b", "#4b575f"),
        rocas=(("#262e34", "#5c686f"), ("#39434a", "#74818a"), ("#535f67", "#8d9aa2")),
        piel=("#7c5a58", "#cfa594"), abrigo=("#252d33", "#5a6770", "#c9d2d6"), oscuro=("#07090c", "#1b2026", "#3f4a53"), tela=("#3d0a2e", "#8c1564", "#ec3fae"),
        pelo=("#07090c", "#1d232a", "#56636d"), oro=("#3b444a", "#a9b5ba"), madera=("#0e1114", "#39424a"), tinta=("#030406", "#14181c", "#4d5960"),
        marca=("#8a1263", "#ff4fc0"), hueso=("#76828a", "#e4eaec"), fauces=("#0a0406", "#58203c"), iris="#ff4fc0", brillo=("#ff4fc0", .75)),
}


def materiales(mundo):
    m = MUNDOS[mundo]
    M = {k: tono(k, m[k], p, e, c, v) for k, p, e, c, v in (
        ("piel", .10, (7, 7, 5), .30, 0), ("abrigo", .62, (6, 6, 1.4), [-.13, .42], .008), ("oscuro", .42, (6, 6, 2.2), [.34, .80], 0),
        ("tela", .50, (7, 7, 2.5), [-.10, .36], .006), ("pelo", .38, (60, 60, 2.4), [.30, .76], 0), ("oro", .15, (8, 8, 4), .4, 0),
        ("madera", .25, (30, 30, 2), .3, .01), ("tinta", .55, (1.3, 1.3, 1.1), [.26, .60], 0), ("marca", .3, (20, 20, 3), .22, 0),
        ("hueso", .15, (5, 5, 3), .3, 0), ("fauces", .3, (3, 3, 2), .3, 0))}
    M["bota"] = M["oscuro"].copy()
    M["bota"].name = "bota"
    M["cerda"] = tono("cerda", (m["tinta"][0], m["tinta"][1]), .4, (30, 30, 3), .5)
    for i, k in enumerate(("suelo", "suelo2", "suelo3")):
        M[f"tabla{i}"] = tono(f"tabla{i}", m[k], 0, (11, .38, 1), .25, .006)
    M["viga"] = tono("viga", m["viga"], .06, (3, 3, 3), .3, .006)
    for i in range(3):
        M[f"roca{i}"] = tono(f"roca{i}", m["rocas"][i], .50, (5.5, 5.5, 1.3), .36, .004 if i < 1 else 0)
    osc = lambda h, k: "#" + "".join(f"{int(int(h[i:i + 2], 16) * k):02x}" for i in (1, 3, 5))
    for k, c in (("iris2", osc(m["iris"], .38)), ("parpado", m["tela"][1]), ("linea", osc(m["piel"][0], .45)), ("rubor", m["piel"][0]), ("tinta_plana", m["tinta"][0]), ("ojo", "#f6f3ee"), ("iris", m["iris"]), ("labio", m.get("labio", m["marca"][0])), ("pintura", m["marca"][1]), ("pintura2", m["marca"][0])):
        M[k] = tono(k, (c,), None)
    return M
