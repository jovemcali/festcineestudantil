// === TRADUÇÕES QUE FALTAVAM ===
// Textos fixos em português (HTML, rótulos de acessibilidade e textos montados pelo código) que não
// passavam pelo dicionário I18N. Ao trocar o idioma, cada texto (e os atributos aria-label, title,
// alt e placeholder) é procurado nesta tabela, inteiro ou por partes separadas por " · " e " — ";
// textos com números e datas usam as regras de XL_RULES. O português original fica guardado para voltar.
// Um observador traduz também o que o site cria depois (programação, acervo, mapa).
// Ordem das traduções: [en, it, es, fr, de]. Nomes próprios, escolas e títulos de filmes não entram.
const XL_LANGS = ["en", "it", "es", "fr", "de"];
Object.assign(I18N.pt, {mapBack: "Voltar", mapDistrictSingular: "Distrito", mapBarDistricts: "distritos", mapCityButton: "Município", mapCityOverview: "Voltar à visão do município", mapFindSchool: "Buscar escola", mapFeaturedFilm: "Curta em destaque", mapSchoolFilms: "Filmes da escola", mapViewFilms: "Ver filmes", mapBarNone: "nenhuma escola com este filtro", mapPrevSchool: "Escola anterior", mapNextSchool: "Próxima escola", mapCloseSchool: "Fechar escola", mapSameBuilding: "mesmo prédio", mapTouchHint: "1 dedo rola a página · 2 dedos movem e dão zoom", mapTouchFullHint: "Arraste com 1 dedo. Use a pinça para dar zoom.", mapEnterFull: "Explorar em tela cheia", mapExitFull: "Sair da tela cheia", mapBackToMap: "↑ Voltar ao mapa", mapPrevDistrict: "Distrito anterior", mapNextDistrict: "Próximo distrito", mapFocusCity: "Município · 6 distritos", mapFocusDistrict: "Distrito em foco", mapFocusHover: "Clique para abrir", mapFocusSede: "Sede", mapFocusSedeSub: "Centro e bairros", mapFocusBack: "← Todo o município", mapClusterOpen: "clique para abrir"});
Object.assign(I18N.en, {mapBack: "Back", mapDistrictSingular: "District", mapBarDistricts: "districts", mapCityButton: "Municipality", mapCityOverview: "Return to the municipality map", mapFindSchool: "Find a school", mapFeaturedFilm: "Featured short", mapSchoolFilms: "School films", mapViewFilms: "View films", mapBarNone: "no schools with this filter", mapPrevSchool: "Previous school", mapNextSchool: "Next school", mapCloseSchool: "Close school", mapSameBuilding: "same building", mapTouchHint: "One finger scrolls · Two move or zoom", mapTouchFullHint: "Drag with one finger. Pinch to zoom.", mapEnterFull: "Explore full screen", mapExitFull: "Exit full screen", mapBackToMap: "↑ Back to the map", mapPrevDistrict: "Previous district", mapNextDistrict: "Next district", mapFocusCity: "Municipality · 6 districts", mapFocusDistrict: "District in focus", mapFocusHover: "Click to open", mapFocusSede: "Town center", mapFocusSedeSub: "Downtown and neighborhoods", mapFocusBack: "← Whole municipality", mapClusterOpen: "click to open"});
Object.assign(I18N.it, {mapBack: "Indietro", mapDistrictSingular: "Distretto", mapBarDistricts: "distretti", mapCityButton: "Comune", mapCityOverview: "Torna alla mappa del comune", mapFindSchool: "Cerca scuola", mapFeaturedFilm: "Corto in evidenza", mapSchoolFilms: "Film della scuola", mapViewFilms: "Vedi i film", mapBarNone: "nessuna scuola con questo filtro", mapPrevSchool: "Scuola precedente", mapNextSchool: "Scuola successiva", mapCloseSchool: "Chiudi scuola", mapSameBuilding: "stesso edificio", mapTouchHint: "Un dito scorre · Due spostano o zoomano", mapTouchFullHint: "Trascina con un dito. Usa due dita per lo zoom.", mapEnterFull: "Esplora a schermo intero", mapExitFull: "Esci da schermo intero", mapBackToMap: "↑ Torna alla mappa", mapPrevDistrict: "Distretto precedente", mapNextDistrict: "Distretto successivo", mapFocusCity: "Comune · 6 distretti", mapFocusDistrict: "Distretto in primo piano", mapFocusHover: "Clicca per aprire", mapFocusSede: "Capoluogo", mapFocusSedeSub: "Centro e quartieri", mapFocusBack: "← Tutto il comune", mapClusterOpen: "clicca per aprire"});
Object.assign(I18N.es, {mapBack: "Volver", mapDistrictSingular: "Distrito", mapBarDistricts: "distritos", mapCityButton: "Municipio", mapCityOverview: "Volver al mapa del municipio", mapFindSchool: "Buscar escuela", mapFeaturedFilm: "Corto destacado", mapSchoolFilms: "Películas de la escuela", mapViewFilms: "Ver películas", mapBarNone: "ninguna escuela con este filtro", mapPrevSchool: "Escuela anterior", mapNextSchool: "Siguiente escuela", mapCloseSchool: "Cerrar escuela", mapSameBuilding: "mismo edificio", mapTouchHint: "Un dedo desplaza · Dos mueven o amplían", mapTouchFullHint: "Arrastra con un dedo. Pellizca para hacer zoom.", mapEnterFull: "Explorar a pantalla completa", mapExitFull: "Salir de pantalla completa", mapBackToMap: "↑ Volver al mapa", mapPrevDistrict: "Distrito anterior", mapNextDistrict: "Distrito siguiente", mapFocusCity: "Municipio · 6 distritos", mapFocusDistrict: "Distrito en foco", mapFocusHover: "Haz clic para abrir", mapFocusSede: "Sede", mapFocusSedeSub: "Centro y barrios", mapFocusBack: "← Todo el municipio", mapClusterOpen: "haz clic para abrir"});
Object.assign(I18N.fr, {mapBack: "Retour", mapDistrictSingular: "District", mapBarDistricts: "districts", mapCityButton: "Commune", mapCityOverview: "Revenir à la carte de la commune", mapFindSchool: "Chercher une école", mapFeaturedFilm: "Court à découvrir", mapSchoolFilms: "Films de l’école", mapViewFilms: "Voir les films", mapBarNone: "aucune école avec ce filtre", mapPrevSchool: "École précédente", mapNextSchool: "École suivante", mapCloseSchool: "Fermer l’école", mapSameBuilding: "même bâtiment", mapTouchHint: "Un doigt défile · Deux déplacent ou zooment", mapTouchFullHint: "Glissez avec un doigt. Pincez pour zoomer.", mapEnterFull: "Explorer en plein écran", mapExitFull: "Quitter le plein écran", mapBackToMap: "↑ Retour à la carte", mapPrevDistrict: "District précédent", mapNextDistrict: "District suivant", mapFocusCity: "Commune · 6 districts", mapFocusDistrict: "District sélectionné", mapFocusHover: "Cliquez pour ouvrir", mapFocusSede: "Chef-lieu", mapFocusSedeSub: "Centre et quartiers", mapFocusBack: "← Toute la commune", mapClusterOpen: "cliquez pour ouvrir"});
Object.assign(I18N.de, {mapBack: "Zurück", mapDistrictSingular: "Bezirk", mapBarDistricts: "Bezirke", mapCityButton: "Gemeinde", mapCityOverview: "Zur Gemeindeübersicht zurück", mapFindSchool: "Schule suchen", mapFeaturedFilm: "Kurzfilm im Fokus", mapSchoolFilms: "Filme der Schule", mapViewFilms: "Filme ansehen", mapBarNone: "keine Schule mit diesem Filter", mapPrevSchool: "Vorherige Schule", mapNextSchool: "Nächste Schule", mapCloseSchool: "Schule schließen", mapSameBuilding: "gleiches Gebäude", mapTouchHint: "Ein Finger scrollt · Zwei verschieben oder zoomen", mapTouchFullHint: "Mit einem Finger ziehen. Mit zwei Fingern zoomen.", mapEnterFull: "Im Vollbild erkunden", mapExitFull: "Vollbild verlassen", mapBackToMap: "↑ Zurück zur Karte", mapPrevDistrict: "Vorheriger Distrikt", mapNextDistrict: "Nächster Distrikt", mapFocusCity: "Gemeinde · 6 Distrikte", mapFocusDistrict: "Distrikt im Fokus", mapFocusHover: "Zum Öffnen klicken", mapFocusSede: "Hauptort", mapFocusSedeSub: "Zentrum und Viertel", mapFocusBack: "← Ganze Gemeinde", mapClusterOpen: "zum Öffnen klicken"});

