// Match SQL Server LIKE wildcards and PATINDEX without compiling user input into a regexp.
// A leading % allows a later start. PATINDEX returns the first non-% position, counted from 1.
function tokenize(pattern) {
  const tokens = [];
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '%') {
      if (tokens.at(-1) !== '%') tokens.push('%');
    } else if (c === '_') tokens.push(() => true);
    else if (c === '[') {
      let j = i + 1;
      const negate = pattern[j] === '^';
      if (negate) j++;
      const end = pattern.indexOf(']', j + 1);
      if (end < 0) return null;
      const ranges = [];
      while (j < end) {
        const low = pattern[j++];
        let high = low;
        if (pattern[j] === '-' && j + 1 < end) {
          high = pattern[j + 1];
          j += 2;
        }
        ranges.push([low, high]);
      }
      tokens.push((x) => ranges.some(([lo, hi]) => lo <= x && x <= hi) !== negate);
      i = end;
    } else tokens.push((x) => x === c);
  }
  return tokens;
}
function patternMatcher() {
  const cache = new Map();
  return (pattern, input) => {
    if (pattern == null || input == null) return null;
    pattern = String(pattern).toLowerCase();
    const s = String(input).toLowerCase();
    if (pattern.length > 8000) throw Error('Mẫu LIKE hoặc PATINDEX quá dài.');
    if (!cache.has(pattern)) {
      if (cache.size >= 32) cache.clear();
      cache.set(pattern, tokenize(pattern));
    }
    const tokens = cache.get(pattern);
    if (!tokens) return 0;
    const unanchored = tokens[0] === '%';
    if (unanchored && tokens.length === 1) return 1;
    if (s.length * tokens.length > 8_000_000) throw Error('Mẫu tìm kiếm quá phức tạp.');
    // Scan suffixes from right to left, using a single row of the matching table.
    const ok = new Uint8Array(s.length + 1);
    ok[s.length] = 1;
    for (let i = tokens.length - 1; i >= (unanchored ? 1 : 0); i--) {
      const test = tokens[i];
      if (test === '%') {
        for (let j = s.length - 1; j >= 0; j--) ok[j] |= ok[j + 1];
      } else {
        for (let j = 0; j < s.length; j++) ok[j] = ok[j + 1] && test(s[j]);
        ok[s.length] = 0;
      }
    }
    return unanchored ? ok.indexOf(1) + 1 : ok[0];
  };
}
module.exports = { patternMatcher };
