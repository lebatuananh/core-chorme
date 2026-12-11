const script = {};
// console.log('load content script')
const id = Math.random().toString(36).substring(2, 10);

script.b = document.getElementById(id);
// NOTE: injectedCode is a template literal -> do not use backticks, ${...} or regex literals containing "/" inside it.
const injectedCode = `
(function () {
    // Wrapped in an IIFE so nothing (e.g. inject_property) leaks onto window.
    const nativeStr = new WeakMap();
    const done = new WeakSet();

    // Make patched functions report "[native code]" through Function.prototype.toString
    function patchToString(win) {
        const FP = win.Function.prototype;
        const orig = FP.toString;
        const proxy = new Proxy(orig, {
            apply(target, thisArg, args) {
                if (nativeStr.has(thisArg)) return nativeStr.get(thisArg);
                return Reflect.apply(target, thisArg, args);
            }
        });
        nativeStr.set(proxy, 'function toString() { [native code] }');
        Object.defineProperty(FP, 'toString', { value: proxy });
    }

    // Windows Chromium parses a single-letter scheme as a drive letter:
    // new URL("x://") -> href "file:///X://". On macOS it stays "x://" with origin "null".
    function isDriveMisparse(href) {
        if (href.length < 10 || !href.startsWith('file:///') || href[9] !== ':') return false;
        const c = href.charCodeAt(8);
        return (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
    }

    function inject_property(win) {
        if (done.has(win)) return;
        done.add(win);

        if (!win.BarcodeDetector) win.BarcodeDetector = {}; // fake macOS

        patchToString(win);

        const proto = win.URL.prototype;
        const hrefGet = Object.getOwnPropertyDescriptor(proto, 'href').get;
        const protocolGet = Object.getOwnPropertyDescriptor(proto, 'protocol').get;
        const originGet = Object.getOwnPropertyDescriptor(proto, 'origin').get;

        const getters = {
            get protocol() {
                const raw = protocolGet.call(this);
                if (raw === 'file:') {
                    const href = hrefGet.call(this);
                    if (isDriveMisparse(href)) return href[8].toLowerCase() + ':';
                }
                return raw;
            },
            get origin() {
                const raw = originGet.call(this);
                if (raw === 'file://' && isDriveMisparse(hrefGet.call(this))) return 'null';
                return raw;
            }
        };

        for (const k of ['protocol', 'origin']) {
            const fn = Object.getOwnPropertyDescriptor(getters, k).get;
            nativeStr.set(fn, 'function get ' + k + '() { [native code] }');
            // only "get" is given -> existing setter / enumerable / configurable are kept
            Object.defineProperty(proto, k, { get: fn });
        }
    }

    inject_property(window);

    document.querySelectorAll('iframe').forEach(frame => {
        try {
            inject_property(frame.contentWindow);
        } catch (error) {
            // cross-origin frame
        }
    });
})();
`;

if (!script.b) {
    script.b = document.createElement("script");
    script.b.type = "text/javascript";
    script.b.setAttribute("id", id);
    // script.b.src = chrome.runtime.getURL("fakeos.js");
    script.b.text = injectedCode;
    (document.head || document.documentElement).appendChild(script.b);
    // Inline scripts execute synchronously on insertion, so the tag can be removed right away
    // (it must not stay in the DOM where fingerprinting scripts can see it).
    script.b.remove();
    // console.log('content script added script')
}
