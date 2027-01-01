(() => {
    const appearance = document.querySelector('.appearance');
    const picker = appearance.querySelector('select');
    const themeColors = document.querySelectorAll('meta[name="theme-color"]');

    function syncThemeColor() {
        const background = getComputedStyle(document.body).backgroundColor;
        for (const meta of themeColors) meta.content = background;
    }

    picker.value = document.documentElement.dataset.theme || 'system';
    picker.addEventListener('change', () => {
        const theme = picker.value;
        document.documentElement.dataset.theme = theme;
        syncThemeColor();
        try {
            if (theme === 'system') localStorage.removeItem('theme');
            else localStorage.setItem('theme', theme);
        } catch {
            // The current page can still use the choice without persistence.
        }
    });
    appearance.hidden = false;
    syncThemeColor();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeColor);

    const header = document.querySelector('.site-header');
    const main = document.querySelector('main');
    const sectionLinks = [...document.querySelectorAll('.page-nav a')];
    const sections = sectionLinks.map(link => document.querySelector(link.hash));
    let framePending = false;

    // Native anchors handle navigation; this only marks the current section.
    function updateCurrentSection() {
        const marker = header.offsetHeight + 48;
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
        let currentSection = sections[0];

        for (const section of sections) {
            if (section.getBoundingClientRect().top <= marker) {
                currentSection = section;
            }
        }

        if (atBottom) {
            // On tall screens, several anchors can share the last scroll position.
            const target = document.querySelector('section:target');
            if (target && target.getBoundingClientRect().top >= header.offsetHeight - 2) {
                currentSection = target;
            } else if (window.scrollY > 0) {
                currentSection = sections[sections.length - 1];
            }
        }

        for (const link of sectionLinks) {
            if (link.hash === `#${currentSection.id}`) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        }
        framePending = false;
    }

    function scheduleSectionUpdate() {
        if (framePending) return;
        framePending = true;
        requestAnimationFrame(updateCurrentSection);
    }

    window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
    window.addEventListener('hashchange', scheduleSectionUpdate);
    window.addEventListener('resize', scheduleSectionUpdate);
    window.addEventListener('pageshow', scheduleSectionUpdate);

    if ('ResizeObserver' in window) {
        new ResizeObserver(scheduleSectionUpdate).observe(main);
    }
    updateCurrentSection();
})();
