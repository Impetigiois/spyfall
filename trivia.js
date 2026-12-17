// Category|Question|Right answer|Wrong|Wrong|Wrong
const TRIVIA = `
Pop|Which band is Freddie Mercury known for fronting?|Queen|Journey|Aerosmith|The Who
Pop|What is the name of the coffee shop in Friends?|Central Perk|MacLaren's|Monk's|Luke's
Pop|Who played Jack in Titanic?|Leonardo DiCaprio|Brad Pitt|Matt Damon|Johnny Depp
Pop|In The Office (US), what company do they work for?|Dunder Mifflin|Vandelay Industries|Initech|Sterling Cooper
Pop|Which artist released the album 1989?|Taylor Swift|Katy Perry|Lorde|Adele
Pop|What is the name of Harry Potter's owl?|Hedwig|Errol|Crookshanks|Scabbers
Pop|Who is known as the King of Pop?|Michael Jackson|Prince|Elvis Presley|Usher
Pop|Who is known as the King of Rock and Roll?|Elvis Presley|Chuck Berry|Buddy Holly|Little Richard
Pop|In Mean Girls, what color do they wear on Wednesdays?|Pink|Black|White|Red
Pop|Which movie features the line "I'll be back"?|The Terminator|RoboCop|Die Hard|Predator
Pop|What is the name of the fictional African nation in Black Panther?|Wakanda|Zamunda|Genovia|Latveria
Pop|Who sang "Rolling in the Deep"?|Adele|Duffy|Amy Winehouse|Florence Welch
Pop|Which TV show is set in Hawkins, Indiana?|Stranger Things|Riverdale|Twin Peaks|Dark
Pop|What kind of fish is Nemo?|Clownfish|Angelfish|Blue tang|Goldfish
Pop|Who voices Woody in Toy Story?|Tom Hanks|Tim Allen|Billy Crystal|Robin Williams
Pop|Which group had the hit "Wannabe"?|Spice Girls|Destiny's Child|TLC|All Saints
Pop|In Breaking Bad, what subject does Walter White teach?|Chemistry|Physics|Biology|Math
Pop|What is the name of the hobbit played by Elijah Wood?|Frodo|Sam|Bilbo|Pippin
Pop|Which singer's fans are called the Beyhive?|Beyoncé|Rihanna|Nicki Minaj|Lady Gaga
Pop|Who played Iron Man in the Marvel films?|Robert Downey Jr.|Chris Evans|Chris Hemsworth|Mark Ruffalo
Pop|What is the Simpsons' baby called?|Maggie|Lisa|Patty|Selma
Pop|Which movie won the 2020 Best Picture Oscar?|Parasite|1917|Joker|Little Women
Pop|Which rapper's real name is Marshall Mathers?|Eminem|Drake|50 Cent|Snoop Dogg
Pop|In Game of Thrones, what is the Stark family's animal?|Direwolf|Lion|Dragon|Stag
Pop|Which video game series has a hero named Link?|The Legend of Zelda|Final Fantasy|Skyrim|Fable
Pop|What is the best-known catchphrase of Bugs Bunny?|What's up, Doc?|Eat my shorts|That's all I can stands|Yabba dabba doo
Pop|Who directed Jurassic Park?|Steven Spielberg|James Cameron|George Lucas|Ridley Scott
Pop|In Grey's Anatomy, what city is the hospital in?|Seattle|Chicago|Boston|Portland
Pop|Which pop star is nicknamed the Material Girl?|Madonna|Cher|Cyndi Lauper|Britney Spears
Pop|What is Shrek?|An ogre|A troll|A goblin|A giant
Pop|Which band recorded "Mr. Brightside"?|The Killers|The Strokes|Kings of Leon|Fall Out Boy
Pop|Who played Hermione Granger?|Emma Watson|Emma Stone|Emma Roberts|Keira Knightley
Pop|What is the name of Dorothy's dog in The Wizard of Oz?|Toto|Benji|Lassie|Buddy
Pop|Which show features the Rose family living in a motel?|Schitt's Creek|Arrested Development|Shameless|Gilmore Girls
Pop|Who sang "Uptown Funk" with Mark Ronson?|Bruno Mars|Pharrell Williams|The Weeknd|Justin Timberlake
Pop|What sport is played in the movie Space Jam?|Basketball|Baseball|Football|Soccer
Pop|In Star Wars, who is Luke Skywalker's father?|Darth Vader|Obi-Wan Kenobi|Yoda|Palpatine
Pop|Which princess has a tiger named Rajah?|Jasmine|Mulan|Merida|Pocahontas
Pop|What city is Sex and the City set in?|New York|Los Angeles|Miami|London
Pop|Which artist sang "Bad Guy"?|Billie Eilish|Olivia Rodrigo|Halsey|Dua Lipa
Pop|How many Infinity Stones are there in the Marvel films?|6|5|7|4
Pop|What did Oprah famously give her whole studio audience in 2004?|Cars|Houses|Boats|Puppies
Pop|In SpongeBob, what is the name of the restaurant he works at?|The Krusty Krab|The Chum Bucket|Jellyfish Grill|Salty Spitoon
Pop|Which movie features a volleyball named Wilson?|Cast Away|Life of Pi|The Beach|Point Break
Pop|Which country is the group BTS from?|South Korea|Japan|China|Thailand
Pop|What is Barbie's boyfriend called?|Ken|Kevin|Kyle|Keith
Pop|Which series has a character called Michael Scott?|The Office|Parks and Recreation|30 Rock|Community
Pop|Who sang "Purple Rain"?|Prince|David Bowie|Lenny Kravitz|Seal
Pop|What is the name of the toy cowgirl in Toy Story 2?|Jessie|Bo Peep|Dolly|Betty
Pop|Which film franchise features Dominic Toretto?|Fast & Furious|Transformers|Mission: Impossible|John Wick
History|In what year did World War II end?|1945|1944|1946|1939
History|Who was the first President of the United States?|George Washington|Thomas Jefferson|John Adams|Benjamin Franklin
History|In what year did humans first walk on the Moon?|1969|1965|1972|1959
History|Which ancient people built Machu Picchu?|Inca|Maya|Aztec|Olmec
History|In what year did the Berlin Wall fall?|1989|1991|1985|1979
History|Which ship carried the Pilgrims to America in 1620?|Mayflower|Santa Maria|Endeavour|Beagle
History|Who wrote most of the Declaration of Independence?|Thomas Jefferson|James Madison|John Hancock|Alexander Hamilton
History|The Titanic sank in which year?|1912|1905|1915|1922
History|Who was the first woman to fly solo across the Atlantic?|Amelia Earhart|Bessie Coleman|Harriet Quimby|Sally Ride
History|Which empire was ruled by Julius Caesar's successor Augustus?|Roman|Greek|Persian|Ottoman
History|Which state was Abraham Lincoln representing when elected president?|Illinois|Kentucky|Indiana|Ohio
History|Who painted the ceiling of the Sistine Chapel?|Michelangelo|Raphael|Leonardo da Vinci|Donatello
History|In what year did the American Civil War begin?|1861|1855|1865|1870
History|Which queen ruled Britain for most of the 1800s after 1837?|Victoria|Anne|Elizabeth I|Mary
History|Colorado became a state in which year?|1876|1850|1896|1912
Science|What is the chemical symbol for gold?|Au|Ag|Gd|Go
Science|Which planet is closest to the Sun?|Mercury|Venus|Mars|Earth
Science|What gas do plants take in from the air?|Carbon dioxide|Oxygen|Nitrogen|Helium
Science|How many bones does a typical adult human have?|206|186|226|306
Science|What is the hardest natural mineral?|Diamond|Quartz|Topaz|Corundum
Science|Which planet is the largest in our solar system?|Jupiter|Saturn|Neptune|Uranus
Science|What is H2O better known as?|Water|Salt|Hydrogen peroxide|Ammonia
Science|What part of the cell holds most of its DNA?|Nucleus|Ribosome|Membrane|Mitochondrion
Science|At sea level, water boils at how many degrees Fahrenheit?|212|200|180|232
Science|What force keeps us on the ground?|Gravity|Magnetism|Friction|Inertia
Science|How many hearts does an octopus have?|3|1|2|4
Science|What is the largest organ of the human body?|Skin|Liver|Lungs|Brain
Science|Which gas makes up most of Earth's atmosphere?|Nitrogen|Oxygen|Carbon dioxide|Argon
Science|What animal is the largest ever known to live?|Blue whale|African elephant|Megalodon|Argentinosaurus
Science|Which blood type is called the universal red cell donor?|O negative|AB positive|A negative|B positive
Geography|What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
Geography|Which is the largest ocean?|Pacific|Atlantic|Indian|Arctic
Geography|Which country is shaped like a boot?|Italy|Greece|Portugal|Chile
Geography|What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver
Geography|Which U.S. state is the largest by area?|Alaska|Texas|California|Montana
Geography|Mount Everest is in which mountain range?|Himalayas|Andes|Alps|Rockies
Geography|Which river flows through the Grand Canyon?|Colorado|Rio Grande|Snake|Columbia
Geography|What is the smallest country in the world?|Vatican City|Monaco|San Marino|Malta
Geography|The Sahara Desert is on which continent?|Africa|Asia|Australia|South America
Geography|What is the capital of Japan?|Tokyo|Kyoto|Osaka|Seoul
Geography|Which country is home to the Great Barrier Reef?|Australia|Brazil|Indonesia|Mexico
Geography|How many states border Colorado?|7|5|6|8
Geography|Which city is known for its canals and gondolas?|Venice|Paris|Vienna|Prague
Geography|What is the capital of Colorado?|Denver|Boulder|Colorado Springs|Pueblo
Geography|Which continent is Egypt mostly in?|Africa|Asia|Europe|South America
`.trim().split('\n').map(line => line.split('|'));
