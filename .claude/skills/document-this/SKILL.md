---
name: document-this
description: Create or update structured project documentation in docs/. Use when user says "document this", "write docs for X", "add a doc about X", "update the docs", or asks to capture a decision, guide, API, or runbook.
---

# Document This

## Quick start

1. Identify **what** to document from context (code, conversation, feature, decision)
2. Pick the **doc type** (see below)
3. Check `docs/` for an existing file to update — prefer updating over creating
4. Write or update the doc using the appropriate template from [REFERENCE.md](REFERENCE.md)
5. Keep it plain Markdown, no tooling required

## Doc types and where they live

| Type      | Folder            | When to use                                  |
| --------- | ----------------- | -------------------------------------------- |
| ADR       | `docs/adr/`       | Architectural or significant design decision |
| Guide     | `docs/guides/`    | How-to, tutorial, onboarding, workflow       |
| Reference | `docs/reference/` | API, config options, schema, data model      |
| Runbook   | `docs/runbooks/`  | Operational procedure, incident response     |

When in doubt: if it's a _why_ → ADR; _how_ → Guide; _what_ → Reference; _what to do when_ → Runbook.

## Workflow

### Creating a new doc

- [ ] Scan `docs/` to confirm no existing doc covers this topic
- [ ] Choose the right subfolder and a clear kebab-case filename
- [ ] Use the matching template from REFERENCE.md
- [ ] Fill every required section — leave none blank or with placeholder text
- [ ] For ADRs: use the next sequential number (`ADR-NNN-title.md`)

### Updating an existing doc

- [ ] Read the full existing file before editing
- [ ] Update only what changed — preserve correct context
- [ ] If an ADR decision is superseded, mark it with `status: superseded by ADR-NNN` and create a new ADR for the new decision

## File naming

- ADR: `docs/adr/ADR-001-use-postgres.md`
- Guide: `docs/guides/local-setup.md`
- Reference: `docs/reference/api-endpoints.md`
- Runbook: `docs/runbooks/deploy-rollback.md`

## Quality bar

- Write for a new team member who has no context
- Present tense, active voice
- No placeholder text left in the final file
- Each doc stands alone — link to related docs, don't assume they were read
