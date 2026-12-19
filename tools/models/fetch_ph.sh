#!/bin/sh
# Fetches the Poly Haven models (CC0 - public domain) that models/models.json lists under models/src/ph/, from the zuujis-cc0 GitHub
# mirrors of Poly Haven's library: only each model's 1k glTF, zipped as the model builder reads it. (models/src/ph/ is not kept in the
# repository - fetch it, then: python3 tools/models/build.py)
# usage: sh tools/models/fetch_ph.sh [work dir, default /tmp/dl]
H=$(cd "$(dirname "$0")/../.." && pwd); D=${1:-/tmp/dl}; mkdir -p "$D" "$H/models/src/ph"; cd "$D" || exit 1
while read repo id; do
  [ -f "$H/models/src/ph/${id}_1k.gltf.zip" ] && continue
  r="phm-$repo"; [ -d "$r" ] || git clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/zuujis-cc0/polyhaven-models-$repo" "$r"
  (cd "$r" && git sparse-checkout init --no-cone -q && echo "/$id/1k/" >> .git/info/sparse-checkout && git checkout -q HEAD)
  (cd "$r/$id/1k" && zip -q -r "$H/models/src/ph/${id}_1k.gltf.zip" .)
done <<'LIST'
electronics-and-appliances industrial_microscope
electronics-and-appliances bunsen_burner
electronics-and-appliances magnifying_glass_01
electronics-and-appliances retro_multimeter
electronics-and-appliances boombox
electronics-and-appliances Megaphone_01
electronics-and-appliances vintage_electric_kettle
tools-and-equipment bench_vice_01
tools-and-equipment metal_toolbox
tools-and-equipment measuring_tape_01
tools-and-equipment hand_plane_no4
tools-and-equipment handsaw_wood
tools-and-equipment pliers
tools-and-equipment Drill_01
tools-and-equipment cross_pein_hammer
tools-and-equipment watering_can_metal_01
office-and-stationery office_notepads
office-and-stationery stationery_supplies
office-and-stationery vintage_stapler
office-and-stationery clipboard
leisure football
leisure rubber_duck_toy
containers-and-storage multi_cleaner_5_litre
containers-and-storage bleach_bottle
containers-and-storage cardboard_box_01
containers-and-storage spray_paint_bottles
nature-3 pachira_aquatica_01
nature calathea_orbifolia_01
nature anthurium_botany_01
furniture steel_frame_shelves_01
LIST

