// Quick fill: reads a sentence the person types or speaks (Tamil / Tanglish / English)
// and returns the registration fields it understood. Runs fully in the browser - nothing is sent anywhere.

const MONTHS = { jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12 };
const pad = (n) => String(n).padStart(2, "0");
const validDate = (y, m, d) => { const dt = new Date(y, m - 1, d); return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d && y > 1940 && dt <= new Date(); };
const fullYear = (y) => (y < 100 ? (y > 30 ? 1900 + y : 2000 + y) : y);

export const PROFILE_FOR = ["Myself", "Son", "Daughter", "Brother", "Sister", "Friend", "Relative"];

function findDob(t) {
  let m = t.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (m && validDate(+m[1], +m[2], +m[3])) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = t.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/);
  if (m) { const y = fullYear(+m[3]); if (validDate(y, +m[2], +m[1])) return `${y}-${pad(+m[2])}-${pad(+m[1])}`; }
  m = t.match(/\b(\d{1,2})(?:st|nd|rd|th)?[\s-]+([a-zA-Z]{3,9})[\s,.-]+(\d{2,4})\b/);
  if (m && MONTHS[m[2].toLowerCase()]) { const y = fullYear(+m[3]); if (validDate(y, MONTHS[m[2].toLowerCase()], +m[1])) return `${y}-${pad(MONTHS[m[2].toLowerCase()])}-${pad(+m[1])}`; }
  m = t.match(/\b([a-zA-Z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/);
  if (m && MONTHS[m[1].toLowerCase()] && validDate(+m[3], MONTHS[m[1].toLowerCase()], +m[2])) return `${m[3]}-${pad(MONTHS[m[1].toLowerCase()])}-${pad(+m[2])}`;
  return "";
}

const TA_NUM = { "இருபது": 20, "இருபத்தி": 20, "இருபத்து": 20, "முப்பது": 30, "முப்பத்தி": 30 };

export function parseIntro(raw, communities = []) {
  const text = String(raw || "").replace(/\s+/g, " ").trim();
  const t = text.toLowerCase();
  const out = {}; const hints = {};
  if (!text) return { fields: out, hints };

  // email / mobile
  const em = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/); if (em) out.email = em[0].toLowerCase();
  const digits = text.replace(/(\d)[\s-]+(?=\d)/g, "$1");
  const mo = digits.match(/(?:\+?91[\s-]?)?\b([6-9]\d{9})\b/); if (mo) out.mobile = mo[1];

  // who is the profile for  (checked before gender)
  const pf = [
    ["Son", /\b(my son|en magan|magan(?:ukku)?|மகன்)\b/], ["Daughter", /\b(my daughter|en magal|magal(?:ukku)?|மகள்)\b/],
    ["Brother", /\b(my brother|en thambi|en anna|thambi|தம்பி|அண்ணன்)\b/], ["Sister", /\b(my sister|en akka|en thangai|thangai|தங்கை|அக்கா)\b/],
    ["Friend", /\b(my friend|en nanban|nanban|நண்பர்)\b/], ["Relative", /\b(my relative|cousin|uravinar|உறவினர்)\b/],
  ];
  for (const [v, re] of pf) if (re.test(t) || re.test(text)) { out.profile_for = v; break; }
  if (out.profile_for === "Son" || out.profile_for === "Brother") out.gender = "male";
  if (out.profile_for === "Daughter" || out.profile_for === "Sister") out.gender = "female";

  // gender
  if (!out.gender) {
    if (/\b(female|woman|girl|bride|ponnu|penn|pen\b|ponnuku|lady)\b|பெண்|பொண்ணு|மணமகள்/i.test(text)) out.gender = "female";
    else if (/\b(male|man|boy|groom|mappillai|paiyan|ponnu illa)\b|மாப்பிள்ளை|பையன்|ஆண்|மணமகன்/i.test(text)) out.gender = "male";
  }

  // date of birth, or at least the age
  const dob = findDob(text); if (dob) out.dob = dob;
  else {
    let age = null; const am = t.match(/\b(?:age|vayasu|vayathu|வயது|வயசு)\s*[:\-]?\s*(\d{2})\b|\b(\d{2})\s*(?:years?|yrs?|vayasu|vayathu|வயது|வயசு)\b/);
    if (am) age = +(am[1] || am[2]);
    if (age && age >= 18 && age <= 70) hints.dob = `You said age ${age} - please pick the exact date of birth.`;
  }

  // religion / mother tongue / marital status
  if (/\bhindu\b|இந்து/i.test(text)) out.religion = "Hindu"; else if (/\bchristian\b|கிறிஸ்தவ|கிறிஸ்டியன்/i.test(text)) out.religion = "Christian"; else if (/\bmuslim\b|இஸ்லாம்|முஸ்லிம்/i.test(text)) out.religion = "Muslim";
  const tongues = [["Tamil", /\btamil\b|தமிழ்/i], ["Telugu", /\btelugu\b|தெலுங்கு/i], ["Malayalam", /\bmalayalam\b|மலையாளம்/i], ["Kannada", /\bkannada\b|கன்னடம்/i], ["Hindi", /\bhindi\b|இந்தி/i]];
  for (const [v, re] of tongues) if (re.test(text) && /mother tongue|tongue|pesum|mozhi|மொழி|speak/i.test(text)) { out.mother_tongue = v; break; }
  if (/\b(divorced|divorcee|vivagarathu)\b|விவாகரத்து/i.test(text)) out.marital_status = "Divorced";
  else if (/\b(widow|widower|widowed)\b|விதவை/i.test(text)) out.marital_status = "Widowed";
  else if (/\b(never married|unmarried|single|thirumanam aagala|thirumanam aagadhu)\b|திருமணம் ஆகவில்லை|திருமணமாகாத/i.test(text)) out.marital_status = "Never Married";

  // community (names / slugs from the site, plus a few Tamil spellings)
  const TA_ALIAS = { nadar: /நாடார்/, mudaliyar: /முதலியார்/, thevar: /தேவர்/, gounder: /கவுண்டர்/, vanniyar: /வன்னியர்/, naicker: /நாயக்கர்|நாயுடு/, pillai: /பிள்ளை/, chettiar: /செட்டியார்/, iyer: /ஐயர்/, iyengar: /ஐயங்கார்/, yadav: /யாதவ/, adi_dravidar: /ஆதி திராவிடர்/ };
  for (const c of communities) {
    const nm = String(c.name || "").toLowerCase(), sl = String(c.slug || "").toLowerCase();
    const re = nm && new RegExp(`\\b${nm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    if ((re && re.test(t)) || (sl && t.includes(sl.replace(/_/g, " "))) || Object.entries(TA_ALIAS).some(([k, r]) => (nm.includes(k) || sl.includes(k)) && r.test(text))) { out.community = c.slug; break; }
  }

  // name
  const stop = "(?=\\s*(?:,|\\.|;|\\bage\\b|\\bvayasu\\b|\\bi am\\b|\\bmobile\\b|\\bphone\\b|\\bfrom\\b|\\bdob\\b|\\bborn\\b|\\band\\b|\\d|$))";
  const nameRes = [
    new RegExp(`(?:my name is|name is|name\\s*[:\\-]|en peyar|en peru|peyar|peru)\\s+([A-Za-z][A-Za-z.\\s]{1,40}?)${stop}`, "i"),
    /(?:என் பெயர்|பெயர்)\s*[:\-]?\s*([\u0B80-\u0BFFA-Za-z.\s]{2,40}?)(?=\s*(?:,|\.|;|வயது|வயசு|\d|$))/,
    new RegExp(`\\b(?:i am|i'm|naan|naa)\\s+([A-Za-z][A-Za-z.]{1,20}(?:\\s+[A-Z][A-Za-z.]{1,20}){0,2})${stop}`, "i"),
    new RegExp(`\\bmy\\s+(?:son|daughter|brother|sister|friend|cousin)\\s+(?:name\\s+)?(?:is\\s+)?([A-Za-z][A-Za-z.]{1,20}(?:\\s+[A-Z][A-Za-z.]{1,20}){0,2})${stop}`, "i"),
  ];
  for (const re of nameRes) { const m = text.match(re); if (m) { const n = m[1].trim().replace(/\s+/g, " "); if (n.length >= 2 && !/^(male|female|a|an|the|from|hindu|christian|muslim|single|divorced|oru|boy|girl|groom|bride|looking|searching|ponnu|paiyan|unmarried|never|working|student)\b/i.test(n)) { out.name = n.replace(/\b([a-z])/g, (c) => c.toUpperCase()); break; } } }

  return { fields: out, hints };
}

export const FIELD_LABEL = { name: "Name", gender: "Gender", dob: "Date of birth", community: "Community", mobile: "Mobile", email: "Email", profile_for: "Profile for", marital_status: "Marital status", religion: "Religion", mother_tongue: "Mother tongue" };
