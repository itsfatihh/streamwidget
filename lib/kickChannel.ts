export function kickSlug(input: string) {
  const name = input
    .trim()
    .toLowerCase()
    .replace(/^(?:https?:\/\/)?(?:www\.)?kick\.com\//, '')
    .replace(/^@/, '')
    .split(/[/?#]/)[0];
  return /^[a-z0-9_-]{1,50}$/.test(name) ? name : '';
}
