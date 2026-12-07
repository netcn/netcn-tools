import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const units = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'units.json'), 'utf8'));
const byCat = Object.fromEntries(units.categories.map((c) => [c.id, c]));
const failures = [];
let checks = 0;

function unit(catId, id) {
  const u = byCat[catId].units.find((x) => x.id === id);
  if (!u) throw new Error(`missing unit ${catId}/${id}`);
  return u;
}
function linear(catId, from, to, value) {
  return value * unit(catId, from).factor / unit(catId, to).factor;
}
function temp(value, from, to) {
  const c = from === 'c' ? value : from === 'f' ? (value - 32) * 5 / 9 : value - 273.15;
  return to === 'c' ? c : to === 'f' ? c * 9 / 5 + 32 : c + 273.15;
}
function near(actual, expected, label, eps = 1e-9) {
  checks += 1;
  if (!Number.isFinite(actual) || Math.abs(actual - expected) > eps) {
    failures.push(`${label}: got ${actual}, expected ${expected}`);
  }
}

near(linear('length', 'in', 'cm', 1), 2.54, '1 in = 2.54 cm');
near(linear('length', 'ft', 'm', 1), 0.3048, '1 ft = 0.3048 m');
near(linear('length', 'mi', 'km', 1), 1.609344, '1 mi = 1.609344 km');
near(linear('length', 'in', 'ft', 12), 1, '12 in = 1 ft');
near(linear('area', 'acre', 'm2', 1), 4046.8564224, '1 acre = 4046.8564224 m2');
near(linear('area', 'mu_cn', 'm2', 1), 666.666666666667, '1 mu = 666.6667 m2', 1e-6);
near(linear('area', 'ping_tw', 'm2', 1), 3.30578512396694, '1 ping = 3.3058 m2', 1e-9);
near(linear('volume', 'gal_us', 'l', 1), 3.785411784, '1 US gal = 3.785411784 L');
near(linear('volume', 'gal_uk', 'l', 1), 4.54609, '1 UK gal = 4.54609 L');
near(linear('weight', 'lb', 'kg', 1), 0.45359237, '1 lb = 0.45359237 kg');
near(linear('weight', 'jin_cn', 'kg', 1), 0.5, '1 jin = 0.5 kg');
near(linear('weight', 'jin_tw', 'kg', 1), 0.6, '1 Taiwan jin = 0.6 kg');
near(linear('speed', 'mph', 'kmh', 1), 1.609344, '1 mph = 1.609344 km/h');
near(linear('speed', 'knot', 'kmh', 1), 1.852, '1 knot = 1.852 km/h');
near(temp(0, 'c', 'f'), 32, '0°C = 32°F');
near(temp(100, 'c', 'f'), 212, '100°C = 212°F');
near(temp(32, 'f', 'c'), 0, '32°F = 0°C');
near(temp(273.15, 'k', 'c'), 0, '273.15K = 0°C');
near(temp(-40, 'c', 'f'), -40, '-40°C = -40°F');
near(linear('length', 'chi_cn', 'cm', 1), 33.3333333333333, '1 chi = 33.3333 cm', 1e-9);
near(linear('length', 'nmi', 'km', 1), 1.852, '1 nmi = 1.852 km');
near(linear('length', 'ft', 'cm', 1), 30.48, '1 ft = 30.48 cm');
near(linear('area', 'ha', 'acre', 1), 2.47105381467165, '1 ha = 2.4711 acres', 1e-9);
near(linear('area', 'ft2', 'm2', 1), 0.09290304, '1 sq ft = 0.09290304 m2');
near(linear('volume', 'cup_us', 'ml', 1), 236.5882365, '1 US cup = 236.588 mL');
near(linear('volume', 'tbsp_us', 'ml', 1), 14.78676478125, '1 US tbsp = 14.7868 mL');
near(linear('weight', 'oz', 'g', 1), 28.349523125, '1 oz = 28.3495 g');
near(linear('weight', 'st', 'kg', 1), 6.35029318, '1 stone = 6.3503 kg');
near(linear('weight', 'ct', 'g', 1), 0.2, '1 carat = 0.2 g');
near(linear('speed', 'ms', 'kmh', 1), 3.6, '1 m/s = 3.6 km/h');
near(linear('pressure', 'bar', 'kpa', 1), 100, '1 bar = 100 kPa');
near(linear('energy', 'kwh', 'kcal', 1), 3600000 / 4184, '1 kWh = 860.42 kcal', 1e-9);
near(linear('power', 'kw', 'ps', 1), 1000 / 735.49875, '1 kW = 1.3596 PS', 1e-9);
near(linear('time', 'wk', 'd', 1), 7, '1 week = 7 days');
near(linear('data', 'gb', 'mb', 1), 1000, '1 GB = 1000 MB');
near(linear('angle', 'deg', 'rad', 180), Math.PI, '180° = π rad', 1e-12);
near(linear('angle', 'turn', 'deg', 1), 360, '1 turn = 360°');
near(linear('density', 'gcm3', 'kgm3', 1), 1000, '1 g/cm³ = 1000 kg/m³');
near(linear('density', 'lbft3', 'kgm3', 1), 16.01846337396, '1 lb/ft³ = 16.0185 kg/m³', 1e-9);
near(linear('force', 'kgf', 'n', 1), 9.80665, '1 kgf = 9.80665 N');
near(linear('force', 'lbf', 'n', 1), 4.4482216152605, '1 lbf = 4.44822 N');
near(linear('torque', 'nm', 'kgfm', 1), 1 / 9.80665, '1 N·m = 0.10197 kgf·m', 1e-12);
near(linear('torque', 'lbfft', 'nm', 1), 1.3558179483314, '1 lbf·ft = 1.35582 N·m');

const fuel = {
  toL100: (value, id) => id === 'l100' ? value : id === 'kml' ? 100 / value : id === 'mpg_us' ? 235.214583333 / value : 282.480936 / value,
  fromL100: (value, id) => id === 'l100' ? value : id === 'kml' ? 100 / value : id === 'mpg_us' ? 235.214583333 / value : 282.480936 / value
};
near(fuel.fromL100(fuel.toL100(8, 'l100'), 'mpg_us'), 29.4018229166, '8 L/100km = 29.4018 US MPG', 1e-9);
near(fuel.fromL100(fuel.toL100(8, 'l100'), 'mpg_uk'), 35.310117, '8 L/100km = 35.3101 UK MPG', 1e-9);
near(fuel.fromL100(fuel.toL100(8, 'l100'), 'kml'), 12.5, '8 L/100km = 12.5 km/L');

console.log(JSON.stringify({ checks, failures: failures.length }, null, 2));
for (const f of failures) console.error('FAIL ' + f);
if (failures.length) process.exit(1);
