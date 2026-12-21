// Capitalises the first letter of every word ("before the wedding" →
// "Before The Wedding"). Other letters are kept as typed, so "TF" or
// "McDonald" stay the same.
export function titleCase(value) {
  return String(value ?? "").replace(/(^|[\s(/-])(\p{Ll})/gu, (_, before, letter) => before + letter.toUpperCase());
}
