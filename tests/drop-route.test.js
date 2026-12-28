// Run: node tests/drop-route.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const buildDropRoute = require('../js/drop-route.js');

const data = {};
['KuzeivatoArrub_2', 'ArrubtoSolomon_4', 'South_6', 'Central_7', 'North_8', 'Tunnels_12',
    'Places_16', 'Elevation_Points_14']
    .forEach(f => vm.runInNewContext(fs.readFileSync(__dirname + '/../data/' + f + '.js', 'utf8'), data));
const r = buildDropRoute(data);

r.legs.forEach((l, i) => assert(l.gap < 200, 'gap of ' + l.gap.toFixed(0) + ' m before leg ' + i));
for (let s = 100; s <= r.total; s += 100) assert(r.height(s) <= r.height(s - 100), 'water climbs at ' + s);
// Through Solomon's Pools the drop only moves east (no doubling back).
for (let s = r.legs[8].end + 20; s < r.legs[8].end + 900; s += 20) assert(r.at(s)[0] > r.at(s - 20)[0] - 0.00005, 'goes back at the pools, ' + s.toFixed(0));
assert(Math.abs(r.at(0)[1] - 31.604) < 0.002, 'does not start at Ein Kuzeiva');
assert(Math.abs(r.at(r.total)[1] - 31.777) < 0.002, 'does not end at the Temple Mount');

console.log('km', (r.total / 1000).toFixed(1), 'max gap m', Math.max(...r.legs.map(l => l.gap)).toFixed(0));
console.log('height anchors (km, m):', r.anchors.map(a => (a.s / 1000).toFixed(1) + ':' + a.h).join('  '));
