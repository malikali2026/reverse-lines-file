'use strict';
const fs = require('node:fs');
const path = require('node:path');

const LF = 0x0a;

function reverseLines(buf) {
  const n = buf.length;
  if (n === 0) return Buffer.alloc(0);

  let lf = 0;
  for (let i = 0; i < n; i++) if (buf[i] === LF) lf++;

  const endsWithLF = buf[n - 1] === LF;
  const lineCount = endsWithLF ? lf : lf + 1;

  const starts = new Int32Array(lineCount + 1);
  let li = 1;
  for (let i = 0; i < n && li < lineCount; i++) {
    if (buf[i] === LF) starts[li++] = i + 1;
  }
  starts[lineCount] = n;

  const out = Buffer.allocUnsafe(endsWithLF ? n : n + 1);
  let pos = 0;
  for (let k = lineCount - 1; k >= 0; k--) {
    const s = starts[k];
    const e = k < lf ? starts[k + 1] - 1 : n;
    if (e > s) buf.copy(out, pos, s, e);
    pos += e - s;
    out[pos++] = LF;
  }
  return out;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const argPath = process.argv[2];

if (argPath) {
  process.stdout.write(reverseLines(fs.readFileSync(argPath)));
} else {
  const name = fs.readdirSync(inputDir).find((f) => f.endsWith('.in'));
  if (!name) throw new Error('no .in file in ' + inputDir);
  const id = name.slice(0, -3);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, id + '.out'), reverseLines(fs.readFileSync(path.join(inputDir, name))));
}
