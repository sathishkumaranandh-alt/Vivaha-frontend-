// utils/cities.js — Tamil Nadu (+ nearby) city coordinates for the "Nearby" radar.
// matchCity("Cuddalore, Tamil Nadu") -> { name, lat, lng }.  Aliases cover the common spellings.
const C = [
  ["Chennai", 13.0827, 80.2707, "madras"], ["Tiruvallur", 13.1431, 79.9086], ["Kanchipuram", 12.8342, 79.7036, "kanchi"],
  ["Chengalpattu", 12.6819, 79.9888], ["Tambaram", 12.9249, 80.1], ["Avadi", 13.1067, 80.0970], ["Vellore", 12.9165, 79.1325],
  ["Ranipet", 12.9272, 79.3333], ["Tirupattur", 12.4950, 78.5730], ["Krishnagiri", 12.5186, 78.2137], ["Hosur", 12.7409, 77.8253],
  ["Dharmapuri", 12.1211, 78.1582], ["Salem", 11.6643, 78.1460], ["Namakkal", 11.2189, 78.1677], ["Erode", 11.3410, 77.7172],
  ["Tiruppur", 11.1085, 77.3411], ["Coimbatore", 11.0168, 76.9558, "kovai"], ["Pollachi", 10.6609, 77.0048], ["Udhagamandalam", 11.4102, 76.6950, "ooty"],
  ["Karur", 10.9601, 78.0766], ["Tiruchirappalli", 10.7905, 78.7047, "trichy|tiruchi|trichirapalli"], ["Perambalur", 11.2342, 78.8808],
  ["Ariyalur", 11.1401, 79.0786], ["Cuddalore", 11.7480, 79.7714], ["Villupuram", 11.9401, 79.4861, "viluppuram"], ["Kallakurichi", 11.7384, 78.9639],
  ["Tiruvannamalai", 12.2253, 79.0747], ["Chidambaram", 11.3993, 79.6914], ["Neyveli", 11.5430, 79.4800], ["Pondicherry", 11.9416, 79.8083, "puducherry|pondy"],
  ["Mayiladuthurai", 11.1018, 79.6550], ["Thanjavur", 10.7870, 79.1378, "tanjore"], ["Kumbakonam", 10.9617, 79.3881], ["Thiruvarur", 10.7661, 79.6344],
  ["Nagapattinam", 10.7672, 79.8449], ["Pudukkottai", 10.3833, 78.8001], ["Dindigul", 10.3673, 77.9803], ["Palani", 10.4500, 77.5200],
  ["Madurai", 9.9252, 78.1198], ["Theni", 10.0104, 77.4768], ["Sivaganga", 9.8433, 78.4809], ["Karaikudi", 10.0661, 78.7800],
  ["Ramanathapuram", 9.3639, 78.8395], ["Rameswaram", 9.2876, 79.3129], ["Virudhunagar", 9.5680, 77.9624], ["Sivakasi", 9.4533, 77.8024],
  ["Rajapalayam", 9.4528, 77.5546], ["Thoothukudi", 8.7642, 78.1348, "tuticorin"], ["Tirunelveli", 8.7139, 77.7567, "nellai"], ["Tenkasi", 8.9594, 77.3152],
  ["Nagercoil", 8.1833, 77.4119], ["Kanyakumari", 8.0883, 77.5385], ["Bengaluru", 12.9716, 77.5946, "bangalore"], ["Tirupati", 13.6288, 79.4192],
  ["Thiruvananthapuram", 8.5241, 76.9366, "trivandrum"], ["Kochi", 9.9312, 76.2673, "cochin|ernakulam"], ["Palakkad", 10.7867, 76.6548], ["Hyderabad", 17.3850, 78.4867],
  ["Mumbai", 19.0760, 72.8777, "bombay"], ["Delhi", 28.6139, 77.2090, "new delhi"], ["Singapore", 1.3521, 103.8198], ["Dubai", 25.2048, 55.2708],
];
export const CITIES = C.map(([name, lat, lng, al]) => ({ name, lat, lng, keys: [name.toLowerCase(), ...String(al || "").split("|").filter(Boolean)] }));

export function matchCity(text) {
  const t = String(text || "").toLowerCase();
  if (!t) return null;
  const first = t.split(",")[0].trim();
  for (const c of CITIES) if (c.keys.some((k) => first === k)) return c;     // "Salem, Tamil Nadu"
  let best = null;
  for (const c of CITIES) for (const k of c.keys) if (t.includes(k) && (!best || k.length > best.k)) best = { c, k: k.length };
  return best ? best.c : null;
}

const rad = (x) => (x * Math.PI) / 180;
export function distanceKm(a, b) {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}
// compass bearing in radians, 0 = north, clockwise
export function bearing(a, b) {
  const y = Math.sin(rad(b.lng - a.lng)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lng - a.lng));
  return Math.atan2(y, x);
}
// nearest known city to a GPS point
export function nearestCity(lat, lng) {
  let best = null;
  for (const c of CITIES) { const d = distanceKm({ lat, lng }, c); if (!best || d < best.d) best = { c, d }; }
  return best ? best.c : null;
}
