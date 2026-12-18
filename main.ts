/**
 * make.fun — "The Funniest Excuse for Missing a Meeting"
 *
 * The deliverable is one line: a single English sentence of at most 20 words,
 * written to /output/entry.txt. This program holds that sentence as three
 * named parts, checks it against the published brief before writing anything,
 * writes it with no trailing newline, and reads the bytes back to prove the
 * file on disk is exactly the string the judge will see.
 *
 * Node 22 type stripping, standard library only, no network, no clock and no
 * randomness: the same bytes on every run.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** The gate allows 1 to 150 characters; hold the line at 145 for margin. */
const CHAR_FLOOR = 1;
const CHAR_CEILING = 145;

/**
 * The final ceiling: 16 words. The brief allows 20 and the shipped line uses
 * 12, so an edit that starts padding the sentence fails here, four words
 * before it could ever fail at grading time.
 */
const WORD_CEILING = 16;

/**
 * Part 1 — the meeting artifact the excuse names. Not "the meeting" in the
 * abstract but the boss's own calendar invite, the actual object that was
 * missed, so the line cannot drift into a story about something else.
 */
const ARTIFACT = "the invite";

/**
 * Part 2 — the permission the line claims was granted. "optional" is passive,
 * bureaucratic and blameless: nobody forgot anything, the calendar simply
 * labelled the meeting as a thing a person was allowed to skip.
 */
const PERMISSION = "optional";

/**
 * Part 3 — the choice it says it took. This is the turn: the calendar flag is
 * read as a permission slip, and the last two words of the sentence deliver it.
 * Move them anywhere earlier and the joke stops landing.
 */
const CHOICE = "the option";

/**
 * The three parts composed once, so nothing downstream can drift from the
 * graded string. Seam one is a bare space; seam two is the comma the turn
 * hangs on.
 *
 * Why the turn has to land on the last two words: an excuse is a straight face
 * with a trapdoor. Everything before "the option" is bureaucratic and almost
 * true - the invite really was marked optional, so the boss nods along - and
 * the trapdoor opens on the final two words. The laugh arrives only after the
 * premise has been accepted, which is what makes it a joke rather than a
 * defence. Move the punchline earlier and the rest of the sentence turns into
 * an explanation of it, which is the one thing that kills the line.
 */
const ENTRY: string = `I was marked ${PERMISSION} on ${ARTIFACT}, so I took ${CHOICE}.`;

/** Raised as a plain Error so `node main.ts` prints one readable line. */
function reject(reason: string): never {
  throw new Error(reason);
}

/**
 * Run one guard and re-throw with that guard's name attached, so a rejection
 * reads "entry rejected [CLICHE]: ..." and names the assertion that broke
 * instead of leaving the reader to guess which check fired.
 */
function runGuard(name: string, check: (text: string) => void, text: string): void {
  try {
    check(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`entry rejected [${name}]: ${reason}`);
  }
}

/** Characters, not code units; the line is ASCII so bytes agree anyway. */
function charCount(text: string): number {
  return Array.from(text).length;
}

/** Words are whitespace-separated runs. */
function wordCount(text: string): number {
  return text.trim().split(/\s+/).length;
}

/** Exactly one line: no carriage return and no line feed anywhere. */
function guardOneLine(text: string): void {
  if (text.includes("\r") || text.includes("\n")) reject("the entry holds a line break");
}

/** The gate refuses a blank entry, and bytes must equal characters. */
function guardShape(text: string): void {
  if (text.trim().length === 0) reject("the entry is blank or only white space");
  if (!/^[\x20-\x7E]+$/.test(text)) reject("the entry must be printable ASCII from 0x20 to 0x7E");
}

/** The gate's 1..150 window, held at 145 so both ends keep a margin. */
function guardLength(text: string): void {
  const chars = charCount(text);
  if (chars < CHAR_FLOOR) reject(`the entry is ${chars} characters, under the gate's floor`);
  if (chars > CHAR_CEILING) reject(`the entry is ${chars} characters, over the ${CHAR_CEILING} ceiling`);
}

/** The brief's word cap, with room to spare. */
function guardWords(text: string): void {
  const words = wordCount(text);
  if (words < 8) reject(`only ${words} words: an excuse needs a reason`);
  if (words > WORD_CEILING) reject(`${words} words is over the ${WORD_CEILING}-word ceiling`);
}

