/* Accueil : la ligne s'épaissit au défilement, l'icône suivante passe en vert quand la ligne l'atteint (24/12/2026). */
(function () {
	"use strict";
	var etapes = [].slice.call(document.querySelectorAll('.csf-etape'));
	if (!etapes.length) { return; }
	var attente = false;
	function maj() {
		attente = false;
		var repere = window.innerHeight * 0.62;
		etapes.forEach(function (e, i) {
			var haut = e.getBoundingClientRect().top;
			var icone = e.querySelector('.csf-ic').offsetHeight;
			var long = e.offsetHeight - icone;
			var part = long > 0 ? (repere - haut - icone) / long : 0;
			e.style.setProperty('--part', Math.max(0, Math.min(1, part)).toFixed(3));
			e.classList.toggle('est-verte', i === 0 || haut <= repere);
		});
	}
	function demande() { if (!attente) { attente = true; window.requestAnimationFrame(maj); } }
	window.addEventListener('scroll', demande, { passive: true });
	window.addEventListener('resize', demande);
	window.addEventListener('load', demande);
	maj();
})();
