/**
 * make.fun — "The Funniest Excuse for Missing a Meeting"
 *
 * The deliverable is one text on one line, a single English sentence of at
 * most 20 words, written to /output/entry.txt:
 *
 *   I missed the meeting because I was updating my status to 'in a meeting',
 *   which took longer than the meeting.
 *
 * This program holds that sentence as three named parts, checks the parts
 * against the published brief before it writes anything, writes the entry,
 * and then reads the bytes back to prove the file on disk is exactly the
 * string the judge will see.
 *
 * Node 22 type-stripping, stdlib only, no network, no clock, no randomness:
 * the same bytes every run.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The gate is 1..150 characters. Stay well under it; a long line reads worse. */
const LOCAL_CEILING = 138;

/** The brief: one sentence, at most 20 words. */
const WORD_CEILING = 20;

/**
 * Part 1 — the confession. It names the offence in the first three words so
 * the boss knows what is being excused before any joke arrives. An excuse
 * that makes the reader wait for its subject reads as a story, not an excuse.
 */
const CONFESSION = "I missed the meeting";

/**
 * Part 2 — the reason, which sounds like diligence: he was at his desk doing
 * office work. This is the straight face the joke needs. If the reason is
 * already absurd, the twist has nothing to break.
 */
const REASON = "because I was updating my status to 'in a meeting'";

/**
 * Part 3 — the turn. The status update, the smallest possible act of office
 * theatre, is claimed to have outlasted the meeting it was announcing. The
 * comma is load-bearing: everything after it re-reads everything before it.
 */
const TURN = "which took longer than the meeting.";

/** The three beats, in the only order that lets the turn land. */
const BEATS = [CONFESSION, REASON, TURN] as const;

/**
 * Assembled once, so nothing downstream can drift from the graded string.
 * The first seam is a bare space (the reason continues the confession), the
 * second is the comma the turn hangs on. Keeping the two seams different is
 * the whole difference between a sentence and a list of three clauses.
 */
const ENTRY: string = `${CONFESSION} ${REASON}, ${TURN}`;

/** The quoted status is the premise of the joke; lose it and the line is noise. */
const STATUS_QUOTE = "'in a meeting'";

/** Raised as a plain Error so `node main.ts` prints one readable line. */
function reject(reason: string): never {
  throw new Error(`entry rejected: ${reason}`);
}

/** Count characters, not bytes; the line is pure ASCII so they agree anyway. */
function charCount(text: string): number {
  return Array.from(text).length;
}

/** Words are whitespace-separated runs; the quotes are punctuation, not words. */
function wordCount(text: string): number {
  return text.trim().split(/\s+/).length;
}

/**
 * Criterion 5 of the brief: one crisp sentence. Exactly one terminal period,
 * no internal sentence break, no ellipsis, no question or exclamation mark.
 */
function guardSingleSentence(text: string): void {
  const terminals = text.match(/[.!?…]/g) ?? [];
  if (terminals.length !== 1) reject(`expected one sentence, found ${terminals.length} terminators`);
  if (!text.endsWith(".")) reject("the single sentence has to end on a full stop");
  if (/[.!?…]\s+[A-Z]/.test(text.slice(0, -1))) reject("a second sentence starts inside the line");
}

/** Criterion 5 again, from the other side: the brief's 20-word ceiling. */
function guardWordCeiling(text: string): void {
  const words = wordCount(text);
  if (words < 8) reject(`only ${words} words; an excuse needs a reason`);
  if (words > WORD_CEILING) reject(`${words} words is over the brief's ${WORD_CEILING}`);
}

/** Gate mechanics: UTF-8 text, 1..150 characters, not only white space. */
function guardGateShape(text: string): void {
  if (text.trim().length === 0) reject("the gate refuses a blank entry");
  if (charCount(text) > LOCAL_CEILING) reject(`${charCount(text)} characters is too long to read in one breath`);
}

/** Keep bytes equal to characters so the Size column and the gate agree. */
function guardPrintableAscii(text: string): void {
  if (!/^[\x20-\x7E]+$/.test(text)) reject("the entry has to stay printable ASCII");
  if (/\s{2,}/.test(text)) reject("doubled spaces make the line stutter");
}

/**
 * Criterion 3: no recycled cover story. These are the excuses the judge has
 * already heard a thousand times, and naming them here keeps the entry from
 * drifting back into them during an edit.
 */
function guardNoCliché(text: string): void {
  const worn = ["dog ate", "homework", "traffic", "alarm didn't", "overslept", "sick", "family emergency"];
  const lower = text.toLowerCase();
  for (const phrase of worn) {
    if (lower.includes(phrase)) reject(`recycled excuse: "${phrase}"`);
  }
}

/**
 * The joke's skeleton, checked as structure rather than as taste: a straight
 * reason first, then a comma, then a clause that re-reads the reason. A line
 * whose turn arrives before its setup cannot land, whatever the words are.
 */
function guardTwistAfterComma(text: string): void {
  const commaAt = text.indexOf(", ");
  if (commaAt === -1) reject("the turn needs a comma to hang on");
  const setup = text.slice(0, commaAt);
  const punchline = text.slice(commaAt + 2);
  if (!/^which\b/.test(punchline)) reject("the turn has to open with 'which'");
  if (!setup.includes("meeting")) reject("the setup has to name the meeting before the turn");
  if (punchline.includes("meeting") !== true) reject("the turn has to quote the meeting back");
}

/** The quoted status has to survive assembly byte for byte: it is the premise. */
function guardStatusPremise(text: string): void {
  const hits = text.split(STATUS_QUOTE).length - 1;
  if (hits !== 1) reject(`the status ${STATUS_QUOTE} must appear exactly once, found ${hits}`);
  if (/in a meeting/i.test(text.replace(STATUS_QUOTE, ""))) reject("the status leaks outside its quotes");
}

/** Every guard, in one place, all of them fatal. */
function admit(text: string): string {
  guardGateShape(text);
  guardPrintableAscii(text);
  guardSingleSentence(text);
  guardWordCeiling(text);
  guardNoCliché(text);
  guardTwistAfterComma(text);
  guardStatusPremise(text);
  return text;
}

/** Write the entry, then prove the bytes on disk are the graded string. */
function publish(entry: string): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, entry, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== entry) reject("bytes read back from disk differ from the entry");
  if (!Buffer.from(back, "utf8").equals(Buffer.from(entry, "utf8"))) reject("byte comparison failed on read-back");
  return target;
}

const approved = admit(ENTRY);
const written = publish(approved);
console.log(`WORDS: ${wordCount(approved)} CHARS: ${charCount(approved)} -> ${written}`);
console.log(approved);
