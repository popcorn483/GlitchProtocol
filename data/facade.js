/* v280: things the elevations draw on the outside of the building that no plan has (js/world.js builds them after the gap seals).
   [type, ax, az, bx, bz, y0, y1, nx, nz]: along the outside face from (ax, az) to (bx, bz), world metres, between heights y0 and y1,
   standing out along the unit normal (nx, nz). Types: 'louvre' - a plant room's louvre panel; 'fins' - composite timber-effect fins */
(function (BC) { BC.FACADE = [
]; })(window.BC = window.BC || {});
