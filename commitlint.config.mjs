/**
 * Optional: enable commitlint locally or in CI if you want strict enforcement.
 * Usage (optional):
 *   npm i -D @commitlint/cli @commitlint/config-conventional
 *   npx commitlint --from HEAD~1 --to HEAD
 */
export default { extends: ["@commitlint/config-conventional"] };
