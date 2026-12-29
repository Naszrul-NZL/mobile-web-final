import { cpSync } from 'node:fs';
const copy = (from, to) => cpSync(`node_modules/${from}`, `www/vendor/${to}`, { recursive: true });
copy('@ionic/core/dist/ionic', 'ionic');
copy('@ionic/core/css/ionic.bundle.css', 'ionic/ionic.bundle.css');
copy('leaflet/dist', 'leaflet');
copy('chart.js/dist/chart.umd.min.js', 'chart.umd.min.js');
for (const weight of [400, 600, 800]) {
  copy(`@fontsource/overpass/files/overpass-latin-${weight}-normal.woff2`, `overpass/${weight}.woff2`);
}
copy('@fontsource/overpass/LICENSE', 'overpass/LICENSE');
