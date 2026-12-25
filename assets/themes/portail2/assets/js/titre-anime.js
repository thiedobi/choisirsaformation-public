/* Accueil : dernier mot du titre qui défile (formation → voie → vocation).
   Ajouté le 11/12/2026. Pour revenir en arrière : supprimer ce fichier, titre-anime.css
   et leur ligne de chargement dans functions.php. */
(function () {
	var u = document.querySelector('.p2-hero h1 .p2-u');
	if (!u || u.textContent.indexOf('formation') === -1) return;
	var mots = ['formation', 'voie', 'vocation'];
	var h1 = u.closest('h1');
	// Retire le point final du titre
	var n = u.nextSibling;
	if (n && n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/^\s*\.\s*$/, '');
	h1.setAttribute('aria-label', 'Trouve ta formation, ta voie, ta vocation');
	u.setAttribute('aria-hidden', 'true');
	u.innerHTML = 'ta <span class="p2-rot"><span class="p2-rot-w is-on">formation</span></span>';
	if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var boite = u.querySelector('.p2-rot');
	var i = 0;
	function largeur(t) {
		var s = document.createElement('span');
		s.className = 'p2-rot-w';
		s.style.visibility = 'hidden';
		s.textContent = t;
		boite.appendChild(s);
		var w = s.getBoundingClientRect().width;
		s.remove();
		return Math.ceil(w) + 'px';
	}
	function caler() {
		var c = boite.querySelector('.p2-rot-w.is-on');
		if (c) boite.style.width = largeur(c.textContent);
	}
	boite.classList.add('is-anime');
	caler();
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(caler);
	addEventListener('resize', caler);

	setInterval(function () {
		if (document.hidden) return;
		var actuel = boite.querySelector('.p2-rot-w.is-on');
		i = (i + 1) % mots.length;
		var suivant = document.createElement('span');
		suivant.className = 'p2-rot-w is-in';
		suivant.textContent = mots[i];
		boite.appendChild(suivant);
		boite.style.width = largeur(mots[i]);
		requestAnimationFrame(function () {
			requestAnimationFrame(function () {
				actuel.className = 'p2-rot-w is-out';
				suivant.className = 'p2-rot-w is-on';
			});
		});
		setTimeout(function () { actuel.remove(); }, 800);
	}, 2800);
})();
