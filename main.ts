// Wi-Fi Password Punchline Sprint — make.fun entry.
// Writes one original Wi-Fi-password one-liner to /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-140 characters, a single
// line, not only whitespace. The judge then compares entries pairwise.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The joke: setup promises a password so strong nobody can crack it,
// then the punchline snaps it the other way — the router itself, the
// one device that is supposed to know it, has forgotten it. 58 chars,
// one sentence, no filler, retellable without any setup.
const LINE =
  "Our Wi-Fi password is so strong even our router forgot it.";

// Checks the line against the bounty gate. Counts Unicode code points
// (what the gate counts as characters), and also reports byte length,
// which breaks exact ties on the leaderboard.
function checkLine(line: string): { chars: number; bytes: number } {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < 1 || chars > 140) {
    throw new Error(`gate: line is ${chars} characters, must be 1-140`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  if (line.endsWith("\n") || line.endsWith(" ")) {
    throw new Error("gate: line must not end with a newline or a space");
  }
  if (line.includes("  ")) {
    throw new Error("gate: line contains a doubled space");
  }
  return { chars, bytes };
}

// Sharpness guard: the judge's first criteria are that the joke is
// about a Wi-Fi password, with the router as the thing the punchline
// turns on, and that the turn is unexpected. Fail loudly if any of
// those ever drifts, rather than shipping a blunted line.
function checkSharp(line: string): void {
  const lower = line.toLowerCase();
  if (!lower.includes("wi-fi password")) {
    throw new Error("sharpness: line must be about a Wi-Fi password");
  }
  if (!lower.includes("router")) {
    throw new Error("sharpness: punchline must turn on the router");
  }
  if (!lower.includes("forgot it")) {
    throw new Error("sharpness: punchline must be the router forgetting it");
  }
  if (!lower.includes("so strong")) {
    throw new Error("sharpness: setup must promise an uncrackable password");
  }
  // Exactly one sentence terminator, and it must be the final character:
  // a second ".", "?" or "!" anywhere would split the one-liner in two
  // and make it explain itself instead of landing in one breath.
  const terminators = [...line].filter((c) => c === "." || c === "?" || c === "!");
  if (terminators.length !== 1 || !line.endsWith(".")) {
    throw new Error("sharpness: line must be exactly one sentence");
  }
  // Reject an explanation of the joke: a line that has to explain
  // itself is already beaten by one that does not.
  if (lower.includes("because") || lower.includes("which means")) {
    throw new Error("sharpness: line must not explain its own joke");
  }
  // No label that does the laughing for the reader — the judge scores
  // "funny" / "lol" labels down, and the timing must sit in the phrasing.
  const labels = ["funny", "lol", "haha", "lmao"];
  for (const label of labels) {
    if (lower.includes(label)) {
      throw new Error(`sharpness: line carries a laugh label: ${label}`);
    }
  }
}

checkSharp(LINE);
const stats = checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the line,
// first as text and then as raw bytes, so an encoding slip cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt differs from the line");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written entry.txt differs from the line at byte level");
}
checkLine(written);
console.log(
  `wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes`,
);
