(function () {
    var topbar = document.getElementById('topbar');
    var nav = document.getElementById('nav');
    var menuToggle = document.getElementById('menuToggle');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function onScroll() {
        if (window.scrollY > 24) {
            topbar.classList.add('scrolled');
        } else {
            topbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (menuToggle) {
        menuToggle.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        nav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                nav.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* Reveal on scroll */
    var revealTargets = document.querySelectorAll('.section-head, .feature, .mock-block, .craft, .release, .demo-layout, .download-panel, .dev-grid, .faq-list');
    if (!reduceMotion && 'IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        revealTargets.forEach(function (el, index) {
            el.classList.add('reveal');
            el.style.transitionDelay = (index % 4) * 45 + 'ms';
            observer.observe(el);
        });
    }

    /* Live demo */
    var stage = document.getElementById('demoStage');
    var themeButtons = document.querySelectorAll('.theme-btn');
    var preciseToggle = document.getElementById('preciseToggle');
    var demoNum = document.getElementById('demoNum');
    var demoDate = document.getElementById('demoDate');
    var demoStatus = document.getElementById('demoStatus');
    var weekday = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

    themeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            themeButtons.forEach(function (item) { item.classList.remove('is-active'); });
            button.classList.add('is-active');
            stage.dataset.theme = button.dataset.theme;
        });
    });

    function pad(value) {
        return value < 10 ? '0' + value : String(value);
    }

    function updateCountdown() {
        var now = new Date();
        var target = new Date(now.getFullYear() + 1, 0, 1);
        var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var days = Math.round((target - today) / 86400000);

        demoNum.textContent = days;
        demoDate.textContent = '1 月 1 日 · ' + weekday[target.getDay()];

        if (preciseToggle.checked) {
            var tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            var remain = Math.max(0, Math.floor((tomorrow - now) / 1000));
            var hours = Math.floor(remain / 3600);
            var minutes = Math.floor((remain % 3600) / 60);
            var seconds = remain % 60;
            demoStatus.textContent = '还有 ' + days + '天' + pad(hours) + '时' + pad(minutes) + '分' + pad(seconds) + '秒';
        } else {
            demoStatus.textContent = '还有 ' + days + ' 天';
        }
    }

    if (demoNum) {
        updateCountdown();
        setInterval(updateCountdown, 1000);
        preciseToggle.addEventListener('change', updateCountdown);
    }

    var progress = document.getElementById('scrollProgress');
    var mockups = document.querySelectorAll('[data-mock]');

    if (mockups.length && !reduceMotion && 'IntersectionObserver' in window) {
        var mockObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                entry.target.classList.toggle('is-playing', entry.isIntersecting);
            });
        }, { threshold: 0.25 });

        mockups.forEach(function (mockup) {
            mockObserver.observe(mockup);
        });
    }

    if (progress) {
        var updateProgress = function () {
            var max = document.documentElement.scrollHeight - window.innerHeight;
            var value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            progress.style.transform = 'scaleX(' + value + ')';
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        window.addEventListener('resize', updateProgress);
        updateProgress();
    }

    var year = document.getElementById('year');
    if (year) {
        year.textContent = new Date().getFullYear();
    }
})();
