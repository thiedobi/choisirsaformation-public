/* ChoisirSaFormation — optimisation mobile, 2e vague (10/11/2026). Actif sur écrans ≤ 719 px. */
(function () {
	var mq = window.matchMedia('(max-width: 719px)');

	function store(k, v) {
		try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { return null; }
		return null;
	}

	/* ---------- Filtre Domaine : 7 premiers + « Afficher tout » (ordinateur et mobile, 13/12/2026) ---------- */
	function domaines() {
		var body = document.querySelector('.clarte-filters .clarte-acc__body[data-group="domaine"]');
		if (!body || body.querySelector('.p2m-xtra-btn')) { return; }
		var opts = Array.prototype.slice.call(body.querySelectorAll(':scope > .clarte-opt'));
		if (opts.length <= 7) { return; }
		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'p2m-xtra-btn';
		var open = false;
		function render() {
			var hidden = 0;
			opts.forEach(function (o, i) {
				var cb = o.querySelector('input');
				var cut = !open && i >= 7 && !(cb && cb.checked);
				o.classList.toggle('p2m-xtra', cut);
				if (cut) { hidden++; }
			});
			btn.textContent = open ? 'Réduire' : 'Afficher tout';
			btn.hidden = !open && hidden === 0;
			btn.setAttribute('aria-expanded', open ? 'true' : 'false');
		}
		btn.addEventListener('click', function () { open = !open; render(); });
		body.appendChild(btn);
		render();
	}

	/* ---------- Tri : libellés courts ---------- */
	function triCourt() {
		var sel = document.getElementById('ps-sort');
		if (!sel) { return; }
		var map = { pertinence: 'Trier', asc: 'Moins cher', desc: 'Plus cher' };
		Array.prototype.forEach.call(sel.options, function (o) {
			if (!o.getAttribute('data-long')) { o.setAttribute('data-long', o.text); }
			o.text = mq.matches && map[o.value] ? map[o.value] : o.getAttribute('data-long');
		});
	}

	/* ---------- Cartes : ville sur la ligne de l'école ---------- */
	function villes() {
		if (!mq.matches) { return; }
		Array.prototype.forEach.call(document.querySelectorAll('.p2-rescard'), function (c) {
			if (c.classList.contains('p2m-ville')) { return; }
			var v = c.getAttribute('data-ville'), s = c.querySelector('.p2-rc-school');
			if (!v || !s) { return; }
			s.textContent = v + ' · ' + s.textContent;
			c.classList.add('p2m-ville');
		});
	}

	/* ---------- Bandeau comparateur : une seule fois + bouton dans les filtres ---------- */
	function comparateur() {
		var hint = document.querySelector('.p2-cmp-hint');
		var filters = document.querySelector('.clarte-filters');
		if (!hint || !filters) { return; }
		if (!hint.querySelector('.p2m-hint-x')) {
			var x = document.createElement('button');
			x.type = 'button';
			x.className = 'p2m-hint-x';
			x.setAttribute('aria-label', 'Masquer ce message');
			x.innerHTML = '&times;';
			x.addEventListener('click', function (e) {
				e.preventDefault();
				hint.classList.add('p2m-hint-off');
				store('p2m_cmphint', '1');
			});
			hint.appendChild(x);
		}
		if (store('p2m_cmphint') === '1') { hint.classList.add('p2m-hint-off'); }

		var apply = filters.querySelector('.p2-filters-apply');
		if (filters.querySelector('.p2m-cmp-btn')) { return; }
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'p2m-cmp-btn';
		b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v16M7 8 3 15h8L7 8ZM17 8l-4 7h8l-4-7ZM5 20h14"/></svg><span>Comparer des formations</span>';
		function label() {
			var n = document.querySelectorAll('.p2-rescard .p2-cmpbox.is-on, .p2-rescard [data-cmp][aria-pressed="true"]').length;
			b.querySelector('span').innerHTML = n ? ('Comparer des formations <b>(' + n + ')</b>') : 'Comparer des formations';
		}
		b.addEventListener('click', function () {
			var go = document.querySelector('.p2-cmpbar .p2-cmp-open:not([disabled])');
			document.body.classList.remove('p2-filters-open');
			if (go) { go.click(); return; }
			/* Moins de 2 formations choisies : on réaffiche l'explication */
			hint.classList.remove('p2m-hint-off');
			hint.classList.remove('p2m-flash');
			void hint.offsetWidth;
			hint.classList.add('p2m-flash');
			hint.scrollIntoView({ behavior: 'smooth', block: 'center' });
		});
		if (apply) { filters.insertBefore(b, apply); } else { filters.appendChild(b); }
		document.addEventListener('click', function () { setTimeout(label, 50); });
		label();
	}

	/* ---------- Panneau filtres : glisser vers le bas pour fermer ---------- */
	function swipeFiltres() {
		var f = document.querySelector('.clarte-filters');
		if (!f || f.getAttribute('data-p2m-swipe')) { return; }
		f.setAttribute('data-p2m-swipe', '1');
		var y0 = null;
		f.addEventListener('touchstart', function (e) {
			y0 = (f.scrollTop <= 0 && e.target.closest('.clarte-filters__head')) ? e.touches[0].clientY : null;
		}, { passive: true });
		f.addEventListener('touchend', function (e) {
			if (y0 !== null && e.changedTouches[0].clientY - y0 > 60) { document.body.classList.remove('p2-filters-open'); }
			y0 = null;
		}, { passive: true });
	}

	/* ---------- Fiche : barre « Contacter » fixe en bas ---------- */
	function barreContact() {
		var fab = document.querySelector('.p2-cf-fab');
		if (!fab || document.querySelector('.p2m-cbar')) { return !!fab; }
		var bar = document.createElement('div');
		bar.className = 'p2m-cbar';
		bar.setAttribute('aria-hidden', 'true');
		var strong = document.querySelector('.p2-infobar .p2-infocell.is-strong, .p2-infobar .p2-infocell');
		if (strong) {
			var k = strong.querySelector('span'), v = strong.querySelector('b');
			if (document.body.classList.contains('single-formation')) {
				var ry = '';
				Array.prototype.forEach.call(document.querySelectorAll('.p2-infobar .p2-infocell'), function (c) {
					var l = c.querySelector('span');
					if (l && /rythme/i.test(l.textContent)) { ry = c.querySelector('b').textContent.trim().toLowerCase(); }
				});
				bar.innerHTML = '<div class="pr"><b></b><small></small></div><button type="button" class="p2m-cbar-btn">Contacter l’école</button>';
				bar.querySelector('b').textContent = v ? v.textContent : '';
				bar.querySelector('small').textContent = 'par an' + (ry ? ' · ' + ry : '');
				bar.removeAttribute('aria-hidden');
				bar.querySelector('.p2m-cbar-btn').addEventListener('click', function () { fab.click(); });
				document.body.classList.add('p2m-cbar-formation');
			} else if (document.body.classList.contains('single-ecole')) {
				var nm = document.querySelector('.p2-schoolhero-title');
				var sub = [];
				Array.prototype.forEach.call(document.querySelectorAll('.p2-infobar .p2-infocell'), function (c) {
					var l = c.querySelector('span');
					if (l && /^(type|ville)$/i.test(l.textContent.trim())) { sub.push(c.querySelector('b').textContent.trim()); }
				});
				bar.innerHTML = '<div class="pr"><b></b><small></small></div><button type="button" class="p2m-cbar-btn">Contacter l’école</button>';
				bar.querySelector('b').textContent = nm ? nm.textContent.trim() : '';
				bar.querySelector('small').textContent = sub.join(' · ');
				bar.removeAttribute('aria-hidden');
				bar.querySelector('.p2m-cbar-btn').addEventListener('click', function () { fab.click(); });
				document.body.classList.add('p2m-cbar-formation');
			} else {
				bar.innerHTML = '<span></span><b></b>';
				bar.querySelector('span').textContent = k ? k.textContent : '';
				bar.querySelector('b').textContent = v ? v.textContent : '';
			}
		}
		document.body.appendChild(bar);
		document.body.classList.add('p2m-has-cbar');
		return true;
	}

	/* ---------- Blog et Écoles : « Voir plus » ---------- */
	function voirPlus(gridSel, itemSel, step, mot) {
		var grid = document.querySelector(gridSel);
		if (!grid || grid.getAttribute('data-p2m-more')) { return; }
		grid.setAttribute('data-p2m-more', '1');
		var items = Array.prototype.slice.call(grid.querySelectorAll(itemSel));
		if (items.length <= step) { return; }
		var limit = step;
		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'p2m-more';
		grid.insertAdjacentElement('afterend', btn);
		function render() {
			var shown = 0, rest = 0;
			items.forEach(function (it) {
				if (it.style.display === 'none') { it.classList.remove('p2m-cut'); return; }
				shown++;
				var cut = mq.matches && shown > limit;
				it.classList.toggle('p2m-cut', cut);
				if (cut) { rest++; }
			});
			btn.hidden = rest === 0;
			btn.textContent = mot + ' (+' + rest + ')';
		}
		btn.addEventListener('click', function () { limit += step; render(); });
		/* Le filtre du site masque des éléments : on repart de la 1re série */
		var t = null;
		new MutationObserver(function () {
			clearTimeout(t);
			t = setTimeout(function () { limit = step; render(); }, 30);
		}).observe(grid, { attributes: true, subtree: true, attributeFilter: ['style'] });
		mq.addEventListener ? mq.addEventListener('change', render) : mq.addListener(render);
		render();
	}

	/* ---------- Accueil : encart établissements replié ---------- */
	function etab() {
		var s = document.querySelector('.p2-etab');
		if (!s || s.querySelector('.p2m-etab-btn')) { return; }
		var lead = s.querySelector('.p2-lead') || s.querySelector('h2');
		if (!lead) { return; }
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'p2m-etab-btn';
		b.textContent = 'Inscrire mon école';
		b.addEventListener('click', function () {
			s.classList.add('p2m-open');
			var f = s.querySelector('.p2-eform');
			if (f) {
				f.scrollIntoView({ behavior: 'smooth', block: 'start' });
				var i = f.querySelector('input:not([type=hidden]):not(.ps-hp)');
				if (i) { setTimeout(function () { i.focus({ preventScroll: true }); }, 400); }
			}
		});
		lead.insertAdjacentElement('afterend', b);
	}

	/* ---------- Fiche école : boutons de partage sous la photo (mobile) ---------- */
	function partageEcole() {
		var hero = document.querySelector('.p2-schoolhero');
		var share = hero && hero.querySelector('.p2-schoolhero-share');
		if (!share || !mq.matches) { return; }
		share.classList.add('p2m-share-out');
		hero.insertAdjacentElement('afterend', share);
	}

	/* ---------- Fiche formation : version épurée validée le 10/11/2026 (mobile) ---------- */
	function ficheEpure() {
		if (!mq.matches || !document.body.classList.contains('single-formation')) { return; }
		var main = document.querySelector('.p2-ffmain');
		var ff = document.querySelector('.clarte-ff');
		if (!main || main.getAttribute('data-p2m-e')) { return; }
		main.setAttribute('data-p2m-e', '1');
		function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
		function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } return e; }
		var cells = Array.prototype.map.call(document.querySelectorAll('.p2-infobar .p2-infocell'), function (c) {
			return { k: txt(c.querySelector('span')), v: txt(c.querySelector('b')) };
		});
		var MOIS = { janvier: 'janv.', 'février': 'févr.', mars: 'mars', avril: 'avr.', mai: 'mai', juin: 'juin', juillet: 'juil.', 'août': 'août', septembre: 'sept.', octobre: 'oct.', novembre: 'nov.', 'décembre': 'déc.' };
		cells.forEach(function (c) {
			if (/rentr/i.test(c.k)) { c.v = c.v.replace(/^(\S+)/, function (m) { return MOIS[m.toLowerCase()] || m; }); }
		});
		function cell(k) { var r = ''; cells.forEach(function (c) { if (c.k.toLowerCase() === k) { r = c.v; } }); return r; }
		var meta = txt(document.querySelector('.clarte-ff-title .meta')).split(' · ');
		var fid = ff ? ff.getAttribute('data-fid') : '';
		var dom = ff ? ff.getAttribute('data-domaine') : '';

		/* 1. Carte d'en-tête qui chevauche la photo */
		var card = el('div', 'p2m-hcard');
		var crumb = [dom, meta[1]].filter(function (x) { return x; }).join(' › ');
		if (crumb) { card.appendChild(el('div', 'p2m-crumb', crumb)); }
		var row = el('div', 'p2m-chips');
		[meta[0], cell('modalité')].forEach(function (c) { if (c) { row.appendChild(el('span', 'p2m-chip', c)); } });
		Array.prototype.forEach.call(document.querySelectorAll('.clarte-ff-head .badges .clarte-badge'), function (b) {
			row.appendChild(el('span', 'p2m-chip is-acc', txt(b)));
		});
		/* Favori (même mémoire que la page Formations) */
		var fav = el('button', 'p2m-ic-btn p2m-fav');
		fav.type = 'button';
		fav.setAttribute('aria-label', 'Ajouter aux favoris');
		fav.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
		function favs() { try { return JSON.parse(localStorage.getItem('p2_favs') || '[]'); } catch (e) { return []; } }
		function paintFav() { var on = favs().indexOf(fid) > -1; fav.classList.toggle('is-on', on); fav.setAttribute('aria-pressed', on ? 'true' : 'false'); }
		fav.addEventListener('click', function () {
			var f = favs(), i = f.indexOf(fid);
			if (i > -1) { f.splice(i, 1); } else { f.push(fid); }
			try { localStorage.setItem('p2_favs', JSON.stringify(f)); } catch (e) {}
			paintFav();
		});
		paintFav();
		/* Partage */
		var sh = el('button', 'p2m-ic-btn p2m-sh');
		sh.type = 'button';
		sh.setAttribute('aria-label', 'Partager cette formation');
		sh.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 14v5h14v-5"/></svg>';
		sh.addEventListener('click', function (e) {
			e.stopPropagation();
			if (navigator.share) { navigator.share({ title: document.title, url: location.href }).catch(function () {}); }
			else { document.body.classList.toggle('p2m-share-open'); }
		});
		document.addEventListener('click', function (e) { if (!e.target.closest('.p2-share')) { document.body.classList.remove('p2m-share-open'); } });
		var icons = el('span', 'p2m-icons');
		icons.appendChild(sh); icons.appendChild(fav);
		row.appendChild(icons);
		card.appendChild(row);
		var schoolA = document.querySelector('.clarte-ff-head .school a');
		if (schoolA) { var sa = schoolA.cloneNode(true); sa.className = 'p2m-school'; card.appendChild(sa); }
		var h1 = document.querySelector('.clarte-ff-title h1');
		if (h1) { card.appendChild(h1); }
		var bC = el('button', 'p2m-btn p2m-btn-main', 'Contacter l’école');
		bC.type = 'button';
		bC.addEventListener('click', function () { var f = document.querySelector('.p2-cf-fab'); if (f) { f.click(); } });
		card.appendChild(bC);
		var plaq = main.querySelector('.clarte-cover .p2-plaquette-btn');
		if (plaq) {
			var bP = el('button', 'p2m-btn p2m-btn-sec', 'Télécharger la plaquette');
			bP.type = 'button';
			bP.addEventListener('click', function () { plaq.click(); });
			card.appendChild(bP);
		}
		main.appendChild(card);

		/* 2. Infos essentielles : 3 colonnes × 2 lignes */
		if (cells.length) {
			var box = el('div', 'p2m-infos');
			var grid = el('div', 'p2m-infos-g');
			cells.forEach(function (c, i) {
				var d = el('div', 'p2m-info' + (i === 0 ? ' is-key' : ''));
				d.appendChild(el('span', '', c.k));
				d.appendChild(el('b', '', c.v));
				grid.appendChild(d);
			});
			box.appendChild(grid);
			main.appendChild(box);
		}

		/* 3. Rubriques : Présentation ouverte en carte, les autres en lignes dépliables */
		Array.prototype.forEach.call(main.querySelectorAll('.p2-ff-sections > .p2-ff-section'), function (sec, i) {
			var h2 = sec.querySelector(':scope > h2');
			if (!h2) { return; }
			var body = el('div', 'p2m-acc-body');
			while (h2.nextSibling) { body.appendChild(h2.nextSibling); }
			sec.appendChild(body);
			if (i === 0) { sec.classList.add('p2m-pres'); return; }
			var label = h2.textContent.trim();
			var btn = el('button', 'p2m-acc-head');
			btn.type = 'button';
			btn.innerHTML = '<span class="lb"></span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg>';
			btn.querySelector('.lb').textContent = label;
			btn.setAttribute('aria-expanded', 'false');
			h2.textContent = '';
			h2.className = 'p2m-acc-h';
			h2.appendChild(btn);
			sec.classList.add('p2m-acc');
			btn.addEventListener('click', function () {
				var on = sec.classList.toggle('is-open');
				btn.setAttribute('aria-expanded', on ? 'true' : 'false');
			});
		});
		/* L'établissement : une ligne */
		var est = document.getElementById('p2-sec-5');
		var name = est && est.querySelector('.clarte-estab__name');
		if (est && name) {
			var cta = est.querySelector('.clarte-estab__cta');
			var a = document.createElement(cta ? 'a' : 'div');
			a.className = 'p2m-estab-mini';
			if (cta) { a.href = cta.getAttribute('href'); }
			a.innerHTML = '<span class="lg"></span><span class="tx"><b></b><span></span></span>' + (cta ? '<span class="go">Voir l’école</span>' : '');
			a.querySelector('.lg').textContent = txt(document.querySelector('.clarte-ff-head .clarte-monogram'));
			a.querySelector('.tx b').textContent = txt(name);
			a.querySelector('.tx span').textContent = txt(est.querySelector('.clarte-estab__info'));
			var eb = est.querySelector('.p2m-acc-body');
			if (eb) { eb.insertBefore(a, eb.firstChild); }
			est.classList.add('p2m-estab-small');
		}

		/* 4. Barre du bas : seulement quand le bouton « Contacter l'école » du haut n'est plus visible */
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) {
				var e = en[0];
				document.body.classList.toggle('p2m-cbar-on', !e.isIntersecting && e.boundingClientRect.top < 0);
			}).observe(bC);
		} else {
			document.body.classList.add('p2m-cbar-on');
		}
	}

	/* ---------- Fiche école : carte style Studyportals sous la photo (validée le 10/11/2026, mobile) ---------- */
	function infosEcole() {
		if (!mq.matches || !document.body.classList.contains('single-ecole')) { return; }
		var hero = document.querySelector('.p2-schoolhero');
		var bar = document.querySelector('.p2-infobar');
		if (!hero || hero.getAttribute('data-p2m')) { return; }
		hero.setAttribute('data-p2m', '1');
		function txt(e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }
		function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text) { e.textContent = text; } return e; }
		var cells = {};
		if (bar) {
			Array.prototype.forEach.call(bar.querySelectorAll('.p2-infocell'), function (c) {
				cells[txt(c.querySelector('span')).toLowerCase()] = txt(c.querySelector('b'));
			});
			bar.classList.add('p2m-hide');
		}
		var card = el('div', 'p2m-ecard');
		/* Bouton principal */
		var cta = el('button', 'p2m-btn p2m-btn-main', 'Contacter l’école');
		cta.type = 'button';
		cta.addEventListener('click', function () { var f = document.querySelector('.p2-cf-fab'); if (f) { f.click(); } });
		card.appendChild(cta);
		/* 3 chiffres */
		var nAvis = txt(document.querySelector('#p2-ec-sec-5 .p2-ec-sec-count')) || '0';
		var note = (txt(document.querySelector('.p2-schoolhero-badges')).match(/\d+[.,]\d/) || [''])[0];
		var stats = [
			[cells['formations'] || '—', 'Formations'],
			[cells['insertion'] || '—', 'Insertion'],
			[note ? '★ ' + note : '★ —', nAvis + ' avis']
		];
		var sb = el('div', 'p2m-estats');
		stats.forEach(function (x) {
			var d = el('div', 'p2m-estat');
			d.appendChild(el('b', '', x[0]));
			d.appendChild(el('span', '', x[1]));
			sb.appendChild(d);
		});
		card.appendChild(sb);
		/* Lignes libellé / valeur */
		var list = el('div', 'p2m-erows');
		[['Type', cells['type']], ['Ville', cells['ville']], ['Fondée en', cells['fondé en'] || cells['fondée en']]].forEach(function (r) {
			if (!r[1]) { return; }
			var row = el('div', 'p2m-erow');
			row.appendChild(el('span', '', r[0]));
			row.appendChild(el('b', '', r[1]));
			list.appendChild(row);
		});
		card.appendChild(list);
		/* Pied : plaquette + partage */
		var foot = el('div', 'p2m-efoot');
		var plaq = hero.querySelector('.p2-plaquette-btn');
		if (plaq) {
			var pl = el('button', 'p2m-elink', 'Télécharger la plaquette');
			pl.type = 'button';
			pl.addEventListener('click', function () { plaq.click(); });
			foot.appendChild(pl);
		}
		var share = document.querySelector('.p2-schoolhero-share');
		if (share) { share.classList.add('p2m-share-card'); foot.appendChild(share); }
		card.appendChild(foot);
		hero.insertAdjacentElement('afterend', card);
		/* Barre du bas : quand le bouton du haut sort de l'écran */
		if ('IntersectionObserver' in window) {
			new IntersectionObserver(function (en) {
				var e = en[0];
				document.body.classList.toggle('p2m-cbar-on', !e.isIntersecting && e.boundingClientRect.top < 0);
			}).observe(cta);
		} else {
			document.body.classList.add('p2m-cbar-on');
		}
	}

	function init() {
		domaines();
		triCourt();
		villes();
		comparateur();
		swipeFiltres();
		voirPlus('.clarte-blog-grid', '.clarte-bcard', 9, 'Voir plus d’articles');
		voirPlus('.clarte-ec-grid', '.clarte-ec-card', 12, 'Voir plus d’écoles');
		etab();
		ficheEpure();
		infosEcole();
		partageEcole();
		/* Le bouton Contacter est créé par un autre script : on l'attend un peu */
		var n = 0;
		(function wait() { if (!barreContact() && n++ < 20) { setTimeout(wait, 150); } })();
		mq.addEventListener ? mq.addEventListener('change', triCourt) : mq.addListener(triCourt);
	}
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
