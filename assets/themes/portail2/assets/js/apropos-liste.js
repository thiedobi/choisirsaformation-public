/* À propos : la barre se remplit au défilement et remonte quand on revient vers le haut (26/12/2026). */
(function () {
	"use strict";
	var items = [].slice.call(document.querySelectorAll('.csf-duo-col .clarte-ab-val'));
	if (!items.length) { return; }
	document.querySelector('.csf-duo').classList.add('csf-anim');
	var attente = false;
	function maj() {
		attente = false;
		var repere = window.innerHeight * 0.62;
		items.forEach(function (e) {
			var haut = e.getBoundingClientRect().top;
			var long = e.offsetHeight - 56;
			var part = long > 0 ? (repere - haut - 56) / long : 0;
			e.style.setProperty('--part', Math.max(0, Math.min(1, part)).toFixed(3));
			e.classList.toggle('est-verte', !e.previousElementSibling || haut <= repere);
		});
	}
	function demande() { if (!attente) { attente = true; window.requestAnimationFrame(maj); } }
	window.addEventListener('scroll', demande, { passive: true });
	window.addEventListener('resize', demande);
	window.addEventListener('load', demande);
	maj();
})();
