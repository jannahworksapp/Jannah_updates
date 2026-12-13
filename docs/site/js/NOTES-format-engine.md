# Format engine notes (JannahCAD board UI)

## 2026-12-14, v3423: compare against the echoed value, not the written string

A guard that skips a style write when the value is already there is only as good as its comparison.
`element.style.getPropertyValue(k)` does not return what you wrote; it returns the browser's canonical form:

| written | echoed back |
| --- | --- |
| `0` | `0px` |
| `#E6EDF3` | `rgb(230, 237, 243)` |
| `inset 0 0 0 2px #E6EDF3` | `rgb(230, 237, 243) 0px 0px 0px 2px inset` |
| `2px solid #E6EDF3` | `2px solid rgb(230, 237, 243)` |

So `getPropertyValue(k) !== v` was always true for those values, and the guard wrote on every pass. Each write
is a style mutation: it wakes the page's MutationObservers, re-runs style invalidation, and in this app it
re-armed the format pass itself. An idle board re-wrote thousands of identical values per second.

The fix is one helper (`_norm` / `_same` in b5.js): normalize the wanted value once through a detached
element's style, cache it, and compare the normalized forms. `set()`, `pin()` and `sv()` all use it.

Rules that follow from this:
- Never compare a style value to the string you passed in. Compare normalized to normalized.
- `getPropertyPriority` is part of the value: `important` and no-priority are different writes.
- A write that changes nothing is not free in this app; it costs a mutation, a style recalc and a pass.

## Order of work on this engine

1. Value pairs first: one property, one owner, one value. If two writers disagree, a faster loop only makes
   the disagreement more visible.
2. Scheduling second: gate the passes on a layout generation so an idle board has nothing to do.

Doing 2 before 1 breaks the shake gate: with units running on alternate generations, each generation owns a
different value for the same label, and the label flips visibly (measured on `SPAN.sc-tb-lb`: 25.64 <-> 22.50).
