// ====== LACKOS DOCK ======
const Dock = (() => {
    let dockEl, tooltip, items;
    const BASE = 56; // Base size of icon
    const MAX = 86; // Max size of hovered icon
    const RANGE = 180; // Distance in pixels that magnification affects

    // Animation frame variables
    let mouseX = null;
    let isHovering = false;
    let rAF = null;

    function init() {
        dockEl = document.getElementById('dock');
        tooltip = document.getElementById('dock-tooltip');
        items = Array.from(dockEl.querySelectorAll('.dock-item:not(.dock-separator)'));

        dockEl.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            if (!isHovering) {
                isHovering = true;
                dockEl.classList.add('magnifying');
                render();
            }
        });

        dockEl.addEventListener('mouseleave', () => {
            isHovering = false;
            mouseX = null;
            dockEl.classList.remove('magnifying');
            cancelAnimationFrame(rAF);
            
            // Reset sizes
            items.forEach(item => {
                const icon = item.querySelector('.dock-icon');
                if (icon) {
                    icon.style.width = BASE + 'px';
                    icon.style.height = BASE + 'px';
                    icon.style.transform = 'translateY(0px)';
                }
            });
        });

        items.forEach(item => {
            item.addEventListener('mouseenter', showTooltip);
            item.addEventListener('mouseleave', hideTooltip);
            item.addEventListener('click', handleClick);
        });
    }

    function render() {
        if (!isHovering || mouseX === null) return;
        
        items.forEach(item => {
            const icon = item.querySelector('.dock-icon');
            if (!icon) return;
            
            const rect = item.getBoundingClientRect();
            // Calculate center based on current position to allow fluid pushing
            const itemCenter = rect.left + rect.width / 2;
            const dist = Math.abs(mouseX - itemCenter);
            
            if (dist < RANGE) {
                // Cosine curve for smooth bell-like magnification
                const normalizedDist = dist / RANGE;
                const scale = (Math.cos(normalizedDist * Math.PI) + 1) / 2; // 1 at center, 0 at edges
                
                const size = BASE + (MAX - BASE) * scale;
                icon.style.width = size + 'px';
                icon.style.height = size + 'px';
                
                // Slight upward nudge for magnified icons to match macOS feel
                const nudge = (size - BASE) * 0.2;
                icon.style.transform = `translateY(-${nudge}px)`;
            } else {
                icon.style.width = BASE + 'px';
                icon.style.height = BASE + 'px';
                icon.style.transform = 'translateY(0px)';
            }
        });

        rAF = requestAnimationFrame(render);
    }

    function showTooltip(e) {
        const item = e.currentTarget;
        const text = item.dataset.tooltip;
        if (!text) return;
        tooltip.textContent = text;
        tooltip.classList.add('visible');

        const rect = item.getBoundingClientRect();
        const icon = item.querySelector('.dock-icon');
        const iconH = icon ? parseFloat(icon.style.height || BASE) : BASE;
        
        // Position tooltip perfectly centered above the dynamic icon size
        tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
        tooltip.style.top = (rect.top - (iconH - BASE) - 35) + 'px';
    }

    function hideTooltip() {
        tooltip.classList.remove('visible');
    }

    function handleClick(e) {
        const item = e.currentTarget;
        const appId = item.dataset.app;
        if (!appId) return;

        // Bounce animation
        item.classList.add('bouncing');
        setTimeout(() => item.classList.remove('bouncing'), 2000);

        LackSounds.click();

        // Open the app
        if (appId === 'launchpad') {
            toggleLaunchpad();
        } else {
            LackApps.open(appId);
        }
    }

    function toggleLaunchpad() {
        const lp = document.getElementById('launchpad-overlay');
        if (lp.style.display === 'none') {
            lp.style.display = '';
            lp.classList.remove('closing');
            document.getElementById('launchpad-search').focus();
        } else {
            lp.classList.add('closing');
            setTimeout(() => {
                lp.style.display = 'none';
                lp.classList.remove('closing');
            }, 250);
        }
    }

    return { init, toggleLaunchpad };
})();
