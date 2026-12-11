const script = {};
// console.log('load content script')
const id = Math.random().toString(36).substring(2, 10);
script.b = document.getElementById(id);
const injectedCode = `
function inject_property(win) {
    if(!win.BarcodeDetector) win.BarcodeDetector = {}; // fake macOS
    
    // TEST START. Nhu nay khong duoc vi creepjs check trong frame
    // if(!win.sharedStorage) win.sharedStorage = {}
    // if(!win.Iterator) win.Iterator = {}
    // if(!win.GPM) win.GPM = {}
    // if(!win.fence) win.fence = {}
    // if(!win.Fence) win.Fence = {}
    // if(!win.FencedFrameConfig) win.FencedFrameConfig = {}
    // if(!win.HTMLFencedFrameElement) win.HTMLFencedFrameElement = {}
    // if(!win.SharedStorage) win.SharedStorage = {}
    // if(!win.SharedStorageWorklet) win.SharedStorageWorklet = {}
	const originalGet = Object.getOwnPropertyDescriptor(URL.prototype, 'protocol').get;

		Object.defineProperty(URL.prototype, 'protocol', {
		  get: function() {
			const raw = originalGet.call(this);
			if (raw === 'file:' && this.href.includes(':/')) {
			   // Logic thô sơ để lấy 'c:' từ href
			   return (this.href.split(':')[1] + ':').toLowerCase().replaceAll('/', '');
			}
			return raw;
		  }
		});
		
    // TEST END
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

// TEST END 
setTimeout(() => {
    // console.log('fake ok')
    const el = document.getElementById("${id}")
    el.remove();
}, 100)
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
