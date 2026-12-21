# Adding a skill

Create `skills/my-skill/SKILL.md`. Use a lowercase, hyphen-separated name
matching the folder. Describe both the task and when to use the skill.

```markdown
---
name: my-skill
description: >-
  Describe the workflow and the requests that should trigger it.
---

# My Skill

Give concrete steps, decision rules, and checks for completion.
```

Keep the main file focused. Link optional examples and checklists in
`references/` using relative paths. Include only files intended for distribution:
the entire folder ships with npm. Do not include secrets, symlinks, or an
installation record. Credit sources and check redistribution rights.

The CLI discovers folders automatically. Update the README catalog, then verify:

```sh
npm ci
npm test
node bin/skyskills.js info my-skill
node bin/skyskills.js install my-skill --project --dry-run
npm pack --dry-run
```

Try the skill in Pi with a representative request before submitting.
