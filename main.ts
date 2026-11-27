// The Funniest Sick-Day Excuse — make.fun bounty entry.
// Writes a single-line sick-day excuse to /output/entry.txt.
// Pure Node.js standard library only: no network, no child processes,
// no external binaries. Deterministic: same text on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "Can't come in today, I locked myself out of my own flat taking the bins out and I'm now negotiating with a locksmith through the letterbox in my dressing gown.";

const OUTPUT_PATH = "/output/entry.txt";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Validate before writing: 1-200 characters, single line, not only whitespace,
// and no control characters (including tabs) anywhere in the line.
function validate(line: string): number {
  const chars = [...line];
  if (chars.length < 1 || chars.length > 200) {
    fail(`line must be 1-200 characters, got ${chars.length}`);
  }
  if (line.trim().length === 0) {
    fail("line must not be only whitespace");
  }
  for (const ch of chars) {
    const cp = ch.codePointAt(0)!;
    if (cp < 0x20 || cp === 0x7f) {
      fail(
        `line must not contain control characters, got U+${cp
          .toString(16)
          .padStart(4, "0")
          .toUpperCase()}`,
      );
    }
  }
  return chars.length;
}

const charsLength = validate(LINE);

mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, LINE + "\n", "utf8");

// Read the file back and verify it is byte-identical to what was written.
const written = Buffer.from(LINE + "\n", "utf8");
const readBack = readFileSync(OUTPUT_PATH);
if (!written.equals(readBack)) {
  fail("/output/entry.txt does not match the expected bytes after write");
}

console.log(`wrote ${OUTPUT_PATH} (${charsLength} characters)`);
