/* Pages domaine : onglets fixes sous l'en-tête, onglet actif, boutons « Voir tout » (13/12/2026 ; onglet actif corrigé le 19/12/2026). */
(function () {
	var n = document.querySelector('.p2v-tabs');
	if (!n) { return; }

	// Position des onglets sous l'en-tête fixe.
	function t() {
		var b = 0;
		[document.querySelector('.p2-header'), document.querySelector('header')].forEach(function (h) {
			if (!h || b) { return; }
			var s = getComputedStyle(h);
			if (s.position === 'sticky' || s.position === 'fixed') { b = h.offsetHeight + (parseInt(s.top, 10) || 0); }
		});
		n.style.top = b + 'px';
		document.documentElement.style.setProperty('--p2v-off', (b + n.offsetHeight + 16) + 'px');
	}
	t();
	window.addEventListener('resize', t);

	var L = [].slice.call(n.querySelectorAll('a'));
	var S = L.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
	var lock = null, lockTimer = 0;

	function show(a) {
		L.forEach(function (x) { x.classList.toggle('on', x === a); if (x === a) { x.setAttribute('aria-current', 'true'); } else { x.removeAttribute('aria-current'); } });
		var o = n.querySelector('.p2v-w');
		if (o && a) { o.scrollLeft = Math.max(0, a.offsetLeft - 20); }
	}

	// Onglet actif au défilement : dernière section dont le haut a passé la ligne de lecture.
	function spy() {
		if (lock) { return; }
		var line = Math.max(n.getBoundingClientRect().bottom + 40, window.innerHeight * 0.3);
		var c = L[0];
		S.forEach(function (e, i) { if (e && e.getBoundingClientRect().top <= line) { c = L[i]; } });
		var doc = document.documentElement;
		if (window.innerHeight + window.pageYOffset >= doc.scrollHeight - 4) {
			for (var i = S.length - 1; i >= 0; i--) { if (S[i]) { c = L[i]; break; } }
		}
		show(c);
	}

	// Clic sur un onglet : il devient actif tout de suite et le reste pendant le défilement.
	L.forEach(function (a) {
		a.addEventListener('click', function () {
			lock = a;
			show(a);
			clearTimeout(lockTimer);
			lockTimer = setTimeout(function () { lock = null; }, 1200);
		});
	});
	window.addEventListener('scroll', function () {
		if (lock) { clearTimeout(lockTimer); lockTimer = setTimeout(function () { lock = null; }, 200); return; }
		spy();
	}, { passive: true });
	window.addEventListener('wheel', function () { lock = null; }, { passive: true });
	window.addEventListener('touchstart', function () { lock = null; }, { passive: true });

	// Arrivée directe avec une ancre (#formations…).
	if (location.hash) {
		for (var i = 0; i < L.length; i++) { if (L[i].getAttribute('href') === location.hash) { show(L[i]); break; } }
	} else { spy(); }

	document.querySelectorAll('[data-p2v-plus]').forEach(function (b) {
		b.addEventListener('click', function () {
			var e = document.getElementById(b.getAttribute('data-p2v-plus'));
			if (e) { e.classList.add('p2v-all'); }
			b.remove();
		});
	});
})();
