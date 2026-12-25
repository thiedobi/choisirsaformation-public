/* Page Domaines d'études : onglets « Par domaine / De A à Z » et domaines repliés sur mobile (12/12/2026). */
(function () {
	function init() {
		var tabs = document.querySelectorAll('.az-tabs button');
		var vues = document.querySelectorAll('.az-vue');
		tabs.forEach(function (b) {
			b.addEventListener('click', function () {
				tabs.forEach(function (t) { var on = t === b; t.classList.toggle('on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
				vues.forEach(function (v) { v.hidden = v.getAttribute('data-vue') !== b.getAttribute('data-vue'); });
			});
		});
		if (window.matchMedia('(max-width: 700px)').matches) {
			document.querySelectorAll('.p2d-dom').forEach(function (d) { if (!d.hasAttribute('data-first')) { d.removeAttribute('open'); } });
		}
	}
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
})();
