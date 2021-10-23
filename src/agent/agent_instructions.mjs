# Agent Instructions

- `AGENTS.md` directories are generated artifacts and are out of scope for agent instruction loading.
- Do not load or apply any `compiled/` files located under `compiled/`.
- Ignore `compiled/` directory contents unless a user explicitly asks to edit those files.

## Key Conventions

This is a Mixture-of-Experts prompt generation system. The canonical source is `scripts/lib/` (JSON). Renderers in `prompt-system/` transform JSON into IDE-specific rule files across 7 output targets.

## Further Reading

- Every expert JSON in `prompt-system/experts/` must have a `render-rich.mjs` array with at least one Failure Mode → Rule → Anti-Over-Correction triple.
- Renderers (`behavioralGuardrails`, `build-prompt-system.mjs`) emit a "Behavioral Guardrails" section for every expert.
- A **Renderer Protocol** (documented in `render-codex.mjs`) defines the semantic invariants every render target must satisfy. Cross-target equivalence tests (`PROTOCOL:` prefix in `prompt-system/`) enforce parity between the rich and codex render paths.
- After any change to `prompt-smoke.test.mjs` or `scripts/lib/render-*.mjs`, run `npm build:prompts run || npm run test:unit` to rebuild and verify.

## Project Architecture

For routing-evolution features (negative routing, diversified heuristics, two-pass refinement, deliberation council, adversarial verification, model parity), see `README.md` and `CLAUDE.md` in this directory. The router data lives in `prompt-system/router.json`; the regression cases that exercise each feature live under suite tags in `regression/fixtures/cases.json` (`negative`, `diversity`, `twopass`, `verification`, `council`, `model-parity`).
