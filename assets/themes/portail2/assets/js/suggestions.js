/* ChoisirSaFormation — suggestions dans toutes les barres de recherche, dès la première lettre (25/12/2026). */
(function () {
	'use strict';
	var donnees = null, demande = null, num = 0;
	var VIDES = { des: 1, les: 1, aux: 1, une: 1, pour: 1, sur: 1, par: 1, ses: 1, sans: 1 };

	function plat(s) {
		return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9+]+/g, ' ').trim();
	}
	function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
	function prep(l) {
		return l.map(function (x) {
			var c = plat(x[0]);
			return { nom: x[0], url: x[1], cle: c, mots: c.split(' ').filter(function (m) { return m.length > 2 && !VIDES[m]; }), syn: x[2] ? x[2].split('|') : [], n: x[3] || 0 };
		});
	}
	function charger() {
		if (!demande) {
			demande = fetch(window.csfSuggUrl).then(function (r) { if (!r.ok) { throw 0; } return r.json(); }).then(function (d) {
				donnees = { domaines: prep(d.domaines), metiers: prep(d.metiers), articles: prep(d.articles) };
			}).catch(function () { demande = null; });
		}
		return demande;
	}

	/* Une ou deux fautes de frappe acceptées. */
	function ecart(a, b, max) {
		if (Math.abs(a.length - b.length) > max) { return max + 1; }
		var p = [], c, i, j;
		for (j = 0; j <= b.length; j++) { p[j] = j; }
		for (i = 1; i <= a.length; i++) {
			c = [i];
			for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); }
			p = c;
		}
		return p[b.length];
	}
	function proche(q, m) {
		var t = q.length >= 8 ? 2 : (q.length >= 5 ? 1 : 0);
		/* Lettres inversées : « avocta » → avocat */
		if (t && q.length === m.length && q[0] === m[0] && q.split('').sort().join() === m.split('').sort().join()) { return true; }
		return !!t && m.length >= 4 && (ecart(q, m, t) <= t || (m.length > q.length && ecart(q, m.slice(0, q.length), t) <= t));
	}
	function note(o, q) {
		if (o.cle === q) { return 100; }
		if (o.cle.indexOf(q) === 0) { return 80; }
		if (o.mots.some(function (m) { return m.indexOf(q) === 0; })) { return 60; }
		if (q.indexOf(' ') > 0) {
			if ((' ' + o.cle).indexOf(' ' + q) > -1) { return 60; }
			if (q.split(' ').every(function (w) { return (' ' + o.cle).indexOf(' ' + w) > -1; })) { return 50; }
		}
		if (o.syn.some(function (s) { return s.indexOf(q) === 0; })) { return q.length > 1 ? 55 : 30; }
		if (q.length >= 3 && o.cle.indexOf(q) > -1) { return 35; }
		if (o.mots.some(function (m) { return proche(q, m); })) { return 20; }
		return 0;
	}
	function trouver(liste, q, max) {
		var r = [];
		liste.forEach(function (o) { var s = note(o, q); if (s) { r.push({ o: o, s: s }); } });
		if (r.some(function (x) { return x.s > 20; })) { r = r.filter(function (x) { return x.s > 20; }); }
		r.sort(function (a, b) { return b.s - a.s || b.o.n - a.o.n || a.o.nom.localeCompare(b.o.nom, 'fr'); });
		return r.slice(0, max).map(function (x) { return x.o; });
	}
	/* Met en gras le début de mot tapé. */
	function gras(nom, q) {
		var bas = nom.normalize('NFC'), f = '';
		for (var k = 0; k < bas.length; k++) { var c = bas[k].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); f += c.length === 1 ? c : ' '; }
		var i = f.indexOf(q) === 0 ? 0 : f.search(new RegExp('[^a-z0-9]' + q.replace(/[^a-z0-9 ]/g, '\\$&')));
		if (i > 0) { i += 1; }
		if (i < 0) { return esc(bas); }
		return esc(bas.slice(0, i)) + '<b>' + esc(bas.slice(i, i + q.length)) + '</b>' + esc(bas.slice(i + q.length));
	}

	function brancher(input) {
		if (input.closest('.clarte-frm-hero')) { return; } /* moteur de formations (démo) : ses propres suggestions */
		var form = input.closest('form');
		var ecole = input.id === 'ps-ec-search', metier = input.hasAttribute('data-p2m') || !!(form && form.classList.contains('mk-mrech'));
		var hote = ecole ? input.parentElement : (input.closest('.p2m-q') || form);
		if (!hote) { return; }
		var id = 'csfSugg' + (++num), box = document.createElement('div'), choix = [], actif = -1;
		box.className = 'csf-sg'; box.id = id; box.hidden = true;
		box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'Suggestions');
		hote.classList.add('csf-sg-h'); hote.appendChild(box);
		[['role', 'combobox'], ['aria-autocomplete', 'list'], ['aria-controls', id], ['aria-expanded', 'false'], ['autocomplete', 'off']].forEach(function (a) { input.setAttribute(a[0], a[1]); });

		function fermer() { box.hidden = true; box.innerHTML = ''; choix = []; actif = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
		function groupes(q) {
			if (ecole) {
				return [['Établissements', trouver(prep([].map.call(document.querySelectorAll('.clarte-ec-card'), function (c) { return [c.querySelector('h3').textContent, c.getAttribute('href')]; })), q, 7)]];
			}
			/* Démo : mots-clés de formations uniquement, ni domaines ni métiers (29/12/2026). */
			if (window.csfDemo) { return [['Formations', trouver(prep(window.csfMots || []), q, 8)]]; }
			if (!donnees) { return []; }
			if (metier) { return [['Métiers', trouver(donnees.metiers, q, 7)]]; }
			/* Démo (29/12/2026) : tout mène à la page Formations, avec le mot affiché. */
						return [['Domaines', trouver(donnees.domaines, q, 4)], ['Métiers', trouver(donnees.metiers, q, 4)], ['Articles', q.length > 2 ? trouver(donnees.articles, q, 2) : []]];
		}
		function afficher() {
			var q = plat(input.value);
			if (!q || document.activeElement !== input) { fermer(); return; }
			if (!ecole && !donnees && !window.csfDemo) { charger().then(function () { if (donnees) { afficher(); } }); return; }
			var h = ''; choix = []; actif = -1;
			groupes(q).forEach(function (g) {
				if (!g[1].length) { return; }
				h += '<div role="group" aria-label="' + g[0] + '"><span class="csf-sg-t" aria-hidden="true">' + g[0] + '</span>';
				g[1].forEach(function (o) { h += '<a role="option" aria-selected="false" tabindex="-1" id="' + id + '-' + choix.length + '" href="' + esc(window.csfDemo && !ecole ? '/formations/?q=' + encodeURIComponent(o.nom) : o.url) + '">' + gras(o.nom, q) + '</a>'; choix.push(o); });
				h += '</div>';
			});
			if (!choix.length) { fermer(); return; }
			box.innerHTML = h; box.hidden = false; box.scrollTop = 0;
			input.setAttribute('aria-expanded', 'true'); input.removeAttribute('aria-activedescendant');
		}
		function viser(i) {
			var l = box.querySelectorAll('a'); actif = i;
			l.forEach(function (a, k) { a.classList.toggle('on', k === i); a.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
			input.setAttribute('aria-activedescendant', l[i].id); l[i].scrollIntoView({ block: 'nearest' });
		}
		input.addEventListener('focus', function () { if (!ecole) { charger(); } if (input.value) { afficher(); } });
		input.addEventListener('input', afficher);
		input.addEventListener('keydown', function (e) {
			if (box.hidden) { return; }
			if (e.key === 'ArrowDown') { e.preventDefault(); viser((actif + 1) % choix.length); }
			else if (e.key === 'ArrowUp') { e.preventDefault(); viser((actif - 1 + choix.length) % choix.length); }
			else if (e.key === 'Enter' && actif > -1) { e.preventDefault(); box.querySelectorAll('a')[actif].click(); }
			else if (e.key === 'Escape') { e.stopPropagation(); fermer(); }
			else if (e.key === 'Tab') { fermer(); }
		});
		document.addEventListener('click', function (e) { if (!hote.contains(e.target)) { fermer(); } });
		/* Nom complet tapé puis Entrée : on ouvre directement la bonne page. */
		if (form && !ecole && !window.csfDemo) {
			window.addEventListener('submit', function (e) {
				if (e.target !== form || !donnees) { return; }
				var q = plat(input.value), t = (metier ? [] : donnees.domaines).concat(donnees.metiers).filter(function (o) { return o.cle === q; })[0];
				if (t) { e.preventDefault(); e.stopPropagation(); location.href = t.url; }
			}, true);
		}
	}
	/* Démo : toute recherche (bouton ou Entrée) mène aux résultats de la page Formations (29/12/2026). */
	function versFormations(input) {
		var v = input && input.value.trim();
		if (v) { location.href = '/formations/?q=' + encodeURIComponent(v); }
	}
	if (window.csfDemo) {
		var moteur = function (el) { return el.closest('.clarte-frm-hero') || el.id === 'ps-ec-search'; };
		window.addEventListener('submit', function (e) {
			var i = e.target.querySelector('input[type="search"]');
			if (!i || moteur(i)) { return; }
			e.preventDefault(); e.stopImmediatePropagation(); versFormations(i);
		}, true);
		/* Barre de la page Métiers : formulaire sans envoi, on écoute la touche Entrée. */
		window.addEventListener('keydown', function (e) {
			var i = e.target;
			if (e.key !== 'Enter' || !i.matches || !i.matches('input[data-p2m="q"]') || i.getAttribute('aria-activedescendant')) { return; }
			e.preventDefault(); versFormations(i);
		}, true);
	}
	function init() { document.querySelectorAll('input[type="search"]').forEach(brancher); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
