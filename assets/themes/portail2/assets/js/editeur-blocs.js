/* ChoisirSaFormation — aperçu des blocs du site dans l'éditeur de pages (26/12/2026). */
(function (wp) {
	'use strict';
	if (!wp || !wp.blocks) { return; }
	var el = wp.element.createElement, SSR = wp.serverSideRender && (wp.serverSideRender.default || wp.serverSideRender);
	var T = {
		'accueil-metiers': 'Métiers (accueil)', 'accueil-articles': 'Articles (accueil)', 'selection': 'Sélection de formations', 'campus': 'Établissements à la une',
		'formulaire': 'Formulaire ou carte e-mail', 'domaines-grille': 'Grille des domaines', 'metiers-recherche': 'Recherche de métiers', 'chiffres': 'Chiffres clés',
		'blog': 'Liste des articles', 'domaines-liste': 'Liste des domaines', 'metiers-liste': 'Liste des métiers', 'formations': 'Moteur de formations', 'ecoles': 'Liste des écoles',
		'fiche-exemple': 'Exemple de fiche école', 'fiche-exemple-formation': 'Exemple de fiche formation'
	};
	(window.csfBlocs || []).forEach(function (nom) {
		if (wp.blocks.getBlockType(nom)) { return; }
		var court = nom.replace('portailsup/', ''), titre = T[court] || court;
		wp.blocks.registerBlockType(nom, {
			apiVersion: 3, title: 'ChoisirSaFormation : ' + titre, category: 'widgets', icon: 'layout',
			description: 'Contenu rempli tout seul par le site.',
			attributes: court === 'formulaire' ? { modele: { type: 'string', default: 'alerte' } } : {},
			supports: { html: false, className: false, customClassName: false },
			edit: function (p) {
				return el('div', wp.blockEditor.useBlockProps({ className: 'csf-ed-bloc' }), el(SSR, {
					block: nom, attributes: p.attributes,
					EmptyResponsePlaceholder: function () { return el('p', { className: 'csf-ed-note' }, titre + ' : masqué tant que le site est en mode Public.'); }
				}));
			},
			save: function () { return null; }
		});
	});
})(window.wp);
