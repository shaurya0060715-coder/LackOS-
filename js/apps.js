// ====== LACKOS APPLICATIONS ======
const LackApps = (() => {
    
    function open(appId, arg) {
        if (!appId) return;
        const exists = WindowManager.getByApp(appId);
        if (exists) {
            WindowManager.focus(exists.id);
            if (exists.minimized) WindowManager.restore(exists.id);
            if (appId === 'safari' && arg) {
                const urlBar = exists.el.querySelector('.safari-url-bar');
                if (urlBar) urlBar.value = arg;
                const content = exists.el.querySelector('.safari-content');
                if (content) content.innerHTML = `<iframe src="${arg}" style="width:100%;height:100%;border:none;background:white;"></iframe>`;
            }
            return;
        }

        switch (appId) {
            case 'finder': openFinder(); break;
            case 'terminal': openTerminal(); break;
            case 'calculator': openCalculator(); break;
            case 'notes': openNotes(); break;
            case 'safari': openSafari(arg); break;
            case 'music': openMusic(); break;
            case 'settings': openSettings(); break;
            case 'messages': openMessages(); break;
            case 'calendar': openCalendar(); break;
            case 'photos': openPhotos(); break;
            case 'mail': openMail(); break;
            case 'reminders': openReminders(); break;
            case 'maps': openMaps(); break;
            case 'appstore': openAppStore(); break;
            case 'trash': openTrash(); break;
            default:
                // Generic app window for unimplemented apps
                const titles = {
                    maps: 'Maps', appstore: 'App Store'
                };
                WindowManager.create(appId, titles[appId] || appId, 700, 500, `
                    <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-secondary);font-size:16px;">
                        ${titles[appId] || appId} is not yet implemented.
                    </div>
                `);
                break;
        }
    }

    function openFinder() {
        const content = `
            <div class="finder-body">
                <div class="finder-sidebar">
                    <div class="sidebar-section-title">Favorites</div>
                    <div class="sidebar-item active"><svg viewBox="0 0 16 16"><path d="M8 2L1 7v7h4v-4h2v4h4V7z" fill="currentColor"/></svg>Home</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M2 3h12v10H2z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Desktop</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M2 4h4l1.5 2H14v8H2z" fill="currentColor"/></svg>Documents</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4v4l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>Downloads</div>
                    <div class="sidebar-section-title" style="margin-top:10px;">iCloud</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M4 10a3 3 0 011-5.8A4 4 0 0112 5a2.5 2.5 0 010 5H4z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>iCloud Drive</div>
                </div>
                <div class="finder-main">
                    <div class="finder-item">
                        <svg class="finder-item-icon" viewBox="0 0 48 48"><path d="M4 12h14l4 6h22v24H4z" fill="#75C3FF"/></svg>
                        <div class="finder-item-name">Work</div>
                    </div>
                    <div class="finder-item">
                        <svg class="finder-item-icon" viewBox="0 0 48 48"><path d="M4 12h14l4 6h22v24H4z" fill="#75C3FF"/></svg>
                        <div class="finder-item-name">Projects</div>
                    </div>
                    <div class="finder-item">
                        <svg class="finder-item-icon" viewBox="0 0 48 48"><rect x="8" y="4" width="32" height="40" fill="#FFFFFF" rx="2"/><path d="M8 12h32M16 4v40" stroke="#E5E5EA" stroke-width="2"/></svg>
                        <div class="finder-item-name">Notes.txt</div>
                    </div>
                </div>
            </div>
        `;
        const win = WindowManager.create('finder', 'Finder', 780, 500, content);
        
        // Setup interactions
        const items = win.el.querySelectorAll('.finder-item');
        items.forEach(el => {
            el.addEventListener('click', (e) => {
                items.forEach(i => i.classList.remove('selected'));
                el.classList.add('selected');
                e.stopPropagation();
            });
            el.addEventListener('dblclick', () => LackSounds.alert());
        });
        win.el.querySelector('.finder-main').addEventListener('click', () => {
            items.forEach(i => i.classList.remove('selected'));
        });
    }

    function openTerminal() {
        const content = `
            <div class="terminal-body" id="term-body">
                <div class="terminal-line">Last login: ${new Date().toString().split(' GMT')[0]} on ttys000</div>
                <div class="terminal-line">LackOS ~ % <span class="terminal-cursor"></span></div>
            </div>
        `;
        const win = WindowManager.create('terminal', 'Terminal - zsh', 650, 420, content);
        
        const body = win.el.querySelector('.terminal-body');
        // We'll fake a terminal input using a hidden input field
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'terminal-input';
        input.style.position = 'absolute';
        input.style.opacity = '0';
        body.appendChild(input);

        win.el.addEventListener('click', () => input.focus());
        setTimeout(() => input.focus(), 100);

        let currentLine = body.querySelector('.terminal-line:last-child');
        
        input.addEventListener('input', () => {
            currentLine.innerHTML = `LackOS ~ % ${input.value}<span class="terminal-cursor"></span>`;
            LackSounds.keystroke();
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = input.value.trim();
                currentLine.innerHTML = `LackOS ~ % ${cmd}`;
                
                const response = document.createElement('div');
                response.className = 'terminal-line';
                if (cmd === 'ls') response.innerText = 'Desktop  Documents  Downloads  Music  Pictures  Public';
                else if (cmd === 'pwd') response.innerText = '/Users/user';
                else if (cmd === 'whoami') response.innerText = 'user';
                else if (cmd === 'clear') {
                    body.innerHTML = '';
                    body.appendChild(input);
                    response.innerText = '';
                }
                else if (cmd !== '') response.innerText = `zsh: command not found: ${cmd}`;
                
                if (cmd !== 'clear' && response.innerText) body.appendChild(response);
                
                currentLine = document.createElement('div');
                currentLine.className = 'terminal-line';
                currentLine.innerHTML = `LackOS ~ % <span class="terminal-cursor"></span>`;
                body.appendChild(currentLine);
                
                input.value = '';
                body.scrollTop = body.scrollHeight;
                LackSounds.keystroke();
            }
        });
    }

    function openCalculator() {
        const content = `
            <div class="calc-body">
                <div class="calc-display" id="calc-display">0</div>
                <div class="calc-grid">
                    <button class="calc-btn fn" data-val="C">C</button>
                    <button class="calc-btn fn" data-val="±">±</button>
                    <button class="calc-btn fn" data-val="%">%</button>
                    <button class="calc-btn op" data-val="/">÷</button>
                    <button class="calc-btn" data-val="7">7</button>
                    <button class="calc-btn" data-val="8">8</button>
                    <button class="calc-btn" data-val="9">9</button>
                    <button class="calc-btn op" data-val="*">×</button>
                    <button class="calc-btn" data-val="4">4</button>
                    <button class="calc-btn" data-val="5">5</button>
                    <button class="calc-btn" data-val="6">6</button>
                    <button class="calc-btn op" data-val="-">−</button>
                    <button class="calc-btn" data-val="1">1</button>
                    <button class="calc-btn" data-val="2">2</button>
                    <button class="calc-btn" data-val="3">3</button>
                    <button class="calc-btn op" data-val="+">+</button>
                    <button class="calc-btn zero" data-val="0">0</button>
                    <button class="calc-btn" data-val=".">.</button>
                    <button class="calc-btn op" data-val="=">=</button>
                </div>
            </div>
        `;
        const win = WindowManager.create('calculator', 'Calculator', 280, 400, content);
        
        let disp = win.el.querySelector('#calc-display');
        let current = '0', prev = null, op = null, reset = false;

        win.el.querySelectorAll('.calc-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.dataset.val;
                LackSounds.click();

                if (/[0-9.]/.test(val)) {
                    if (reset) { current = val; reset = false; }
                    else { current = current === '0' && val !== '.' ? val : current + val; }
                } else if (val === 'C') {
                    current = '0'; prev = null; op = null;
                } else if (val === '±') {
                    current = current.startsWith('-') ? current.slice(1) : '-' + current;
                } else if (val === '%') {
                    current = String(parseFloat(current) / 100);
                } else if (val === '=') {
                    if (op && prev) {
                        current = String(eval(prev + op + current));
                        op = null; prev = null; reset = true;
                    }
                } else {
                    if (op && prev && !reset) {
                        current = String(eval(prev + op + current));
                    }
                    prev = current; op = val; reset = true;
                }

                // formatting
                if (current.length > 10) current = current.substring(0, 10);
                disp.innerText = current;
                
                // shrink text if long
                if (current.length > 7) disp.style.fontSize = '32px';
                else disp.style.fontSize = '42px';
            });
        });
    }

    function openNotes() {
        const content = `
            <div class="notes-body">
                <div class="notes-list">
                    <div class="notes-list-item active">
                        <h4>Idea for LackOS</h4>
                        <p>12:45 PM Make it look really good.</p>
                    </div>
                    <div class="notes-list-item">
                        <h4>Shopping List</h4>
                        <p>Yesterday Milk, Eggs, Bread...</p>
                    </div>
                </div>
                <div class="notes-editor">
                    <div style="font-size:12px;color:var(--text-tertiary);text-align:center;margin-bottom:12px;">July 8, 2026 at 12:45 PM</div>
                    <textarea placeholder="Start typing...">Idea for LackOS
- Add spring animations
- Add blur effects
- Make it look really good.</textarea>
                </div>
            </div>
        `;
        WindowManager.create('notes', 'Notes', 700, 520, content);
    }

    function openSafari(url) {
        const startPage = `
                    <div class="safari-start-page">
                        <h1 style="font-size:32px;font-weight:700;margin-bottom:40px;letter-spacing:-0.5px;">Favorites</h1>
                        <div class="safari-favorites">
                            <div class="safari-fav-item" onclick="LackApps.open('safari', 'https://en.wikipedia.org/wiki/Main_Page')">
                                <div class="safari-fav-icon" style="background:#fff;color:#000;">W</div>
                                <div class="safari-fav-label">Wikipedia</div>
                            </div>
                            <div class="safari-fav-item">
                                <div class="safari-fav-icon" style="background:#000;color:#fff;"></div>
                                <div class="safari-fav-label">Apple</div>
                            </div>
                            <div class="safari-fav-item">
                                <div class="safari-fav-icon" style="background:#FF0000;color:#fff;">Y</div>
                                <div class="safari-fav-label">YouTube</div>
                            </div>
                            <div class="safari-fav-item">
                                <div class="safari-fav-icon" style="background:#1DA1F2;color:#fff;">X</div>
                                <div class="safari-fav-label">X</div>
                            </div>
                        </div>
                    </div>
        `;
        const content = `
            <div style="display:flex;flex-direction:column;height:100%;">
                <div class="safari-toolbar">
                    <button class="safari-nav-btn" id="safari-back"><svg viewBox="0 0 16 16" width="16"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
                    <button class="safari-nav-btn" style="opacity:0.5"><svg viewBox="0 0 16 16" width="16"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
                    <button class="safari-nav-btn" id="safari-home"><svg viewBox="0 0 16 16" width="16"><path d="M8 2v12M3 7l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                    <input type="text" class="safari-url-bar" placeholder="Search or enter website name" value="${url || ''}">
                    <button class="safari-nav-btn"><svg viewBox="0 0 16 16" width="16"><path d="M8 2v8M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 13h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
                    <button class="safari-nav-btn"><svg viewBox="0 0 16 16" width="16"><rect x="2" y="2" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>
                </div>
                <div class="safari-content" style="flex:1;">
                    ${url ? `<iframe src="${url}" style="width:100%;height:100%;border:none;background:white;"></iframe>` : startPage}
                </div>
            </div>
        `;
        const win = WindowManager.create('safari', 'Safari', 900, 600, content);
        
        const urlBar = win.el.querySelector('.safari-url-bar');
        const contentArea = win.el.querySelector('.safari-content');
        
        urlBar.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                let val = urlBar.value.trim();
                if (val) {
                    if (!val.startsWith('http')) val = 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(val);
                    contentArea.innerHTML = `<iframe src="${val}" style="width:100%;height:100%;border:none;background:white;"></iframe>`;
                }
            }
        });
        
        win.el.querySelector('#safari-home').addEventListener('click', () => {
            urlBar.value = '';
            contentArea.innerHTML = startPage;
        });
        win.el.querySelector('#safari-back').addEventListener('click', () => {
            urlBar.value = '';
            contentArea.innerHTML = startPage;
        });
    }

    function openMusic() {
        const content = `
            <div class="music-body">
                <div class="music-sidebar">
                    <div class="sidebar-section-title">Library</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M8 2v8a2 2 0 11-2-2h1V3h4v5a2 2 0 11-2-2h1V2z" fill="currentColor"/></svg>Recently Added</div>
                    <div class="sidebar-item active"><svg viewBox="0 0 16 16"><path d="M8 2v12m-6-6h12" stroke="currentColor" stroke-width="2"/></svg>Songs</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Albums</div>
                    <div class="sidebar-section-title" style="margin-top:20px;">Playlists</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M2 4h12M2 8h12M2 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Chill Vibes</div>
                </div>
                <div class="music-main">
                    <div class="music-now-playing">
                        <div class="music-album-art">
                            <svg viewBox="0 0 32 32" width="32"><path d="M16 4v16a4 4 0 11-4-4h2V6h8v10a4 4 0 11-4-4h2V4z" fill="white" opacity="0.8"/></svg>
                        </div>
                        <div class="music-track-info">
                            <h3>Midnight City</h3>
                            <p>M83 — Hurry Up, We're Dreaming</p>
                            <div class="music-progress">
                                <div class="music-progress-fill"></div>
                            </div>
                        </div>
                        <div class="music-controls">
                            <div class="music-ctrl-btn"><svg viewBox="0 0 16 16" width="16"><path d="M12 4L4 8l8 4z" fill="currentColor"/></svg></div>
                            <div class="music-ctrl-btn play"><svg viewBox="0 0 16 16" width="20"><path d="M5 3l8 5-8 5z" fill="currentColor"/></svg></div>
                            <div class="music-ctrl-btn"><svg viewBox="0 0 16 16" width="16"><path d="M4 4l8 4-8 4z" fill="currentColor"/></svg></div>
                        </div>
                    </div>
                    <table style="width:100%;text-align:left;border-collapse:collapse;font-size:13px;color:var(--text-secondary);">
                        <tr style="border-bottom:0.5px solid var(--border-medium);"><th style="padding:8px 4px;">Title</th><th style="padding:8px 4px;">Artist</th><th style="padding:8px 4px;">Time</th></tr>
                        <tr style="border-bottom:0.5px solid var(--border-medium);background:rgba(255,255,255,0.05);color:white;"><td style="padding:10px 4px;">Midnight City</td><td style="padding:10px 4px;">M83</td><td style="padding:10px 4px;">4:03</td></tr>
                        <tr style="border-bottom:0.5px solid var(--border-medium);"><td style="padding:10px 4px;">Kids</td><td style="padding:10px 4px;">MGMT</td><td style="padding:10px 4px;">5:02</td></tr>
                        <tr style="border-bottom:0.5px solid var(--border-medium);"><td style="padding:10px 4px;">Sleepyhead</td><td style="padding:10px 4px;">Passion Pit</td><td style="padding:10px 4px;">2:55</td></tr>
                    </table>
                </div>
            </div>
        `;
        WindowManager.create('music', 'Music', 850, 550, content);
    }

    function openSettings() {
        const content = `
            <div class="settings-body">
                <div class="settings-sidebar">
                    <div class="sidebar-item active" style="margin-top:10px;">
                        <div style="width:24px;height:24px;background:var(--blue);border-radius:6px;display:flex;align-items:center;justify-content:center;color:white;"><svg viewBox="0 0 16 16" width="14"><path d="M8 14l-1-1c1-1 1.5-1.5 2-1.5s1 .5 2 1.5L8 14zm-2-2L5 11c1-1 2-1.8 3-1.8s2 .8 3 1.8L9 12c-.5-.5-1.2-.8-2-.8S6 11.5 6 12z" fill="currentColor"/></svg></div>
                        Wi-Fi
                    </div>
                    <div class="sidebar-item">
                        <div style="width:24px;height:24px;background:var(--blue);border-radius:6px;display:flex;align-items:center;justify-content:center;color:white;"><svg viewBox="0 0 16 16" width="14"><path d="M8 3C6.3 3 5 4.5 5 5.5C5 6.8 6.5 8 8 9.5C9.5 8 11 6.8 11 5.5C11 4.5 9.7 3 8 3z" fill="currentColor"/><rect x="7" y="9" width="2" height="4" fill="currentColor" rx="1"/></svg></div>
                        Bluetooth
                    </div>
                    <div class="sidebar-item">
                        <div style="width:24px;height:24px;background:var(--gray);border-radius:6px;display:flex;align-items:center;justify-content:center;color:white;background:gray;"><svg viewBox="0 0 16 16" width="14"><path d="M3 4h10M3 8h10M3 12h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div>
                        Network
                    </div>
                    <div style="height:1px;background:var(--border-medium);margin:8px;"></div>
                    <div class="sidebar-item">
                        <div style="width:24px;height:24px;background:var(--purple);border-radius:6px;display:flex;align-items:center;justify-content:center;color:white;"><svg viewBox="0 0 16 16" width="14"><circle cx="8" cy="8" r="4" fill="currentColor"/><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1"/></svg></div>
                        Appearance
                    </div>
                    <div class="sidebar-item">
                        <div style="width:24px;height:24px;background:var(--orange);border-radius:6px;display:flex;align-items:center;justify-content:center;color:white;"><svg viewBox="0 0 16 16" width="14"><rect x="3" y="2" width="10" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>
                        Wallpaper
                    </div>
                </div>
                <div class="settings-main">
                    <h2>Wi-Fi</h2>
                    <div class="settings-group">
                        <div class="settings-row">
                            <div class="settings-row-label">Wi-Fi</div>
                            <div class="toggle-switch active"></div>
                        </div>
                    </div>
                    <div style="font-size:13px;font-weight:600;color:var(--text-secondary);margin:20px 0 8px 10px;">Known Networks</div>
                    <div class="settings-group">
                        <div class="settings-row">
                            <div class="settings-row-label"><svg viewBox="0 0 16 16" width="16" fill="var(--blue)"><path d="M8 14l-1-1c1-1 1.5-1.5 2-1.5s1 .5 2 1.5L8 14zm-2-2L5 11c1-1 2-1.8 3-1.8s2 .8 3 1.8L9 12c-.5-.5-1.2-.8-2-.8S6 11.5 6 12zm-2-2L3 9c1.5-1.5 3-2.5 5-2.5s3.5 1 5 2.5l-1 1c-1.2-1.2-2.5-2-4-2s-2.8.8-4 2z"/></svg> Home Network</div>
                            <div style="color:var(--text-tertiary);">Connected</div>
                        </div>
                        <div class="settings-row">
                            <div class="settings-row-label"><svg viewBox="0 0 16 16" width="16" fill="var(--text-tertiary)"><path d="M8 14l-1-1c1-1 1.5-1.5 2-1.5s1 .5 2 1.5L8 14zm-2-2L5 11c1-1 2-1.8 3-1.8s2 .8 3 1.8L9 12c-.5-.5-1.2-.8-2-.8S6 11.5 6 12zm-2-2L3 9c1.5-1.5 3-2.5 5-2.5s3.5 1 5 2.5l-1 1c-1.2-1.2-2.5-2-4-2s-2.8.8-4 2z"/></svg> Guest Wi-Fi</div>
                            <div style="color:var(--text-tertiary);">Saved</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const win = WindowManager.create('settings', 'System Settings', 750, 520, content);
        win.el.querySelector('.toggle-switch').addEventListener('click', function() {
            this.classList.toggle('active');
            LackSounds.click();
        });
    }

    function openMessages() {
        const content = `
            <div class="messages-body">
                <div class="messages-contacts">
                    <div style="padding:12px;background:rgba(255,255,255,0.05);border-bottom:0.5px solid var(--border-medium);">
                        <input type="text" placeholder="Search" style="width:100%;height:28px;border-radius:6px;border:none;background:rgba(255,255,255,0.1);padding:0 10px;color:white;outline:none;">
                    </div>
                    <div class="contact-item active">
                        <div class="contact-avatar" style="background:#5AC8FA;">T</div>
                        <div class="contact-info">
                            <div class="contact-name">Tim</div>
                            <div class="contact-preview">Check out this new design!</div>
                        </div>
                    </div>
                    <div class="contact-item">
                        <div class="contact-avatar" style="background:#FF9500;">C</div>
                        <div class="contact-info">
                            <div class="contact-name">Craig</div>
                            <div class="contact-preview">Hair force one ready for takeoff.</div>
                        </div>
                    </div>
                </div>
                <div class="messages-chat">
                    <div style="padding:12px;text-align:center;border-bottom:0.5px solid var(--border-medium);font-weight:600;font-size:14px;">To: Tim</div>
                    <div class="messages-chat-area" id="chat-area">
                        <div style="text-align:center;font-size:11px;color:var(--text-tertiary);margin:10px 0;">Yesterday 9:41 AM</div>
                        <div class="msg-bubble received">Hey! How is LackOS coming along?</div>
                        <div class="msg-bubble sent">It's going great! Almost done with the UI.</div>
                        <div class="msg-bubble received">Awesome. Send me a screenshot when you're done.</div>
                    </div>
                    <div class="messages-input-bar">
                        <input type="text" class="messages-input" id="chat-input" placeholder="iMessage">
                        <button class="messages-send-btn" id="chat-send">↑</button>
                    </div>
                </div>
            </div>
        `;
        const win = WindowManager.create('messages', 'Messages', 800, 500, content);
        
        const input = win.el.querySelector('#chat-input');
        const sendBtn = win.el.querySelector('#chat-send');
        const chatArea = win.el.querySelector('#chat-area');

        const sendMsg = () => {
            const txt = input.value.trim();
            if (!txt) return;
            const bubble = document.createElement('div');
            bubble.className = 'msg-bubble sent';
            bubble.innerText = txt;
            chatArea.appendChild(bubble);
            input.value = '';
            chatArea.scrollTop = chatArea.scrollHeight;
            LackSounds.pop();
        };

        sendBtn.addEventListener('click', sendMsg);
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMsg(); });
    }

    function openCalendar() {
        const content = `
            <div class="calendar-body">
                <div class="calendar-header">
                    <h3>July 2026</h3>
                    <div class="calendar-nav">
                        <button><</button>
                        <button>></button>
                    </div>
                </div>
                <div class="calendar-weekdays">
                    <div class="calendar-weekday">S</div>
                    <div class="calendar-weekday">M</div>
                    <div class="calendar-weekday">T</div>
                    <div class="calendar-weekday">W</div>
                    <div class="calendar-weekday">T</div>
                    <div class="calendar-weekday">F</div>
                    <div class="calendar-weekday">S</div>
                </div>
                <div class="calendar-days">
                    <div class="calendar-day other-month">28</div>
                    <div class="calendar-day other-month">29</div>
                    <div class="calendar-day other-month">30</div>
                    <div class="calendar-day">1</div>
                    <div class="calendar-day">2</div>
                    <div class="calendar-day">3</div>
                    <div class="calendar-day">4</div>
                    <div class="calendar-day">5</div>
                    <div class="calendar-day">6</div>
                    <div class="calendar-day">7</div>
                    <div class="calendar-day today">8</div>
                    <div class="calendar-day">9</div>
                    <div class="calendar-day">10</div>
                    <div class="calendar-day">11</div>
                    <div class="calendar-day">12</div>
                    <div class="calendar-day">13</div>
                    <div class="calendar-day">14</div>
                    <div class="calendar-day">15</div>
                    <div class="calendar-day">16</div>
                    <div class="calendar-day">17</div>
                    <div class="calendar-day">18</div>
                    <div class="calendar-day">19</div>
                    <div class="calendar-day">20</div>
                    <div class="calendar-day">21</div>
                    <div class="calendar-day">22</div>
                    <div class="calendar-day">23</div>
                    <div class="calendar-day">24</div>
                    <div class="calendar-day">25</div>
                    <div class="calendar-day">26</div>
                    <div class="calendar-day">27</div>
                    <div class="calendar-day">28</div>
                    <div class="calendar-day">29</div>
                    <div class="calendar-day">30</div>
                    <div class="calendar-day">31</div>
                    <div class="calendar-day other-month">1</div>
                </div>
            </div>
        `;
        WindowManager.create('calendar', 'Calendar', 340, 420, content);
    }

    function openPhotos() {
        const content = `
            <div class="window-sidebar-layout">
                <div class="window-sidebar">
                    <div class="sidebar-section-title">Library</div>
                    <div class="sidebar-item active"><svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="6" cy="7" r="1.5" fill="currentColor"/><path d="M2 13l4-3 3 2 2-1 3 2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Photos</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M4 2v12m8-12v12M2 4h12M2 8h12M2 12h12" stroke="currentColor" stroke-width="1.5"/></svg>Memories</div>
                    <div class="sidebar-section-title" style="margin-top:20px;">Albums</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M8 2c-4 0-7 2.5-7 6s3 6 7 6 7-2.5 7-6-3-6-7-6zM5 8a3 3 0 106 0" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Recents</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M8 3c-1.5-2-4-2-5.5-1S0 4 0 6c0 3.5 5 7.5 8 9.5 3-2 8-6 8-9.5s-1-4-2.5-4S9.5 1 8 3z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Favorites</div>
                </div>
                <div class="window-main" style="padding:0;background:var(--surface-secondary);">
                    <div class="photos-body">
                        <div class="photos-grid">
                            ${Array(15).fill(0).map((_, i) => `
                                <div class="photos-item" style="background:hsl(${i * 24}, 70%, 60%);">
                                    <div class="photo-placeholder">🏔️</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        WindowManager.create('photos', 'Photos', 800, 550, content);
    }

    function openMail() {
        const content = `
            <div class="mail-body">
                <div class="mail-sidebar-section">
                    <div class="sidebar-section-title">Mailboxes</div>
                    <div class="sidebar-item active"><svg viewBox="0 0 16 16"><path d="M2 4h12v8H2z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 4l6 4 6-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Inbox</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M2 4h12l-6 8L2 4z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Sent</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M8 2l-6 4v8h12V6l-6-4z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Drafts</div>
                </div>
                <div class="mail-list">
                    <div class="mail-item active">
                        <h4>Apple</h4>
                        <div class="mail-subject">Welcome to LackOS</div>
                        <div class="mail-preview">Thank you for trying out this new desktop environment...</div>
                    </div>
                    <div class="mail-item">
                        <h4>GitHub</h4>
                        <div class="mail-subject">New star on your repository</div>
                        <div class="mail-preview">Someone starred your macOS clone project...</div>
                    </div>
                </div>
                <div class="mail-content">
                    <div style="font-size:12px;color:var(--text-tertiary);margin-bottom:10px;">From: Apple &lt;no-reply@apple.com&gt;<br>To: User</div>
                    <h2 style="font-size:24px;font-weight:600;margin-bottom:20px;">Welcome to LackOS</h2>
                    <p style="font-size:14px;line-height:1.6;color:var(--text-primary);">
                        Hello there,<br><br>
                        We hope you enjoy using LackOS. It features a custom floating dock, fluid animations, premium materials, and a squircle icon system.<br><br>
                        Cheers,<br>The LackOS Team
                    </p>
                </div>
            </div>
        `;
        WindowManager.create('mail', 'Mail', 900, 600, content);
    }

    function openReminders() {
        const content = `
            <div class="window-sidebar-layout">
                <div class="window-sidebar">
                    <div class="sidebar-section-title">My Lists</div>
                    <div class="sidebar-item active"><div style="width:24px;height:24px;background:var(--blue);border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;margin-right:8px;"><svg viewBox="0 0 16 16" width="14"><path d="M3 8h10M3 4h10M3 12h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></div>Reminders</div>
                    <div class="sidebar-item"><div style="width:24px;height:24px;background:var(--orange);border-radius:50%;display:flex;align-items:center;justify-content:center;color:white;margin-right:8px;"><svg viewBox="0 0 16 16" width="14"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/></svg></div>Groceries</div>
                </div>
                <div class="window-main">
                    <h2 style="font-size:28px;font-weight:700;color:var(--blue);margin-bottom:20px;">Reminders</h2>
                    <div class="reminders-body" style="padding:0;">
                        <div class="reminder-item">
                            <div class="reminder-check"></div>
                            <div class="reminder-text">Finish LackOS</div>
                        </div>
                        <div class="reminder-item completed">
                            <div class="reminder-check done"></div>
                            <div class="reminder-text">Design Icons</div>
                        </div>
                        <div class="reminder-item completed">
                            <div class="reminder-check done"></div>
                            <div class="reminder-text">Implement Window Manager</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const win = WindowManager.create('reminders', 'Reminders', 700, 500, content);
        
        win.el.querySelectorAll('.reminder-item').forEach(item => {
            const chk = item.querySelector('.reminder-check');
            chk.addEventListener('click', () => {
                chk.classList.toggle('done');
                item.classList.toggle('completed');
                if (chk.classList.contains('done')) LackSounds.pop();
            });
        });
    }

    function openMaps() {
        const content = `
            <div class="window-sidebar-layout">
                <div class="window-sidebar" style="width:250px;">
                    <div style="padding:10px;">
                        <div style="background:var(--surface-secondary);border:1px solid var(--border-medium);border-radius:8px;padding:6px 10px;display:flex;align-items:center;gap:8px;">
                            <svg viewBox="0 0 16 16" width="14" fill="var(--text-tertiary)"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="2"/><line x1="9" y1="9" x2="14" y2="14" stroke="currentColor" stroke-width="2"/></svg>
                            <input type="text" id="maps-search" placeholder="Search Maps" style="border:none;background:none;outline:none;color:var(--text-primary);width:100%;font-size:13px;">
                        </div>
                    </div>
                    <div class="sidebar-section-title">Favorites</div>
                    <div class="sidebar-item active" data-lat="37.3346" data-lon="-122.0090"><svg viewBox="0 0 16 16"><path d="M8 14s-5-3.5-5-8a5 5 0 0110 0c0 4.5-5 8-5 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="6" r="1.5" fill="currentColor"/></svg>Apple Park</div>
                    <div class="sidebar-item" data-lat="40.7128" data-lon="-74.0060"><svg viewBox="0 0 16 16"><path d="M8 14s-5-3.5-5-8a5 5 0 0110 0c0 4.5-5 8-5 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="6" r="1.5" fill="currentColor"/></svg>New York City</div>
                    <div class="sidebar-item" data-lat="51.5074" data-lon="-0.1278"><svg viewBox="0 0 16 16"><path d="M8 14s-5-3.5-5-8a5 5 0 0110 0c0 4.5-5 8-5 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="6" r="1.5" fill="currentColor"/></svg>London</div>
                    <div class="sidebar-item" data-lat="35.6762" data-lon="139.6503"><svg viewBox="0 0 16 16"><path d="M8 14s-5-3.5-5-8a5 5 0 0110 0c0 4.5-5 8-5 8z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="6" r="1.5" fill="currentColor"/></svg>Tokyo</div>
                </div>
                <div class="window-main" style="padding:0;background:var(--surface-secondary);">
                    <iframe id="maps-iframe" src="https://www.openstreetmap.org/export/embed.html?bbox=-122.016%2C37.330%2C-122.002%2C37.339&amp;layer=mapnik&amp;marker=37.3346%2C-122.0090" style="width:100%;height:100%;border:none;"></iframe>
                </div>
            </div>
        `;
        const win = WindowManager.create('maps', 'Maps', 850, 600, content);
        
        const iframe = win.el.querySelector('#maps-iframe');
        const items = win.el.querySelectorAll('.sidebar-item');
        
        items.forEach(item => {
            item.addEventListener('click', () => {
                items.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                const lat = parseFloat(item.dataset.lat);
                const lon = parseFloat(item.dataset.lon);
                const bbox = `${lon - 0.01},${lat - 0.005},${lon + 0.01},${lat + 0.005}`;
                iframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
            });
        });
        
        const searchInput = win.el.querySelector('#maps-search');
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const q = searchInput.value.trim();
                if (q) {
                    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`)
                        .then(res => res.json())
                        .then(data => {
                            if (data && data.length > 0) {
                                const lat = parseFloat(data[0].lat);
                                const lon = parseFloat(data[0].lon);
                                const bbox = `${lon - 0.01},${lat - 0.005},${lon + 0.01},${lat + 0.005}`;
                                iframe.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;
                                items.forEach(i => i.classList.remove('active'));
                            }
                        }).catch(() => {});
                }
            }
        });
    }

    function openAppStore() {
        const content = `
            <div class="window-sidebar-layout">
                <div class="window-sidebar" style="width:200px;">
                    <div style="padding:10px;">
                        <div style="background:var(--surface-secondary);border:1px solid var(--border-medium);border-radius:8px;padding:6px 10px;display:flex;align-items:center;gap:8px;">
                            <svg viewBox="0 0 16 16" width="14" fill="var(--text-tertiary)"><circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" stroke-width="2"/><line x1="9" y1="9" x2="14" y2="14" stroke="currentColor" stroke-width="2"/></svg>
                            <input type="text" placeholder="Search" style="border:none;background:none;outline:none;color:var(--text-primary);width:100%;font-size:13px;">
                        </div>
                    </div>
                    <div class="sidebar-item active"><svg viewBox="0 0 16 16"><path d="M8 2L2 6v8h12V6z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Discover</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 10l2-2 2 2" stroke="currentColor" stroke-width="1.5"/></svg>Arcade</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M4 14V6l4-4 4 4v8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 10h8" stroke="currentColor" stroke-width="1.5"/></svg>Create</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>Work</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M8 1v14M1 8h14" stroke="currentColor" stroke-width="1.5"/></svg>Develop</div>
                    <div class="sidebar-section-title" style="margin-top:20px;">Categories</div>
                </div>
                <div class="window-main" style="padding:0;background:var(--surface-primary);overflow-y:auto;">
                    <div style="padding:30px;">
                        <h1 style="font-size:32px;font-weight:700;margin-bottom:30px;color:var(--text-primary);">Discover</h1>
                        
                        <div style="display:flex;gap:20px;margin-bottom:40px;">
                            <div style="flex:1;height:240px;background:linear-gradient(45deg, #FF3B30, #FF9500);border-radius:12px;padding:20px;color:white;position:relative;">
                                <div style="font-size:12px;font-weight:600;text-transform:uppercase;opacity:0.8;margin-bottom:4px;">Must-Have Apps</div>
                                <div style="font-size:24px;font-weight:700;">Elevate your workflow</div>
                            </div>
                            <div style="flex:1;height:240px;background:linear-gradient(45deg, #007AFF, #5856D6);border-radius:12px;padding:20px;color:white;position:relative;">
                                <div style="font-size:12px;font-weight:600;text-transform:uppercase;opacity:0.8;margin-bottom:4px;">Gaming</div>
                                <div style="font-size:24px;font-weight:700;">New on Apple Arcade</div>
                            </div>
                        </div>

                        <h2 style="font-size:20px;font-weight:600;margin-bottom:15px;color:var(--text-primary);">Top Free Apps</h2>
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;">
                            ${[
                                {name: 'VS Code', cat: 'Developer Tools', icon: 'V', color: '#007ACC'},
                                {name: 'Figma', cat: 'Graphics & Design', icon: 'F', color: '#F24E1E'},
                                {name: 'Slack', cat: 'Business', icon: 'S', color: '#4A154B'},
                                {name: 'Spotify', cat: 'Music', icon: 'S', color: '#1DB954'},
                                {name: 'Discord', cat: 'Social Networking', icon: 'D', color: '#5865F2'},
                                {name: 'Zoom', cat: 'Business', icon: 'Z', color: '#2D8CFF'}
                            ].map(app => `
                                <div style="display:flex;align-items:center;gap:15px;padding:10px 0;border-bottom:0.5px solid var(--border-medium);">
                                    <div style="width:60px;height:60px;background:${app.color};border-radius:14px;display:flex;align-items:center;justify-content:center;color:white;font-size:28px;font-weight:700;">${app.icon}</div>
                                    <div style="flex:1;">
                                        <div style="font-size:14px;font-weight:600;color:var(--text-primary);">${app.name}</div>
                                        <div style="font-size:12px;color:var(--text-tertiary);">${app.cat}</div>
                                    </div>
                                    <button class="app-get-btn" style="background:var(--surface-tertiary);color:var(--blue);border:none;border-radius:16px;padding:6px 16px;font-size:13px;font-weight:600;cursor:pointer;">GET</button>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
        const win = WindowManager.create('appstore', 'App Store', 900, 650, content);
        
        win.el.querySelectorAll('.app-get-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if(btn.innerText === 'GET') {
                    btn.innerHTML = '<svg viewBox="0 0 16 16" width="12"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
                    setTimeout(() => {
                        btn.innerText = 'OPEN';
                        LackSounds.pop();
                    }, 1500);
                } else if (btn.innerText === 'OPEN') {
                    LackApps.open('safari');
                }
            });
        });
    }

    function openTrash() {
        const content = `
            <div class="finder-body">
                <div class="finder-sidebar">
                    <div class="sidebar-section-title">Favorites</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M8 2L1 7v7h4v-4h2v4h4V7z" fill="currentColor"/></svg>Home</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M2 3h12v10H2z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Desktop</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><path d="M2 4h4l1.5 2H14v8H2z" fill="currentColor"/></svg>Documents</div>
                    <div class="sidebar-item"><svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 4v4l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>Downloads</div>
                    <div class="sidebar-section-title" style="margin-top:10px;">Locations</div>
                    <div class="sidebar-item active"><svg viewBox="0 0 16 16"><path d="M3 3h10v1H3zM4 5h8v9a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm2 2v5M8 7v5M10 7v5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>Trash</div>
                </div>
                <div class="finder-main">
                    <div style="padding:10px;display:flex;justify-content:flex-end;border-bottom:1px solid var(--border-medium);">
                        <button id="empty-trash-btn" style="background:var(--surface-tertiary);color:var(--text-primary);border:1px solid var(--border-medium);border-radius:6px;padding:4px 12px;font-size:12px;font-weight:500;cursor:pointer;">Empty</button>
                    </div>
                    <div class="trash-items-container" style="display:flex;flex-wrap:wrap;align-content:flex-start;padding:20px;gap:20px;height:calc(100% - 45px);">
                        <div class="finder-item">
                            <svg class="finder-item-icon" viewBox="0 0 48 48"><rect x="8" y="4" width="32" height="40" fill="#FFFFFF" rx="2"/><path d="M8 12h32M16 4v40" stroke="#E5E5EA" stroke-width="2"/></svg>
                            <div class="finder-item-name">old_draft.txt</div>
                        </div>
                        <div class="finder-item">
                            <svg class="finder-item-icon" viewBox="0 0 48 48"><path d="M4 12h14l4 6h22v24H4z" fill="#75C3FF"/></svg>
                            <div class="finder-item-name">untitled folder</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        const win = WindowManager.create('trash', 'Trash', 780, 500, content);
        
        const container = win.el.querySelector('.trash-items-container');
        const emptyBtn = win.el.querySelector('#empty-trash-btn');
        
        emptyBtn.addEventListener('click', () => {
            if (container.children.length > 0) {
                container.innerHTML = '';
                LackSounds.trash ? LackSounds.trash() : LackSounds.pop();
                
                const dockTrash = document.getElementById('dock-trash');
                if (dockTrash) {
                    dockTrash.style.backgroundImage = 'url("trashEmpty.png")';
                }
            }
        });
        
        const items = win.el.querySelectorAll('.finder-item');
        items.forEach(el => {
            el.addEventListener('click', (e) => {
                items.forEach(i => i.classList.remove('selected'));
                el.classList.add('selected');
                e.stopPropagation();
            });
        });
        container.addEventListener('click', () => {
            win.el.querySelectorAll('.finder-item').forEach(i => i.classList.remove('selected'));
        });
    }

    function showAbout() {
        const content = `
            <div class="about-mac">
                <div class="about-mac-logo">
                    <svg viewBox="0 0 120 120" width="80" height="80">
                        <path d="M60 10 C45 10 35 22 35 22 C25 10 12 15 10 25 C7 40 20 58 35 72 C42 78 52 85 60 90 C68 85 78 78 85 72 C100 58 113 40 110 25 C108 15 95 10 85 22 C85 22 75 10 60 10Z" fill="url(#bootGrad)"/>
                        <ellipse cx="45" cy="8" rx="12" ry="6" fill="url(#bootGrad)" transform="rotate(-15 45 8)"/>
                    </svg>
                </div>
                <h2>LackOS</h2>
                <div class="version">Version 1.0 (Sequoia Clone)</div>
                <div class="specs">
                    Apple M4 Max<br>
                    64 GB Unified Memory<br>
                    Display: 120Hz ProMotion<br>
                    GPU Accelerated WebGL Rendering
                </div>
            </div>
        `;
        WindowManager.create('about', 'About This Mac', 300, 360, content);
    }

    return { open, showAbout };
})();
