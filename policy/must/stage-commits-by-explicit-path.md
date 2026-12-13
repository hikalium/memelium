# Stage commits by explicit path -- never blanket-stage {#a9a973bb-1d21-490a-ab9a-4184a09b08fc}

Level: MUST

This policy applies to every git commit made in the repository, whether a human or an agent makes
the commit. This policy also applies to any tooling that stages files on behalf of a human or an
agent. A case is in scope whenever a path is added to the git index ahead of a commit.

The files in a commit MUST be chosen one by one and on purpose.

- The author MUST stage by naming each file, with `git add <path> ...`.
- A path that names a directory MUST NOT be staged, because a directory carries whatever the
  directory happens to hold. A pattern that the shell or git expands MUST NOT be staged either,
  because the author does not see what the pattern matched.
- Choosing one change at a time with `git add -p` or `git add -i` also satisfies this rule, because
  the author decides on each change that the command offers.
- Before committing, the author MUST confirm which files are staged and how large the staged
  change to each file is. The commands `git status --short` and `git diff --cached --stat`
  show both. Another interface may be used in place of the two commands if that interface shows
  both.
- The author MUST commit only what the change requires.
- A deletion MUST be staged by naming the deleted path too, with `git rm <path>` or
  `git add <deleted-path>`.
- Committing named paths directly with `git commit -- <path> ...` also satisfies this rule, because
  the author names each file. The confirmation is then `git diff --stat -- <path> ...` in place of
  the cached diff.

Blanket staging MUST NOT be used. The forms below stage whatever the tree happens to hold rather
than what the author chose, so the author MUST NOT use any form below.

- `git add -A`
- `git add .`
- `git add --all`
- `git add -u`, in any working directory and with any path
- `git commit -a`

This policy exists because a working tree holds more than the change being delivered. Examples of
the extra content are session scratch, editor state, embedded repositories, and generated files not
yet ignored. The file `.gitignore` covers only what is already known to be foreign. Blanket staging
commits the unknown remainder by construction. The author does not see the foreign entries, because
the foreign entries were never named. A later reader of the history finds the foreign entries. By
then the commit may be carried by the default branch or built on by others, and history that others
already hold is not rewritten, which is ruled by
[must/never-rewrite-history-others-hold](#d981fa8a-3276-47f2-a184-f805af354bee). So the foreign
entries stay in the record permanently, and removing the foreign entries from the tree costs the
finder a further commit.

This policy is enforced by convention and by review. Version-control ignore rules keep known
foreign paths out of the status output, which softens the problem and does not replace explicit
staging, because this policy also covers paths nobody has ignored yet. Review reads the list of
files a commit touches and checks that no file the change does not require appears in the list.
