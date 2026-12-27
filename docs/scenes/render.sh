#!/usr/bin/env bash
# Renders the gallery images that combine several parts or variants:
#   docs/mirror_mount_kinematic_family.png  the three plate versions on posts
#   docs/mirror_mount_kinematic_kelvin.png  back of the plate: Kelvin seats
#   docs/cage_plate_standards.png           lens cage plate, four standards
#   docs/cage_plate_mounts.png              lens, QM42 and BQ42 mounts, exploded
#   docs/lens_cage_plate_rods.png           rod_mount: compliant, through, mixed
#   docs/bayonet_both_faces.png            bayonet plate, an adapter on each face
#   docs/lens_cage_plate_section.png        section with a biconvex lens
#   docs/qm_adapters.png                    QM / BQ receptor and adapters
#   docs/optics_organizer.png               Gridfinity bins for posts, rods, holders, screws
#   docs/optics_organizer_plates.png        Gridfinity bin with 30 mm cage plates
#   docs/iris_cage_plate_exploded.png       30 mm iris plate, exploded
#   docs/slit_cage_plate_exploded.png       30 mm slit plate open, its cover beside it
#   docs/slit_cage_plate_large_exploded.png 50 mm slit plate open, its cover beside it
#   docs/screen_holder.png                  screen holder with a card on a post
#   docs/cage_cover.png                     cage cover, the top lid lifted off
# The parts are exported to STL in a temporary folder and placed by the
# scenes in this folder. Usage: docs/scenes/render.sh (from the repo root).
set -euo pipefail
cd "$(dirname "$0")/../.."

if [ -z "${OPENSCAD:-}" ]; then
    for exe in "/c/Program Files/OpenSCAD"*Nightly*/openscad.com openscad; do
        if command -v "$exe" >/dev/null 2>&1 || [ -x "$exe" ]; then OPENSCAD=$exe; break; fi
    done
fi
build=${BUILD:-$(mktemp -d)}
mkdir -p "$build"
echo "Building in $build"
osc() { "$OPENSCAD" --backend=Manifold -q "$@"; }
img="--imgsize=1600,1000 --colorscheme=Tomorrow --autocenter --viewall"

# --- compact kinematic mount -------------------------------------------------------
osc -o "$build/knob.stl" -p parts/thumbscrews/thumbscrew.json -P "M3 cap, Ø12" -D 'part="knob"' parts/thumbscrews/thumbscrew.scad
for optic in round flat open; do
    for comp in body plate metal glass knobs post holder; do
        osc -o "$build/km_${optic}_$comp.stl" -D 'part="none"' -D "optic=\"$optic\"" -D "comp=\"$comp\"" \
            -D "knob_stl=\"$build/knob.stl\"" docs/scenes/kinematic_parts.scad
    done
done
osc -o docs/mirror_mount_kinematic_family.png $img --camera=0,0,0,70,0,28,0 \
    -D "dir=\"$build\"" docs/scenes/kinematic_family.scad
osc -o docs/mirror_mount_kinematic_kelvin.png $img --camera=0,0,0,230,0,-160,0 \
    -D 'part="none"' -D 'comp="kelvin"' docs/scenes/kinematic_parts.scad

# --- lens cage plate -----------------------------------------------------------------
# binary STL, few chamfer steps: the scenes import them much faster
plate=parts/cage_plates/lens_cage_plate.scad
cp_part() { local name=$1; shift; osc --export-format binstl -o "$build/cp_$name.stl" -D 'part="plate"' -D chamfer_steps=2 -D thread_zres=8 "$@" $plate; }
for std in 50mm 60mm 70mm 100mm; do cp_part $std -D "standard=\"$std\"" & done; wait
cp_part ring -D 'part="ring"' -D 'standard="70mm"' &
cp_part qm -D 'standard="70mm"' -D 'lens_mount="qm"' &
cp_part bq -D 'standard="70mm"' -D 'lens_mount="bayonet"' &
cp_part bq60 -D 'standard="60mm"' -D 'lens_mount="bayonet"' &
cp_part through -D 'standard="60mm"' -D 'rod_mount="through"' &
cp_part mixed -D 'standard="60mm"' -D 'rod_mount="mixed"' &
wait
cp "$build/cp_60mm.stl" "$build/cp_compliant.stl"
osc --export-format binstl -o "$build/cp_spring.stl" -p parts/quick_mount/qm_adapter.json -P "L39 enlarger lens (BQ42 bayonet)" -D 'part="spring"' parts/quick_mount/qm_adapter.scad
osc -o docs/lens_cage_plate_section.png --imgsize=1600,1000 --colorscheme=Tomorrow --camera=-8,-10,10,62,0,300,175 -D 'part="assembly"' -D 'section=true' \
    -D 'show_dims=false' -D 'standard="60mm"' -D 'lens_shape="biconvex"' -D 'lens_center_t=6' $plate