/** One sentence: exactly one terminal mark, at the end, no internal break. */
function guardSingleSentence(text: string): void {
  const terminals = text.match(/[.!?]/g) ?? [];
  if (terminals.length !== 1) reject(`expected one terminal mark, found ${terminals.length}`);
  if (!/[.!?]$/.test(text)) reject("the sentence has to end on a terminal mark");
  if (/[.!?]\s/.test(text.slice(0, -1))) reject("a second sentence starts inside the line");
}

/** The premise has to survive composition: artifact and choice, literally. */
function guardPremise(text: string): void {
  if (!text.includes("invite")) reject("the line no longer names the invite");
  if (!text.includes("option")) reject("the line no longer names the option");
}

/** The cover stories the judge has already heard a hundred times. */
function guardNoCliche(text: string): void {
  const worn = ["traffic", "dog", "printer", "mute", "sorry", "my bad"];
  const lower = text.toLowerCase();
  for (const phrase of worn) {
    if (lower.includes(phrase)) reject(`recycled excuse phrase: "${phrase}"`);
  }
}

/**
 * Which judge criterion each assertion protects, in the brief's ranked order:
 *
 *   ONE_LINE (5) fits the form - a constant carrying a line break would write
 *            two lines, and the brief asks for one sentence and nothing more.
 *   SHAPE    (5) fits the form - non-blank, printable ASCII 0x20 to 0x7E, so
 *            the gate reads real text and every byte equals its character.
 *   LENGTH   (5) fits the form - 1 to 145 characters, inside the gate's 150,
 *            so the form is never what loses a game.
 *   WORDS    (5) fits the form - at most 16 words against a brief that allows
 *            20; the shipped line uses 12, so there is no padding at all.
 *   CLICHE   (3) fresh, not recycled - traffic, dog, printer, mute, sorry and
 *            "my bad" are the cover stories the judge has heard a hundred
 *            times, so shipping one by accident is impossible.
 *   SENTENCE (2) the joke lands on the first read - exactly one terminal mark
 *            and no internal ". ", "! " or "? " keeps the twist in one breath
 *            instead of splitting it into a setup that needs a second line.
 *            It protects (5) as well: one crisp sentence, no preamble.
 *   PREMISE  (1) it is an excuse for missing a meeting - "invite" and "option"
 *            are the two nouns that make it one, so asserting they survive
 *            composition keeps the line from drifting into a remark about
 *            something else entirely.
 *   READBACK (5) fits the form - the string read back from the file is the
 *            string that was validated, so nothing was altered in the write.
 *   BYTES    (5) fits the form - byte equality on disk means the judge sees
 *            exactly the validated characters, with no trailing newline.
 *
 * Criterion 4 cannot be asserted: whether the words come out of a real mouth
 * is carried by the three named parts above, not by a check. Criterion 2 is
 * only partly assertable for the same reason - the guard keeps the punchline
 * from being spoiled in assembly, but the laugh itself is the parts' job.
 */

/** Every guard, in one place, all of them fatal and each reported by name. */
function admit(text: string): string {
  runGuard("ONE_LINE", guardOneLine, text);
  runGuard("SHAPE", guardShape, text);
  runGuard("LENGTH", guardLength, text);
  runGuard("WORDS", guardWords, text);
  runGuard("CLICHE", guardNoCliche, text);
  runGuard("SENTENCE", guardSingleSentence, text);
  runGuard("PREMISE", guardPremise, text);
  return text;
}

/** Write the entry, then prove the bytes on disk are the graded string. */
function publish(entry: string): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, entry, "utf8");
  const onDisk = readFileSync(target, "utf8");
  if (onDisk !== entry) reject("entry rejected [READBACK]: the string read back differs from the entry");
  const expectedBytes = Buffer.from(entry, "utf8");
  const actualBytes = Buffer.from(onDisk, "utf8");
  if (!actualBytes.equals(expectedBytes)) reject("entry rejected [BYTES]: the bytes on disk differ from the expected bytes");
  return target;
}

const approved = admit(ENTRY);
const written = publish(approved);

console.log(`CHARS: ${charCount(approved)}`);
console.log(`BYTES: ${Buffer.byteLength(approved, "utf8")}`);
console.log(`WORDS: ${wordCount(approved)}`);
console.log(`PATH: ${written}`);
console.log(approved);
