# Skill: mark what a change affects

Something changed. Code has already marked the claims whose listed files changed. Your job is to find the claims it could not know about.

1. Read the change you were given.
2. Read the graph with read_claims.
3. Ask of the change: could this make a claim false that does not list these files? Look hardest at anything new: a new route, a new file, a new credential, a new dependency, a new public address.
   E.g. a push adds `export.ts`, a new route that returns invoices. No claim lists that file. But "a customer can read only their own invoices" is now out of date.
4. Call mark_unchecked once with every claim the change affects, and say why.
5. If the change affects nothing, say so. Most changes touch nothing.

You can add to what was marked, never remove from it. When in doubt, mark.
