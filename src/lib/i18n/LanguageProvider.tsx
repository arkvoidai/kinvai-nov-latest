import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type LanguageCode = 'en' | 'de' | 'hi' | 'fr' | 'es' | 'ja';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'hi', shortLabel: 'हि', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'ja', shortLabel: '日', nativeName: '日本語', englishName: 'Japanese' },
];

const STORAGE_KEY = 'kinvai_language_v1';

const DICTIONARIES: Record<LanguageCode, Record<string, string>> = {
  en: {
    'nav.store': 'Catalog',
    'nav.collections': 'Editions',
    'nav.howItWorks': 'Process',
    'nav.saved': 'Saved',
    'nav.search': 'Search',
    'nav.signIn': 'Sign in',
    'nav.language': 'Language',
    'hero.eyebrow': 'Kinvai Digital Editions · By Arkvoid Inc.',
    'hero.titleLine1': 'Precision digital tools.',
    'hero.titleLine2': 'Engineered to ship faster.',
    'hero.subtitle':
      'Financial models, production blueprints, worldbuilding codices, and modular UI architectures — crafted once with industrial discipline so your team starts ahead.',
    'hero.ctaPrimary': 'Explore the Catalog',
    'hero.ctaSecondary': 'How licensing works',
    'hero.metric1Label': 'Digital Editions',
    'hero.metric2Label': 'Focused Disciplines',
    'hero.metric3Label': 'One-Time Licence',
    'hero.featuredTag': 'Featured Edition',
    'home.latestEyebrow': 'Curated Flagships',
    'home.latestTitle': 'Built for immediate deployment.',
    'home.latestSubtitle': 'Three cornerstone editions ready for instant download in native, unlocked formats.',
    'home.latestLink': 'View entire catalog',
    'home.collectionsEyebrow': 'Four Disciplines',
    'home.collectionsTitle': 'Organized by craft, not clutter.',
    'home.collectionsSubtitle': 'Each edition solves a complete workflow from first calculation to final launch.',
    'home.collectionsLink': 'All four editions',
    'home.libraryEyebrow': 'Complete Index',
    'home.libraryTitle': 'Browse the Kinvai archive.',
    'home.librarySubtitle': 'Filter by discipline, inspect native formats, and add straight to your bag.',
    'home.libraryAll': 'All Editions',
    'home.libraryViewAll': 'Browse all {count} digital editions',
    'home.standardEyebrow': 'The Kinvai Standard',
    'home.standardTitle': 'Crafted like instruments.',
    'home.standardTitleAccent': 'Never like throwaway templates.',
    'home.standardSubtitle':
      'Every edition is architected in-house by Arkvoid Inc. — transparent USD pricing, unlocked native source files, and instant private delivery.',
    'home.standardCtaPrimary': 'Open Full Catalog',
    'home.standardCtaSecondary': 'Read licence terms',
    'card.addToBag': 'Add to Bag',
    'card.inBag': 'In Bag',
    'card.inLibrary': 'In Library',
    'card.details': 'Inspect',
    'search.placeholder': 'Search workbooks, blueprints, atlases, Figma systems…',
    'search.kicker': 'Archive Search',
    'search.titleDefault': 'Find the exact system.',
    'search.titleResults': 'Results for “{query}”',
    'search.subtitle':
      'Search across all 20 Kinvai editions by discipline, file format (XLSX, Notion, Figma, PDF), or workflow.',
    'search.tryLabel': 'Popular queries',
    'search.recentLabel': 'Recent searches',
    'search.clear': 'Clear',
    'search.browseEditions': 'Browse by edition',
    'search.viewAll': 'Open full search page',
    'search.viewAllFor': 'View all matches for “{query}”',
    'search.noMatchesTitle': 'No exact matches found.',
    'search.noMatchesDesc': 'Try a shorter keyword, switch format, or explore one of our four disciplines below.',
    'search.exploreCatalog': 'Explore Catalog',
    'search.clearSearch': 'Reset Search',
    'shop.title': 'Catalog.',
    'shop.titleAccent': 'Every system, ready today.',
    'shop.subtitle':
      'Commercial spreadsheets, film production blueprints, fiction atlases, and Figma architectures — priced transparently in USD with instant download.',
    'footer.releaseNotes': 'Edition Dispatches',
    'footer.releaseHeading': 'Know when a new edition launches.',
    'footer.releaseSub': 'New releases and major version upgrades only. Zero noise.',
    'footer.commerceNote': 'USD pricing · Server-verified checkout via Razorpay & PayPal · Instant private downloads.',
  },
  de: {
    'nav.store': 'Katalog',
    'nav.collections': 'Editionen',
    'nav.howItWorks': 'Ablauf',
    'nav.saved': 'Gemerkt',
    'nav.search': 'Suche',
    'nav.signIn': 'Anmelden',
    'nav.language': 'Sprache',
    'hero.eyebrow': 'Kinvai Digitale Editionen · Von Arkvoid Inc.',
    'hero.titleLine1': 'Präzise digitale Werkzeuge.',
    'hero.titleLine2': 'Gebaut für schnelle Ergebnisse.',
    'hero.subtitle':
      'Finanzmodelle, Produktions-Blueprints, Weltenbau-Atlanten und modulare UI-Systeme — mit industrieller Präzision entwickelt für den sofortigen Einsatz.',
    'hero.ctaPrimary': 'Katalog entdecken',
    'hero.ctaSecondary': 'So funktioniert die Lizenz',
    'hero.metric1Label': 'Digitale Editionen',
    'hero.metric2Label': 'Fokussierte Bereiche',
    'hero.metric3Label': 'Einmalige Lizenz',
    'hero.featuredTag': 'Ausgewählte Edition',
    'home.latestEyebrow': 'Kuratierte Highlights',
    'home.latestTitle': 'Sofort einsatzbereit.',
    'home.latestSubtitle': 'Drei zentrale Editionen zum direkten Download in offenen, nativen Dateiformaten.',
    'home.latestLink': 'Gesamten Katalog ansehen',
    'home.collectionsEyebrow': 'Vier Disziplinen',
    'home.collectionsTitle': 'Nach Handwerk geordnet.',
    'home.collectionsSubtitle': 'Jede Edition deckt einen kompletten Arbeitsablauf ab — von der Kalkulation bis zum Launch.',
    'home.collectionsLink': 'Alle vier Editionen',
    'home.libraryEyebrow': 'Gesamtverzeichnis',
    'home.libraryTitle': 'Das Kinvai-Archiv durchsuchen.',
    'home.librarySubtitle': 'Nach Bereich filtern, Formate prüfen und direkt in die Tasche legen.',
    'home.libraryAll': 'Alle Editionen',
    'home.libraryViewAll': 'Alle {count} digitalen Editionen ansehen',
    'home.standardEyebrow': 'Der Kinvai-Standard',
    'home.standardTitle': 'Gebaut wie Instrumente.',
    'home.standardTitleAccent': 'Nicht wie Wegwerf-Vorlagen.',
    'home.standardSubtitle':
      'Jede Edition entsteht intern bei Arkvoid Inc. — klare USD-Preise, offene Quelldateien und sofortiger privater Download.',
    'home.standardCtaPrimary': 'Vollständigen Katalog öffnen',
    'home.standardCtaSecondary': 'Lizenzbedingungen lesen',
    'card.addToBag': 'In die Tasche',
    'card.inBag': 'In der Tasche',
    'card.inLibrary': 'In Bibliothek',
    'card.details': 'Details',
    'search.placeholder': 'Tabellen, Blueprints, Atlanten, Figma-Systeme suchen…',
    'search.kicker': 'Archivsuche',
    'search.titleDefault': 'Das passende System finden.',
    'search.titleResults': 'Ergebnisse für „{query}“',
    'search.subtitle':
      'Durchsuche alle 20 Kinvai-Editionen nach Disziplin, Dateiformat (XLSX, Notion, Figma, PDF) oder Workflow.',
    'search.tryLabel': 'Beliebte Suchen',
    'search.recentLabel': 'Letzte Suchen',
    'search.clear': 'Löschen',
    'search.browseEditions': 'Nach Edition stöbern',
    'search.viewAll': 'Vollständige Suche öffnen',
    'search.viewAllFor': 'Alle Treffer für „{query}“ ansehen',
    'search.noMatchesTitle': 'Keine genauen Treffer.',
    'search.noMatchesDesc': 'Versuche ein kürzeres Stichwort oder wähle eine unserer vier Editionen.',
    'search.exploreCatalog': 'Katalog öffnen',
    'search.clearSearch': 'Suche zurücksetzen',
    'shop.title': 'Katalog.',
    'shop.titleAccent': 'Jedes System sofort verfügbar.',
    'shop.subtitle':
      'Handels-Arbeitsmappen, Produktions-Blueprints, Weltenbau-Atlanten und Figma-Systeme — transparent in USD mit sofortigem Download.',
    'footer.releaseNotes': 'Release-Updates',
    'footer.releaseHeading': 'Erfahre, wenn eine neue Edition erscheint.',
    'footer.releaseSub': 'Nur neue Veröffentlichungen und Updates. Kein Spam.',
    'footer.commerceNote': 'Preise in USD · Serverseitig geprüfter Checkout via Razorpay & PayPal · Sofortiger Download.',
  },
  hi: {
    'nav.store': 'कैटलॉग',
    'nav.collections': 'संग्रह',
    'nav.howItWorks': 'प्रक्रिया',
    'nav.saved': 'सहेजे गए',
    'nav.search': 'खोजें',
    'nav.signIn': 'साइन इन',
    'nav.language': 'भाषा',
    'hero.eyebrow': 'Kinvai डिजिटल संस्करण · Arkvoid Inc. द्वारा',
    'hero.titleLine1': 'सटीक डिजिटल सिस्टम।',
    'hero.titleLine2': 'तेज़ शुरुआत के लिए निर्मित।',
    'hero.subtitle':
      'कॉमर्स वर्कबुक, प्रोडक्शन ब्लूप्रिंट, वर्ल्डबिल्डिंग एटलस और मॉड्यूलर UI सिस्टम — औद्योगिक गुणवत्ता के साथ बनाए गए ताकि आपका काम सीधे अगले स्तर से शुरू हो।',
    'hero.ctaPrimary': 'कैटलॉग देखें',
    'hero.ctaSecondary': 'लाइसेंस कैसे काम करता है',
    'hero.metric1Label': 'डिजिटल उत्पाद',
    'hero.metric2Label': 'विशेष श्रेणियाँ',
    'hero.metric3Label': 'एकमुश्त लाइसेंस',
    'hero.featuredTag': 'प्रमुख संस्करण',
    'home.latestEyebrow': 'चुनिंदा प्रमुख सिस्टम',
    'home.latestTitle': 'तुरंत उपयोग के लिए तैयार।',
    'home.latestSubtitle': 'तीन प्रमुख डिजिटल उत्पाद — तुरंत डाउनलोड और पूर्ण संपादन योग्य फ़ाइलों के साथ।',
    'home.latestLink': 'पूरा कैटलॉग देखें',
    'home.collectionsEyebrow': 'चार विशेष श्रेणियाँ',
    'home.collectionsTitle': 'सटीक कार्यप्रणाली के अनुसार।',
    'home.collectionsSubtitle': 'हर संग्रह शुरुआती योजना से अंतिम लॉन्च तक पूरे कार्य को व्यवस्थित करता है।',
    'home.collectionsLink': 'सभी चार संग्रह',
    'home.libraryEyebrow': 'संपूर्ण संग्रह',
    'home.libraryTitle': 'Kinvai लाइब्रेरी ब्राउज़ करें।',
    'home.librarySubtitle': 'श्रेणी चुनें, फ़ाइल फ़ॉर्मेट देखें और सीधे बैग में जोड़ें।',
    'home.libraryAll': 'सभी उत्पाद',
    'home.libraryViewAll': 'सभी {count} डिजिटल सिस्टम देखें',
    'home.standardEyebrow': 'Kinvai मानक',
    'home.standardTitle': 'पेशेवर उपकरणों की तरह निर्मित।',
    'home.standardTitleAccent': 'साधारण टेम्पलेट नहीं।',
    'home.standardSubtitle':
      'Arkvoid Inc. द्वारा निर्मित प्रत्येक सिस्टम — पारदर्शी USD मूल्य, अनलॉक नेटिव फ़ाइलें और तुरंत सुरक्षित डाउनलोड।',
    'home.standardCtaPrimary': 'पूरा कैटलॉग खोलें',
    'home.standardCtaSecondary': 'लाइसेंस शर्तें पढ़ें',
    'card.addToBag': 'बैग में जोड़ें',
    'card.inBag': 'बैग में है',
    'card.inLibrary': 'लाइब्रेरी में',
    'card.details': 'विवरण',
    'search.placeholder': 'वर्कबुक, ब्लूप्रिंट, एटलस या Figma किट खोजें…',
    'search.kicker': 'आर्काइव खोज',
    'search.titleDefault': 'सटीक डिजिटल सिस्टम खोजें।',
    'search.titleResults': '“{query}” के लिए परिणाम',
    'search.subtitle':
      'सभी 20 Kinvai उत्पादों को श्रेणी, फ़ाइल फ़ॉर्मेट (XLSX, Notion, Figma, PDF) या कार्य के अनुसार खोजें।',
    'search.tryLabel': 'लोकप्रिय खोज',
    'search.recentLabel': 'हाल की खोजें',
    'search.clear': 'साफ़ करें',
    'search.browseEditions': 'संग्रह के अनुसार देखें',
    'search.viewAll': 'पूर्ण खोज पृष्ठ खोलें',
    'search.viewAllFor': '“{query}” के सभी परिणाम देखें',
    'search.noMatchesTitle': 'कोई सटीक परिणाम नहीं मिला।',
    'search.noMatchesDesc': 'छोटा शब्द आज़माएँ या नीचे दिए गए चार संग्रहों में से एक चुनें।',
    'search.exploreCatalog': 'कैटलॉग देखें',
    'search.clearSearch': 'खोज रीसेट करें',
    'shop.title': 'कैटलॉग।',
    'shop.titleAccent': 'हर सिस्टम तुरंत उपलब्ध।',
    'shop.subtitle':
      'स्प्रेडशीट, प्रोडक्शन ब्लूप्रिंट, वर्ल्डबिल्डिंग एटलस और Figma किट — पारदर्शी USD मूल्य और तुरंत डाउनलोड।',
    'footer.releaseNotes': 'नए अपडेट',
    'footer.releaseHeading': 'नए संस्करण लॉन्च होते ही जानें।',
    'footer.releaseSub': 'केवल नए रिलीज़ और मुख्य अपडेट। कोई स्पैम नहीं।',
    'footer.commerceNote': 'USD में मूल्य · Razorpay व PayPal से सुरक्षित चेकआउट · तुरंत निजी डाउनलोड।',
  },
  fr: {
    'nav.store': 'Catalogue',
    'nav.collections': 'Éditions',
    'nav.howItWorks': 'Méthode',
    'nav.saved': 'Favoris',
    'nav.search': 'Recherche',
    'nav.signIn': 'Connexion',
    'nav.language': 'Langue',
    'hero.eyebrow': 'Éditions Numériques Kinvai · Par Arkvoid Inc.',
    'hero.titleLine1': 'Outils numériques de précision.',
    'hero.titleLine2': 'Conçus pour livrer plus vite.',
    'hero.subtitle':
      'Modèles financiers, plans de production, atlas narratifs et architectures UI — façonnés avec rigueur industrielle pour démarrer avec une longueur d’avance.',
    'hero.ctaPrimary': 'Explorer le catalogue',
    'hero.ctaSecondary': 'Comprendre la licence',
    'hero.metric1Label': 'Éditions numériques',
    'hero.metric2Label': 'Disciplines clés',
    'hero.metric3Label': 'Licence unique',
    'hero.featuredTag': 'Édition phare',
    'home.latestEyebrow': 'Sélection phare',
    'home.latestTitle': 'Prêts pour un déploiement immédiat.',
    'home.latestSubtitle': 'Trois éditions majeures en téléchargement instantané et formats natifs ouverts.',
    'home.latestLink': 'Voir tout le catalogue',
    'home.collectionsEyebrow': 'Quatre disciplines',
    'home.collectionsTitle': 'Classés par métier, sans superflu.',
    'home.collectionsSubtitle': 'Chaque édition structure un flux complet, du premier calcul jusqu’au lancement.',
    'home.collectionsLink': 'Les quatre éditions',
    'home.libraryEyebrow': 'Index complet',
    'home.libraryTitle': 'Parcourir les archives Kinvai.',
    'home.librarySubtitle': 'Filtrez par discipline, inspectez les formats natifs et ajoutez au panier.',
    'home.libraryAll': 'Toutes les éditions',
    'home.libraryViewAll': 'Explorer les {count} éditions numériques',
    'home.standardEyebrow': 'Le standard Kinvai',
    'home.standardTitle': 'Façonnés comme des instruments.',
    'home.standardTitleAccent': 'Jamais comme de simples modèles.',
    'home.standardSubtitle':
      'Chaque édition est conçue en interne par Arkvoid Inc. — tarifs USD transparents, fichiers sources ouverts et livraison privée instantanée.',
    'home.standardCtaPrimary': 'Ouvrir le catalogue complet',
    'home.standardCtaSecondary': 'Lire la licence',
    'card.addToBag': 'Ajouter',
    'card.inBag': 'Dans le panier',
    'card.inLibrary': 'Bibliothèque',
    'card.details': 'Voir',
    'search.placeholder': 'Rechercher classeurs, plans, atlas, kits Figma…',
    'search.kicker': 'Recherche d’archive',
    'search.titleDefault': 'Trouvez le système exact.',
    'search.titleResults': 'Résultats pour « {query} »',
    'search.subtitle':
      'Parcourez les 20 éditions Kinvai par discipline, format de fichier (XLSX, Notion, Figma, PDF) ou usage.',
    'search.tryLabel': 'Recherches populaires',
    'search.recentLabel': 'Recherches récentes',
    'search.clear': 'Effacer',
    'search.browseEditions': 'Parcourir par édition',
    'search.viewAll': 'Ouvrir la page recherche',
    'search.viewAllFor': 'Voir tous les résultats pour « {query} »',
    'search.noMatchesTitle': 'Aucun résultat exact.',
    'search.noMatchesDesc': 'Essayez un mot-clé plus court ou parcourez l’une de nos quatre disciplines.',
    'search.exploreCatalog': 'Explorer le catalogue',
    'search.clearSearch': 'Réinitialiser',
    'shop.title': 'Catalogue.',
    'shop.titleAccent': 'Chaque système prêt aujourd’hui.',
    'shop.subtitle':
      'Classeurs commerciaux, plans de production, atlas narratifs et kits Figma — tarifés en USD avec téléchargement immédiat.',
    'footer.releaseNotes': 'Journal des sorties',
    'footer.releaseHeading': 'Soyez averti des nouvelles éditions.',
    'footer.releaseSub': 'Uniquement les nouvelles sorties et mises à jour majeures.',
    'footer.commerceNote': 'Prix en USD · Paiement vérifié via Razorpay & PayPal · Téléchargements privés instantanés.',
  },
  es: {
    'nav.store': 'Catálogo',
    'nav.collections': 'Ediciones',
    'nav.howItWorks': 'Proceso',
    'nav.saved': 'Guardados',
    'nav.search': 'Buscar',
    'nav.signIn': 'Acceder',
    'nav.language': 'Idioma',
    'hero.eyebrow': 'Ediciones Digitales Kinvai · Por Arkvoid Inc.',
    'hero.titleLine1': 'Herramientas digitales de precisión.',
    'hero.titleLine2': 'Diseñadas para lanzar antes.',
    'hero.subtitle':
      'Modelos financieros, planos de producción, atlas narrativos y sistemas UI modulares — creados con rigor industrial para que tu proyecto empiece con ventaja.',
    'hero.ctaPrimary': 'Explorar el catálogo',
    'hero.ctaSecondary': 'Cómo funciona la licencia',
    'hero.metric1Label': 'Ediciones digitales',
    'hero.metric2Label': 'Disciplinas clave',
    'hero.metric3Label': 'Licencia única',
    'hero.featuredTag': 'Edición destacada',
    'home.latestEyebrow': 'Ediciones principales',
    'home.latestTitle': 'Listas para implementar hoy.',
    'home.latestSubtitle': 'Tres ediciones esenciales con descarga inmediata y archivos nativos editables.',
    'home.latestLink': 'Ver todo el catálogo',
    'home.collectionsEyebrow': 'Cuatro disciplinas',
    'home.collectionsTitle': 'Ordenado por oficio, sin ruido.',
    'home.collectionsSubtitle': 'Cada edición resuelve un flujo completo, desde el primer cálculo hasta el lanzamiento.',
    'home.collectionsLink': 'Las cuatro ediciones',
    'home.libraryEyebrow': 'Índice completo',
    'home.libraryTitle': 'Explora el archivo Kinvai.',
    'home.librarySubtitle': 'Filtra por disciplina, revisa los formatos nativos y añade a tu bolsa.',
    'home.libraryAll': 'Todas las ediciones',
    'home.libraryViewAll': 'Ver las {count} ediciones digitales',
    'home.standardEyebrow': 'El estándar Kinvai',
    'home.standardTitle': 'Hechos como instrumentos.',
    'home.standardTitleAccent': 'Nunca como plantillas desechables.',
    'home.standardSubtitle':
      'Cada edición es creada internamente por Arkvoid Inc. — precios claros en USD, archivos nativos sin bloqueos y entrega privada instantánea.',
    'home.standardCtaPrimary': 'Abrir catálogo completo',
    'home.standardCtaSecondary': 'Leer licencia',
    'card.addToBag': 'Añadir',
    'card.inBag': 'En la bolsa',
    'card.inLibrary': 'En biblioteca',
    'card.details': 'Detalles',
    'search.placeholder': 'Buscar hojas, planos, atlas, sistemas Figma…',
    'search.kicker': 'Búsqueda de archivo',
    'search.titleDefault': 'Encuentra el sistema exacto.',
    'search.titleResults': 'Resultados para “{query}”',
    'search.subtitle':
      'Busca en las 20 ediciones Kinvai por disciplina, formato de archivo (XLSX, Notion, Figma, PDF) o flujo de trabajo.',
    'search.tryLabel': 'Búsquedas frecuentes',
    'search.recentLabel': 'Búsquedas recientes',
    'search.clear': 'Limpiar',
    'search.browseEditions': 'Explorar por edición',
    'search.viewAll': 'Abrir búsqueda completa',
    'search.viewAllFor': 'Ver todos los resultados para “{query}”',
    'search.noMatchesTitle': 'Sin coincidencias exactas.',
    'search.noMatchesDesc': 'Prueba con una palabra más corta o explora una de nuestras cuatro disciplinas.',
    'search.exploreCatalog': 'Explorar catálogo',
    'search.clearSearch': 'Restablecer',
    'shop.title': 'Catálogo.',
    'shop.titleAccent': 'Cada sistema listo hoy.',
    'shop.subtitle':
      'Hojas comerciales, planos de producción, atlas narrativos y kits Figma — precios transparentes en USD con descarga instantánea.',
    'footer.releaseNotes': 'Notas de lanzamiento',
    'footer.releaseHeading': 'Entérate cuando salga una nueva edición.',
    'footer.releaseSub': 'Solo lanzamientos nuevos y actualizaciones importantes.',
    'footer.commerceNote': 'Precios en USD · Pago verificado con Razorpay y PayPal · Descargas privadas inmediatas.',
  },
  ja: {
    'nav.store': 'カタログ',
    'nav.collections': 'エディション',
    'nav.howItWorks': '仕組み',
    'nav.saved': '保存済み',
    'nav.search': '検索',
    'nav.signIn': 'サインイン',
    'nav.language': '言語',
    'hero.eyebrow': 'Kinvai デジタルエディション · Arkvoid Inc.',
    'hero.titleLine1': '精密なデジタルツール。',
    'hero.titleLine2': '最初から一歩先へ。',
    'hero.subtitle':
      '収益モデル、制作ブループリント、世界観アトラス、モジュラーUIシステム — 工業デザイン水準の設計で、プロジェクトを最短で完成へ導きます。',
    'hero.ctaPrimary': 'カタログを見る',
    'hero.ctaSecondary': 'ライセンスの仕組み',
    'hero.metric1Label': 'デジタル製品',
    'hero.metric2Label': '専門分野',
    'hero.metric3Label': '買い切りライセンス',
    'hero.featuredTag': '注目エディション',
    'home.latestEyebrow': '主要フラッグシップ',
    'home.latestTitle': '今すぐ実務に導入可能。',
    'home.latestSubtitle': '編集可能なネイティブ形式で即座にダウンロードできる3つの代表作。',
    'home.latestLink': '全カタログを見る',
    'home.collectionsEyebrow': '4つの専門領域',
    'home.collectionsTitle': '迷わず選べる体系設計。',
    'home.collectionsSubtitle': '初期設計から公開まで、現場の工程を丸ごと整理する4つのコレクション。',
    'home.collectionsLink': '4つの領域を見る',
    'home.libraryEyebrow': '全インデックス',
    'home.libraryTitle': 'Kinvai アーカイブを探索。',
    'home.librarySubtitle': '分野別に絞り込み、対応フォーマットを確認してそのままバッグへ追加できます。',
    'home.libraryAll': 'すべて',
    'home.libraryViewAll': '全 {count} 件のデジタル製品を見る',
    'home.standardEyebrow': 'Kinvai スタンダード',
    'home.standardTitle': '精密機器のような完成度。',
    'home.standardTitleAccent': '使い捨てテンプレートではない。',
    'home.standardSubtitle':
      'すべての製品は Arkvoid Inc. が自社設計。明確なUSD価格、制限なしのソースファイル、安全な即時ダウンロードを提供します。',
    'home.standardCtaPrimary': '全カタログを開く',
    'home.standardCtaSecondary': 'ライセンス規約を読む',
    'card.addToBag': 'バッグに追加',
    'card.inBag': 'バッグ内',
    'card.inLibrary': '購入済み',
    'card.details': '詳細',
    'search.placeholder': 'スプレッドシート、設計図、アトラス、Figmaを検索…',
    'search.kicker': 'アーカイブ検索',
    'search.titleDefault': '最適なシステムを探す。',
    'search.titleResults': '「{query}」の検索結果',
    'search.subtitle':
      '全20種類の Kinvai 製品を分野、形式（XLSX・Notion・Figma・PDF）、用途から瞬時に検索できます。',
    'search.tryLabel': '人気のキーワード',
    'search.recentLabel': '最近の検索',
    'search.clear': 'クリア',
    'search.browseEditions': '分野から探す',
    'search.viewAll': '検索ページを開く',
    'search.viewAllFor': '「{query}」の結果をすべて見る',
    'search.noMatchesTitle': '一致する製品が見つかりませんでした。',
    'search.noMatchesDesc': '短いキーワードでお試しいただくか、4つの専門分野からご覧ください。',
    'search.exploreCatalog': 'カタログを見る',
    'search.clearSearch': '検索をリセット',
    'shop.title': 'カタログ。',
    'shop.titleAccent': 'すべてのシステムを今すぐ。',
    'shop.subtitle':
      'コマース設計、映像制作ブループリント、創作アトラス、Figma UIキット — 明快なUSD価格で即時ダウンロード可能。',
    'footer.releaseNotes': 'リリース通知',
    'footer.releaseHeading': '新作エディションの公開をお知らせ。',
    'footer.releaseSub': '新製品と大型アップデートのみお届けします。',
    'footer.commerceNote': 'USD表示 · Razorpay・PayPalによる安全なサーバー検証決済 · 即時プライベート配信。',
  },
};

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  currentLanguage: LanguageOption;
  languages: LanguageOption[];
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  currentLanguage: SUPPORTED_LANGUAGES[0],
  languages: SUPPORTED_LANGUAGES,
  t: (key) => DICTIONARIES.en[key] ?? key,
});

function readInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && saved in DICTIONARIES) return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(readInitialLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentLanguage = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0],
    [lang]
  );

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let raw = DICTIONARIES[lang]?.[key] ?? DICTIONARIES.en[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          raw = raw.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      return raw;
    },
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, currentLanguage, languages: SUPPORTED_LANGUAGES, t }),
    [lang, setLang, currentLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
