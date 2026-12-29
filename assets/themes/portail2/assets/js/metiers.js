/* Page /metiers/ : recherche et filtre par niveau, vues Par domaine / De A à Z (19/12/2026). */
(function () {
	var f = document.querySelector('.p2m-f');
	if (!f) { return; }
	var q = f.querySelector('[data-p2m="q"]'), n = f.querySelector('[data-p2m="n"]'), c = f.querySelector('[data-p2m="c"]');
	var vide = document.querySelector('.p2m-vide');
	function k(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
	function run() {
		/* Démo : le mot tapé ne filtre pas les fiches ; Entrée mène aux formations (29/12/2026). */
		var qs = window.csfDemo ? '' : k(q.value.trim()), ns = n.value, filtre = !!(qs || ns), tot = 0;
		document.querySelectorAll('.az-vue').forEach(function (v) {
			var vis = 0;
			v.querySelectorAll('.p2m-i').forEach(function (i) {
				var ok = (!ns || i.getAttribute('data-n') === ns) && (!qs || i.getAttribute('data-s').indexOf(qs) > -1);
				i.hidden = !ok; if (ok) { vis++; }
			});
			v.querySelectorAll('.p2d-dom').forEach(function (d) {
				var has = !!d.querySelector('.p2m-i:not([hidden])');
				d.hidden = !has; if (filtre && has) { d.setAttribute('open', ''); }
			});
			v.querySelectorAll('.az-grp').forEach(function (g) {
				var has = !!g.querySelector('.p2m-i:not([hidden])');
				g.hidden = !has;
				var a = v.querySelector('.az-bar a[href="#' + g.id + '"]');
				if (a) { a.hidden = !has; }
			});
			if (v.getAttribute('data-vue') === 'dom') { tot = vis; }
		});
		c.textContent = tot + (tot > 1 ? ' métiers' : ' métier');
		if (vide) { vide.hidden = tot > 0; }
	}
	[q, n].forEach(function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
	var u = new URLSearchParams(location.search);
	if (u.get('q')) { q.value = u.get('q'); }
	if (u.get('n')) { n.value = u.get('n'); if (n.selectedIndex < 0) { n.value = ''; } }
	run();
})();
