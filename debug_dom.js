const { spawn } = require('child_process');

async function test() {
    const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
        '--headless=new',
        '--remote-debugging-port=9222',
        '--user-data-dir=C:\\Users\\thega\\AppData\\Local\\Temp\\cdp_test',
        '--window-size=1440,900'
    ]);
    await new Promise(r => setTimeout(r, 1500));

    try {
        const newTab = await (await fetch('http://127.0.0.1:9222/json/new?http://localhost:3000', { method: 'PUT' })).json();
        const ws = new WebSocket(newTab.webSocketDebuggerUrl);
        let msgId = 1;
        function send(method, params = {}) {
            return new Promise((res) => {
                const id = msgId++;
                const handler = (event) => {
                    const data = JSON.parse(event.data);
                    if (data.id === id) {
                        ws.removeEventListener('message', handler);
                        res(data.result);
                    }
                };
                ws.addEventListener('message', handler);
                ws.send(JSON.stringify({ id, method, params }));
            });
        }
        await new Promise(r => ws.onopen = r);
        await send('Page.enable');
        await send('Runtime.enable');
        await new Promise(r => setTimeout(r, 2000));

        await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1300);' });
        await new Promise(r => setTimeout(r, 800));

        const res = await send('Runtime.evaluate', {
            expression: '(() => { const svgs = Array.from(document.querySelectorAll("svg")); return JSON.stringify(svgs.map(s => ({ viewBox: s.getAttribute("viewBox"), rect: s.getBoundingClientRect(), parentRect: s.parentElement?.getBoundingClientRect() }))); })()'
        });
        console.log('All SVGs:', res.result.value);
    } catch(e) {
        console.error(e);
    } finally {
        chrome.kill();
    }
}
test();
