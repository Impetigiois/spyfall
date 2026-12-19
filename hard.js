// Hard trivia for the gauntlet. Tier|Category|Question|Right answer|Wrong|Wrong|Wrong
// Tier 3 is hard, tier 4 is very hard, tier 5 is expert.
const HARD = `
3|History|Which treaty ended the Thirty Years' War in 1648?|Peace of Westphalia|Treaty of Utrecht|Treaty of Versailles|Peace of Augsburg
3|Science|After nitrogen and oxygen, what is the most abundant gas in Earth's atmosphere?|Argon|Carbon dioxide|Neon|Helium
3|Geography|What is the longest river in Europe?|Volga|Danube|Rhine|Dnieper
3|Pop|Which film won the very first Academy Award for Best Picture?|Wings|The Jazz Singer|Ben-Hur|Metropolis
3|Science|What is the chemical symbol for tungsten?|W|Tu|Tn|Wo
3|History|Who was the first emperor of a unified China?|Qin Shi Huang|Han Wudi|Kublai Khan|Sun Tzu
3|Geography|Which country has the most pyramids in the world?|Sudan|Egypt|Ethiopia|Libya
3|Pop|Which band released the 1973 album The Dark Side of the Moon?|Pink Floyd|Led Zeppelin|Genesis|Yes
3|Science|Which particle carries the strong nuclear force between quarks?|Gluon|Photon|W boson|Graviton
3|Literature|Who wrote the novel One Hundred Years of Solitude?|Gabriel García Márquez|Jorge Luis Borges|Mario Vargas Llosa|Isabel Allende
3|Geography|What is the capital of Kazakhstan?|Astana|Almaty|Tashkent|Bishkek
3|Science|What is the SI unit of electrical capacitance?|Farad|Henry|Tesla|Weber
3|Pop|Which director made the 1954 film Seven Samurai?|Akira Kurosawa|Yasujiro Ozu|Hayao Miyazaki|Kenji Mizoguchi
3|Sports|Which country won the first FIFA World Cup in 1930?|Uruguay|Brazil|Argentina|Italy
3|Science|What is the name for the boundary around a black hole beyond which nothing can escape?|Event horizon|Photon sphere|Ergosphere|Singularity
4|History|Which Roman emperor issued the Edict of Milan in 313 together with Licinius?|Constantine|Diocletian|Theodosius|Julian
4|Science|Which metal has the highest melting point?|Tungsten|Osmium|Rhenium|Titanium
4|Geography|Which country borders both the Caspian Sea and the Persian Gulf?|Iran|Iraq|Turkmenistan|Azerbaijan
4|Literature|In Dante's Inferno, who guides Dante through Hell?|Virgil|Beatrice|Homer|Ovid
4|History|Which Chinese dynasty ruled when Marco Polo visited Kublai Khan?|Yuan|Song|Ming|Tang
4|Science|About how many solar masses is the Chandrasekhar limit?|1.4|0.8|2.5|3.0
4|Pop|Who composed the ballet The Rite of Spring?|Igor Stravinsky|Sergei Prokofiev|Dmitri Shostakovich|Claude Debussy
4|Geography|What is the deepest lake in the world?|Lake Baikal|Lake Tanganyika|Caspian Sea|Lake Superior
4|History|Who was the British prime minister when World War I began in 1914?|H. H. Asquith|David Lloyd George|Stanley Baldwin|Arthur Balfour
4|Science|Who published the heliocentric model in the book De revolutionibus in 1543?|Nicolaus Copernicus|Galileo Galilei|Johannes Kepler|Tycho Brahe
4|Pop|Which film won Best Picture for 1994, beating Pulp Fiction and The Shawshank Redemption?|Forrest Gump|Quiz Show|Four Weddings and a Funeral|Braveheart
4|Geography|Which strait separates Asia from North America?|Bering Strait|Davis Strait|Strait of Malacca|Denmark Strait
4|Science|Which is the most electronegative element?|Fluorine|Oxygen|Chlorine|Nitrogen
4|History|Which empire was ruled by Mansa Musa?|Mali Empire|Songhai Empire|Ghana Empire|Ethiopian Empire
4|Literature|Which Russian author wrote The Master and Margarita?|Mikhail Bulgakov|Fyodor Dostoevsky|Leo Tolstoy|Nikolai Gogol
5|History|Which 1494 treaty divided newly discovered lands between Spain and Portugal?|Treaty of Tordesillas|Treaty of Zaragoza|Treaty of Lisbon|Treaty of Cateau-Cambrésis
5|Science|Which enzyme unwinds the DNA double helix during replication?|Helicase|Ligase|Polymerase|Primase
5|Geography|What is the capital of Burkina Faso?|Ouagadougou|Bamako|Niamey|Conakry
5|History|In which year did Constantinople fall to the Ottomans?|1453|1389|1492|1517
5|Literature|Who wrote the 1749 novel Tom Jones?|Henry Fielding|Samuel Richardson|Laurence Sterne|Daniel Defoe
5|Pop|Which country won the very first Eurovision Song Contest in 1956?|Switzerland|France|Italy|Netherlands
5|Science|The name of which noble gas comes from the Greek word for lazy or idle?|Argon|Neon|Xenon|Krypton
5|Geography|Which country has the most time zones when its overseas territories are counted?|France|Russia|United States|United Kingdom
5|History|In which year did the Wars of the Roses end at the Battle of Bosworth Field?|1485|1471|1509|1455
5|Science|Which is the rarest naturally occurring element in Earth's crust?|Astatine|Francium|Promethium|Technetium
5|Pop|Who composed the score for the 1982 film Blade Runner?|Vangelis|Ennio Morricone|Jerry Goldsmith|Hans Zimmer
5|Geography|Which is the smallest country on mainland Africa?|The Gambia|Eswatini|Rwanda|Djibouti
5|Literature|In which novel does the character Bigger Thomas appear?|Native Son|Invisible Man|Beloved|Their Eyes Were Watching God
5|History|Which pharaoh built the Great Pyramid of Giza?|Khufu|Khafre|Menkaure|Djoser
5|Science|Who proved Fermat's Last Theorem in 1994?|Andrew Wiles|Grigori Perelman|Terence Tao|Paul Erdős
`.trim().split('\n').map(line => {
  const [tier, cat, q, right, ...wrong] = line.split('|');
  return {tier: +tier, cat, q, right, wrong};
});
