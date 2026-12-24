"""What each part of the catalogue shows: the file, the values that change and the views."""
A = {"fitCtx": True}
E = {"e": 1, "num": True, "ctx": False}


def part(path, all=None, names=None, a=None, e=None, **more):
    views = {"armado": {**A, **(a or {})}, **({} if e is False else {"explotado": {**E, **(e or {})}}), **more}
    return {"path": f"parts/{path}.scad", "all": all or {}, "names": names or {}, "views": views}



CP, SMALL, ADAPTER = "parts/cage_plates/", "parts/cage_plates/lens_cage_plate_small.scad", "parts/quick_mount/qm_adapter.scad"
HALF = 15
FRONT = [-0.12, 0.12, 1]


def rods(h, z0, z1, d=6, y=0):
    """The four rods of a cage of spacing 2h, from z0 to z1."""
    return [[sx * h, y + sy * h, (z0 + z1) / 2, "z", z1 - z0, d] for sx in (-1, 1) for sy in (-1, 1)]


def BQ(lens, **k):
    """A bayonet adapter with an enlarger lens screwed on: [part, model] of workshop/parts/enlarger*.js"""
    return {"path": ADAPTER, "preset": "L39 enlarger lens (BQ42 bayonet)", "mat": "second", "name": "Adaptador BQ42 (rosca L39)", "lens": lens, **k}


def cut(at=0.5, axis="x", **k):
    return {"cut": axis, "at": at, "ctx": False, "dir": {"x": [0.9, 0.3, 0.55], "z": [-0.3, 0.3, 1]}[axis], **k}


def row(*items, **k):
    """Variants side by side: the main one and others at their positions."""
    return {"with": list(items), "ctx": False, **k}


# ---- lens seat: three bare lenses of Ø25.4, how they are measured and how they sit (lib/lens_seat.scad) ----
LD, LEDGE, RING_ID = 25.4, 2, 21.4               # lens, height of the ledge, inner diameter of the ring (defaults of the 30 mm plate)
LENSES = {"plana": dict(D=LD, e=4, top=0, bot=0), "planoconvexa": dict(D=LD, e=2.5, top=4.5, bot=0), "biconvexa": dict(D=LD, e=2.5, top=2.25, bot=2.25)}
SHAPE = {"plana": "disk", "planoconvexa": "planoconvex", "biconvexa": "biconvex"}


def sag(r, s, h=LD / 2):
    """Height of a face over its rim at radius r (lens_face_sag)."""
    R = (h * h + s * s) / (2 * s) if s else 0
    return (R * R - r * r) ** .5 - (R * R - h * h) ** .5 if s else 0


def seated(k):
    """The lens in the 30 mm plate, cut through the axis, with the two places where it is held."""
    w, ap = LENSES[k], LD / 2 - 1.5
    rim = LEDGE + sag(ap, w["bot"])
    ring = rim + w["e"] + sag(RING_ID / 2, w["top"])
    hold = [(ap + LD / 2) / 2 if not w["bot"] else ap, LEDGE], [(RING_ID / 2 + LD / 2) / 2 if not w["top"] else RING_ID / 2, ring]
    return {"ch": {"lens_shape": SHAPE[k], "lens_edge_t": w["e"], "lens_center_t": w["e"] + w["top"] + w["bot"]}, "cut": "x", "at": 0.5, "ctx": False, "hw": False,
            "dir": [1, 0, 0], "W": 960, "H": 1200, "with": [{"slice": w, "pos": [-0.03, 0, rim]}], "fit": [[0, -17.5, -8], [0, 17.5, 18]],
            "notes": [{"at": [0, 13.2, ring + 2], "to": [0.24, 0.2], "t": "aro"}, {"at": [0, 12.8, rim + 1], "to": [0.72, 0.13], "t": "alojamiento"}, {"at": [0, 11.6, 1.2], "to": [0.72, 0.28], "t": "escalón"}],
            "marks": [[0, s * r, z] for r, z in hold for s in (1, -1)]}


