// Route of the water drop (drop.html), built from the map's own data files.
// Ein Kuzeiva -> Arrub pool -> Solomon's Pools -> Lower Aqueduct -> Temple Mount.
function buildDropRoute(d) {
    var K = 111320, COS = Math.cos(31.69 * Math.PI / 180);
    function dist(a, b) { return Math.hypot((b[0] - a[0]) * K * COS, (b[1] - a[1]) * K); }
    function feats(name) { return d['json_' + name].features; }
    function part(name, f, p) { return feats(name)[f].geometry.coordinates[p || 0]; }
    function tunnel(name) {
        var f = feats('Tunnels_12').filter(function (x) { return x.properties.Name_Engli === name; })[0];
        return { coords: f.geometry.coordinates[0], tunnel: f.properties };
    }
    function open(coords) { return { coords: coords }; }
    // For lines that overlap the one before: start at the point nearest to where the drop is.
    function join(coords) { return { coords: coords, join: true }; }

    var order = [
        open(part('KuzeivatoArrub_2', 0)),
        open(part('ArrubtoSolomon_4', 0)), tunnel('Arrub South Tunnel'),
        open(part('ArrubtoSolomon_4', 1)), tunnel('Arrub Middle Tunnel'),
        open(part('ArrubtoSolomon_4', 2)), tunnel('Arrub North Tunnel'),
        open(part('ArrubtoSolomon_4', 3, 1)), open(part('ArrubtoSolomon_4', 3, 0)),
        join(part('South_6', 1)), join(part('South_6', 3)), tunnel('Bethlehem Tunnel'),
        open(part('Central_7', 0)), tunnel('Armon Hanatziv Tunnel'),
        open(part('North_8', 0))
    ];

    // The line c from its point nearest to p onwards.
    function from_(c, p) {
        var best = { off: Infinity };
        for (var i = 1; i < c.length; i++) {
            var a = c[i - 1], b = c[i];
            var bx = (b[0] - a[0]) * K * COS, by = (b[1] - a[1]) * K;
            var t = Math.max(0, Math.min(1, ((p[0] - a[0]) * K * COS * bx + (p[1] - a[1]) * K * by) / (bx * bx + by * by || 1)));
            var q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
            if (dist(p, q) < best.off) best = { off: dist(p, q), i: i, q: q };
        }
        return [best.q].concat(c.slice(best.i));
    }

    var pts = [], dists = [], legs = [], total = 0;
    order.forEach(function (leg, i) {
        var c = leg.coords.map(function (p) { return [p[0], p[1]]; });
        // Turn each line so it continues from where the drop is.
        var from = pts.length ? pts[pts.length - 1] : null;
        var flip = from ? dist(from, c[c.length - 1]) < dist(from, c[0])
                        : c[0][1] > c[c.length - 1][1];
        if (flip) c.reverse();
        if (leg.join) c = from_(c, from);
        var start = null;
        c.forEach(function (p) {
            if (pts.length) total += dist(pts[pts.length - 1], p);
            pts.push(p);
            dists.push(total);
            if (start === null) start = total;
        });
        legs.push({ start: start, end: total, tunnel: leg.tunnel || null, gap: i ? dist(from, c[0]) : 0 });
    });

    // Point at a distance in metres along the route.
    function at(s) {
        s = Math.max(0, Math.min(total, s));
        var lo = 0, hi = dists.length - 1;
        while (hi - lo > 1) { var m = (lo + hi) >> 1; if (dists[m] <= s) lo = m; else hi = m; }
        var span = dists[hi] - dists[lo], t = span ? (s - dists[lo]) / span : 0;
        return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t];
    }

    // Distance along the route of the point nearest to [lon, lat].
    function nearest(p) {
        var best = { s: 0, off: Infinity };
        for (var i = 1; i < pts.length; i++) {
            var a = pts[i - 1], b = pts[i];
            var ax = (a[0] - p[0]) * K * COS, ay = (a[1] - p[1]) * K;
            var bx = (b[0] - a[0]) * K * COS, by = (b[1] - a[1]) * K;
            var t = Math.max(0, Math.min(1, -(ax * bx + ay * by) / (bx * bx + by * by || 1)));
            var off = Math.hypot(ax + bx * t, ay + by * t);
            if (off < best.off) best = { off: off, s: dists[i - 1] + (dists[i] - dists[i - 1]) * t };
        }
        return best;
    }

    // Water height: known points within 150 m of the route, joined by straight slopes.
    // A point that would make the water climb belongs to another channel, so it is skipped.
    var known = feats('Elevation_Points_14').map(function (f) {
        return { p: f.geometry.coordinates, h: +f.properties.Height_M };
    }).concat(feats('Places_16').filter(function (f) {
        return /Kueiziba|Temple Mount/.test(f.properties.English_Na);
    }).map(function (f) { return { p: f.geometry.coordinates, h: +f.properties.Height_m }; }));
    var anchors = [];
    known.map(function (k) { var n = nearest(k.p); return { s: n.s, off: n.off, h: k.h }; })
        .filter(function (k) { return k.off < 300; })
        .sort(function (a, b) { return a.s - b.s; })
        .forEach(function (k) {
            if (!anchors.length || k.h <= anchors[anchors.length - 1].h) anchors.push(k);
        });

    function height(s) {
        if (s <= anchors[0].s) return anchors[0].h;
        for (var i = 1; i < anchors.length; i++) {
            var a = anchors[i - 1], b = anchors[i];
            if (s <= b.s) return a.h + (b.h - a.h) * ((s - a.s) / (b.s - a.s || 1));
        }
        return anchors[anchors.length - 1].h;
    }

    return { total: total, legs: legs, at: at, nearest: nearest, height: height, anchors: anchors };
}

if (typeof module !== 'undefined') module.exports = buildDropRoute;
