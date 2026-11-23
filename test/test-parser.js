// Usage: node test/test-parser.js path/to/BIOSSettings.txt
// Loads the parser straight out of BIOS-Editor.html, then checks parsing, byte-exact round trip, and edits.
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '..', 'BIOS-Editor.html'), 'utf8');
const src = html.slice(html.indexOf('/*CORE-START*/'), html.indexOf('/*CORE-END*/'));
const C = new Function('module', src + '\nreturn BiosCore;')({});

const file = process.argv[2];
if (!file) { console.error('Give the path to a SCEWIN export'); process.exit(1); }
const bytes = new Uint8Array(fs.readFileSync(file));
const text = C.bytesToText(bytes);
const doc = C.parse(text);

const count = (t) => doc.settings.filter(s => s.type === t).length;
const expected = (text.match(/^Setup Question\s*=/gm) || []).length;
console.log(`Setup Question blocks in file: ${expected}`);
console.log(`Parsed settings:               ${doc.settings.length}  (options ${count('options')}, numbers ${count('number')}, text ${count('string')}, none ${count('none')})`);
console.log(`Notes (lines/settings it could not fully read): ${doc.problems.length}`);
doc.problems.forEach(p => console.log(`  line ${p.line}: ${p.text}`));
assert.strictEqual(doc.settings.length, expected, 'every Setup Question parsed');

// 1. No edits -> byte-identical output
const same = C.textToBytes(C.serialize(doc));
assert.ok(Buffer.from(same).equals(Buffer.from(bytes)), 'unchanged save must be byte-identical');
console.log('Round trip without edits: byte-identical OK');

// 2. Make one edit of each kind and check only those lines change
const opt = doc.settings.find(s => s.type === 'options' && s.options.length > 1 && s.sel >= 0);
const num = doc.settings.find(s => s.type === 'number' && s.val.fmt === 'angle');
const plain = doc.settings.find(s => s.type === 'number' && s.val.fmt === 'plain' && /\/\//.test(s.val.tail));
const str = doc.settings.find(s => s.type === 'string');
opt.sel = (opt.sel + 1) % opt.options.length;
num.value = '7';
plain.value = plain.value === '0' ? '1' : '0';
const hx = doc.settings.find(s => s.type === 'number' && s.hex && /[A-F]/.test(s.value)); console.log('Hex example:', hx.name, hx.value, C.checkNumber(hx, 'FFFFFFFFFF') || 'no range error?');
str.value = 'TEST';
const out = C.serialize(doc);
const a = text.split(/\r\n|\r|\n/), b = out.split(/\r\n|\r|\n/);
assert.strictEqual(a.length, b.length);
const changed = [];
a.forEach((l, i) => { if (l !== b[i]) changed.push(i); });
console.log('Lines changed by 4 edits:');
changed.forEach(i => console.log(`  ${i + 1}: ${JSON.stringify(a[i])}  ->  ${JSON.stringify(b[i])}`));
assert.strictEqual(changed.length, 5, 'option edit changes 2 lines, other edits 1 line each');

// 3. Re-parse the output and verify it reflects the edits (what Verify does)
const doc2 = C.parse(out);
const fresh = C.parse(text);
const r = C.compare(doc, doc2);
assert.strictEqual(r.diffs.length, 0, 'edited state matches its own saved file');
const r2 = C.compare(doc, fresh);
assert.strictEqual(r2.diffs.length, 4, 'original export differs in exactly the 4 edited settings');
console.log('Verify: saved file matches editor state; original differs in 4 settings OK');
console.log('ALL TESTS PASSED');
