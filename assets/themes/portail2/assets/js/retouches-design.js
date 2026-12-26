/* Retouches design (25/12/2026) : défilement automatique des articles + apparition en fondu sur toutes les pages. */
(function () {
	'use strict';

	/* Articles de l'accueil : défilement automatique, une colonne toutes les 4 s, retour au début à la fin.
	   Il attend quand la souris est sur les articles, au toucher, au clavier et hors de l'écran. */
	function articles() {
		var g = document.querySelector('.csf-art-g');
		if (!g || !document.documentElement.classList.contains('p2-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
		var survol = false, visible = !('IntersectionObserver' in window), reprise = 0;
		g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { survol = true; } });
		g.addEventListener('pointerleave', function () { survol = false; });
		['pointerdown', 'touchstart', 'touchmove', 'wheel'].forEach(function (t) { g.addEventListener(t, function () { reprise = Date.now() + 4000; }, { passive: true }); });
		if (!visible) {
			new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; }, { threshold: 0.4 }).observe(g);
		}
		setInterval(function () {
			if (survol || !visible || document.hidden || Date.now() < reprise || (g.contains(document.activeElement) && document.activeElement.matches(':focus-visible'))) { return; }
			var max = g.scrollWidth - g.clientWidth;
			if (max < 8) { return; }
			var pas = g.firstElementChild.getBoundingClientRect().width + (parseFloat(getComputedStyle(g).columnGap) || 0);
			if (g.scrollLeft > max - 8) { g.scrollTo({ left: 0, behavior: 'smooth' }); } else { g.scrollBy({ left: pas, behavior: 'smooth' }); }
		}, 4000);
	}

	/* Fondu : seulement ce qui est sous l'écran au chargement ; sans JavaScript, rien n'est masqué. */
	var BLOCS = 'h2,h3,h4,p,ul,ol,dl,table,figure,blockquote,details,form,a:has(h3),a:has(b),article,.csf-art-g,.csf-card,.clarte-ct-card,.clarte-ab-val,.clarte-ab-audcard,.p2v-mcol,.p2v-ec,.p2-bn';
	var SAUF = '.p2-hero,.csf-etape,.mk-ec-infos,.p2-anim,.p2-quiz,.csf-ck,.p2-drawer,[hidden],[aria-live],nav,dialog';
	function fondu() {
		var html = document.documentElement;
		if (!html.classList.contains('p2-motion') || !('IntersectionObserver' in window)) { return; }
		var main = document.querySelector('main') || document.querySelector('.wp-site-blocks');
		if (!main) { return; }
		var liste, bas = window.innerHeight, rang = new Map();
		try { liste = main.querySelectorAll(BLOCS); } catch (e) { return; }
		var pris = [].filter.call(liste, function (el) {
			if (el.closest(SAUF) || el.querySelector('.p2-anim,.csf-etape')) { return false; }
			var haut = el.parentElement && el.parentElement.closest('.csf-fondu');
			if (haut) { return false; }
			if (el.getBoundingClientRect().top < bas) { return false; }
			el.classList.add('csf-fondu');
			return true;
		});
		var io = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (!e.isIntersecting) { return; }
				var el = e.target; io.unobserve(el);
				el.classList.add('is-in');
				/* Une fois visible, l'élément retrouve ses propres effets (survol, etc.). */
				setTimeout(function () { el.classList.remove('csf-fondu', 'is-in'); el.style.transitionDelay = ''; }, 1200);
			});
		}, { threshold: 0, rootMargin: '0px 0px -36px 0px' });
		pris.forEach(function (el) {
			var p = el.parentElement, i = rang.get(p) || 0; rang.set(p, i + 1);
			if (el.matches('a,article,.clarte-ab-val,.p2v-mcol')) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; }
			io.observe(el);
		});
	}

	function init() { articles(); setTimeout(fondu, 0); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
