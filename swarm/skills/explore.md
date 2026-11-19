# Skill: explore what exists

Breaking claims down only gives categories. The specific claims come from what is really there.

1. Read the kinds of claim with read_claim_kinds.
2. Walk your target and list every:
   - **Data store** and what it holds.
   - **Secret and credential**: keys, tokens, passwords, signing keys, service accounts, and where each is read from.
   - **Principal and its authority**: who can act, as whom, and how that is decided. Include CI, plugins, workers and anything that acts on someone's behalf.
   - **Entry surface**: HTTP routes, RPC and message handlers, webhooks, file and archive uploads, CLI flags, environment and config values, CI triggers, cloud events, and anything a model or tool can call.
   - **Copy**: every place a piece of protected data ends up besides its main store. Caches, search indexes, logs, exports, backups, analytics, emails.
   - **Sink**: where input can do damage. Queries, shell commands, templates, file paths, redirects, outbound requests, deserializers.
   - **Parallel path**: a second way to the same effect. A batch route, an export, an import, an old API version, an admin shortcut.
   - **Dependency**, base image and CI action, and whether each is pinned.
3. For each thing, add the claims its kinds call for, under the right parent, with add_claim. Set depends_on to the files that decide whether the claim holds.
   E.g. you find a key named `ci-deploy` in the CI settings. Add "the ci-deploy key can only upload build artifacts" under the claim about credentials.
4. Every entry surface gets at least: who may reach it, who may use it, and what it does with its input. Every copy of protected data gets the same claim as the original.
   E.g. invoices are readable through `GET /invoices/:id` and through `GET /export/invoices/:id`. Both get "returns data only to its owner". The second one is the one people forget.
5. Also look for signs that something is already wrong: keys in git history, accounts nobody would recognise, things that are public and should not be. Add a claim for each.

Word each claim at the level its control can express. A storage policy can say which bucket and which actions; it cannot say "only the files tonight's job needs".
E.g. write "the backup-reader key can only read the backups bucket", not "the backup-reader key can read only the backup objects it requires".

Add a claim even when you suspect it is false. Checking comes later, by someone else. Report what you could not see, so it becomes a claim that stays unchecked.
