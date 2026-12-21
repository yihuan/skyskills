# Publishing skyskills

## First release

Review the MIT license and redistribution rights for every bundled skill.
Use Node.js 24 and a current npm CLI with two-factor authentication enabled
on your npm account. Commit and push the reviewed release files to main.
From a clean checkout of that commit:

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami --registry=https://registry.npmjs.org/
npm ci
npm pack --dry-run
npm publish --dry-run
```

Inspect the file list and version. If correct, run `npm publish` and complete
the authentication prompt. The package targets the public npm registry.
Verify with `npx --yes skyskills@0.1.0 --version`. Do not trigger the release
workflow for this already-published version.

## One-time trusted publisher setup

1. In GitHub repository settings, create the environment `npm`. Restrict
   deployment to release tags and add a required reviewer where available.
2. In npm package settings for skyskills, add a GitHub Actions trusted
   publisher: owner **yihuan**, repository **skyskills**, workflow filename
   **publish.yml**, environment **npm**. Do not include the workflow directory.
3. Use [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
   instead of adding an npm token to GitHub. Once verified, disable token-based
   publishing for the package if no other automation needs it.

## Subsequent stable releases

On a clean, up-to-date main branch, run `npm test`, then `npm version patch`
(or minor/major). Push with `git push origin main --follow-tags`.

Publish a GitHub Release from that existing tag (for example, `v0.1.1`).
A tag push alone does not publish. The workflow skips prereleases, verifies
the tag against package.json and runs the test suite via prepublishOnly.
Approve the environment deployment if configured. Verify the published
version with `npm view skyskills version --registry=https://registry.npmjs.org/`.
Never reuse a published version.
