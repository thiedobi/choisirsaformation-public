/* Refonte (31/12/2026) : slides, blog, étapes Écoles, test d'orientation, fiches d'exemple. */
(function () {
	'use strict';
	var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	function $(s, p) { return [].slice.call((p || document).querySelectorAll(s)); }
	function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }).replace(/ ([?:!])/g, '\u00a0$1'); }

	/* Slides : traits de progression (cliquables) et glissement à la souris. */
	$('.rf .tr').forEach(function (t) {
		var nv = t.parentElement.nextElementSibling, seg = nv && nv.querySelector('.seg'), n = 0;
		if (!seg) { return; }
		function etat() {
			var max = t.scrollWidth - t.clientWidth, i = max > 4 ? Math.round(t.scrollLeft / max * (n - 1)) : 0;
			[].forEach.call(seg.children, function (b, k) { b.classList.toggle('on', k === i); if (k === i) { b.setAttribute('aria-current', 'true'); } else { b.removeAttribute('aria-current'); } });
		}
		function poser() {
			var e = t.children[0]; if (!e) { return; }
			var st = getComputedStyle(t), pas = e.getBoundingClientRect().width + (parseFloat(st.columnGap) || 0);
			var vu = t.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
			var col = Math.round((t.scrollWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight) + (parseFloat(st.columnGap) || 0)) / pas);
			var m = t.scrollWidth - t.clientWidth > 4 ? Math.max(2, Math.ceil(col / Math.max(1, Math.floor((vu + 25) / pas)))) : 0;
			nv.hidden = !m;
			if (m !== n) {
				n = m; seg.innerHTML = '';
				for (var i = 0; i < n; i++) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Partie ' + (i + 1) + ' sur ' + n); b.dataset.i = i; seg.appendChild(b); }
			}
			etat();
		}
		seg.addEventListener('click', function (e) {
			var b = e.target.closest('button'); if (!b) { return; }
			t.scrollTo({ left: (t.scrollWidth - t.clientWidth) * b.dataset.i / (n - 1), behavior: calme ? 'auto' : 'smooth' });
		});
		t.addEventListener('scroll', etat, { passive: true });
		window.addEventListener('resize', poser);
		window.addEventListener('load', poser);
		poser();
		var x0 = null, s0 = 0, bouge = false;
		t.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button || t.scrollWidth - t.clientWidth < 5) { return; } x0 = e.clientX; s0 = t.scrollLeft; bouge = false; });
		window.addEventListener('pointermove', function (e) {
			if (x0 === null) { return; }
			var d = e.clientX - x0;
			if (!bouge && Math.abs(d) < 6) { return; }
			bouge = true; t.classList.add('drag'); t.scrollLeft = s0 - d;
		});
		window.addEventListener('pointerup', function () { if (x0 === null) { return; } x0 = null; t.classList.remove('drag'); setTimeout(function () { bouge = false; }, 50); });
		t.addEventListener('click', function (e) { if (bouge) { e.preventDefault(); e.stopPropagation(); } }, true);
		t.addEventListener('dragstart', function (e) { e.preventDefault(); });
	});

	/* Blog : tri par type d'article. */
	(function () {
		var B = $('.rf-blog .fl button'), K = $('.rf-blog .bc'), G = document.querySelector('.rf-blog .tg');
		if (!G) { return; }
		function trier(b) {
			B.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
			K.forEach(function (k) { k.hidden = !!b.dataset.t && k.dataset.t !== b.dataset.t; });
			G.querySelector('b').textContent = b.textContent; G.setAttribute('aria-expanded', 'false');
		}
		B.forEach(function (b) { b.addEventListener('click', function () { trier(b); }); if (b.getAttribute('aria-pressed') === 'true') { trier(b); } });
		G.addEventListener('click', function (e) { e.stopPropagation(); G.setAttribute('aria-expanded', G.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); });
		document.addEventListener('click', function () { G.setAttribute('aria-expanded', 'false'); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { G.setAttribute('aria-expanded', 'false'); } });
	})();

	/* Écoles : étapes empilées en fondu. */
	(function () {
		var c = $('.rf-ecoles .crt');
		if (!c.length || calme) { return; }
		function f() {
			var H = innerHeight, T = parseFloat(getComputedStyle(c[0]).top);
			c.forEach(function (e, i) {
				var n = c[i + 1], q = e.offsetHeight, a = Math.min(1, Math.max(0, (H * 0.98 - e.getBoundingClientRect().top) / (H * 0.22))), s = 0;
				if (n) { s = Math.min(1, Math.max(0, (T + q - n.getBoundingClientRect().top) / q)); }
				e.style.setProperty('opacity', a * (1 - s), 'important');
				e.style.setProperty('transform', 'translateY(' + (1 - a) * 36 + 'px) scale(' + (1 - s * 0.08) + ')', 'important');
			});
		}
		addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); f();
	})();

	/* Test d'orientation : mêmes questions et mêmes points qu'avant. */
	(function () {
		var box = document.getElementById('rfTest');
		if (!box) { return; }
		var D = JSON.parse(box.dataset.d), H = document.getElementById('rfTitre'), S = document.getElementById('rfSous'), X = document.getElementById('rfSec'), R = X.querySelector('.rfx');
		var t0 = H.innerHTML, s0 = S.innerHTML, pas = 0, choix = [];
		var Q = [
			['Quelle série de bac as-tu (ou vises-tu) ?', [['Bac S : sciences', { sante: 2, ingenierie: 2, informatique: 1, agro: 1 }], ['Bac L : lettres et langues', { droit: 2, marketing: 2 }], ['Bac G / STEG : gestion et économie', { gestion: 2, finance: 2 }], ['Bac technique ou professionnel', { ingenierie: 2, informatique: 2 }]]],
			['Qu’est-ce qui te parle le plus ?', [['Coder, gérer des réseaux, créer des applis', { informatique: 2 }], ['Soigner et accompagner les malades', { sante: 2 }], ['Défendre, conseiller, administrer', { droit: 2, gestion: 1 }], ['Produire, transformer, protéger la terre', { agro: 2, ingenierie: 1 }]]],
			['Ton projet après le diplôme :', [['Intégrer une banque ou une grande entreprise', { finance: 2, gestion: 1 }], ['Réussir un concours de la fonction publique', { droit: 2, gestion: 1 }], ['Monter ma propre affaire', { gestion: 2, marketing: 1, agro: 1 }], ['Devenir un expert technique recherché', { ingenierie: 2, informatique: 1 }]]],
			['Tu préfères travailler…', [['Avec les chiffres et les dossiers', { finance: 2, gestion: 1 }], ['Sur le terrain, au contact du réel', { agro: 2, ingenierie: 1 }], ['Avec les gens, au service des autres', { sante: 2, marketing: 1 }], ['Devant un écran, à créer et résoudre', { informatique: 2, marketing: 1 }]]],
			['Un secteur qui recrute en Afrique de l’Ouest et qui t’attire :', [['Le numérique, les télécoms, le mobile money', { informatique: 2, finance: 1 }], ['La santé', { sante: 2 }], ['L’agrobusiness, l’énergie, l’environnement', { agro: 2, ingenierie: 1 }], ['La banque, l’assurance, la microfinance', { finance: 2 }], ['La communication et le marketing digital', { marketing: 2 }]]]
		];
		function question(voir) {
			var q = Q[pas], h = '<div class="qa"><div class="pg"><span>Question ' + (pas + 1) + ' sur ' + Q.length + '</span><div>';
			Q.forEach(function (x, i) { h += '<i class="' + (i <= pas ? 'on' : '') + '"></i>'; });
			h += '</div></div><h2 tabindex="-1">' + esc(q[0]) + '</h2><div class="rp">';
			q[1].forEach(function (r, i) { h += '<button type="button" data-r="' + i + '"' + (choix[pas] === i ? ' class="sel"' : '') + '>' + esc(r[0]) + '</button>'; });
			h += '</div>' + (pas ? '<button type="button" class="pv" data-prec>Question précédente</button>' : '') + '</div>';
			box.innerHTML = h; H.innerHTML = t0; S.innerHTML = s0; X.classList.add('qz'); R.hidden = true;
			if (voir) { box.querySelector('h2').focus({ preventScroll: true }); if (box.getBoundingClientRect().top < 70) { window.scrollBy(0, box.getBoundingClientRect().top - 110); } }
		}
		function met(d) { return '<div class="ml3">' + d.m.map(function (m) { return '<a href="' + esc(m[2]) + '"><span>' + esc(m[0]) + '</span><small>' + esc(m[1]) + '</small></a>'; }).join('') + '</div>'; }
		function resultat() {
			var p = {};
			choix.forEach(function (r, i) { var w = Q[i][1][r][1]; Object.keys(w).forEach(function (k) { p[k] = (p[k] || 0) + w[k]; }); });
			var l = Object.keys(p).filter(function (k) { return D[k]; }).sort(function (a, b) { return p[b] - p[a]; }).slice(0, 3).map(function (k) { return D[k]; }), a = l[0];
			H.textContent = l.length > 1 ? 'Ton profil a du potentiel dans ces ' + l.length + ' domaines' : 'Ton profil a du potentiel dans ce domaine';
			S.textContent = 'D’après ta série de bac, tes centres d’intérêt et ton projet.';
			var h = '<div class="d1"><svg class="lf" viewBox="0 0 279 279" aria-hidden="true"><path d="M8.41,275.51c-3.22-81.51,14.73-145.62,53.91-192.29C101.46,36.56,170.93,10.01,270.7,3.57c3.22,83.67-15.84,148.84-57.13,195.51-41.31,46.66-109.69,72.16-205.16,76.43Z"/></svg><div><span class="t1">Ta première piste</span><h2>' + esc(a.n) + '</h2><p>' + esc(a.d) + '</p><a class="bb" href="' + esc(a.u) + '">Découvrir le domaine</a></div><div><h3>Des métiers pour te projeter</h3>' + met(a) + '<a class="vx" href="' + esc(a.u) + '#metiers">Voir les ' + a.nm + ' métiers</a></div></div>';
			if (l.length > 1) {
				h += '<h2 class="h2b">À explorer aussi</h2><div class="d2">' + l.slice(1).map(function (d) { return '<div><h3>' + esc(d.n) + '</h3><p>' + d.nm + ' métiers, ' + d.ns + ' sous-domaines</p>' + met(d) + '<a class="vex" href="' + esc(d.u) + '">Découvrir le domaine</a></div>'; }).join('') + '</div>';
			}
			box.innerHTML = h; X.classList.remove('qz'); R.hidden = false;
			window.scrollTo(0, 0); H.focus({ preventScroll: true });
			if (window.dataLayer) { window.dataLayer.push({ event: 'test_orientation_termine' }); }
		}
		box.addEventListener('click', function (e) {
			if (e.target.closest('[data-prec]')) { pas--; question(true); return; }
			var b = e.target.closest('[data-r]'); if (!b) { return; }
			choix[pas] = +b.dataset.r; pas++;
			if (pas < Q.length) { question(true); } else { resultat(); }
		});
		R.addEventListener('click', function (e) { if (e.target.closest('button')) { pas = 0; choix = []; question(); window.scrollTo(0, 0); H.focus({ preventScroll: true }); } });
		question();
	})();

	/* Fiches d'exemple : rubriques, menu, photos, partage, favori. */
	(function () {
		var f = document.querySelector('.rf-fiche-formation,.rf-fiche-ecole');
		if (!f) { return; }
		var nav = $('.g2c nav a', f), art = $('article', f);
		art.forEach(function (a) {
			var b = a.querySelector('h2 button');
			b.addEventListener('click', function () { var o = a.classList.toggle('o'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
		});
		if ('IntersectionObserver' in window) {
			var io = new IntersectionObserver(function (es) {
				es.forEach(function (e) { if (e.isIntersecting) { nav.forEach(function (n) { if (n.hash === '#' + e.target.id) { n.setAttribute('aria-current', 'true'); } else { n.removeAttribute('aria-current'); } }); } });
			}, { rootMargin: '-20% 0px -70% 0px' });
			art.forEach(function (a) { io.observe(a); });
		}
		var s = f.querySelector('.sli'), em = s && s.nextElementSibling;
		if (s && em) { s.addEventListener('scroll', function () { em.textContent = (Math.round(s.scrollLeft / s.clientWidth) + 1) + ' / ' + s.children.length; }, { passive: true }); }
		function dire(t) { var i = f.querySelector('.ico'), m = document.createElement('span'); m.className = 'msg'; m.setAttribute('role', 'status'); m.textContent = t; i.appendChild(m); setTimeout(function () { m.remove(); }, 2200); }
		f.querySelector('[data-rf-partager]').addEventListener('click', function () {
			if (navigator.share) { navigator.share({ title: document.title, url: location.href }).catch(function () {}); }
			else if (navigator.clipboard) { navigator.clipboard.writeText(location.href).then(function () { dire('Lien copié'); }); }
		});
		f.querySelector('[data-rf-favori]').addEventListener('click', function () { var o = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', o ? 'true' : 'false'); dire(o ? 'Ajouté aux favoris' : 'Retiré des favoris'); });
	})();
})();
