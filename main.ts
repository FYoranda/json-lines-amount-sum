import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const name = readdirSync(inDir).find((f) => f.endsWith('.in'))!;
const buf = readFileSync(inDir + '/' + name);
const out = name.replace(/\.in$/, '') + '.out';
const n = buf.length;

let total = 0n;
let count = 0;
let pos = 0;

const isDigit = (c: number) => c >= 48 && c <= 57;

while (pos < n) {
  let end = buf.indexOf(10, pos);
  if (end < 0) end = n;
  const lineEnd = end;
  let i = pos;

  while (i < lineEnd && buf[i] === 32) i++;
  if (i < lineEnd && buf[i] === 123) {
    i++;
    while (i < lineEnd) {
      while (i < lineEnd && buf[i] === 32) i++;
      if (i >= lineEnd) break;
      if (buf[i] === 125) break;

      // key string
      i++; // opening quote
      const kStart = i;
      while (i < lineEnd) {
        const b = buf[i];
        if (b === 34) break;
        if (b === 92) i++;
        i++;
      }
      const kEnd = i;
      i++; // closing quote
      const isAmount = kEnd - kStart === 6 &&
        buf[kStart] === 97 && buf[kStart + 1] === 109 && buf[kStart + 2] === 111 &&
        buf[kStart + 3] === 117 && buf[kStart + 4] === 110 && buf[kStart + 5] === 116;

      while (i < lineEnd && buf[i] === 32) i++;
      i++; // colon
      while (i < lineEnd && buf[i] === 32) i++;

      const b = buf[i];
      if (b === 34) {
        // string value
        i++;
        while (i < lineEnd) {
          const c = buf[i];
          if (c === 34) { i++; break; }
          if (c === 92) i++;
          i++;
        }
      } else if (b === 45 || isDigit(b)) {
        // number token
        let j = i;
        const neg = b === 45;
        if (neg) j++;
        let v = 0;
        let intOnly = true;
        while (j < lineEnd) {
          const c = buf[j];
          if (isDigit(c)) { v = v * 10 + (c - 48); j++; }
          else break;
        }
        if (j < lineEnd && buf[j] === 46) { // '.'
          intOnly = false;
          j++;
          while (j < lineEnd && isDigit(buf[j])) j++;
        }
        if (j < lineEnd && (buf[j] === 101 || buf[j] === 69)) { // e/E
          intOnly = false;
          j++;
          if (j < lineEnd && (buf[j] === 43 || buf[j] === 45)) j++;
          while (j < lineEnd && isDigit(buf[j])) j++;
        }
        if (isAmount && intOnly) {
          count++;
          total += BigInt(neg ? -v : v);
        }
        i = j;
      } else {
        // true / false / null
        while (i < lineEnd && buf[i] !== 44 && buf[i] !== 125) i++;
      }

      while (i < lineEnd && (buf[i] === 32 || buf[i] === 44)) i++;
    }
  }
  pos = end + 1;
}

writeFileSync(outDir + '/' + out, total.toString() + ' ' + count + '\n');
