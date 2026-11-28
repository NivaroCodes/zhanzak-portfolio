// A pure function: no network, no storage and no logging.

export type Level = 'weak' | 'fair' | 'strong';

export type Strength = {
  level: Level | null; // null for an empty input
  score: number; // 0 to 4, for the bar
  tips: string[]; // only the rules that are not met
};

const COMMON = new Set([
  'password', 'passw0rd', 'p@ssw0rd', '123456', '12345678', '123456789', '1234567890', '111111',
  '123123', 'qwerty', 'qwerty123', 'qwertyuiop', '1q2w3e4r', 'abc123', 'letmein', 'hello',
  'admin', 'welcome', 'monkey', 'dragon', 'iloveyou', 'sunshine', 'princess', 'football',
]);

// A common password with digits or symbols added at the end is still common ("Password123!").
function isCommon(password: string): boolean {
  const lower = password.toLowerCase();
  return COMMON.has(lower) || COMMON.has(lower.replace(/[^a-z]+$/, ''));
}

// Four or more of the same character in a row, like "aaaa".
const hasRepeat = (password: string) => /(.)\1{3}/iu.test(password);

// Four characters that go up or down by one, like "1234", "abcd" or "4321".
function hasSequence(password: string): boolean {
  const text = password.toLowerCase();
  for (let start = 0; start + 4 <= text.length; start++) {
    const part = text.slice(start, start + 4);
    if (!/^(?:[a-z]{4}|[0-9]{4})$/.test(part)) continue;
    const step = part.charCodeAt(1) - part.charCodeAt(0);
    if (Math.abs(step) !== 1) continue;
    if ([2, 3].every((i) => part.charCodeAt(i) - part.charCodeAt(i - 1) === step)) return true;
  }
  return false;
}

export function passwordStrength(password: string): Strength {
  if (!password) return { level: null, score: 0, tips: [] };

  const length = Array.from(password).length; // an emoji counts as one character
  // Unicode classes, so letters of other alphabets count too. A space counts as a symbol.
  const lower = /\p{Ll}/u.test(password);
  const upper = /\p{Lu}/u.test(password);
  const digit = /\p{Nd}/u.test(password);
  const symbol = /[^\p{L}\p{M}\p{N}]/u.test(password);
  const common = isCommon(password);
  const repeat = hasRepeat(password);
  const sequence = hasSequence(password);

  let score = 1;
  if (length >= 8 && !common) {
    // One point per character type, and one for 12 or more characters.
    // Under 12 characters, the score stops at 3, so the password cannot be strong.
    const long = length >= 12;
    const types = [lower, upper, digit, symbol].filter(Boolean).length;
    const points = Math.min(long ? 4 : 3, types + (long ? 1 : 0));
    score = Math.max(1, points - Number(repeat) - Number(sequence));
  }
  const level: Level = score >= 4 ? 'strong' : score >= 2 ? 'fair' : 'weak';

  const tips: string[] = [];
  if (common) tips.push('Avoid common words');
  if (length < 12) tips.push('Use 12 or more characters');
  if (!lower) tips.push('Add a lowercase letter');
  if (!upper) tips.push('Add an uppercase letter');
  if (!digit && !symbol) tips.push('Add numbers or symbols');
  else if (!digit) tips.push('Add a number');
  else if (!symbol) tips.push('Add a symbol');
  if (repeat) tips.push('Avoid repeated characters, like aaaa');
  if (sequence) tips.push('Avoid simple sequences, like 1234 or abcd');

  return { level, score, tips };
}
