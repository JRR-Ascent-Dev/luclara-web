# ADR-0002: LuClara V1.0 Scope Freeze

- **Status:** Accepted
- **Date:** 2026-11-27
- **Deciders:** Jim

## Context

Past products have been delayed or never shipped because of a steady stream of "one more enhancement to make it better." LuClara's target is a public web release by end of January 2027. That date only holds if the scope stops moving.

## Decision

**The LuClara V1.0 feature and functionality definition is frozen as of November 27, 2026.**

All new ideas go into V2.0 or later and are recorded in `V2-ideas.md`.

### The only exception

> Changes that directly affect or prevent correct functioning of a V1.0 feature or capability.

### Exception test

Ask one question: **"Without this change, does a V1 feature fail or behave incorrectly?"**

- **Yes** → It's a fix. It goes in V1. Record it in the CHANGELOG, with an ADR if it changes a design decision.
- **No, it just makes V1 better** → It goes in `V2-ideas.md`. No exceptions, however clever it seems at 2 a.m.

### V1.0 baseline

V1.0 consists of the frozen v1.0 spec documents plus the decisions accepted on or before this date, including:

- The kitchen-table conversation experience (design criterion, Nov 26, 2026)
- The admin profile editor via the Supabase Table Editor, plus its supporting rules (ADR, Nov 26, 2026)

## Consequences

- **Positive:** A fixed target makes the end-of-January release date achievable. New ideas are captured, not lost. Scope arguments are settled by one test, not by willpower.
- **Negative:** Some good ideas will wait. That's the point.