# --- quick-mount adapters ----------------------------------------------------------
cp "$build/cp_qm.stl" "$build/qm_plate.stl"
i=0
for preset in "L39 enlarger lens (QM42)" "RMS objective (QM42)" "M42 x 1 male - Pentax bellows / helicoid (QM42)" \
              "L39 enlarger lens (BQ42 bayonet)" "M30 x 1.5 OptSys tube (QM30)" "Tube sleeve Ø25 (QM30)"; do
    osc --export-format binstl -o "$build/qm_$i.stl" -p parts/quick_mount/qm_adapter.json -P "$preset" -D 'part="adapter"' parts/quick_mount/qm_adapter.scad
    i=$((i + 1))
done
osc -o docs/qm_adapters.png ${img% --autocenter --viewall} --camera=0,-35,0,52,0,12,500 -D "dir=\"$build\"" docs/scenes/qm_adapters.scad
cages=docs/scenes/cage_plates.scad
osc -o docs/cage_plate_standards.png --imgsize=2200,800 --colorscheme=Tomorrow --camera=153,-9,0,52,0,0,400 -D "dir=\"$build\"" -D 'scene="standards"' $cages
osc -o docs/cage_plate_mounts.png --imgsize=2200,920 --colorscheme=Tomorrow --camera=110,-8,14,58,0,0,400 -D "dir=\"$build\"" -D 'scene="mounts"' $cages
osc -o docs/lens_cage_plate_rods.png --imgsize=2200,880 --colorscheme=Tomorrow --camera=98,-7,0,48,0,0,325 -D "dir=\"$build\"" -D 'scene="rods"' $cages
osc --render -o docs/bayonet_both_faces.png --imgsize=1600,800 --colorscheme=Tomorrow --camera=0,8,3,68,0,18,125 -D "dir=\"$build\"" -D 'scene="both"' $cages

# --- optics organizer --------------------------------------------------------------
org=parts/storage/optics_organizer.scad
osc -o "$build/org_posts.stl"   -D 'part="bin"' -D 'content="posts"' $org
osc -o "$build/org_rods.stl"    -D 'part="bin"' -D 'content="rods"' -D 'grid_x=1' $org
osc -o "$build/org_holders.stl" -D 'part="bin"' -D 'content="holders"' $org
osc -o "$build/org_screws.stl"  -D 'part="bin"' -D 'content="screws"' -D 'grid_x=1' -D 'cells_x=1' -D 'cells_y=3' $org
osc -o docs/optics_organizer.png ${img% --autocenter --viewall} --camera=0,0,55,62,0,24,640 -D "dir=\"$build\"" docs/scenes/optics_organizer.scad
osc --export-format binstl -o "$build/org_plates.stl" -D 'part="bin"' -D 'content="plates"' -D 'grid_x=3' $org
pl_part() { osc --export-format binstl -o "$build/pl_$1.stl" -D 'part="assembly"' -D show_dims=false -D chamfer_steps=2 "${@:3}" "parts/cage_plates/$2.scad"; }
pl_part lens lens_cage_plate_small -D show_rods=false -D thread_zres=4 &
pl_part iris iris_cage_plate -D show_rods=false -D thread_zres=4 &
pl_part slit slit_cage_plate &
wait
osc -o docs/optics_organizer_plates.png --imgsize=1600,1000 --colorscheme=Tomorrow --camera=0,0,22,60,0,28,330 -D "dir=\"$build\"" docs/scenes/plate_organizer.scad
# --- iris cage plate (the scene uses the part's modules directly) ----------------------
osc -o docs/iris_cage_plate_exploded.png --imgsize=1600,1100 --colorscheme=Tomorrow --camera=0,0,28,58,0,205,215 docs/scenes/iris_exploded.scad
# --- slit cage plate (the scene uses the part's modules directly) ----------------------
osc -o docs/slit_cage_plate_exploded.png --imgsize=1800,1000 --colorscheme=Tomorrow --camera=23,4,4,38,0,14,185 docs/scenes/slit_exploded.scad
osc -o docs/slit_cage_plate_large_exploded.png --imgsize=1800,1000 --colorscheme=Tomorrow --camera=30,3,4,38,0,14,262 docs/scenes/slit_large_exploded.scad
# --- screen holder (the scene uses the part's modules directly) ------------------------
osc -o docs/screen_holder.png --imgsize=1200,900 --colorscheme=Tomorrow --camera=0,0,-10,70,0,30,260 docs/scenes/screen_holder.scad
# --- cage cover (the scene uses the part's modules directly) ---------------------------
osc -o docs/cage_cover.png --imgsize=1200,1000 --colorscheme=Tomorrow --camera=0,-30,8,62,0,35,300 docs/scenes/cage_cover.scad
echo "Done"
