// Song|Artist|Year|Genre. No lyrics stored: the app links out for those.
const SONGS = `
Girls Just Want to Have Fun|Cyndi Lauper|1983|Pop
Like a Prayer|Madonna|1989|Pop
Billie Jean|Michael Jackson|1982|Pop
I Wanna Dance with Somebody|Whitney Houston|1987|Pop
Take On Me|a-ha|1985|Pop
...Baby One More Time|Britney Spears|1998|Pop
I Want It That Way|Backstreet Boys|1999|Pop
Wannabe|Spice Girls|1996|Pop
Genie in a Bottle|Christina Aguilera|1999|Pop
MMMBop|Hanson|1997|Pop
Since U Been Gone|Kelly Clarkson|2004|Pop
Toxic|Britney Spears|2003|Pop
Bad Romance|Lady Gaga|2009|Pop
Hollaback Girl|Gwen Stefani|2005|Pop
Party in the U.S.A.|Miley Cyrus|2009|Pop
Call Me Maybe|Carly Rae Jepsen|2011|Pop
Shake It Off|Taylor Swift|2014|Pop
Shape of You|Ed Sheeran|2017|Pop
Rolling in the Deep|Adele|2010|Pop
Firework|Katy Perry|2010|Pop
Cruel Summer|Taylor Swift|2019|Pop
Levitating|Dua Lipa|2020|Pop
drivers license|Olivia Rodrigo|2021|Pop
As It Was|Harry Styles|2022|Pop
Flowers|Miley Cyrus|2023|Pop
Espresso|Sabrina Carpenter|2024|Pop
Don't Stop Believin'|Journey|1981|Rock
Livin' on a Prayer|Bon Jovi|1986|Rock
Sweet Child o' Mine|Guns N' Roses|1987|Rock
Summer of '69|Bryan Adams|1984|Rock
Jessie's Girl|Rick Springfield|1981|Rock
With or Without You|U2|1987|Rock
Smells Like Teen Spirit|Nirvana|1991|Rock
Wonderwall|Oasis|1995|Rock
Zombie|The Cranberries|1994|Rock
Semi-Charmed Life|Third Eye Blind|1997|Rock
Under the Bridge|Red Hot Chili Peppers|1991|Rock
Iris|Goo Goo Dolls|1998|Rock
Mr. Brightside|The Killers|2003|Rock
The Middle|Jimmy Eat World|2001|Rock
Seven Nation Army|The White Stripes|2003|Rock
How You Remind Me|Nickelback|2001|Rock
Use Somebody|Kings of Leon|2008|Rock
Radioactive|Imagine Dragons|2012|Rock
Sweater Weather|The Neighbourhood|2013|Rock
Ho Hey|The Lumineers|2012|Rock
Do I Wanna Know?|Arctic Monkeys|2013|Rock
Beggin'|Måneskin|2017|Rock
Heat Waves|Glass Animals|2020|Rock
my ex's best friend|Machine Gun Kelly|2020|Rock
Enter Sandman|Metallica|1991|Metal
Master of Puppets|Metallica|1986|Metal
Crazy Train|Ozzy Osbourne|1980|Metal
The Number of the Beast|Iron Maiden|1982|Metal
Rock You Like a Hurricane|Scorpions|1984|Metal
Pour Some Sugar on Me|Def Leppard|1987|Metal
Holy Diver|Dio|1983|Metal
Walk|Pantera|1992|Metal
Freak on a Leash|Korn|1998|Metal
Du Hast|Rammstein|1997|Metal
Break Stuff|Limp Bizkit|1999|Metal
Symphony of Destruction|Megadeth|1992|Metal
Chop Suey!|System of a Down|2001|Metal
In the End|Linkin Park|2000|Metal
Down with the Sickness|Disturbed|2000|Metal
Duality|Slipknot|2004|Metal
Bring Me to Life|Evanescence|2003|Metal
Throne|Bring Me the Horizon|2015|Metal
Wrong Side of Heaven|Five Finger Death Punch|2013|Metal
The Summoning|Sleep Token|2023|Metal
Square Hammer|Ghost|2016|Metal
Sexual Healing|Marvin Gaye|1982|R&B
Every Little Step|Bobby Brown|1988|R&B
All Night Long|Lionel Richie|1983|R&B
Rhythm Nation|Janet Jackson|1989|R&B
No Scrubs|TLC|1999|R&B
Say My Name|Destiny's Child|1999|R&B
End of the Road|Boyz II Men|1992|R&B
This Is How We Do It|Montell Jordan|1995|R&B
Poison|Bell Biv DeVoe|1990|R&B
Fantasy|Mariah Carey|1995|R&B
Yeah!|Usher|2004|R&B
Crazy in Love|Beyoncé|2003|R&B
Fallin'|Alicia Keys|2001|R&B
We Belong Together|Mariah Carey|2005|R&B
No One|Alicia Keys|2007|R&B
Thinkin Bout You|Frank Ocean|2012|R&B
Adorn|Miguel|2012|R&B
Location|Khalid|2016|R&B
Boo'd Up|Ella Mai|2018|R&B
Snooze|SZA|2022|R&B
Kill Bill|SZA|2022|R&B
Leave the Door Open|Silk Sonic|2021|R&B
Essence|Wizkid ft. Tems|2020|R&B
Walk This Way|Run-DMC and Aerosmith|1986|Rap
Fight the Power|Public Enemy|1989|Rap
Push It|Salt-N-Pepa|1987|Rap
Parents Just Don't Understand|DJ Jazzy Jeff and the Fresh Prince|1988|Rap
Ice Ice Baby|Vanilla Ice|1990|Rap
U Can't Touch This|MC Hammer|1990|Rap
California Love|2Pac ft. Dr. Dre|1995|Rap
Juicy|The Notorious B.I.G.|1994|Rap
Gin and Juice|Snoop Dogg|1994|Rap
Gangsta's Paradise|Coolio|1995|Rap
Lose Yourself|Eminem|2002|Rap
In da Club|50 Cent|2003|Rap
Ms. Jackson|OutKast|2000|Rap
Hot in Herre|Nelly|2002|Rap
Gold Digger|Kanye West|2005|Rap
HUMBLE.|Kendrick Lamar|2017|Rap
God's Plan|Drake|2018|Rap
Super Bass|Nicki Minaj|2011|Rap
SICKO MODE|Travis Scott|2018|Rap
Old Town Road|Lil Nas X|2019|Rap
Not Like Us|Kendrick Lamar|2024|Rap
WAP|Cardi B ft. Megan Thee Stallion|2020|Rap
Industry Baby|Lil Nas X and Jack Harlow|2021|Rap
Savage|Megan Thee Stallion|2020|Rap
9 to 5|Dolly Parton|1980|Country
On the Road Again|Willie Nelson|1980|Country
Forever and Ever, Amen|Randy Travis|1987|Country
Fishin' in the Dark|Nitty Gritty Dirt Band|1987|Country
Friends in Low Places|Garth Brooks|1990|Country
Man! I Feel Like a Woman!|Shania Twain|1997|Country
Chattahoochee|Alan Jackson|1993|Country
Boot Scootin' Boogie|Brooks & Dunn|1992|Country
Strawberry Wine|Deana Carter|1996|Country
Before He Cheats|Carrie Underwood|2006|Country
Chicken Fried|Zac Brown Band|2008|Country
Live Like You Were Dying|Tim McGraw|2004|Country
Need You Now|Lady A|2009|Country
Wagon Wheel|Darius Rucker|2013|Country
Cruise|Florida Georgia Line|2012|Country
Tennessee Whiskey|Chris Stapleton|2015|Country
Body Like a Back Road|Sam Hunt|2017|Country
Fast Car|Luke Combs|2023|Country
Last Night|Morgan Wallen|2023|Country
Something in the Orange|Zach Bryan|2022|Country
A Bar Song (Tipsy)|Shaboozey|2024|Country
`.trim().split('\n').map(line => line.split('|'));
