/* v3324 (/chan/ measurement build): instrumentation only. Logs every write, every removal and every
   saveCurrent call that touches SC_Recovery or SC_DraftV1, with the calling frames. No app logic changes. */
(function () {
    try {
        var T0 = Date.now();
        function ms() { return Date.now() - T0; }
        function st() {
            try {
                var s = new Error().stack || '';
                return s.split('\n').slice(1, 8).map(function (l) { return l.trim().replace(/^at\s+/, ''); })
                    .filter(function (l) { return /main\.html|js\//.test(l); }).slice(0, 4).join(' <- ');
            } catch (e) { return ''; }
        }
        window.__RECLOG = [];
        function L(tag, msg) {
            try { console.log('RECLOG|' + ms() + '|' + tag + '|' + msg); } catch (e) { }
            try { window.__RECLOG.push([ms(), tag, msg]); } catch (e) { }
            try {
                var a = JSON.parse(localStorage.getItem('SC_RECLOG') || '[]');
                a.push([ms(), tag, msg]);
                if (a.length > 600) a = a.slice(-600);
                localStorage.setItem('SC_RECLOG', JSON.stringify(a));
            } catch (e) { }
        }
        var sp = Storage.prototype;
        var _set = sp.setItem, _rem = sp.removeItem, _clr = sp.clear;
        sp.setItem = function (k, v) {
            if (k === 'SC_Recovery' || k === 'SC_DraftV1') { L('SET', k + ' len=' + (v ? String(v).length : 0) + ' | ' + st()); }
            return _set.apply(this, arguments);
        };
        sp.removeItem = function (k) {
            if (k === 'SC_Recovery' || k === 'SC_DraftV1') {
                var ne = -1;
                try { var o = JSON.parse(localStorage.getItem(k) || 'null'); ne = (o && Array.isArray(o.entities)) ? o.entities.length : 0; } catch (e) { ne = -1; }
                L('REMOVE', k + ' ents=' + ne + ' | ' + st());
            }
            return _rem.apply(this, arguments);
        };
        sp.clear = function () { L('CLEAR', 'localStorage.clear | ' + st()); return _clr.apply(this, arguments); };

        var n = 0;
        var iv = setInterval(function () {
            n++;
            try {
                var a = (localStorage.getItem('SC_Recovery') || '').length, b = (localStorage.getItem('SC_DraftV1') || '').length;
                var e = (typeof entities !== 'undefined' && entities) ? entities.length : -1;
                var cur = ''; try { cur = (window.SC_dwg && SC_dwg.store && SC_dwg.store().current) || ''; } catch (x) { }
                var hm = '?'; try { hm = window.SC_homeVisible ? (SC_homeVisible() ? 1 : 0) : '?'; } catch (x) { }
                L('STATE', 't=' + (n * 250) + ' rec=' + a + ' draft=' + b + ' ents=' + e + ' dirty=' + (window.SC_dirty ? 1 : 0) + ' cur=' + cur + ' home=' + hm + ' prompt=' + (document.getElementById('scRecYes') ? 1 : 0));
            } catch (e) { }
            if (n >= 28) clearInterval(iv);
        }, 250);

        var w = setInterval(function () {
            try {
                if (window.SC_dwg && typeof SC_dwg.saveCurrent === 'function' && !SC_dwg.saveCurrent.__rl) {
                    var o = SC_dwg.saveCurrent;
                    var f = function () {
                        var cur = ''; try { cur = (window.SC_dwg.store() || {}).current || ''; } catch (x) { }
                        var ne = (typeof entities !== 'undefined' && entities) ? entities.length : -1;
                        L('SAVECURRENT', 'call current=' + cur + ' ents=' + ne + ' | ' + st());
                        var r;
                        try { r = o.apply(this, arguments); }
                        finally {
                            L('SAVECURRENT', 'returned ok=' + String(r) + ' rec=' + (localStorage.getItem('SC_Recovery') || '').length + ' draft=' + (localStorage.getItem('SC_DraftV1') || '').length);
                        }
                        return r;
                    };
                    f.__rl = 1; SC_dwg.saveCurrent = f;
                }
            } catch (e) { }
        }, 100);
        setTimeout(function () { clearInterval(w); }, 20000);
    } catch (e) { }
})();
