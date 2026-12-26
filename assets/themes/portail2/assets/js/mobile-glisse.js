/* Mobile seulement : glissement manuel des domaines et des métiers, noms courts dans la barre d'onglets (26/12/2026). */
(function () {
	if (!window.matchMedia('(max-width:767px)').matches) { return; }

	function glisser(box, parPage, nom) {
		if (box.children.length <= parPage) { return; }
		box.classList.add('csf-gl');
		var n = document.createElement('div');
		n.className = 'csf-nav';
		n.innerHTML = '<button type="button" aria-label="' + nom + ' précédents">‹</button><span aria-live="polite"></span><button type="button" aria-label="' + nom + ' suivants">›</button>';
		box.after(n);
		var total = Math.ceil(box.children.length / parPage), i = 0, s = n.querySelector('span'), b = n.querySelectorAll('button');
		function pas() { return box.children[parPage].offsetLeft - box.children[0].offsetLeft; }
		function maj() {
			i = Math.min(total - 1, Math.round(box.scrollLeft / (pas() || 1)));
			if (box.scrollLeft > 0 && box.scrollLeft + box.clientWidth >= box.scrollWidth - 4) { i = total - 1; }
			s.textContent = (i + 1) + ' / ' + total;
		}
		function va(k) { box.scrollTo({ left: ((k + total) % total) * pas(), behavior: 'smooth' }); }
		b[0].addEventListener('click', function () { va(i - 1); });
		b[1].addEventListener('click', function () { va(i + 1); });
		box.addEventListener('scroll', maj, { passive: true });
		maj();
	}

	document.querySelectorAll('.p2-dgrid').forEach(function (g) { glisser(g, 4, 'Domaines'); });
	var vus = [];
	document.querySelectorAll('.csf-cm').forEach(function (c) {
		var p = c.parentElement;
		if (vus.indexOf(p) < 0) { vus.push(p); p.classList.add('csf-car'); glisser(p, 1, 'Métiers'); }
	});

	var noms = { 'Présentation': 'Aperçu', 'Sous-domaines': 'Spécialités', 'Questions': 'FAQ' };
	document.querySelectorAll('.p2v-tabs a').forEach(function (a) { a.textContent = noms[a.textContent] || a.textContent; });
})();
