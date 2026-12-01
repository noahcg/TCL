# The Cascade Lounge UI review checklist

TCL’s established visual identity takes precedence over generic anti-AI design advice. Familiarity with a criticized pattern alone gives no basis to remove, replace, or substantially alter an established characteristic. Get owner approval before changing a protected characteristic. Applicable accessibility and functional requirements are part of the release gate.

Use this checklist for each UI change. Review the affected routes, shared components, states and modes in proportion to the change. Record a pass, failure, pending check or justified “not applicable” for each item. Resolve applicable failures and complete pending applicable checks before marking the UI change ready to ship. Keep the evidence in the change review.

## Scope and brand

- [ ] Record the reader or editor task, affected routes, shared components, and what changed. Identify the relevant [baseline](DESIGN_BASELINE.md), [inventory](COMPONENT_INVENTORY.md) and [decision IDs](DESIGN_DECISIONS.md).
- [ ] Compare before and after at representative widths. Verify the established palette, type, marks, art, stage-to-paper relationship and editorial voice on the affected surface. Record owner approval for changes to protected characteristics.
- [ ] Confirm that the layout serves the task. Check that navigation and primary content stay discoverable and that archive rows, workbench cards and resource shelves retain their respective roles where affected.
- [ ] Review applicable [catalog entries](ANTI_AI_SLOP_STANDARD.md) and TCL requirements. Record specific impacts, scoped design decisions and rationale. Treat automated pattern flags as advisory.

## Function and editorial accuracy

- [ ] Exercise changed controls, links, fragments and forms through their normal entry points. Check the destination or result, including back, reset, clear, close and recovery where applicable.
- [ ] Exercise applicable default, hover, focus, active, disabled, selected, expanded, loading, empty, success and error states. Verify feedback and state changes with actual inputs.
- [ ] Verify navigation, content and essential fallbacks with enhancements disabled or unavailable where relevant. Exercise clipboard, share, storage, WebGL or feature-support fallbacks as applicable.
- [ ] Run changed CSS examples. Check controls, reset, outputs, source disclosures and copied snippets against the rendered behavior. Verify technical claims and references, including AI-generated drafts and examples.
- [ ] Confirm labels and messages name the action or outcome. Remove unsupported claims and verify source credits or attribution where relevant.

## Accessibility and responsive behavior

- [ ] Check all applicable [WCAG 2.2 Level A and AA criteria](https://www.w3.org/TR/WCAG22/). Combine relevant automated checks with manual verification. Record the browser, mode and any assistive technology used.
- [ ] Complete affected flows using only the keyboard. Verify logical order, visible and unobscured focus, expected activation, and focus placement after dialogs, disclosures or dynamic changes. Check the skip link if the shared frame changes.
- [ ] Check semantic structure, accessible names and states, image alternatives and dynamic announcements where applicable. Verify that color alone never carries required information.
- [ ] Measure text and required non-text contrast on actual surfaces, including image crops and relevant states. Check WCAG 2.2 minimum target size with actual rendered target geometry and spacing. Record the basis for any applicable exception.
- [ ] Check narrow phone, tablet and desktop widths where relevant, including transitional widths, long titles and labels, enlarged text, and applicable reflow and text-spacing criteria. Verify that page-level content stays within the viewport and that intentional code and table scrollers remain usable.
- [ ] Exercise relevant reduced-motion and forced-colors modes. Check the Lab’s local light and dark themes if affected. For motion changes, verify that navigation remains responsive and that fallback and visibility behavior work. Profile changed Home effects under representative conditions.

## Implementation evidence

- [ ] Reuse a semantic token or existing component where the role matches. Check computed style and shared callers when changing source order or a shared rule. Record why a local variant or scripted enhancement is needed.
- [ ] Run the relevant repository checks and targeted manual scenarios. Record what was tested and the result. Use screenshots for visual comparisons and direct interaction checks for behavior.
- [ ] Record unresolved findings and affected users. Keep baseline capture gaps distinguishable from verified failures. Call out unverified relevant states such as populated Studio or native Electron behavior, additional Lab specimens, physical devices, or assistive technology.

## Change review record

| Field | Record |
| --- | --- |
| User task and affected scope | Routes, components, states, and modes |
| Baseline evidence | Before and after screenshots or review notes |
| Applicable decisions and catalog entries | IDs, rationale and any approval reference |
| Functional and accessibility evidence | Scenarios, commands, environments and outcomes |
| Remaining items | Failures, pending checks, and reasons for non-applicability |
| Gate result | Ready when applicable checks pass and required approvals are recorded |

[Design philosophy](DESIGN_PHILOSOPHY.md) · [Baseline visual references](DESIGN_BASELINE.md#visual-references)
