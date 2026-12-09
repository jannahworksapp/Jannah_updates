// SurveyCAD Pro - COGO typed forms also accept a screen pick (js/cogopick.js). ADDITIVE:
// the typed form is unchanged; a "Pick base on screen" button fills Base E/N from a tapped point.
(function () {
    function wrap(fnName, pairs) {
        const orig = window[fnName] || (typeof globalThis[fnName] === 'function' ? globalThis[fnName] : null);
        if (!orig) return;
        function open() {
            orig.apply(this, arguments);
            const body = document.getElementById('modalBody'); if (!body || body.querySelector('.cpPick')) return;
            pairs.slice().reverse().forEach((pr, ri) => {
                const k = pairs.length - ri;
                const b = document.createElement('button'); b.className = 'm-btn cpPick';
                b.textContent = (pairs.length > 1 ? 'Pick point ' + k : 'Pick base') + ' on screen / التقاط من الشاشة';
                b.style.cssText = 'width:100%;margin-bottom:8px';
                b.onclick = () => {
                    const keep = {}; body.querySelectorAll('input').forEach(i => keep[i.id] = i.value);
                    closeModal();
                    toolHandlers.set('cogoPickBase', pt => {
                        open();
                        Object.keys(keep).forEach(q => { const el = document.getElementById(q); if (el && keep[q] !== '') el.value = keep[q]; });
                        document.getElementById(pr[0]).value = pt.e.toFixed(3); document.getElementById(pr[1]).value = pt.n.toFixed(3);
                        activeTool = 'select';
                    });
                    activateTool('cogoPickBase', 'PICK POINT: tap on screen / اختر نقطة من الشاشة');
                };
                body.insertBefore(b, body.firstChild);
            });
        }
        window[fnName] = open;
    }
    window.addEventListener('load', () => setTimeout(() => {
        wrap('openStakeoutAzModal', [['soAzE', 'soAzN']]);
        wrap('openStakeoutDeltaModal', [['soDlE', 'soDlN']]);
        wrap('openResectionModal', [['rsE1', 'rsN1'], ['rsE2', 'rsN2']]);
    }, 500));
})();