const XL = {
  // navegação e acessibilidade
  "Pular para o conteúdo": ["Skip to content", "Vai al contenuto", "Saltar al contenido", "Aller au contenu", "Zum Inhalt springen"],
  "Menu": ["Menu", "Menu", "Menú", "Menu", "Menü"],
  "Principal": ["Main", "Principale", "Principal", "Principal", "Hauptnavigation"],
  "Início do FestCine": ["FestCine home", "Home del FestCine", "Inicio de FestCine", "Accueil du FestCine", "FestCine-Startseite"],
  "Voltar ao início": ["Back to top", "Torna all'inizio", "Volver al inicio", "Retour en haut", "Nach oben"],
  "Público no CineShow durante a abertura do FestCine": ["Audience at CineShow during the FestCine opening", "Pubblico al CineShow durante l'apertura del FestCine", "Público en el CineShow durante la apertura del FestCine", "Public au CineShow lors de l'ouverture du FestCine", "Publikum im CineShow bei der Eröffnung des FestCine"],
  "Números do FestCine e de Barra do Piraí": ["FestCine and Barra do Piraí in numbers", "I numeri del FestCine e di Barra do Piraí", "Cifras del FestCine y de Barra do Piraí", "Le FestCine et Barra do Piraí en chiffres", "FestCine und Barra do Piraí in Zahlen"],
  // programação
  "Dias da programação": ["Schedule days", "Giorni del programma", "Días de la programación", "Jours du programme", "Programmtage"],
  "Salvar dia": ["Save day", "Salva il giorno", "Guardar día", "Enregistrer le jour", "Tag speichern"],
  "Salvar dia no calendário, baixar arquivo ICS": ["Save day to calendar, download ICS file", "Salva il giorno nel calendario, scarica il file ICS", "Guardar el día en el calendario, descargar archivo ICS", "Enregistrer le jour dans l'agenda, télécharger le fichier ICS", "Tag im Kalender speichern, ICS-Datei herunterladen"],
  "Arquivo .ics preparado. Abra-o no seu calendário para importar as atividades.": ["The .ics file is ready. Open it in your calendar to import the events.", "File .ics pronto. Aprilo nel tuo calendario per importare le attività.", "Archivo .ics listo. Ábrelo en tu calendario para importar las actividades.", "Fichier .ics prêt. Ouvrez-le dans votre agenda pour importer les activités.", "Die .ics-Datei ist bereit. Öffne sie in deinem Kalender, um die Termine zu importieren."],
  "Hoje": ["Today", "Oggi", "Hoy", "Aujourd'hui", "Heute"],
  "Sessão de curtas": ["Short film session", "Proiezione di cortometraggi", "Sesión de cortometrajes", "Séance de courts métrages", "Kurzfilmvorführung"],
  "Reexibição de curtas locais": ["Encore of local shorts", "Replica dei corti locali", "Reproyección de cortos locales", "Rediffusion des courts locaux", "Wiederholung der lokalen Kurzfilme"],
  "Reexibição da Mostra Competitiva Local": ["Encore of the Local Competition", "Replica della Rassegna Competitiva Locale", "Reproyección de la Muestra Competitiva Local", "Rediffusion de la Compétition locale", "Wiederholung des lokalen Wettbewerbs"],
  "Debate sobre audiovisual e educação": ["Debate on film and education", "Dibattito su audiovisivo ed educazione", "Debate sobre audiovisual y educación", "Débat sur l'audiovisuel et l'éducation", "Diskussion über Film und Bildung"],
  "Debate sobre audiovisual, educação e relações étnico-raciais": ["Debate on film, education and ethnic-racial relations", "Dibattito su audiovisivo, educazione e relazioni etnico-razziali", "Debate sobre audiovisual, educación y relaciones étnico-raciales", "Débat sur l'audiovisuel, l'éducation et les relations ethno-raciales", "Diskussion über Film, Bildung und ethnisch-rassische Beziehungen"],
  "O audiovisual, a educação e as relações étnico-raciais": ["Film, education and ethnic-racial relations", "L'audiovisivo, l'educazione e le relazioni etnico-razziali", "El audiovisual, la educación y las relaciones étnico-raciales", "L'audiovisuel, l'éducation et les relations ethno-raciales", "Film, Bildung und ethnisch-rassische Beziehungen"],
  "Encerramento e premiação": ["Closing and awards", "Chiusura e premiazione", "Clausura y premiación", "Clôture et remise des prix", "Abschluss und Preisverleihung"],
  "Cerimônia de encerramento e premiação": ["Closing and awards ceremony", "Cerimonia di chiusura e premiazione", "Ceremonia de clausura y premiación", "Cérémonie de clôture et remise des prix", "Abschluss- und Preisverleihung"],
  "Cerimônia de encerramento e premiação.": ["Closing and awards ceremony.", "Cerimonia di chiusura e premiazione.", "Ceremonia de clausura y premiación.", "Cérémonie de clôture et remise des prix.", "Abschluss- und Preisverleihung."],
  "Cerimônia de premiação": ["Awards ceremony", "Cerimonia di premiazione", "Ceremonia de premiación", "Cérémonie de remise des prix", "Preisverleihung"],
  "Cerimônia de premiação do FestCine em Ipiabas em 2025": ["FestCine awards ceremony in Ipiabas, 2025", "Cerimonia di premiazione del FestCine a Ipiabas nel 2025", "Ceremonia de premiación del FestCine en Ipiabas en 2025", "Cérémonie de remise des prix du FestCine à Ipiabas en 2025", "FestCine-Preisverleihung in Ipiabas 2025"],
  "Debate": ["Debate", "Dibattito", "Debate", "Débat", "Diskussion"],
  "Participantes": ["Participants", "Partecipanti", "Participantes", "Participants", "Teilnehmende"],
  "Mostra local": ["Local showcase", "Rassegna locale", "Muestra local", "Sélection locale", "Lokales Programm"],
  "Abrir no mapa": ["Open on map", "Apri sulla mappa", "Abrir en el mapa", "Ouvrir sur la carte", "Auf der Karte öffnen"],
  "Abrir local no mapa": ["Open venue on map", "Apri il luogo sulla mappa", "Abrir el lugar en el mapa", "Ouvrir le lieu sur la carte", "Ort auf der Karte öffnen"],
  "Canal da transmissão": ["Livestream channel", "Canale della diretta", "Canal de la transmisión", "Chaîne de diffusion", "Streaming-Kanal"],
  "Próxima sessão": ["Next session", "Prossima proiezione", "Próxima sesión", "Prochaine séance", "Nächste Vorführung"],
  "Ver programação": ["See schedule", "Vedi il programma", "Ver programación", "Voir le programme", "Programm ansehen"],
  "Inscrever um filme": ["Submit a film", "Iscrivi un film", "Inscribir una película", "Inscrire un film", "Film einreichen"],
  "Sessões das mostras Local, Nacional e Internacional.": ["Screenings of the Local, National and International showcases.", "Proiezioni delle rassegne Locale, Nazionale e Internazionale.", "Sesiones de las muestras Local, Nacional e Internacional.", "Séances des sélections locale, nationale et internationale.", "Vorführungen des lokalen, nationalen und internationalen Programms."],
  "Reexibições e debate na estação ferroviária do Centro.": ["Encore screenings and a debate at the downtown railway station.", "Repliche e dibattito nella stazione ferroviaria del Centro.", "Reproyecciones y debate en la estación de tren del Centro.", "Rediffusions et débat à la gare du centre-ville.", "Wiederholungen und Diskussion im Bahnhof im Zentrum."],
  "Locais do festival": ["Festival venues", "Luoghi del festival", "Lugares del festival", "Lieux du festival", "Festivalorte"],
  "Vencedor da Mostra Regional das Agulhas Negras": ["Winner of the Agulhas Negras Regional Showcase", "Vincitore della Rassegna Regionale delle Agulhas Negras", "Ganador de la Muestra Regional de Agulhas Negras", "Lauréat de la Sélection régionale des Agulhas Negras", "Gewinner des Regionalprogramms Agulhas Negras"],
  "Vencedor da Mostra das Agulhas Negras": ["Winner of the Agulhas Negras Showcase", "Vincitore della Rassegna delle Agulhas Negras", "Ganador de la Muestra de Agulhas Negras", "Lauréat de la Sélection des Agulhas Negras", "Gewinner des Programms Agulhas Negras"],
  // premiação e acervo
  "Ampliar": ["Enlarge", "Ingrandisci", "Ampliar", "Agrandir", "Vergrößern"],
  "Buscar no acervo": ["Search the archive", "Cerca nell'archivio", "Buscar en el archivo", "Rechercher dans les archives", "Im Archiv suchen"],
  "Visualização do acervo": ["Archive viewer", "Visualizzazione dell'archivio", "Visualización del archivo", "Affichage des archives", "Archivansicht"],
  "Ver edições mais recentes": ["See newer editions", "Vedi le edizioni più recenti", "Ver ediciones más recientes", "Voir les éditions plus récentes", "Neuere Ausgaben anzeigen"],
  "Ver edições mais antigas": ["See older editions", "Vedi le edizioni più vecchie", "Ver ediciones más antiguas", "Voir les éditions plus anciennes", "Ältere Ausgaben anzeigen"],
  "Cartazes das edições": ["Edition posters", "Locandine delle edizioni", "Carteles de las ediciones", "Affiches des éditions", "Plakate der Ausgaben"],
  "Rolar pelas edições": ["Scroll through editions", "Scorri le edizioni", "Desplazarse por las ediciones", "Faire défiler les éditions", "Durch die Ausgaben blättern"],
  "Filtrar filmes": ["Filter films", "Filtra i film", "Filtrar películas", "Filtrer les films", "Filme filtern"],
  "Título ou escola": ["Title or school", "Titolo o scuola", "Título o escuela", "Titre ou école", "Titel oder Schule"],
  "Edição": ["Edition", "Edizione", "Edición", "Édition", "Ausgabe"],
  "Todas": ["All", "Tutte", "Todas", "Toutes", "Alle"],
  "Todos": ["All", "Tutti", "Todos", "Tous", "Alle"],
  "Mostra": ["Showcase", "Rassegna", "Muestra", "Sélection", "Programm"],
  "Local": ["Local", "Locale", "Local", "Locale", "Lokal"],
  "Regional": ["Regional", "Regionale", "Regional", "Régionale", "Regional"],
  "Nacional": ["National", "Nazionale", "Nacional", "Nationale", "National"],
  "Internacional": ["International", "Internazionale", "Internacional", "Internationale", "International"],
  "Premiação": ["Awards", "Premi", "Premiación", "Prix", "Auszeichnungen"],
  "Primeiros lugares": ["First places", "Primi posti", "Primeros lugares", "Premières places", "Erste Plätze"],
  "Júri popular": ["Audience award", "Giuria popolare", "Jurado popular", "Prix du public", "Publikumspreis"],
  "Júri técnico": ["Jury award", "Giuria tecnica", "Jurado técnico", "Prix du jury", "Fachjury"],
  "Júri técnico local": ["Local jury award", "Giuria tecnica locale", "Jurado técnico local", "Prix du jury local", "Lokale Fachjury"],
  "Com vídeo": ["With video", "Con video", "Con video", "Avec vidéo", "Mit Video"],
  "Os filtros consideram as categorias confirmadas nas fontes do festival.": ["Filters use the categories confirmed in the festival's sources.", "I filtri considerano le categorie confermate dalle fonti del festival.", "Los filtros consideran las categorías confirmadas en las fuentes del festival.", "Les filtres tiennent compte des catégories confirmées par les sources du festival.", "Die Filter berücksichtigen die in den Festivalquellen bestätigten Kategorien."],
  "Limpar busca e filtros": ["Clear search and filters", "Cancella ricerca e filtri", "Limpiar búsqueda y filtros", "Effacer la recherche et les filtres", "Suche und Filter zurücksetzen"],
  "Nenhum filme encontrado com esses filtros.": ["No films match these filters.", "Nessun film trovato con questi filtri.", "No se encontraron películas con estos filtros.", "Aucun film ne correspond à ces filtres.", "Keine Filme für diese Filter gefunden."],
  "Fechar": ["Close", "Chiudi", "Cerrar", "Fermer", "Schließen"],
  "Anterior": ["Previous", "Precedente", "Anterior", "Précédent", "Zurück"],
  "Próxima": ["Next", "Successiva", "Siguiente", "Suivante", "Weiter"],
  "Ver ficha": ["See details", "Vedi la scheda", "Ver ficha", "Voir la fiche", "Details ansehen"],
  "Ver filmes da edição": ["See this edition's films", "Vedi i film dell'edizione", "Ver películas de la edición", "Voir les films de l'édition", "Filme der Ausgabe ansehen"],
  "Ver premiados no acervo": ["See winners in the archive", "Vedi i premiati nell'archivio", "Ver premiados en el archivo", "Voir les lauréats dans les archives", "Preisträger im Archiv ansehen"],
  "Ver premiação": ["See awards", "Vedi i premi", "Ver premiación", "Voir le palmarès", "Auszeichnungen ansehen"],
  "Resultado da premiação": ["Award results", "Risultati della premiazione", "Resultado de la premiación", "Palmarès", "Ergebnisse der Preisverleihung"],
  "Primeiros lugares da Mostra Competitiva Local.": ["First places in the Local Competition.", "Primi posti della Rassegna Competitiva Locale.", "Primeros lugares de la Muestra Competitiva Local.", "Premières places de la Compétition locale.", "Erste Plätze im lokalen Wettbewerb."],
  "Voltar aos premiados": ["Back to winners", "Torna ai premiati", "Volver a los premiados", "Retour aux lauréats", "Zurück zu den Preisträgern"],
  "Voltar aos materiais": ["Back to materials", "Torna ai materiali", "Volver a los materiales", "Retour aux documents", "Zurück zu den Materialien"],
  "Voltar à sessão": ["Back to the session", "Torna alla proiezione", "Volver a la sesión", "Retour à la séance", "Zurück zur Vorführung"],
  "Vídeo ainda indisponível no acervo.": ["Video not yet available in the archive.", "Video non ancora disponibile nell'archivio.", "Video aún no disponible en el archivo.", "Vidéo pas encore disponible dans les archives.", "Video im Archiv noch nicht verfügbar."],
  "Registro da mostra": ["Showcase record", "Documentazione della rassegna", "Registro de la muestra", "Archive de la sélection", "Aufzeichnung des Programms"],
  "vídeo indisponível": ["video unavailable", "video non disponibile", "video no disponible", "vidéo indisponible", "Video nicht verfügbar"],
  "Duração do vídeo": ["Video length", "Durata del video", "Duración del video", "Durée de la vidéo", "Videolänge"],
  "Assistir no YouTube": ["Watch on YouTube", "Guarda su YouTube", "Ver en YouTube", "Regarder sur YouTube", "Auf YouTube ansehen"],
  "Abrir no YouTube": ["Open on YouTube", "Apri su YouTube", "Abrir en YouTube", "Ouvrir sur YouTube", "Auf YouTube öffnen"],
  "Abrir no leitor original": ["Open in the original viewer", "Apri nel lettore originale", "Abrir en el lector original", "Ouvrir dans le lecteur d'origine", "Im Originalviewer öffnen"],
  "Abrir imagem no site oficial": ["Open image on the official website", "Apri l'immagine sul sito ufficiale", "Abrir imagen en el sitio oficial", "Ouvrir l'image sur le site officiel", "Bild auf der offiziellen Website öffnen"],
  "Página oficial da edição": ["Edition's official page", "Pagina ufficiale dell'edizione", "Página oficial de la edición", "Page officielle de l'édition", "Offizielle Seite der Ausgabe"],
  "Esta edição tem materiais disponíveis, como o cartaz e os registros do festival.": ["This edition has materials available, such as the poster and festival records.", "Questa edizione ha materiali disponibili, come la locandina e la documentazione del festival.", "Esta edición tiene materiales disponibles, como el cartel y los registros del festival.", "Cette édition propose des documents, comme l'affiche et les archives du festival.", "Für diese Ausgabe gibt es Materialien wie das Plakat und Aufzeichnungen des Festivals."],
  "Ver cartaz e fotos": ["See poster and photos", "Vedi locandina e foto", "Ver cartel y fotos", "Voir l'affiche et les photos", "Plakat und Fotos ansehen"],
  "Ver folheto": ["See leaflet", "Vedi il volantino", "Ver folleto", "Voir le dépliant", "Faltblatt ansehen"],
  "Ler catálogo": ["Read catalog", "Leggi il catalogo", "Leer catálogo", "Lire le catalogue", "Katalog lesen"],
  "Folhear catálogo": ["Browse catalog", "Sfoglia il catalogo", "Hojear catálogo", "Feuilleter le catalogue", "Katalog durchblättern"],
  "Catálogo oficial": ["Official catalog", "Catalogo ufficiale", "Catálogo oficial", "Catalogue officiel", "Offizieller Katalog"],
  "Folheto da mostra local": ["Local showcase leaflet", "Volantino della rassegna locale", "Folleto de la muestra local", "Dépliant de la sélection locale", "Faltblatt des lokalen Programms"],
  "Folheto e programação": ["Leaflet and schedule", "Volantino e programma", "Folleto y programación", "Dépliant et programme", "Faltblatt und Programm"],
  "Mostra local e programação": ["Local showcase and schedule", "Rassegna locale e programma", "Muestra local y programación", "Sélection locale et programme", "Lokales Programm und Ablauf"],
  "Programação da mostra": ["Showcase schedule", "Programma della rassegna", "Programación de la muestra", "Programme de la sélection", "Programm der Vorführungen"],
  "Programação da mostra local": ["Local showcase schedule", "Programma della rassegna locale", "Programación de la muestra local", "Programme de la sélection locale", "Programm des lokalen Wettbewerbs"],
  "Programação e catálogo histórico": ["Schedule and historical catalog", "Programma e catalogo storico", "Programación y catálogo histórico", "Programme et catalogue historique", "Programm und historischer Katalog"],
  "Prévia do catálogo e seleção nacional": ["Catalog preview and national selection", "Anteprima del catalogo e selezione nazionale", "Avance del catálogo y selección nacional", "Aperçu du catalogue et sélection nationale", "Katalogvorschau und nationale Auswahl"],
  "Publicação da Prefeitura": ["City Hall publication", "Pubblicazione del Comune", "Publicación de la Alcaldía", "Publication de la mairie", "Veröffentlichung der Stadtverwaltung"],
  "Publicação do catálogo histórico": ["Historical catalog publication", "Pubblicazione del catalogo storico", "Publicación del catálogo histórico", "Publication du catalogue historique", "Veröffentlichung des historischen Katalogs"],
  "Playlist no YouTube": ["YouTube playlist", "Playlist su YouTube", "Lista en YouTube", "Playlist YouTube", "YouTube-Playlist"],
  "Playlist da Mostra Regional Sul Fluminense": ["Sul Fluminense Regional Showcase playlist", "Playlist della Rassegna Regionale Sul Fluminense", "Lista de la Muestra Regional Sul Fluminense", "Playlist de la Sélection régionale Sul Fluminense", "Playlist des Regionalprogramms Sul Fluminense"],
  "Seleção anunciada na mostra nacional. Título não informado.": ["Selection announced at the national showcase. Title not given.", "Selezione annunciata nella rassegna nazionale. Titolo non indicato.", "Selección anunciada en la muestra nacional. Título no informado.", "Sélection annoncée lors de la sélection nationale. Titre non communiqué.", "Im nationalen Programm angekündigte Auswahl. Titel nicht angegeben."],
  "Filmes do festival": ["Festival films", "Film del festival", "Películas del festival", "Films du festival", "Filme des Festivals"],
  "Créditos do festival": ["Festival credits", "Crediti del festival", "Créditos del festival", "Crédits du festival", "Festival-Credits"],
  "Arte completa dos créditos": ["Full credits artwork", "Grafica completa dei crediti", "Arte completa de los créditos", "Visuel complet des crédits", "Vollständige Credits-Grafik"],
  "Deslize para ver a arte de ponta a ponta.": ["Swipe to see the whole artwork.", "Scorri per vedere tutta la grafica.", "Desliza para ver el arte de punta a punta.", "Faites glisser pour voir tout le visuel.", "Wische, um die ganze Grafik zu sehen."],
  "Consultar edições e filmes no site oficial": ["Browse editions and films on the official website", "Consulta edizioni e film sul sito ufficiale", "Consultar ediciones y películas en el sitio oficial", "Consulter éditions et films sur le site officiel", "Ausgaben und Filme auf der offiziellen Website ansehen"],
  "Melhor filme": ["Best film", "Miglior film", "Mejor película", "Meilleur film", "Bester Film"],
  "Melhor direção": ["Best direction", "Miglior regia", "Mejor dirección", "Meilleure réalisation", "Beste Regie"],
  "Melhor ator": ["Best actor", "Miglior attore", "Mejor actor", "Meilleur acteur", "Bester Darsteller"],
  "Melhor atriz": ["Best actress", "Miglior attrice", "Mejor actriz", "Meilleure actrice", "Beste Darstellerin"],
  "Melhor áudio": ["Best sound", "Miglior audio", "Mejor sonido", "Meilleur son", "Bester Ton"],
  "Melhor direção, roteiro e arte": ["Best direction, screenplay and art direction", "Miglior regia, sceneggiatura e scenografia", "Mejor dirección, guion y arte", "Meilleure réalisation, scénario et direction artistique", "Beste Regie, Drehbuch und Ausstattung"],
  // a cidade
  "Antiga estação ferroviária": ["Old railway station", "Vecchia stazione ferroviaria", "Antigua estación de tren", "Ancienne gare", "Alter Bahnhof"],
  "Fachada da antiga estação ferroviária de Barra do Piraí, com a inscrição Barra do Pirahy": ["Façade of Barra do Piraí's old railway station, with the inscription Barra do Pirahy", "Facciata della vecchia stazione ferroviaria di Barra do Piraí, con la scritta Barra do Pirahy", "Fachada de la antigua estación de tren de Barra do Piraí, con la inscripción Barra do Pirahy", "Façade de l'ancienne gare de Barra do Piraí, avec l'inscription Barra do Pirahy", "Fassade des alten Bahnhofs von Barra do Piraí mit der Inschrift Barra do Pirahy"],
  "Explorar o mapa": ["Explore the map", "Esplora la mappa", "Explorar el mapa", "Explorer la carte", "Karte erkunden"],
  "Conhecer a história": ["Discover the story", "Scopri la storia", "Conocer la historia", "Découvrir l'histoire", "Die Geschichte entdecken"],
  "Um polo para filmar na cidade": ["A hub for filming in the city", "Un polo per girare in città", "Un polo para filmar en la ciudad", "Un pôle pour tourner en ville", "Ein Zentrum für Dreharbeiten in der Stadt"],
  "Barra do Piraí cria o Polo Audiovisual para desenvolver o setor. A Film Commission aproxima produtoras e poder público e apoia a logística das filmagens.": ["Barra do Piraí creates the Audiovisual Hub to develop the sector. The Film Commission connects production companies with the local government and supports shooting logistics.", "Barra do Piraí crea il Polo Audiovisivo per sviluppare il settore. La Film Commission avvicina case di produzione e amministrazione pubblica e sostiene la logistica delle riprese.", "Barra do Piraí crea el Polo Audiovisual para desarrollar el sector. La Film Commission acerca a productoras y poder público y apoya la logística de los rodajes.", "Barra do Piraí crée le Pôle audiovisuel pour développer le secteur. La Film Commission rapproche sociétés de production et pouvoirs publics et soutient la logistique des tournages.", "Barra do Piraí gründet das Audiovisuelle Zentrum, um die Branche zu fördern. Die Film Commission bringt Produktionsfirmen und öffentliche Hand zusammen und unterstützt die Logistik der Dreharbeiten."],
  "Ler o histórico do Polo Audiovisual": ["Read the Audiovisual Hub's history", "Leggi la storia del Polo Audiovisivo", "Leer la historia del Polo Audiovisual", "Lire l'historique du Pôle audiovisuel", "Geschichte des Audiovisuellen Zentrums lesen"],
  "A escola chega à tela grande": ["School reaches the big screen", "La scuola arriva sul grande schermo", "La escuela llega a la gran pantalla", "L'école arrive sur grand écran", "Die Schule kommt auf die große Leinwand"],
  "O FestCine nasce do projeto Luz, Câmera, Educação!, que leva oficinas de realização audiovisual às escolas. Os estudantes passam da ideia à produção de um curta.": ["FestCine grows out of the Luz, Câmera, Educação! project, which brings filmmaking workshops to schools. Students go from the idea to producing a short film.", "Il FestCine nasce dal progetto Luz, Câmera, Educação!, che porta laboratori di realizzazione audiovisiva nelle scuole. Gli studenti passano dall'idea alla produzione di un cortometraggio.", "El FestCine nace del proyecto Luz, Câmera, Educação!, que lleva talleres de realización audiovisual a las escuelas. Los estudiantes pasan de la idea a la producción de un cortometraje.", "Le FestCine naît du projet Luz, Câmera, Educação!, qui propose des ateliers de réalisation audiovisuelle dans les écoles. Les élèves passent de l'idée à la production d'un court métrage.", "Das FestCine entsteht aus dem Projekt Luz, Câmera, Educação!, das Filmworkshops an Schulen bringt. Die Schülerinnen und Schüler gehen von der Idee bis zur Produktion eines Kurzfilms."],
  "Ver o registro da primeira edição": ["See the record of the first edition", "Vedi la documentazione della prima edizione", "Ver el registro de la primera edición", "Voir les archives de la première édition", "Aufzeichnung der ersten Ausgabe ansehen"],
  "Uma ponte com o cinema italiano": ["A bridge to Italian cinema", "Un ponte con il cinema italiano", "Un puente con el cine italiano", "Un pont vers le cinéma italien", "Eine Brücke zum italienischen Kino"],
  "O Polo firma parceria com o Giffoni Film Festival, na Itália. O intercâmbio amplia o contato dos jovens com filmes e realizadores de outros países.": ["The Hub partners with the Giffoni Film Festival in Italy. The exchange broadens young people's contact with films and filmmakers from other countries.", "Il Polo stringe una partnership con il Giffoni Film Festival, in Italia. Lo scambio amplia il contatto dei giovani con film e registi di altri paesi.", "El Polo firma una alianza con el Giffoni Film Festival, en Italia. El intercambio amplía el contacto de los jóvenes con películas y realizadores de otros países.", "Le Pôle s'associe au Giffoni Film Festival, en Italie. L'échange élargit le contact des jeunes avec des films et des cinéastes d'autres pays.", "Das Zentrum geht eine Partnerschaft mit dem Giffoni Film Festival in Italien ein. Der Austausch bringt junge Menschen mit Filmen und Filmschaffenden aus anderen Ländern in Kontakt."],
  "Ler sobre a parceria": ["Read about the partnership", "Leggi della partnership", "Leer sobre la alianza", "En savoir plus sur le partenariat", "Mehr über die Partnerschaft"],
  "Cidade do Audiovisual por lei": ["Audiovisual City by law", "Città dell'Audiovisivo per legge", "Ciudad del Audiovisual por ley", "Ville de l'audiovisuel par la loi", "Stadt des Audiovisuellen per Gesetz"],
  "A Lei Estadual nº 10.102 reconhece Barra do Piraí como Cidade do Audiovisual, uma trajetória construída com formação e produção local.": ["State Law No. 10,102 recognizes Barra do Piraí as an Audiovisual City, a path built on training and local production.", "La Legge Statale n. 10.102 riconosce Barra do Piraí come Città dell'Audiovisivo, un percorso costruito con formazione e produzione locale.", "La Ley Estatal n.º 10.102 reconoce a Barra do Piraí como Ciudad del Audiovisual, una trayectoria construida con formación y producción local.", "La loi d'État n° 10.102 reconnaît Barra do Piraí comme Ville de l'audiovisuel, un parcours construit sur la formation et la production locale.", "Das Landesgesetz Nr. 10.102 erkennt Barra do Piraí als Stadt des Audiovisuellen an – ein Weg, der auf Ausbildung und lokaler Produktion aufbaut."],
  "Consultar a referência na Alerj": ["See the reference at Alerj", "Consulta il riferimento sull'Alerj", "Consultar la referencia en la Alerj", "Consulter la référence sur le site de l'Alerj", "Quelle bei der Alerj ansehen"],
  "Cinema entre a estação e a praça": ["Cinema between the station and the square", "Cinema tra la stazione e la piazza", "Cine entre la estación y la plaza", "Le cinéma entre la gare et la place", "Kino zwischen Bahnhof und Platz"],
  "O CineShow recebe as três mostras. A antiga estação acolhe reexibições e debate, e a Praça de Ipiabas recebe a cerimônia de encerramento.": ["CineShow hosts all three showcases. The old station hosts encore screenings and a debate, and Praça de Ipiabas hosts the closing ceremony.", "Il CineShow ospita le tre rassegne. La vecchia stazione accoglie repliche e dibattito, e la Praça de Ipiabas la cerimonia di chiusura.", "El CineShow recibe las tres muestras. La antigua estación acoge reproyecciones y debate, y la Praça de Ipiabas recibe la ceremonia de clausura.", "Le CineShow accueille les trois sélections. L'ancienne gare accueille rediffusions et débat, et la Praça de Ipiabas la cérémonie de clôture.", "Das CineShow zeigt alle drei Programme. Der alte Bahnhof bietet Wiederholungen und eine Diskussion, und auf der Praça de Ipiabas findet die Abschlussfeier statt."],
  "Ver os espaços do festival": ["See the festival venues", "Vedi i luoghi del festival", "Ver los espacios del festival", "Voir les lieux du festival", "Festivalorte ansehen"],
  "Produções que passaram pelas locações do Polo Audiovisual.": ["Productions filmed at the Audiovisual Hub's locations.", "Produzioni girate nelle location del Polo Audiovisivo.", "Producciones que pasaron por las locaciones del Polo Audiovisual.", "Productions tournées dans les décors du Pôle audiovisuel.", "Produktionen, die an Drehorten des Audiovisuellen Zentrums entstanden."],
  "Explorar a filmografia do Polo": ["Explore the Hub's filmography", "Esplora la filmografia del Polo", "Explorar la filmografía del Polo", "Explorer la filmographie du Pôle", "Filmografie des Zentrums erkunden"],
  // mapa
  "Mapa ilustrado 2.5D de Barra do Piraí": ["Illustrated 2.5D map of Barra do Piraí", "Mappa illustrata 2.5D di Barra do Piraí", "Mapa ilustrado 2.5D de Barra do Piraí", "Carte illustrée 2.5D de Barra do Piraí", "Illustrierte 2,5D-Karte von Barra do Piraí"],
  "Aumentar zoom": ["Zoom in", "Ingrandisci", "Acercar", "Zoom avant", "Vergrößern"],
  "Diminuir zoom": ["Zoom out", "Riduci", "Alejar", "Zoom arrière", "Verkleinern"],
  "Enquadrar vista atual": ["Fit current view", "Adatta la vista", "Encuadrar la vista actual", "Recadrer la vue", "Ansicht einpassen"],
  "Regiões, escolas e filmes": ["Regions, schools and films", "Regioni, scuole e film", "Regiones, escuelas y películas", "Régions, écoles et films", "Regionen, Schulen und Filme"],
  // para escolas
  "Quem pôde participar da mostra nacional?": ["Who could enter the national showcase?", "Chi ha potuto partecipare alla rassegna nazionale?", "¿Quién pudo participar en la muestra nacional?", "Qui pouvait participer à la sélection nationale ?", "Wer konnte am nationalen Programm teilnehmen?"],
  "Estudantes do 6º ano do fundamental ao 3º ano do ensino médio, de escolas públicas ou particulares do Brasil.": ["Students from 6th grade to the final year of high school, at public or private schools in Brazil.", "Studenti dal 6º anno della scuola primaria all'ultimo anno delle superiori, di scuole pubbliche o private del Brasile.", "Estudiantes desde 6.º año de primaria hasta el último año de secundaria, de escuelas públicas o privadas de Brasil.", "Élèves de la 6e année du primaire à la dernière année du lycée, d'écoles publiques ou privées du Brésil.", "Schülerinnen und Schüler von der 6. Klasse bis zum letzten Jahr der Oberstufe an öffentlichen oder privaten Schulen in Brasilien."],
  "Curtas de ficção de até 15 minutos, realizados a partir de 2024.": ["Fiction shorts up to 15 minutes long, made in 2024 or later.", "Cortometraggi di finzione fino a 15 minuti, realizzati dal 2024 in poi.", "Cortos de ficción de hasta 15 minutos, realizados a partir de 2024.", "Courts métrages de fiction de 15 minutes maximum, réalisés à partir de 2024.", "Fiktionale Kurzfilme bis 15 Minuten, entstanden ab 2024."],
  "Inscrição gratuita, em nome da instituição de ensino.": ["Free entry, submitted by the school.", "Iscrizione gratuita, a nome dell'istituto scolastico.", "Inscripción gratuita, a nombre de la institución educativa.", "Inscription gratuite, au nom de l'établissement scolaire.", "Kostenlose Anmeldung im Namen der Schule."],
  "Tirar dúvidas com a organização": ["Ask the organizers", "Chiedi all'organizzazione", "Resolver dudas con la organización", "Poser une question à l'organisation", "Fragen an die Organisation"],
  "Roteiro": ["Script", "Sceneggiatura", "Guion", "Scénario", "Drehbuch"],
  "Escolha uma história que a turma consegue filmar com os espaços e pessoas que tem à disposição. Escreva as cenas antes de dividir as funções.": ["Choose a story your class can film with the places and people available. Write the scenes before assigning roles.", "Scegliete una storia che la classe possa girare con gli spazi e le persone a disposizione. Scrivete le scene prima di dividere i ruoli.", "Elijan una historia que el grupo pueda filmar con los espacios y las personas que tiene a su disposición. Escriban las escenas antes de repartir las funciones.", "Choisissez une histoire que la classe peut tourner avec les lieux et les personnes disponibles. Écrivez les scènes avant de répartir les rôles.", "Wählt eine Geschichte, die die Klasse mit den verfügbaren Orten und Menschen drehen kann. Schreibt die Szenen, bevor ihr die Aufgaben verteilt."],
  "Filmagem": ["Shooting", "Riprese", "Rodaje", "Tournage", "Dreh"],
  "Divida a equipe entre direção, câmera, som, produção e elenco. Teste se o diálogo está audível e guarde uma cópia do material a cada diária.": ["Split the crew into directing, camera, sound, production and cast. Check that dialogue is audible and back up the footage after every shooting day.", "Dividete la troupe tra regia, camera, suono, produzione e cast. Verificate che i dialoghi si sentano e salvate una copia del materiale a ogni giornata di riprese.", "Dividan el equipo entre dirección, cámara, sonido, producción y elenco. Comprueben que el diálogo se oye bien y guarden una copia del material en cada jornada.", "Répartissez l'équipe entre réalisation, caméra, son, production et distribution. Vérifiez que les dialogues sont audibles et sauvegardez les images après chaque journée de tournage.", "Teilt das Team in Regie, Kamera, Ton, Produktion und Besetzung auf. Prüft, ob der Dialog verständlich ist, und sichert das Material nach jedem Drehtag."],
  "Montagem e exibição": ["Editing and screening", "Montaggio e proiezione", "Montaje y exhibición", "Montage et projection", "Schnitt und Vorführung"],
  "Monte uma primeira versão, revise os créditos e confira as autorizações de imagem e trilha antes de exibir ou inscrever o curta.": ["Cut a first version, review the credits and check image and music permissions before screening or submitting the short.", "Montate una prima versione, rivedete i titoli di coda e verificate le autorizzazioni per immagini e musica prima di proiettare o iscrivere il corto.", "Monten una primera versión, revisen los créditos y verifiquen las autorizaciones de imagen y música antes de exhibir o inscribir el corto.", "Montez une première version, relisez le générique et vérifiez les autorisations d'image et de musique avant de projeter ou d'inscrire le court métrage.", "Schneidet eine erste Fassung, prüft den Abspann und klärt Bild- und Musikrechte, bevor ihr den Kurzfilm zeigt oder einreicht."],
  // rodapé e créditos
  "Realização e apoios": ["Production and support", "Realizzazione e sostegni", "Realización y apoyos", "Réalisation et soutiens", "Veranstalter und Förderer"],
  "Site oficial": ["Official website", "Sito ufficiale", "Sitio oficial", "Site officiel", "Offizielle Website"],
  "Estudantes na abertura do FestCine de 2025": ["Students at the 2025 FestCine opening", "Studenti all'apertura del FestCine 2025", "Estudiantes en la apertura del FestCine 2025", "Élèves à l'ouverture du FestCine 2025", "Schülerinnen und Schüler bei der Eröffnung des FestCine 2025"],
  "Projeto do Polo Audiovisual de Barra do Piraí e da Barra Filmes. Apoio da Prefeitura de Barra do Piraí, Mauá Filmes, CIEE Rio, CineShow, Ofício Produções, Nova Logística Reversa, Tapi Fibra e CDL Barra do Piraí. A arte também traz as marcas da Política Nacional Aldir Blanc, da Secretaria de Estado de Cultura e Economia Criativa, do Governo do Estado do Rio de Janeiro, do Ministério da Cultura e do Governo Federal.": [
    "A project of the Barra do Piraí Audiovisual Hub and Barra Filmes. Supported by the Barra do Piraí City Hall, Mauá Filmes, CIEE Rio, CineShow, Ofício Produções, Nova Logística Reversa, Tapi Fibra and CDL Barra do Piraí. The artwork also carries the logos of the Aldir Blanc National Policy, the Rio de Janeiro State Department of Culture and Creative Economy, the Rio de Janeiro State Government, the Ministry of Culture and the Federal Government.",
    "Progetto del Polo Audiovisivo di Barra do Piraí e di Barra Filmes. Con il sostegno del Comune di Barra do Piraí, Mauá Filmes, CIEE Rio, CineShow, Ofício Produções, Nova Logística Reversa, Tapi Fibra e CDL Barra do Piraí. La grafica riporta anche i loghi della Politica Nazionale Aldir Blanc, della Segreteria di Stato alla Cultura e all'Economia Creativa, del Governo dello Stato di Rio de Janeiro, del Ministero della Cultura e del Governo Federale.",
    "Proyecto del Polo Audiovisual de Barra do Piraí y de Barra Filmes. Con el apoyo de la Alcaldía de Barra do Piraí, Mauá Filmes, CIEE Rio, CineShow, Ofício Produções, Nova Logística Reversa, Tapi Fibra y CDL Barra do Piraí. El arte también incluye las marcas de la Política Nacional Aldir Blanc, la Secretaría de Estado de Cultura y Economía Creativa, el Gobierno del Estado de Río de Janeiro, el Ministerio de Cultura y el Gobierno Federal.",
    "Projet du Pôle audiovisuel de Barra do Piraí et de Barra Filmes. Avec le soutien de la mairie de Barra do Piraí, Mauá Filmes, CIEE Rio, CineShow, Ofício Produções, Nova Logística Reversa, Tapi Fibra et CDL Barra do Piraí. Le visuel porte aussi les logos de la Politique nationale Aldir Blanc, du Secrétariat d'État à la Culture et à l'Économie créative, du gouvernement de l'État de Rio de Janeiro, du ministère de la Culture et du gouvernement fédéral.",
    "Ein Projekt des Audiovisuellen Zentrums Barra do Piraí und von Barra Filmes. Mit Unterstützung der Stadtverwaltung Barra do Piraí, Mauá Filmes, CIEE Rio, CineShow, Ofício Produções, Nova Logística Reversa, Tapi Fibra und CDL Barra do Piraí. Die Grafik trägt außerdem die Logos der Nationalen Politik Aldir Blanc, des Staatssekretariats für Kultur und Kreativwirtschaft, der Landesregierung von Rio de Janeiro, des Kulturministeriums und der Bundesregierung."]
};

