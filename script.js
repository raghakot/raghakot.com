(() => {
    const appearance = document.querySelector('.appearance');
    const root = document.documentElement;
    const prefersDark = matchMedia('(prefers-color-scheme: dark)');
    const themeColors = document.querySelectorAll('meta[name="theme-color"]');

    function systemTheme() {
        return prefersDark.matches ? 'dark' : 'light';
    }

    function syncAppearance() {
        const dark = (root.dataset.theme || systemTheme()) === 'dark';
        appearance.setAttribute('aria-pressed', String(dark));
        appearance.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
        const background = getComputedStyle(document.body).backgroundColor;
        for (const meta of themeColors) meta.content = background;
    }

    appearance.addEventListener('click', () => {
        const current = root.dataset.theme || systemTheme();
        const next = current === 'dark' ? 'light' : 'dark';
        // Switching back to the device's theme restores automatic changes.
        if (next === systemTheme()) delete root.dataset.theme;
        else root.dataset.theme = next;
        syncAppearance();
        try {
            if (root.dataset.theme) localStorage.setItem('theme', next);
            else localStorage.removeItem('theme');
        } catch {
            // The current page can still use the choice without persistence.
        }
    });
    prefersDark.addEventListener('change', syncAppearance);
    syncAppearance();
    appearance.hidden = false;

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
