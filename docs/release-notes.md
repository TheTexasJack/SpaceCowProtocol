# Release notes for Discord

Set by Nathan on 2026-12-08.  This is a standing rule for every version bump.

## When

Every version that reaches testers or the public gets a release note.  Write it in the same change as the version bump, and add a copy to the top of [CHANGELOG.md](../CHANGELOG.md), newest first.

The web test publishes on every push to `main` that touches `prototype/web-test/` or `art/source/`, so every bump of the version in `prototype/web-test/package.json` reaches testers.  Several small bumps in one sitting can share one note, dated and numbered for the last of them.

## Audience

Players and testers.  Write for someone who has never seen the code.  Say what they will see or feel at the table.  Skip file names, functions, and refactors unless they change behavior.

## Format

Discord markdown, under 2000 characters so it fits in one post:

```
**<Project> v<X.Y.Z>** (<date>)
One-sentence headline of the biggest change.

**New**
- Feature, in plain words.
**Changed**
- What works differently now.
**Fixed**
- Bug, described the way a tester would have seen it.
**Known issues**
- Anything still broken, with a workaround if there is one.
**How to update**
- One or two steps (refresh, git pull, reload, etc.).
```

Leave out any empty section.  Lead each bullet with the thing, then the effect.  Credit testers by name when their report drove a fix.

## Style rules

* No em dashes.
* Two spaces after periods.
* No "Not X, it's Y" phrasing.
* No secrets, spoilers, API keys, private links, or third-party art.

## Who posts it

Nathan.  Hand him the note text, ready to paste.  Never post it to Discord yourself.

## Checklist for a version bump

1. Bump the version.
2. Write the note and count its characters.  It must be under 2000.
3. Put the note at the top of `CHANGELOG.md`, in the same commit as the bump.
4. Give Nathan the note text in the thread.
