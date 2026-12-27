// SurveyCAD Pro - v98 big-drawing speed layer (loaded last).
// For drawings over 3000 items, render() calls are coalesced: any number of render() calls inside one frame
// produce ONE redraw on the next animation frame (a tap used to trigger 3+ full redraws). Small drawings are untouched.
(function () {
    const base = window.render;
    if (typeof base !== 'function') return;
    let pending = false, inside = false;
    window.SC_renderNow = function () { pending = false; inside = true; try { return base.apply(this, arguments); } finally { inside = false; } };
    const wrapped = function () {
        if (inside || !(typeof entities !== 'undefined' && entities.length > 3000)) return base.apply(this, arguments);
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => { if (!pending) return; pending = false; inside = true; try { base(); } catch (e) { console.error(e); } finally { inside = false; } });
    };
    try { render = wrapped; } catch (_) {}
    window.render = wrapped;
})();
