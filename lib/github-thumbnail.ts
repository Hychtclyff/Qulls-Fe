/**
 * Derive GitHub's OpenGraph social preview thumbnail URL from a GitHub repository URL.
 * Example: https://github.com/owner/repo -> https://opengraph.githubassets.com/1/owner/repo
 */
export function getGithubOgImageUrl(repoUrl?: string | null): string | null {
  if (!repoUrl) return null;
  const match = /^https?:\/\/github\.com\/([^/]+)\/([^/?#]+)/i.exec(
    repoUrl.trim(),
  );
  if (!match) return null;
  const owner = match[1];
  const repo = match[2].replace(/\.git$/i, '');
  if (!owner || !repo) return null;
  return `https://opengraph.githubassets.com/1/${owner}/${repo}`;
}