// textos com números, datas e ordinais
const XL_WEEK = {"Segunda-feira": ["Monday", "Lunedì", "Lunes", "Lundi", "Montag"], "Terça-feira": ["Tuesday", "Martedì", "Martes", "Mardi", "Dienstag"], "Quarta-feira": ["Wednesday", "Mercoledì", "Miércoles", "Mercredi", "Mittwoch"], "Quinta-feira": ["Thursday", "Giovedì", "Jueves", "Jeudi", "Donnerstag"], "Sexta-feira": ["Friday", "Venerdì", "Viernes", "Vendredi", "Freitag"], "Sábado": ["Saturday", "Sabato", "Sábado", "Samedi", "Samstag"], "Domingo": ["Sunday", "Domenica", "Domingo", "Dimanche", "Sonntag"]};
const xlOrd = (n, li, fem) => { n = +n; return [n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th"), n + (fem ? "ª" : "º"), n + (fem ? ".ª" : ".º"), n === 1 ? (fem ? "1re" : "1er") : n + "e", n + "."][li]; };
const XL_RULES = [
  [/^(Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado|Domingo), (\d+)$/, (m, li) => XL_WEEK[m[1]][li] + ", " + m[2]],
  [/^(Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado|Domingo), (\d+) de novembro$/, (m, li) => { const w = XL_WEEK[m[1]][li], d = m[2]; return [`${w}, November ${d}`, `${w} ${d} novembre`, `${w}, ${d} de noviembre`, `${w} ${d} novembre`, `${w}, ${d}. November`][li]; }],
  [/^(\d+) atividades?$/, (m, li) => { const one = m[1] === "1"; return m[1] + " " + [one ? "event" : "events", one ? "attività" : "attività", one ? "actividad" : "actividades", one ? "activité" : "activités", one ? "Programmpunkt" : "Programmpunkte"][li]; }],
  [/^(\d+) curtas?$/, (m, li) => { const one = m[1] === "1"; return m[1] + " " + [one ? "short" : "shorts", one ? "corto" : "corti", one ? "corto" : "cortos", one ? "court métrage" : "courts métrages", one ? "Kurzfilm" : "Kurzfilme"][li]; }],
  [/^(\d+) filmes?$/, (m, li) => { const one = m[1] === "1"; return m[1] + " " + [one ? "film" : "films", "film", one ? "película" : "películas", one ? "film" : "films", one ? "Film" : "Filme"][li]; }],
  [/^Abertura de (\d{4})$/, (m, li) => [`${m[1]} opening`, `Apertura ${m[1]}`, `Apertura de ${m[1]}`, `Ouverture ${m[1]}`, `Eröffnung ${m[1]}`][li]],
  [/^Abertura do (\d+)º FestCine$/, (m, li) => [`Opening of the ${xlOrd(m[1], 0)} FestCine`, `Apertura del ${xlOrd(m[1], 1)} FestCine`, `Apertura del ${xlOrd(m[1], 2)} FestCine`, `Ouverture du ${xlOrd(m[1], 3)} FestCine`, `Eröffnung des ${xlOrd(m[1], 4)} FestCine`][li]],
  [/^Encerramento e premiação do (\d+)º FestCine$/, (m, li) => [`Closing and awards of the ${xlOrd(m[1], 0)} FestCine`, `Chiusura e premiazione del ${xlOrd(m[1], 1)} FestCine`, `Clausura y premiación del ${xlOrd(m[1], 2)} FestCine`, `Clôture et remise des prix du ${xlOrd(m[1], 3)} FestCine`, `Abschluss und Preisverleihung des ${xlOrd(m[1], 4)} FestCine`][li]],
  [/^Premiados de (\d{4})$/, (m, li) => [`${m[1]} winners`, `Premiati ${m[1]}`, `Premiados de ${m[1]}`, `Lauréats ${m[1]}`, `Preisträger ${m[1]}`][li]],
  [/^Premiação de (\d{4}) em Ipiabas$/, (m, li) => [`${m[1]} awards in Ipiabas`, `Premiazione ${m[1]} a Ipiabas`, `Premiación de ${m[1]} en Ipiabas`, `Remise des prix ${m[1]} à Ipiabas`, `Preisverleihung ${m[1]} in Ipiabas`][li]],
  [/^Resultado completo de (\d{4})$/, (m, li) => [`Full ${m[1]} results`, `Risultati completi ${m[1]}`, `Resultado completo de ${m[1]}`, `Palmarès complet ${m[1]}`, `Vollständige Ergebnisse ${m[1]}`][li]],
  [/^Ampliar cartaz de (\d{4})$/, (m, li) => [`Enlarge ${m[1]} poster`, `Ingrandisci la locandina ${m[1]}`, `Ampliar cartel de ${m[1]}`, `Agrandir l'affiche ${m[1]}`, `Plakat ${m[1]} vergrößern`][li]],
  [/^Ampliar cartaz$/, (m, li) => ["Enlarge poster", "Ingrandisci la locandina", "Ampliar cartel", "Agrandir l'affiche", "Plakat vergrößern"][li]],
  [/^Baixar cartaz$/, (m, li) => ["Download poster", "Scarica la locandina", "Descargar cartel", "Télécharger l'affiche", "Plakat herunterladen"][li]],
  [/^Cartaz do (\d+)º FestCine$/, (m, li) => [`${xlOrd(m[1], 0)} FestCine poster`, `Locandina del ${xlOrd(m[1], 1)} FestCine`, `Cartel del ${xlOrd(m[1], 2)} FestCine`, `Affiche du ${xlOrd(m[1], 3)} FestCine`, `Plakat des ${xlOrd(m[1], 4)} FestCine`][li]],
  [/^Folheto do (\d+)º FestCine$/, (m, li) => [`${xlOrd(m[1], 0)} FestCine leaflet`, `Volantino del ${xlOrd(m[1], 1)} FestCine`, `Folleto del ${xlOrd(m[1], 2)} FestCine`, `Dépliant du ${xlOrd(m[1], 3)} FestCine`, `Faltblatt des ${xlOrd(m[1], 4)} FestCine`][li]],
  [/^Programação do (\d+)º FestCine$/, (m, li) => [`${xlOrd(m[1], 0)} FestCine schedule`, `Programma del ${xlOrd(m[1], 1)} FestCine`, `Programación del ${xlOrd(m[1], 2)} FestCine`, `Programme du ${xlOrd(m[1], 3)} FestCine`, `Programm des ${xlOrd(m[1], 4)} FestCine`][li]],
  [/^Catálogo de (\d{4})$/, (m, li) => [`${m[1]} catalog`, `Catalogo ${m[1]}`, `Catálogo de ${m[1]}`, `Catalogue ${m[1]}`, `Katalog ${m[1]}`][li]],
  [/^Programação da mostra local de (\d{4})$/, (m, li) => [`${m[1]} local showcase schedule`, `Programma della rassegna locale ${m[1]}`, `Programación de la muestra local de ${m[1]}`, `Programme de la sélection locale ${m[1]}`, `Programm des lokalen Wettbewerbs ${m[1]}`][li]],
  [/^Registro da (\d+)ª edição$/, (m, li) => [`Record of the ${xlOrd(m[1], 0, 1)} edition`, `Documentazione della ${xlOrd(m[1], 1, 1)} edizione`, `Registro de la ${xlOrd(m[1], 2, 1)} edición`, `Archives de la ${xlOrd(m[1], 3, 1)} édition`, `Aufzeichnung der ${xlOrd(m[1], 4, 1)} Ausgabe`][li]],
  [/^Cobertura da (\d+)ª edição$/, (m, li) => [`Coverage of the ${xlOrd(m[1], 0, 1)} edition`, `Copertura della ${xlOrd(m[1], 1, 1)} edizione`, `Cobertura de la ${xlOrd(m[1], 2, 1)} edición`, `Couverture de la ${xlOrd(m[1], 3, 1)} édition`, `Berichterstattung zur ${xlOrd(m[1], 4, 1)} Ausgabe`][li]],
  [/^(\d+)º lugar$/, (m, li) => [`${xlOrd(m[1], 0)} place`, `${xlOrd(m[1], 1)} posto`, `${xlOrd(m[1], 2)} lugar`, `${xlOrd(m[1], 3, 1)} place`, `${xlOrd(m[1], 4)} Platz`][li]],
  [/^Ver premiação de (.+)$/, (m, li) => [`See ${m[1]} awards`, `Vedi i premi ${m[1]}`, `Ver premiación de ${m[1]}`, `Voir le palmarès ${m[1]}`, `Auszeichnungen ${m[1]} ansehen`][li]],
  [/^Ver ficha premiada de (.+)$/, (m, li) => [`See award details: ${m[1]}`, `Vedi la scheda premiata: ${m[1]}`, `Ver ficha premiada: ${m[1]}`, `Voir la fiche primée : ${m[1]}`, `Ausgezeichneten Film ansehen: ${m[1]}`][li]],
  [/^Inscrições até (.+)$/, (m, li) => [`Submissions until ${m[1]}`, `Iscrizioni fino al ${m[1]}`, `Inscripciones hasta el ${m[1]}`, `Inscriptions jusqu'au ${m[1]}`, `Anmeldung bis ${m[1]}`][li]],
  [/^Inscrições de (\d{4}) encerradas$/, (m, li) => [`${m[1]} submissions closed`, `Iscrizioni ${m[1]} chiuse`, `Inscripciones de ${m[1]} cerradas`, `Inscriptions ${m[1]} closes`, `Anmeldung ${m[1]} geschlossen`][li]],
  [/^Ler regulamento de (\d{4})$/, (m, li) => [`Read the ${m[1]} rules`, `Leggi il regolamento ${m[1]}`, `Leer el reglamento de ${m[1]}`, `Lire le règlement ${m[1]}`, `Reglement ${m[1]} lesen`][li]],
  [/^Foto: (.+)$/, (m, li) => ["Photo: ", "Foto: ", "Foto: ", "Photo : ", "Foto: "][li] + m[1]],
  [/^Fonte: arquivo do FestCine$/, (m, li) => ["Source: FestCine archive", "Fonte: archivio del FestCine", "Fuente: archivo del FestCine", "Source : archives du FestCine", "Quelle: FestCine-Archiv"][li]],
  [/^Fonte: (.+)$/, (m, li) => ["Source: ", "Fonte: ", "Fuente: ", "Source : ", "Quelle: "][li] + m[1]]
];

let xlLang = "pt";
function xlText(s, li) {
  if (!s) return s;
  // espaços e separadores soltos nas pontas (" · Mostra Local") ficam de fora da busca
  const lead = s.match(/^\s*(?:[·—]\s+)?/)[0], tail = s.match(/(?:\s+[·—])?\s*$/)[0], core = s.slice(lead.length, s.length - tail.length);
  if (!core) return s;
  const one = part => {
    const ex = XL[part]; if (ex) return ex[li];
    for (const [re, fn] of XL_RULES) { const m = part.match(re); if (m) return fn(m, li); }
    return null;
  };
  let r = one(core);
  if (r == null && /( · | — )/.test(core)) {
    let changed = false;
    r = core.split(/( · | — )/).map(p => { if (p === " · " || p === " — ") return p; const x = one(p); if (x != null) { changed = true; return x; } return p; }).join("");
    if (!changed) r = null;
  }
  return r == null ? s : lead + r + tail;
}
const xlOrig = new WeakMap(), XL_ATTRS = ["aria-label", "title", "alt", "placeholder"];
let xlBusy = false;
function xlNode(root) {
  const li = XL_LANGS.indexOf(xlLang);
  const doText = n => {
    const el = n.parentElement; if (!el || el.closest("script,style,template")) return;
    let orig = xlOrig.get(n);
    if (orig === undefined || (n.nodeValue !== orig && n.nodeValue !== xlText(orig, li < 0 ? 0 : li) && li >= 0)) { orig = n.nodeValue; xlOrig.set(n, orig); }
    const want = li < 0 ? orig : xlText(orig, li);
    if (n.nodeValue !== want) n.nodeValue = want;
  };
  const doEl = el => {
    for (const a of XL_ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const key = "data-pt-" + a, cur = el.getAttribute(a);
      let orig = el.getAttribute(key);
      if (orig == null || (cur !== orig && li >= 0 && cur !== xlText(orig, li))) { orig = cur; el.setAttribute(key, orig); }
      const want = li < 0 ? orig : xlText(orig, li);
      if (cur !== want) el.setAttribute(a, want);
    }
  };
  if (root.nodeType === 3) { doText(root); return; }
  if (root.nodeType !== 1) return;
  doEl(root);
  root.querySelectorAll("[aria-label],[title],[alt],[placeholder]").forEach(doEl);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) doText(n);
}
function xlApply(lang) {
  xlLang = lang;
  xlBusy = true; try { xlNode(document.body); } finally { xlBusy = false; }
}
// o que o site criar depois também passa pela tabela
new MutationObserver(list => {
  if (xlBusy || xlLang === "pt") return;
  xlBusy = true;
  try {
    for (const m of list) {
      if (m.type === "childList") m.addedNodes.forEach(xlNode);
      else if (m.type === "characterData") xlNode(m.target);
      else if (m.type === "attributes" && m.target.nodeType === 1) xlNode(m.target);
    }
  } finally { xlBusy = false; }
}).observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: XL_ATTRS});
