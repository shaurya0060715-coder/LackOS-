const https = require('https');

const urls = {
    finder: 'https://raw.githubusercontent.com/vinceliuice/WhiteSur-icon-theme/master/src/assets/scalable/apps/finder.svg',
    safari: 'https://raw.githubusercontent.com/vinceliuice/WhiteSur-icon-theme/master/src/assets/scalable/apps/safari.svg',
    messages: 'https://raw.githubusercontent.com/vinceliuice/WhiteSur-icon-theme/master/src/assets/scalable/apps/messages.svg',
    settings: 'https://raw.githubusercontent.com/vinceliuice/WhiteSur-icon-theme/master/src/assets/scalable/apps/preferences-system.svg',
    trash: 'https://raw.githubusercontent.com/vinceliuice/WhiteSur-icon-theme/master/src/assets/scalable/apps/user-trash.svg'
};

async function checkUrl(name, url) {
    return new Promise((resolve) => {
        https.get(url, (res) => {
            console.log(`${name}: ${res.statusCode}`);
            resolve();
        }).on('error', (e) => {
            console.log(`${name}: Error ${e.message}`);
            resolve();
        });
    });
}

async function run() {
    for (const [name, url] of Object.entries(urls)) {
        await checkUrl(name, url);
    }
}
run();
