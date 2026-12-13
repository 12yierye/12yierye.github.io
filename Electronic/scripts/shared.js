(function() {
    if (window.PATHS) {
        document.addEventListener('DOMContentLoaded', function() {
            document.querySelectorAll('[data-page]').forEach(function(link) {
                var page = link.getAttribute('data-page');
                var path = PATHS.pages[page] || PATHS.external[page];
                if (path) {
                    link.href = path;
                }
            });
        });
    }

    var navbar = document.getElementById('navbar');
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');
    var backToTop = document.getElementById('backToTop');

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', function() {
            navLinks.classList.toggle('open');
        });

        navLinks.querySelectorAll('a').forEach(function(link) {
            link.addEventListener('click', function() {
                navLinks.classList.remove('open');
            });
        });
    }

    if (navbar) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
            if (backToTop) {
                if (window.scrollY > 300) {
                    backToTop.classList.add('visible');
                } else {
                    backToTop.classList.remove('visible');
                }
            }
        });
    }

    if (backToTop) {
        backToTop.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    var transitionOverlay = document.createElement('div');
    transitionOverlay.className = 'page-transition-overlay';

    var isNavigated = sessionStorage.getItem('nav-from');
    if (isNavigated) {
        sessionStorage.removeItem('nav-from');
        transitionOverlay.classList.add('entering');
    }

    document.body.appendChild(transitionOverlay);

    if (isNavigated) {
        requestAnimationFrame(function() {
            requestAnimationFrame(function() {
                transitionOverlay.classList.remove('entering');
            });
        });
    }

    window.addEventListener('pageshow', function(event) {
        document.body.classList.remove('page-exit');
        transitionOverlay.classList.remove('active');
        if (event.persisted) {
            transitionOverlay.classList.add('entering');
            requestAnimationFrame(function() {
                requestAnimationFrame(function() {
                    transitionOverlay.classList.remove('entering');
                });
            });
        }
    });

    document.addEventListener('click', function(e) {
        var link = e.target.closest('a');
        if (!link) return;
        var href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('//') || link.hasAttribute('target')) return;
        e.preventDefault();
        sessionStorage.setItem('nav-from', '1');
        document.body.classList.add('page-exit');
        transitionOverlay.classList.add('active');
        setTimeout(function() { window.location.href = href; }, 250);
    });

    var scrollProgress = document.getElementById('scrollProgress');
    if (scrollProgress) {
        var updateProgress = function() {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            scrollProgress.style.transform = 'scaleX(' + value + ')';
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);
        updateProgress();
    }

    var mockups = document.querySelectorAll('[data-mock]');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (mockups.length && !reduceMotion && 'IntersectionObserver' in window) {
        var mockObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                entry.target.classList.toggle('is-playing', entry.isIntersecting);
            });
        }, { threshold: 0.25 });
        mockups.forEach(function(mockup) {
            mockObserver.observe(mockup);
        });
    }
})();