/**
 * ChoisirSaFormation — bouton flottant « Retour en haut de page ».
 * Ajouté le 17/09/2026. Pour annuler : retirer la ligne « inc/retour-haut.php » dans functions.php.
 */
(function () {
	"use strict";
	var THRESHOLD = 400;

	document.addEventListener("DOMContentLoaded", function () {
		var btn = document.createElement("button");
		btn.className = "p2-rh-btn";
		btn.type = "button";
		btn.setAttribute("aria-label", "Retour en haut de page");
		btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>';
		document.body.appendChild(btn);

		var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

		var mobile = window.matchMedia && window.matchMedia("(max-width: 719px)");
		var lastY = window.scrollY;

		function toggle() {
			var y = window.scrollY;
			/* Mobile (24/12/2026) : visible seulement quand on remonte, pour ne pas cacher le contenu */
			if (mobile && mobile.matches && y > THRESHOLD) {
				if (Math.abs(y - lastY) < 6) { return; }
				btn.classList.toggle("is-visible", y < lastY);
			} else {
				btn.classList.toggle("is-visible", y > THRESHOLD);
			}
			lastY = y;
		}

		btn.addEventListener("click", function () {
			window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
		});

		window.addEventListener("scroll", toggle, { passive: true });
		toggle();
	});
})();
