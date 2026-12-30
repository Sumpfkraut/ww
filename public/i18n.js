// Sprachen. Im Programm stehen die deutschen Texte, words.js liefert die Übersetzungen dazu.
import { WORDS } from './words.js';

export const LANGS = { de: 'Deutsch', en: 'English', fr: 'Français', it: 'Italiano' };
const COLUMN = { en: 0, fr: 1, it: 2 };
export let lang = 'de';

// Aufruf als tr('Text') oder mit Werten als tr`Du schützt ${name}.` (Schlüssel: «Du schützt {0}.»)
export function tr(text, ...values) {
  if (text === undefined) return undefined;
  const key = typeof text === 'string' ? text : text.reduce((all, part, i) => `${all}{${i - 1}}${part}`);
  let out = WORDS[key]?.[COLUMN[lang]] ?? key;
  if (lang === 'fr') out = out.replace(/ ([:?!])/g, '\u00a0$1');
  return out.replace(/\{(\d)\}/g, (_, i) => values[i]);
}

// Feste Beschriftungen: Sie werden beim Wechsel der Sprache neu gesetzt. text ist ein Schlüssel oder eine Funktion.
let labels = [];
export function fix(el, prop, text) {
  const label = { el, prop, make: typeof text === 'function' ? text : () => tr(text) };
  el[prop] = label.make();
  labels.push(label);
}
export function fixText(parent, text) {
  const node = document.createTextNode('');
  parent.append(node);
  fix(node, 'data', text);
}

export function setLang(to) {
  lang = to in LANGS ? to : 'de';
  document.documentElement.lang = lang;
  labels = labels.filter(({ el }) => el.isConnected);
  for (const { el, prop, make } of labels) el[prop] = make();
}

// Alle Texte aus index.html, für die es eine Übersetzung gibt. Der Schriftzug bleibt, wie er ist.
export function fixPage() {
  for (const el of document.querySelectorAll('body, body *:not(#sky, #sky *, header h1, header h1 *, script)')) {
    for (const prop of ['title', 'ariaLabel', 'placeholder']) if (WORDS[el[prop]]) fix(el, prop, el[prop]);
    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const [, before, key, after] = node.data.match(/^(\s*)([^]*?)(\s*)$/);
      if (WORDS[key]) fix(node, 'data', () => before + tr(key) + after);
    }
  }
}

// Vor dem Eintritt gilt die zuletzt als Erzähler gewählte Sprache, sonst die des Browsers. Danach gilt die des Raums.
export function ownLang() {
  const wishes = [localStorage.getItem('lang'), ...navigator.languages.map((l) => l.slice(0, 2).toLowerCase())];
  return wishes.find((l) => l in LANGS) ?? 'de';
}
