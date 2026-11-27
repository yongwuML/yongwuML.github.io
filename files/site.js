/* ===========================================================
   site.js — shared behaviour
   1) navigation active state for multi-page site
   2) reading progress bar + back-to-top
   3) publications pagination (progressive enhancement:
      if this script fails, every paper stays visible)
   =========================================================== */
(function () {
    'use strict';

    /* ---------- 1. active navigation item ---------- */
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (page === '') page = 'index.html';
    var navLinks = document.querySelectorAll('.navbar-nav a[data-page]');
    Array.prototype.forEach.call(navLinks, function (a) {
        if (a.getAttribute('data-page').toLowerCase() === page) {
            a.parentNode.classList.add('active');
        }
    });

    /* ---------- 2. progress bar + back to top ---------- */
    var bar = document.getElementById('scrollProgress');
    var toTop = document.getElementById('backToTop');

    function onScroll() {
        var st = window.pageYOffset || document.documentElement.scrollTop;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.width = (h > 0 ? (st / h) * 100 : 0) + '%';
        if (toTop) {
            if (st > 360) toTop.classList.add('visible');
            else toTop.classList.remove('visible');
        }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- 3. publications pagination ---------- */
    var list = document.getElementById('pub-list');
    if (!list) return;

    var items = Array.prototype.slice.call(list.querySelectorAll('.pub-item'));
    var years = Array.prototype.slice.call(list.querySelectorAll('.pub-year'));
    var pager = document.querySelector('#pub-pagination .pagination');
    var summary = document.getElementById('pub-summary');
    if (!pager || items.length === 0) return;

    var PER_PAGE = 6;
    var totalPages = Math.ceil(items.length / PER_PAGE);
    var currentPage = 1;

    function showPage(n) {
        currentPage = Math.min(Math.max(n, 1), totalPages);
        var start = (currentPage - 1) * PER_PAGE;
        var end = Math.min(start + PER_PAGE, items.length);

        items.forEach(function (el, i) {
            el.hidden = (i < start || i >= end);
        });

        years.forEach(function (h) {
            var y = h.getAttribute('data-year');
            var hasVisible = items.some(function (el, i) {
                return i >= start && i < end && el.getAttribute('data-year') === y;
            });
            h.hidden = !hasVisible;
        });

        if (summary) {
            summary.textContent = 'Showing ' + (start + 1) + '-' + end +
                ' of ' + items.length + ' publications';
        }

        renderPager();
    }

    function addButton(label, target, state) {
        var li = document.createElement('li');
        if (state) li.className = state;

        var a = document.createElement('a');
        a.href = '#pub-list';
        a.textContent = label;
        a.setAttribute('aria-label', label);
        a.addEventListener('click', function (e) {
            e.preventDefault();
            if (state === 'disabled') return;
            showPage(target);
            var rect = list.getBoundingClientRect();
            window.scrollTo({
                top: window.pageYOffset + rect.top - 90,
                behavior: 'smooth'
            });
        });

        li.appendChild(a);
        return li;
    }

    function renderPager() {
        pager.innerHTML = '';
        if (totalPages <= 1) {
            pager.parentNode.hidden = true;
            return;
        }
        pager.appendChild(addButton('\u00ab', currentPage - 1,
            currentPage === 1 ? 'disabled' : ''));
        for (var i = 1; i <= totalPages; i++) {
            pager.appendChild(addButton(String(i), i,
                i === currentPage ? 'active' : ''));
        }
        pager.appendChild(addButton('\u00bb', currentPage + 1,
            currentPage === totalPages ? 'disabled' : ''));
    }

    showPage(1);
})();
