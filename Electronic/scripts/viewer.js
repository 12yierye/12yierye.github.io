(function () {
    var viewer = document.getElementById('imageViewer');
    if (!viewer) return;

    var stage = document.getElementById('viewerStage');
    var canvas = document.getElementById('viewerCanvas');
    var image = document.getElementById('viewerImage');
    var caption = document.getElementById('viewerCaption');
    var focusBox = document.getElementById('viewerFocus');
    var focusBtn = document.getElementById('viewerFocusBtn');
    var zoomBtn = document.getElementById('viewerZoomBtn');
    var closeBtn = document.getElementById('viewerClose');
    var hint = document.getElementById('viewerHint');
    var progress = document.getElementById('scrollProgress');
    var lastTrigger = null;
    var isZoomed = false;

    function setFocus(value) {
        var parts = (value || '20,20,30,30').split(',').map(Number);
        focusBox.style.setProperty('--fx', parts[0] + '%');
        focusBox.style.setProperty('--fy', parts[1] + '%');
        focusBox.style.setProperty('--fw', parts[2] + '%');
        focusBox.style.setProperty('--fh', parts[3] + '%');
    }

    function setFocusVisible(visible) {
        viewer.classList.toggle('is-focus-off', !visible);
        focusBtn.setAttribute('aria-pressed', visible ? 'true' : 'false');
    }

    function setZoom(zoomed) {
        isZoomed = zoomed;
        viewer.classList.toggle('is-zoomed', zoomed);
        zoomBtn.textContent = zoomed ? '全图' : '1:1';
        hint.textContent = zoomed ? '已在重点区域 · 点击全图查看整体' : '点击 1:1 查看像素细节';
        if (zoomed) {
            requestAnimationFrame(centerOnFocus);
        } else {
            stage.scrollTo({ left: 0, top: 0, behavior: 'auto' });
        }
    }

    function prepareFocusView() {
        isZoomed = true;
        viewer.classList.add('is-zoomed');
        zoomBtn.textContent = '全图';
        hint.textContent = '已在重点区域 · 点击全图查看整体';
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                if (!image.naturalWidth) return;
                var fits = image.naturalWidth <= stage.clientWidth && image.naturalHeight <= stage.clientHeight;
                if (fits) {
                    setZoom(false);
                } else {
                    centerOnFocus();
                }
            });
        });
    }

    function centerOnFocus() {
        if (!image.naturalWidth) return;
        var fx = parseFloat(focusBox.style.getPropertyValue('--fx')) || 0;
        var fy = parseFloat(focusBox.style.getPropertyValue('--fy')) || 0;
        var fw = parseFloat(focusBox.style.getPropertyValue('--fw')) || 30;
        var fh = parseFloat(focusBox.style.getPropertyValue('--fh')) || 30;
        var width = image.naturalWidth;
        var height = image.naturalHeight;
        var left = (fx + fw / 2) / 100 * width - stage.clientWidth / 2;
        var top = (fy + fh / 2) / 100 * height - stage.clientHeight / 2;
        stage.scrollTo({
            left: Math.max(0, left),
            top: Math.max(0, top),
            behavior: 'auto'
        });
    }

    function openViewer(trigger) {
        lastTrigger = trigger;
        image.src = trigger.dataset.viewerFull;
        caption.textContent = trigger.dataset.viewerCaption || '';
        setFocus(trigger.dataset.viewerFocus);
        setFocusVisible(true);
        prepareFocusView();
        viewer.hidden = false;
        document.body.style.overflow = 'hidden';
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                viewer.classList.add('is-open');
            });
        });
        closeBtn.focus();
    }

    function closeViewer() {
        viewer.classList.remove('is-open');
        window.setTimeout(function () {
            viewer.hidden = true;
            viewer.classList.remove('is-zoomed');
            isZoomed = false;
            image.removeAttribute('src');
            document.body.style.overflow = '';
            if (lastTrigger && typeof lastTrigger.focus === 'function') {
                lastTrigger.focus();
            }
        }, 260);
    }

    image.addEventListener('load', function () {
        if (isZoomed && !viewer.hidden) {
            requestAnimationFrame(centerOnFocus);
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
    });

    focusBtn.addEventListener('click', function () {
        setFocusVisible(viewer.classList.contains('is-focus-off'));
    });

    zoomBtn.addEventListener('click', function () {
        setZoom(!isZoomed);
    });

    closeBtn.addEventListener('click', closeViewer);

    viewer.querySelectorAll('[data-viewer-close]').forEach(function (el) {
        el.addEventListener('click', closeViewer);
    });

    document.addEventListener('keydown', function (event) {
        if (viewer.hidden) return;
        if (event.key === 'Escape') {
            closeViewer();
        }
        if (event.key.toLowerCase() === 'z') {
            setZoom(!isZoomed);
        }
    });

    document.querySelectorAll('[data-viewer-full]').forEach(function (trigger) {
        var preload = new Image();
        preload.src = trigger.dataset.viewerFull;
    });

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
})();