def measured(k):
    """The lens from the side, with what has to be measured."""
    w, h = LENSES[k], LD / 2
    c = w["e"] + w["top"] + w["bot"]
    dims = [{"a": [0, -h, w["e"] / 2], "b": [0, h, w["e"] / 2], "o": [0, 0, -11], "t": "diámetro", "tp": [125, 0]},
            {"a": [0, h, 0], "b": [0, h, w["e"]], "o": [0, 5, 0], "t": "borde", "tp": [150, 0]}]
    if k != "plana":
        dims.append({"a": [0, 0, -w["bot"]], "b": [0, 0, w["e"] + w["top"]], "o": [0, -h - 5, 0], "t": "centro", "tp": [165, 0]})
    return {"show": [], "ctx": False, "dir": [1, 0.05, 0.12], "W": 1200, "H": 1000, "with": [{"glass": w}], "fit": [[0, -19.5, -23], [0, 19.5, 21]], "dims": dims}


def caliper(k, d, pos, rot, fit, **o):
    return {"show": [], "ctx": False, "W": 1200, "H": 1000, "dir": [-0.35, 0.18, 1], "with": [{"caliper": d}, {"glass": LENSES[k], "pos": pos, "rot": rot}], "fit": fit, **o}


# not in the catalogue: coupons and the parts the owner left out (2026-12-24, not ready or not tested)
SKIP = ["test_coupons/", "rails/", "iris_cage_plate", "focus_cage_plate", "mirror_mount_right_angle"]
SHOTS = {
    # the cover: a 30 mm cage with several plates on two post mounts
    "portada": {"path": SMALL, "names": {}, "views": {"montaje": {
        "ctx": False, "W": 2000, "H": 1200, "dx": 290, "zoom": 0.97, "dir": [-0.75, 0.42, 0.85], "hide": ["Prisionero M4 × 10", "Tuerca M4"],
        "with": [
            {"path": CP + "xy_cage_plate.scad", "pos": [0, 0, 48], "hide": ["Prisionero M4 × 10", "Tuerca M4"]},
            {"path": CP + "slit_cage_plate.scad", "pos": [0, 0, 100], "hide": ["Prisionero M4 × 10"]},
            {"path": CP + "alignment_target.scad", "pos": [0, 0, 143], "mat": "third"},
            {"path": "parts/cage_mounts/cage_post_mount.scad", "pos": [0, 0, 24], "mat": "third"},
            {"path": "parts/cage_mounts/cage_post_mount.scad", "pos": [0, 0, 122], "mat": "third"}],
        "rods": rods(HALF, -20, 170) + [[0, -53, 30, "y", 50, 12.7], [0, -53, 128, "y", 50, 12.7]]},
        # one lens seat for every mount: two lenses in the 30 mm plate, the second one also in an OPM32
        "asiento": row({"path": SMALL, "ch": {"lens_d_set": 17}, "pos": [56, 0, 0]},
                       {"path": "parts/opm32/opm32_mount.scad", "ch": {"mount": "lens", "lens_d": 17}, "pos": [108, 0, 0], "mat": "third"},
                       W=2000, H=900, dir=[-0.25, 0.2, 1]),
        "medir_diametro": caliper("biconvexa", LD, [LD / 2, -25, -1.25], [0, 0, 0], [[-14, -42, 0], [44, 8, 0]]),
        "medir_borde": caliper("biconvexa", 2.7, [0.1, -51.9, 0], [0, 90, 0], [[-24, -66, 0], [32, -18, 0]]),
        "medir_centro": caliper("biconvexa", 7, [2.25, -30, 0], [0, 90, 0], [[-24, -50, 0], [32, -2, 0]]),
        **{f"cotas_{k}": measured(k) for k in LENSES}, **{f"asiento_{k}": seated(k) for k in LENSES}}},

    "lens_cage_plate_small": part(
        "cage_plates/lens_cage_plate_small", names={"Aro": "Aro de retención"},
        e={"move": {"Lente": [0, 0, 17], "Aro de retención": [0, 0, 32], "Tuerca M4": [0, 0, 50]}},
        corte=cut(),
        variantes=row({"path": SMALL, "ch": {"optic": "cylinder"}, "pos": [54, 0, 0], "mat": "third"},
                      {"path": SMALL, "ch": {"lower_rods": "snap"}, "pos": [108, 0, 0]},
                      {"path": SMALL, "ch": {"standard": "16mm"}, "pos": [156, -8, 0], "mat": "third"},
                      W=2000, H=900, dir=[-0.25, 0.3, 1])),
    "lens_cage_plate": part(
        "cage_plates/lens_cage_plate", names={"Aro": "Aro de retención"},
        e={"move": {"Lente": [0, 0, 26], "Aro de retención": [0, 0, 48], "Tuerca M4": [0, 0, 66]}},
        qm={**E, "ch": {"standard": "60mm", "lens_mount": "qm"},
            "with": [{"path": ADAPTER, "pos": [0, 0, 30], "mat": "second", "name": "Adaptador QM42 (rosca L39)"}]},
        # the bayonet on 60 mm: one enlarger lens on its way in, two more waiting with their own adapters
        bayoneta={**E, "preset": "60 mm - BQ42 bayonet", "hw": False, "page": 2, "W": 2000, "H": 1100, "dir": [-0.55, 0.3, 1],
                  "with": [{"path": ADAPTER, "preset": "BQ42 spring ring (TPU)", "ch": {"part": "spring"}, "pos": [0, 0, 26], "solid": True, "mat": "third", "name": "Aro resorte de TPU"},
                           BQ(["nikold", "50"], pos=[0, 0, 50]), BQ(["nikold", "80"], pos=[92, 32, 30]), BQ(["nikkor", "105"], pos=[92, -32, 30])]},
        bayoneta_puesta={"page": 2, "preset": "60 mm - BQ42 bayonet", "ctx": False, "dir": [-0.75, 0.35, 0.85], "with": [BQ(["nikold", "50"], top=14.8)], "rods": rods(30, -45, 55)},
        varillas=row({"path": CP + "lens_cage_plate.scad", "ch": {"standard": "60mm", "rod_mount": "through"}, "pos": [88, 0, 0], "mat": "third"},
                     {"path": CP + "lens_cage_plate.scad", "ch": {"standard": "60mm", "rod_mount": "mixed"}, "pos": [176, 0, 0]},
                     ch={"standard": "60mm"}, W=2000, H=900, dir=[-0.2, 0.25, 1])),
    "xy_cage_plate": part(
        "cage_plates/xy_cage_plate", names={"Carro": "Carro (centro móvil)"},
        corte=cut(0.42, "z", dir=[-0.2, 0.2, 1], num=True),
        rms={"preset": "30 mm, ±1 mm, RMS objective", "ctx": False}),
    "slit_cage_plate": part(
        "cage_plates/slit_cage_plate", names={"Cuchilla": "Filo de cutter", "Perno Ø2 × 6 (alambre o clavo)": "Perno de acero Ø2 × 6"},
        e={"dir": [-0.85, 0.42, 0.75], "move": {"Tapa": [0, 0, 60], "Tornillo fresado M3 × 8": [0, 0, 78], "Filo de cutter": [0, 0, 38], "Imán Ø4 × 2": [0, 0, 20],
                                               "Perno de acero Ø2 × 6": [0, 0, 18], "Cuña": [0, 0, 36]}},
        mecanismo={"ctx": False, "num": True, "ch": {"opening": 1}, "hide": ["Tapa", "Tornillo fresado M3 × 8"], "dir": [-0.1, 0.2, 1]},
        corte=cut()),
    "alignment_target": part("cage_plates/alignment_target", names={"Marcas": "Marcas (segundo color)"}, e={"move": {"Marcas (segundo color)": [0, 0, 22]}},
                             frente={"dir": FRONT}, atras={"ctx": False, "dir": [-0.5, 0.35, -0.9]}),
    "cage_adapter_plate": part(
        "cage_plates/cage_adapter_plate",
        uso={"ctx": False, "dir": [-0.9, 0.4, 0.8],
             "with": [{"path": SMALL, "pos": [0, 0, -45], "mat": "third"},
                      {"path": CP + "lens_cage_plate.scad", "ch": {"standard": "60mm"}, "pos": [0, 0, 45], "mat": "third"}],
             "rods": rods(15, -65, 10) + rods(30, 0, 75)}),
    "cage_cube": part("cage_cubes/cage_cube", all={"owners": True}, names={"Pieza": "Pieza del cubo (4 iguales)"}, a={"beam": True},
                      e={"hide": ["Tuerca M3", "Prisionero M3 × 8", "Prisionero M3 × 12"]},
                      pieza={**E, "only": 0, "dir": [0.9, 0.45, 0.6]}, corte=cut(0.5)),
    "cage_cube_insert_rotary": part(
        "cage_cubes/cage_cube_insert_rotary", names={"Aro": "Aro fijo", "Rotor": "Rotor con perilla", "Carro": "Portavidrio"}, a={"beam": True},
        e={"W": 1600, "H": 1600, "dir": [0.9, 0.35, -0.5], "move": {"Rotor con perilla": [0, 0, 40], "Tubo de PTFE Ø4 × 110": [0, 0, 0], "Portavidrio": [0, 0, -44],
                                              "Cubreobjetos": [0, 0, -84], "Tornillo Allen M3 × 8": [0, 0, -34]}},
        corte=cut(0.5, ctx=True)),
    "cage_post_mount": part("cage_mounts/cage_post_mount", frente={"dir": FRONT},
                            variantes=row({"path": "parts/cage_mounts/cage_post_mount.scad", "ch": {"standard": "60mm"}, "pos": [0, -10, 40], "mat": "third"},
                                          {"path": "parts/cage_mounts/cage_post_mount.scad", "ch": {"standard": "100mm"}, "pos": [0, -10, 80]},
                                          ch={"standard": "16mm"}, hw=False, dir=[-0.5, 0.6, 0.85])),
    "cage_bridge": part("cage_mounts/cage_bridge", e=False, names={"Cage bridge": "Puente"}, pieza={"ctx": False},
                        uso={"ctx": False, "with": [{"path": SMALL, "pos": [0, y, z], "mat": "third" if y else "second", "hide": ["Prisionero M4 × 10", "Tuerca M4"]} for y in (0, -45) for z in (-25, 25)],
                             "rods": rods(15, -45, 55) + rods(15, -45, 55, y=-45), "dir": [-0.9, 0.35, 0.8]}),
    "cage_cover": part("cage_covers/cage_cover", names={"Medios marcos": "Medio marco"}),
    "filter_holder_slot": part("filter_holders/filter_holder_slot", frente={"dir": FRONT}, corte=cut(ctx=True, hide=["Varilla Ø6", "Post Ø10"], zoom=0.8)),
    "qm_adapter": part("quick_mount/qm_adapter", e=False, corte=cut(),
                       familia=row({"path": ADAPTER, "preset": "RMS objective (QM42)", "pos": [58, 0, 0]},
                                   {"path": ADAPTER, "preset": "M42 x 1 male - Pentax bellows / helicoid (QM42)", "pos": [116, 0, 0]},
                                   {"path": ADAPTER, "preset": "L39 enlarger lens (BQ42 bayonet)", "pos": [0, -62, 0], "mat": "second"},
                                   {"path": ADAPTER, "preset": "C-mount camera (BQ42 bayonet)", "pos": [58, -62, 0], "mat": "second"},
                                   {"path": ADAPTER, "preset": "BQ42 spring ring (TPU)", "ch": {"part": "spring"}, "pos": [116, -62, 0], "solid": True, "mat": "second"},
                                   {"path": ADAPTER, "preset": "M30 x 1.5 OptSys tube (QM30)", "pos": [30, -118, 0], "mat": "third"},
                                   {"path": ADAPTER, "preset": "Tube sleeve Ø25 (QM30)", "pos": [86, -118, 0], "mat": "third"}, dir=[-0.15, 0.75, 0.85])),
    "opm32_mount": part("opm32/opm32_mount", atras={**A, "dir": [0.75, 0.4, 0.85]},
                        lente={**E, "preset": "Lens Ø25.4 (3 mm edge) + retaining ring", "names": {"Aro": "Aro de retención"}, "move": {"Lente": [0, 0, 16], "Aro de retención": [0, 0, 32]}},
                        variantes=row({"path": "parts/opm32/opm32_mount.scad", "preset": "LED Ø25 (bore 25.2)", "pos": [64, 0, 0], "mat": "third"},
                                      {"path": "parts/opm32/opm32_mount.scad", "preset": "RMS objective", "pos": [120, 0, 0]},
                                      {"path": "parts/opm32/opm32_mount.scad", "preset": "QM42 receptor", "pos": [184, 0, 0], "mat": "third"}, W=2000, H=900, dir=[-0.2, 0.25, 1])),
    "mirror_mount_kinematic": part(
        "mirror_mounts/mirror_mount_kinematic", names={"Placa": "Placa (porta óptica)"}, e={"move": {"Placa (porta óptica)": [0, 0, 34], "Bola de acero Ø4,76": [0, 0, 14], "Vidrio 7 × 7 × 1": [0, 0, 22]}, "dir": [-0.85, 0.45, 0.75]},
        atras={**A, "dir": [-0.6, 0.45, -0.85]}, corte=cut(0.17, flip=True, dir=[-0.9, 0.3, 0.55]),
        variantes=row(*[{"path": "parts/mirror_mounts/mirror_mount_kinematic.scad", "ch": {"optic": o}, "pos": [x, 0, 0]} for o, x in (("flat", 46), ("open", 92))],
                      rods=[[x + 1, -43, -14, "y", 50, 12.7] for x in (0, 46, 92)], W=2000, H=1200, dir=[-0.35, 0.3, 1])),
    "kinematic_platform": part(
        "stages/kinematic_platform", names={"Placa": "Plataforma"},
        e={"H": 1500, "dir": [-0.55, 0.45, 0.85], "move": {"Plataforma": [0, 0, 44], "Bola de acero Ø4,76": [0, 0, 9], "Tuerca M6": [60, 0, 44], "Vidrio 7 × 7 × 1": [0, 0, 20]}},
        abajo={**A, "dir": [-0.6, -0.45, 0.85]}, corte=cut(0.87)),
    "rotation_stage": part(
        "stages/rotation_stage", names={"Cuerpo": "Mesa giratoria", "Collar": "Collar con brazo tangente", "Escala": "Escala (segundo color)", "Índice": "Índice (segundo color)"},
        e={"H": 2000, "force": ["Índice (segundo color)"], "dir": [-0.6, 0.34, 0.85],
           "move": {"Índice (segundo color)": [0, 0, 10], "Mesa giratoria": [0, 0, 44], "Escala (segundo color)": [0, 0, 44], "Collar con brazo tangente": [0, 0, 84],
                    "Rodamiento 608ZZ": [0, 0, -34], "Arandela M5": [0, 0, -46], "Resorte Ø7,5, alambre 1, montado 6,8": [0, 0, -54], "Arandela M3": [0, 0, -62], "Tornillo Allen M3 × 25": [0, 0, -72]}},
        corte=cut()),
    "screen_holder": part("screens/screen_holder", corte=cut(ctx=True, hide=["Post Ø12,7"], zoom=0.75)),
    "v_clamp": part("accessories/v_clamp", e={"move": {"Barra": [0, 14, 0]}},
                    variantes={"ch": {"cyl_d": 10}, "ctx": True, "fitCtx": True, "with": [{"path": "parts/accessories/v_clamp.scad", "ch": {"cyl_d": 20}, "pos": [60, 0, 0], "ctx": True}], "dir": FRONT}),
    "cross_clamp": part("clamps/cross_clamp", names={"Half a": "Mitad A", "Half b": "Mitad B"}),
    "post_collar": part("accessories/post_collar", all={"preset": "M3, collar 10 high (Ø10 post)"}),
    "cable_clip": part("accessories/cable_clip", e=False, tres={**A, "ch": {"cables": 3}}),
    "thumbscrew": part("thumbscrews/thumbscrew", names={"Tornillo o tuerca dibujados": "Tornillo Allen M4 + tuerca M4"}, corte=cut(),
                       moleteados=row(*[{"path": "parts/thumbscrews/thumbscrew.scad", "ch": {"knurl": k}, "pos": [x, 0, 0], "mat": m, "hw": False}
                                        for k, x, m in (("diamond", 22, "second"), ("grooves", 44, "third"), ("lobes", 66, "body"))], hw=False, W=2000, H=900, dir=[-0.1, 0.7, 0.85])),
    "optics_organizer": part("storage/optics_organizer", e=False, a={},
                             contenidos=row(*[{"path": "parts/storage/optics_organizer.scad", "ch": {"content": c}, "pos": [x, y, 0], "ctx": True, "mat": m}
                                              for c, x, y, m in (("rods", 88, 0, "second"), ("holders", 0, -88, "third"), ("screws", 88, -88, "body"))], ctx=True, fitCtx=True)),
}
