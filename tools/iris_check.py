#!/usr/bin/env python3
"""Check the leaf geometry of the OptSys iris diaphragm (docs/design/iris_cage_plate.md).

Simulates the leaves in 2D (front view) as the iris closes and reports, for the
whole travel from fully open to the d_min stop:

  - light leaks: any opening other than the central aperture (must be none),
  - roundness of the aperture: inscribed / circumscribed circle about the axis,
  - leaf stack: the most leaves over any point (sets the gap between stator and ring),
  - the leaves stay inside the pocket,
  - the rotor slots (one per leaf): gap to the neighbour slot and slot inclination
    (pressure angle), the rotor's inner radius against the clear aperture,
  - the stator window wall between each drive-pin window and its pivot hole.

Kinematics: leaf i pivots on the stator at (pivot_r, 360 i / leaves). Its drive
pin, on the leaf at (drive_r, drive_angle) from the pivot, runs in a slot of the
rotor. The rotor turns linearly with the leaf: lever_travel degrees from open to
the d_min stop. Leaf rotation is counterclockwise seen from the front (+Z toward
the viewer); the rotor turns the same way.

Parameter names follow the design note; defaults are the agreed 30 mm iris.

    pip install shapely numpy matplotlib      (matplotlib only for --plot)
    python tools/iris_check.py
    python tools/iris_check.py --leaves 8 --leaf-span 90 --lever-travel 30
    python tools/iris_check.py --plot iris.png

Exit status 1 if a check fails.
"""
import argparse
import sys

import numpy as np
import shapely
from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union


