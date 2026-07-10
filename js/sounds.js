// ====== LACKOS SYSTEM SOUNDS (Web Audio API) ======
const LackSounds = (() => {
    let ctx;
    function getCtx() {
        if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
        return ctx;
    }

    function playTone(freq, duration, type = 'sine', vol = 0.08, fadeOut = true) {
        try {
            const c = getCtx();
            const osc = c.createOscillator();
            const gain = c.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, c.currentTime);
            gain.gain.setValueAtTime(vol, c.currentTime);
            if (fadeOut) gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
            osc.connect(gain);
            gain.connect(c.destination);
            osc.start();
            osc.stop(c.currentTime + duration);
        } catch (e) {}
    }

    function playChord(freqs, duration, type = 'sine', vol = 0.04) {
        freqs.forEach((f, i) => {
            setTimeout(() => playTone(f, duration, type, vol), i * 30);
        });
    }

    return {
        boot() {
            // macOS-like startup chime
            playChord([523.25, 659.25, 783.99], 1.5, 'sine', 0.06);
            setTimeout(() => playChord([659.25, 783.99, 1046.5], 1.2, 'sine', 0.04), 200);
        },
        click() { playTone(1200, 0.04, 'sine', 0.03); },
        pop() { playTone(800, 0.08, 'sine', 0.05); },
        alert() {
            playTone(880, 0.1, 'sine', 0.06);
            setTimeout(() => playTone(880, 0.1, 'sine', 0.06), 120);
        },
        notification() {
            playTone(1174.66, 0.15, 'sine', 0.05);
            setTimeout(() => playTone(1318.51, 0.2, 'sine', 0.05), 100);
        },
        trash() { playTone(300, 0.15, 'triangle', 0.05); },
        minimize() { playTone(600, 0.12, 'sine', 0.03); },
        maximize() { playTone(900, 0.12, 'sine', 0.03); },
        error() {
            playTone(200, 0.15, 'square', 0.04);
            setTimeout(() => playTone(200, 0.15, 'square', 0.04), 180);
        },
        unlock() {
            playTone(659.25, 0.08, 'sine', 0.04);
            setTimeout(() => playTone(783.99, 0.08, 'sine', 0.04), 80);
            setTimeout(() => playTone(1046.5, 0.12, 'sine', 0.04), 160);
        },
        keystroke() { playTone(2000, 0.02, 'sine', 0.01); }
    };
})();
