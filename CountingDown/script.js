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
    var revealTargets = document.querySelectorAll('.section-head, .feature, .focus-figure, .craft, .release, .demo-layout, .download-panel, .dev-grid, .faq-list');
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

    /* Image viewer */
    var viewer = document.getElementById('imageViewer');
    var viewerStage = document.getElementById('viewerStage');
    var viewerImage = document.getElementById('viewerImage');
    var viewerCaption = document.getElementById('viewerCaption');
    var viewerFocus = document.getElementById('viewerFocus');
    var viewerFocusBtn = document.getElementById('viewerFocusBtn');
    var viewerZoomBtn = document.getElementById('viewerZoomBtn');
    var viewerClose = document.getElementById('viewerClose');
    var viewerHint = document.getElementById('viewerHint');
    var progress = document.getElementById('scrollProgress');
    var lastTrigger = null;
    var isZoomed = false;

    function setViewerFocus(value) {
        var parts = (value || '20,20,30,30').split(',').map(Number);
        viewerFocus.style.setProperty('--fx', parts[0] + '%');
        viewerFocus.style.setProperty('--fy', parts[1] + '%');
        viewerFocus.style.setProperty('--fw', parts[2] + '%');
        viewerFocus.style.setProperty('--fh', parts[3] + '%');
    }

    function setFocusVisible(visible) {
        viewer.classList.toggle('is-focus-off', !visible);
        viewerFocusBtn.setAttribute('aria-pressed', visible ? 'true' : 'false');
    }

    function centerViewerOnFocus() {
        if (!viewerImage.naturalWidth) return;
        var fx = parseFloat(viewerFocus.style.getPropertyValue('--fx')) || 0;
        var fy = parseFloat(viewerFocus.style.getPropertyValue('--fy')) || 0;
        var fw = parseFloat(viewerFocus.style.getPropertyValue('--fw')) || 30;
        var fh = parseFloat(viewerFocus.style.getPropertyValue('--fh')) || 30;
        var left = (fx + fw / 2) / 100 * viewerImage.naturalWidth - viewerStage.clientWidth / 2;
        var top = (fy + fh / 2) / 100 * viewerImage.naturalHeight - viewerStage.clientHeight / 2;
        viewerStage.scrollTo({
            left: Math.max(0, left),
            top: Math.max(0, top),
            behavior: 'auto'
        });
    }

    function setViewerZoom(zoomed) {
        isZoomed = zoomed;
        viewer.classList.toggle('is-zoomed', zoomed);
        viewerZoomBtn.textContent = zoomed ? '全图' : '1:1';
        viewerHint.textContent = zoomed ? '已在重点区域 · 点击全图查看整体' : '点击 1:1 查看像素细节';
        if (zoomed) {
            requestAnimationFrame(centerViewerOnFocus);
        } else {
            viewerStage.scrollTo({ left: 0, top: 0, behavior: 'auto' });
        }
    }

    function prepareFocusView() {
        isZoomed = true;
        viewer.classList.add('is-zoomed');
        viewerZoomBtn.textContent = '全图';
        viewerHint.textContent = '已在重点区域 · 点击全图查看整体';
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                if (!viewerImage.naturalWidth) return;
                var fits = viewerImage.naturalWidth <= viewerStage.clientWidth && viewerImage.naturalHeight <= viewerStage.clientHeight;
                if (fits) {
                    setViewerZoom(false);
                } else {
                    centerViewerOnFocus();
                }
            });
        });
    }

    function openViewer(trigger) {
        lastTrigger = trigger;
        viewerImage.src = trigger.dataset.viewerFull;
        viewerCaption.textContent = trigger.dataset.viewerCaption || '';
        setViewerFocus(trigger.dataset.viewerFocus);
        setFocusVisible(true);
        prepareFocusView();
        viewer.hidden = false;
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                viewer.classList.add('is-open');
            });
        });
        viewerClose.focus();
    }

    function closeViewer() {
        viewer.classList.remove('is-open');
        window.setTimeout(function () {
            viewer.hidden = true;
            viewer.classList.remove('is-zoomed');
            isZoomed = false;
            viewerImage.removeAttribute('src');
            document.body.style.overflow = '';
            if (lastTrigger && typeof lastTrigger.focus === 'function') {
                lastTrigger.focus();
            }
        }, 260);
    }

    if (viewer) {
        viewerImage.addEventListener('load', function () {
            if (isZoomed && !viewer.hidden) {
                requestAnimationFrame(centerViewerOnFocus);
            }
        });

        document.querySelectorAll('[data-viewer-full]').forEach(function (trigger) {
            var dragged = false;
            var startX = 0;
            var startY = 0;

            trigger.addEventListener('pointerdown', function (event) {
                dragged = false;
                startX = event.clientX;
                startY = event.clientY;
            });

            trigger.addEventListener('pointermove', function (event) {
                if (Math.abs(event.clientX - startX) > 8 || Math.abs(event.clientY - startY) > 8) {
                    dragged = true;
                }
            });

            trigger.addEventListener('click', function (event) {
                if (dragged) {
                    event.preventDefault();
                    return;
                }
                openViewer(trigger);
            });

            var preload = new Image();
            preload.src = trigger.dataset.viewerFull;
        });

        viewerFocusBtn.addEventListener('click', function () {
            setFocusVisible(viewer.classList.contains('is-focus-off'));
        });

        viewerZoomBtn.addEventListener('click', function () {
            setViewerZoom(!isZoomed);
        });

        viewerClose.addEventListener('click', closeViewer);
        viewer.querySelectorAll('[data-viewer-close]').forEach(function (el) {
            el.addEventListener('click', closeViewer);
        });

        document.addEventListener('keydown', function (event) {
            if (viewer.hidden) return;
            if (event.key === 'Escape') {
                closeViewer();
            }
            if (event.key.toLowerCase() === 'z') {
                setViewerZoom(!isZoomed);
            }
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