def args_parse(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    a = p.add_argument
    a("--leaves", type=int, default=10, help="number of leaves")
    a("--aperture-d", type=float, default=18.0, help="clear aperture, fully open")
    a("--d-min", type=float, default=1.5, help="aperture at the closing stop")
    a("--leaf-span", type=float, default=88.0, help="angular length of a leaf (deg, from its pivot)")
    a("--edge-margin", type=float, default=0.3, help="leaf inner edge outside the aperture, fully open")
    a("--leaf-outer-r", type=float, default=14.58, help="outer edge radius of the leaf (fully open)")
    a("--pivot-r", type=float, default=12.4, help="pivot circle radius")
    a("--pivot-boss", type=float, default=2.1, help="leaf material radius around the pivot")
    a("--pin-d", type=float, default=2.0, help="pivot and drive pin diameter")
    a("--pin-clearance", type=float, default=0.15, help="radial clearance of pins in holes / slots")
    a("--drive-r", type=float, default=13.0, help="drive pin radius on the leaf (fully open)")
    a("--drive-angle", type=float, default=14.5, help="drive pin angle from the pivot (deg)")
    a("--lever-travel", type=float, default=22.0, help="rotor rotation from open to the d_min stop (deg)")
    a("--slot-wall", type=float, default=0.8, help="minimum rotor wall between neighbour slots")
    a("--rotor-rim", type=float, default=0.6, help="rotor wall inside and outside the slots")
    a("--leaf-t", type=float, default=0.48, help="leaf thickness")
    a("--gap-clearance", type=float, default=0.3, help="clearance added to the leaf stack")
    a("--pocket-r", type=float, default=15.0, help="pocket radius at the leaves (they must stay 0.2 inside)")
    a("--plot", metavar="PNG", help="draw open, half way and the d_min stop to this file")
    return p.parse_args(argv)


def leaf_shape(o):
    """Leaf fully open, pivot on +X. Annular sector from its pivot to leaf_span, plus the pivot boss."""
    rb = o.aperture_d / 2 + o.edge_margin
    a = np.radians(np.linspace(0, o.leaf_span, 240))
    outer = np.c_[o.leaf_outer_r * np.cos(a), o.leaf_outer_r * np.sin(a)]
    inner = np.c_[rb * np.cos(a[::-1]), rb * np.sin(a[::-1])]
    sector = Polygon(np.vstack([outer, inner])).buffer(0)
    return sector.union(Point(o.pivot_r, 0).buffer(o.pivot_boss, 64))


def place(leaf, o, beta):
    piv = (o.pivot_r, 0)
    return [rotate(rotate(leaf, beta, origin=piv), 360 * i / o.leaves, origin=(0, 0))
            for i in range(o.leaves)]


def aperture(leaves, o):
    """Central opening, its inscribed and circumscribed radii about the axis, and the stray area."""
    hole = Point(0, 0).buffer(o.aperture_d / 2, 720).difference(unary_union(leaves))
    parts = [g for g in getattr(hole, "geoms", [hole]) if g.area > 1e-5]
    centre = [g for g in parts if g.contains(Point(0, 0))]
    stray = sum(g.area for g in parts if not g.contains(Point(0, 0)))
    if not centre:
        return None, 0.0, 0.0, stray
    c = centre[0]
    xy = np.asarray(c.exterior.coords)
    return c, c.exterior.distance(Point(0, 0)), np.hypot(xy[:, 0], xy[:, 1]).max(), stray


def max_stack(leaves, r):
    g = np.linspace(-r, r, 121)
    x, y = np.meshgrid(g, g)
    count = sum(shapely.contains_xy(lf, x, y).astype(int) for lf in leaves)
    return int(count.max())


def drive_pin(o, beta):
    d0 = Point(o.drive_r * np.cos(np.radians(o.drive_angle)), o.drive_r * np.sin(np.radians(o.drive_angle)))
    return rotate(d0, beta, origin=(o.pivot_r, 0))


def main(argv=None):
    o = args_parse(argv)
    leaf = leaf_shape(o)
    fails = []

    # Close step by step until the aperture reaches d_min.
    rows, beta = [], 0.0
    while True:
        lv = place(leaf, o, beta)
        c, rin, rout, stray = aperture(lv, o)
        rows.append((beta, 2 * rin, (rin / rout) if rout else 0.0, stray, lv))
        if 2 * rin <= o.d_min or beta > 90:
            break
        beta += 0.25
    # Interpolate the stop angle between the last two steps.
    (b0, d0, *_), (b1, d1, *_) = rows[-2], rows[-1]
    beta_stop = b0 + (b1 - b0) * (d0 - o.d_min) / (d0 - d1) if d0 != d1 else b1
    rows = [r for r in rows if r[0] <= beta_stop + 1e-9]
    if beta_stop > 90:
        fails.append(f"the leaves never close to d_min {o.d_min}")

    stray_max = max(r[3] for r in rows)
    if stray_max > 1e-3:
        fails.append(f"light leak: {stray_max:.3f} mm² outside the central aperture")
    worst = min(r[2] for r in rows if r[1] < o.aperture_d - 0.5)
    lim = o.pocket_r + 1
    stack = max(max_stack(r[4], lim) for r in rows[:: max(1, len(rows) // 12)] + [rows[-1]])
    leaf_rmax = max(max(np.hypot(*np.asarray(g.exterior.coords).T).max() for g in r[4]) for r in rows)
    if leaf_rmax > o.pocket_r - 0.2:
        fails.append(f"leaves reach r {leaf_rmax:.2f}, pocket r {o.pocket_r}")

    # Drive pin inside the leaf.
    pin_r = o.pin_d / 2
    pin_edge = o.leaf_outer_r - o.drive_r - pin_r
    if pin_edge < 0.5:
        fails.append(f"drive pin {pin_edge:.2f} from the leaf outer edge (< 0.5)")

    # Rotor slot: drive pin path in the rotor frame.
    k = o.lever_travel / beta_stop
    betas = np.linspace(0, beta_stop, 80)
    pts = [rotate(drive_pin(o, b), -k * b, origin=(0, 0)).coords[0] for b in betas]
    slot = LineString(pts)
    gap = slot.distance(rotate(slot, 360 / o.leaves, origin=(0, 0)))
    need = o.pin_d + 2 * o.pin_clearance + o.slot_wall
    if gap < need:
        fails.append(f"rotor slots {gap:.2f} apart (centre lines), need {need:.2f}")
    p = np.asarray(pts)
    rs = np.hypot(p[:, 0], p[:, 1])
    ph = np.unwrap(np.arctan2(p[:, 1], p[:, 0]))
    incl = np.degrees(np.arctan2(np.abs(np.gradient(rs)), np.abs(np.gradient(ph) * rs)))
    rotor_in = rs.min() - pin_r - o.pin_clearance - o.rotor_rim
    rotor_out = rs.max() + pin_r + o.pin_clearance + o.rotor_rim
    if rotor_in < o.aperture_d / 2 - 0.05:
        fails.append(f"rotor inner radius {rotor_in:.2f} cuts into the aperture (r {o.aperture_d / 2})")
    if rotor_out > o.pocket_r - 0.2:
        fails.append(f"rotor outer radius {rotor_out:.2f} past the pocket")

    # Stator window (drive pin path about the pivot) against the pivot hole.
    s = Point(o.pivot_r, 0).distance(drive_pin(o, 0))
    window_wall = s - 2 * (pin_r + o.pin_clearance)
    path = LineString([drive_pin(o, b).coords[0] for b in betas])
    others = [rotate(Point(o.pivot_r, 0), 360 * i / o.leaves, origin=(0, 0)) for i in range(1, o.leaves)]
    window_wall = min(window_wall, min(path.distance(q) for q in others) - 2 * (pin_r + o.pin_clearance))
    if window_wall < 0.8:
        fails.append(f"stator wall between a window and a pivot hole {window_wall:.2f} (< 0.8)")

    print(f"Iris: {o.leaves} leaves of {o.leaf_span:g} deg, Ø{o.aperture_d:g} -> Ø{o.d_min:g}")
    print(f"  leaf rotation to the stop: {beta_stop:.1f} deg; rotor (lever) travel {o.lever_travel:g} deg")
    print("  aperture  roundness")
    for target in (16, 12, 8, 5, 3, 2):
        if target >= o.aperture_d or target < o.d_min:
            continue
        r = min(rows, key=lambda r: abs(r[1] - target))
        print(f"   Ø{r[1]:5.2f}    {r[2]:.3f}")
    print(f"  worst roundness {worst:.3f}; light leak {stray_max:.4f} mm²")
    print(f"  leaf stack max {stack} -> gap {stack * o.leaf_t + o.gap_clearance:.2f} "
          f"(leaf_t {o.leaf_t:g} + {o.gap_clearance:g})")
    print(f"  leaves reach r {leaf_rmax:.2f} (pocket r {o.pocket_r:g}); drive pin {pin_edge:.2f} from the leaf edge")
    print(f"  rotor slot r {rs.min():.2f}..{rs.max():.2f}, {gap:.2f} between slots (need {need:.2f}), "
          f"inclination {incl.min():.0f}..{incl.max():.0f} deg")
    print(f"  rotor r {rotor_in:.2f}..{rotor_out:.2f}; stator window to pivot hole wall {window_wall:.2f}")

    if o.plot:
        draw(o, leaf, beta_stop, k, slot)
        print(f"  drawing: {o.plot}")

    for f in fails:
        print("FAIL: " + f)
    return 1 if fails else 0


def draw(o, leaf, beta_stop, k, slot):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import Circle
    from matplotlib.patches import Polygon as Patch

    fig, axs = plt.subplots(1, 3, figsize=(13, 4.6))
    for ax, beta in zip(axs, (0.0, beta_stop / 2, beta_stop)):
        lv = place(leaf, o, beta)
        for lf in lv:
            ax.add_patch(Patch(np.asarray(lf.exterior.coords), fc=(0.12, 0.12, 0.14, 0.45), ec="k", lw=0.5))
        c, rin, rout, _ = aperture(lv, o)
        if c is not None:
            ax.add_patch(Patch(np.asarray(c.exterior.coords), fc="#fff6c8", ec="#c89400", lw=1))
        rot = k * beta
        for i in range(o.leaves):
            sl = rotate(slot, 360 * i / o.leaves + rot, origin=(0, 0))
            ax.plot(*np.asarray(sl.coords).T, color="#2a7de1", lw=1.2)
            pv = rotate(Point(o.pivot_r, 0), 360 * i / o.leaves, origin=(0, 0))
            dp = rotate(drive_pin(o, beta), 360 * i / o.leaves, origin=(0, 0))
            ax.add_patch(Circle((pv.x, pv.y), o.pin_d / 2, fc="#e8b04a", ec="k", lw=0.4))
            ax.add_patch(Circle((dp.x, dp.y), o.pin_d / 2, fc="#d0453a", ec="k", lw=0.4))
        ax.add_patch(Circle((0, 0), o.pocket_r, fill=False, ec="#777", lw=0.8))
        ax.add_patch(Circle((0, 0), o.aperture_d / 2, fill=False, ec="#999", lw=0.6, ls=":"))
        ax.set_xlim(-o.pocket_r - 1, o.pocket_r + 1)
        ax.set_ylim(-o.pocket_r - 1, o.pocket_r + 1)
        ax.set_aspect("equal")
        ax.axis("off")
        ax.set_title(f"leaves {beta:.1f}°, rotor {rot:.1f}°: Ø{2 * rin:.1f}, roundness {rin / rout:.2f}")
    fig.text(0.5, 0.02, "yellow: pivot pins (stator)   red: drive pins   blue: rotor slot centre lines",
             ha="center", fontsize=9)
    plt.tight_layout(rect=(0, 0.05, 1, 1))
    plt.savefig(o.plot, dpi=120)


if __name__ == "__main__":
    sys.exit(main())
