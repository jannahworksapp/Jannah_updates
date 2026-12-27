/* js/layout.js - intentionally empty.
   The layout engine (lock, drag, park, restore) lives in ONE place only: js/b3.js, marked "===== js/layout.js =====".
   index.html loads js/b1.js .. js/b5.js and never loads this file, so code kept here never ran (v3811, Main 24 Dec:
   "اللي بيتحمّل فعليًا هو المصدر الوحيد"). The file stays in the tree and in update.json so an installed copy that still
   lists it never gets a 404 during an update. Do not add logic here. */
