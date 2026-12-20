#!/bin/sh
# Fetches the Poly Haven models (CC0 - public domain) that models/models.json lists under models/src/ph/, from the zuujis-cc0 GitHub
# mirrors of Poly Haven's library: only each model's 1k glTF, zipped as the model builder reads it. (models/src/ph/ is not kept in the
# repository - fetch it, then: python3 tools/models/build.py)
# usage: sh tools/models/fetch_ph.sh [work dir, default /tmp/dl]
H=$(cd "$(dirname "$0")/../.." && pwd); D=${1:-/tmp/dl}; mkdir -p "$D" "$H/models/src/ph"; cd "$D" || exit 1
while read repo id; do
  [ -f "$H/models/src/ph/${id}_1k.gltf.zip" ] && continue
  r="phm-$repo"; [ -d "$r" ] || git clone -q --depth 1 --filter=blob:none --no-checkout "https://github.com/zuujis-cc0/polyhaven-models-$repo" "$r"
  (cd "$r" && git config core.sparseCheckout true && echo "/$id/1k/" >> .git/info/sparse-checkout && git read-tree -mu HEAD)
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
lighting street_lamp_01
lighting security_light
lighting industrial_wall_lamp
lighting mounted_fluorescent_lights
lighting caged_hanging_light
industrial-and-infrastructure security_camera_01
industrial-and-infrastructure exterior_aircon_unit
industrial-and-infrastructure utility_box_01
industrial-and-infrastructure water_manhole_cover
containers-and-storage plastic_crate_01
containers-and-storage plastic_crate_03
containers-and-storage metal_jerrycan
containers-and-storage plastic_jerrycan
containers-and-storage small_lpg_tank
containers-and-storage metal_trash_can
containers-and-storage trashbag
containers-and-storage planter_box_01
containers-and-storage wooden_crate_01
furniture plastic_monobloc_chair_01
furniture wooden_picnic_table
furniture steel_frame_shelves_02
furniture hand_truck
electronics-and-appliances Television_01
electronics-and-appliances electric_stove
leisure dartboard
tools-and-equipment ladder_sectioned_01
tools-and-equipment wooden_broom
tools-and-equipment dustpan
tools-and-equipment garden_hose_wall_mounted_01
food-and-kitchen tea_set_01
food-and-kitchen jug_01
food-and-kitchen plastic_thermos
food-and-kitchen wooden_cutting_board
decor-and-art wall_clock
decor-and-art hanging_picture_frame_02
decor-and-art fancy_picture_frame_01
furniture modern_coffee_table_01
furniture modular_street_seating
furniture modern_arm_chair_01
lighting desk_lamp_arm_01
nature-5 potted_plant_01
nature-5 rock_moss_set_01
nature-5 rock_07
nature-5 stone_01
nature-5 tree_stump_01
nature boulder_01
vehicles-and-transport lifebuoy
vehicles-and-transport lateral_sea_marker
vehicles-and-transport old_tyre
tools-and-equipment drill_press_01
tools-and-equipment metal_tool_chest
office-and-stationery standing_chalkboard_01
furniture metal_stool_01
LIST

