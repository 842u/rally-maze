# Doc Templates

## ADR (Architecture Decision Record)

```markdown
# ADR-NNN: Title

**Status:** proposed | accepted | superseded by ADR-NNN | deprecated
**Date:** YYYY-MM-DD

## Context

What situation or problem forced this decision? Include constraints, prior state, and why the status quo was no longer acceptable.

## Decision

What was decided. Be direct: "We will use X."

## Consequences

What becomes easier, harder, or different as a result. Include known trade-offs and things to watch out for.
```

---

## Guide

```markdown
# Title

Brief one-sentence description of what this guide helps you accomplish.

## Prerequisites

- Thing you need to have installed or configured
- Prior knowledge assumed

## Steps

1. First step with exact commands or actions
2. Second step
3. ...

## Verification

How to confirm it worked.

## Troubleshooting

**Problem**: symptom
**Fix**: what to do
```

---

## Reference

```markdown
# Title

One-sentence description of what this reference covers.

## Overview

High-level summary: what this thing is and when you use it.

## [Section per concept/endpoint/config key]

Description, type/signature, example value or usage.

## Examples

Concrete, copy-pasteable examples.
```

---

## Runbook

```markdown
# Title

**Trigger:** when to run this (alert name, symptom, request type)
**Severity:** low | medium | high | critical
**Owner:** team or role responsible

## Symptoms

What you observe that leads you here.

## Steps

1. Exact action with commands
2. Decision point: if X → go to step N; if Y → go to step M
3. ...

## Escalation

If this runbook doesn't resolve the issue, contact [who] via [how].

## Post-incident

What to do after resolution (ticket, postmortem, monitoring update).
```
