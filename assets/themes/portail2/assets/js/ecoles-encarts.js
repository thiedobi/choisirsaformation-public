/* Écoles : icônes et encarts qui s'empilent en fondu (26/12/2026). */
(function () {
	"use strict";
	var l = [].slice.call(document.querySelectorAll('.mk-ec-infos>.mk-ec-b'));
	if (!l.length) { return; }
	var dessins = [
		'<path d="m12 3 9 4.5-9 4.5-9-4.5zM6 10v5c2 2.5 10 2.5 12 0v-5"/>',
		'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',
		'<path d="M4 5h16v11H9l-5 4zM8 9h8M8 12h5"/>',
		'<circle cx="9" cy="8" r="3.5"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M16 5a3.5 3.5 0 0 1 0 7M18 14c2 1 3 3 3 6"/>',
		'<circle cx="12" cy="12" r="10"/><text x="12" y="14.5" text-anchor="middle" font-size="7" font-weight="600" font-family="Poppins,sans-serif" fill="currentColor" stroke="none">CFA</text>'
	];
	l.forEach(function (e, i) {
		e.insertAdjacentHTML('afterbegin', '<svg class="csf-ec-ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">' + dessins[i % dessins.length] + '</svg>');
	});
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
	function doux(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
	var avant = 0, actif = false;
	function couvre(e, haut, n) { return n ? doux((haut + e.offsetHeight * 1.15 - n.getBoundingClientRect().top) / (e.offsetHeight * 1.15)) : 0; }
	function image(t) {
		var k = 1 - Math.exp(-Math.min(64, t - avant || 16) / 140), bouge = false;
		avant = t;
		l.forEach(function (e, i) {
			var haut = parseFloat(window.getComputedStyle(e).top), q = couvre(e, haut, l[i + 1]);
			var y = e.v ? e.v[2] : 0;
			var entre = doux((window.innerHeight - (e.getBoundingClientRect().top - y)) / (window.innerHeight * 0.45));
			var cible = [entre * (1 - 0.8 * q) * (1 - couvre(e, haut, l[i + 2])), 1 - 0.07 * q, (1 - entre) * 48];
			e.v = e.v || cible.slice();
			for (var j = 0; j < 3; j++) {
				if (Math.abs(cible[j] - e.v[j]) > 0.001) { bouge = true; e.v[j] += (cible[j] - e.v[j]) * k; } else { e.v[j] = cible[j]; }
			}
			e.style.setProperty('opacity', e.v[0].toFixed(3), 'important');
			e.style.transform = 'translate3d(0,' + e.v[2].toFixed(2) + 'px,0) scale(' + e.v[1].toFixed(4) + ')';
		});
		actif = bouge;
		if (bouge) { window.requestAnimationFrame(image); }
	}
	function lance() { if (!actif) { actif = true; avant = 0; window.requestAnimationFrame(image); } }
	window.addEventListener('scroll', lance, { passive: true });
	window.addEventListener('resize', lance);
	window.addEventListener('load', lance);
	lance();
})();
