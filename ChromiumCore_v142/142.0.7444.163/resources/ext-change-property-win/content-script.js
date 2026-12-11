const id = Math.random().toString(36).substring(2, 10);

const script = {};
// console.log('load content script')
script.b = document.getElementById(id);

const injectedCode = `
function inject_property(win) {
/*
    const originalGet = Object.getOwnPropertyDescriptor(URL.prototype, 'protocol').get;

        Object.defineProperty(URL.prototype, 'protocol', {
        get: function() {
            const raw = originalGet.call(this);
            // eg: new URL('c:/')
            if (raw.endsWith(':') && this.href.includes(':/')) {
                return 'file:';
            }
            return raw;
        }
	});
*/
}

inject_property(window)

document.querySelectorAll('iframe').forEach(frame => {
    try {
        // frame.contentWindow.test = "This is a test property injected by the Chrome extension";
        inject_property(frame.contentWindow)
    } catch (error) {
        console.error("Error injecting 'test' property into frame:", error);
    }
});

setTimeout(() => {
    // console.log('fake ok')
    const el = document.getElementById("${id}");
    el.remove();
}, 5)
`;

if (!script.b) {
    script.b = document.createElement("script");
    script.b.type = "text/javascript";
    script.b.setAttribute("id", id);
    script.b.onload = function () {script.b.remove()};
    // script.b.src = chrome.runtime.getURL("fakeos.js");
    script.b.text = injectedCode;
    document.documentElement.appendChild(script.b);
    (document.head || document.documentElement).appendChild(script.b);
    // console.log('content script added script')
}
