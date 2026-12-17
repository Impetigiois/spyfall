// Song|Artist. Titles only: the singer supplies the words from memory.
const SONGS = `
Don't Stop Believin'|Journey
Bohemian Rhapsody|Queen
We Will Rock You|Queen
Don't Stop Me Now|Queen
Sweet Caroline|Neil Diamond
Livin' on a Prayer|Bon Jovi
You Give Love a Bad Name|Bon Jovi
Sweet Child o' Mine|Guns N' Roses
Africa|Toto
Take On Me|a-ha
Billie Jean|Michael Jackson
Beat It|Michael Jackson
Man in the Mirror|Michael Jackson
I Want It That Way|Backstreet Boys
Everybody (Backstreet's Back)|Backstreet Boys
Bye Bye Bye|NSYNC
Wannabe|Spice Girls
...Baby One More Time|Britney Spears
Oops!... I Did It Again|Britney Spears
Toxic|Britney Spears
Genie in a Bottle|Christina Aguilera
No Scrubs|TLC
Waterfalls|TLC
Say My Name|Destiny's Child
Crazy in Love|Beyoncé
Single Ladies|Beyoncé
Halo|Beyoncé
Umbrella|Rihanna
We Found Love|Rihanna
Bad Romance|Lady Gaga
Poker Face|Lady Gaga
Shallow|Lady Gaga and Bradley Cooper
Firework|Katy Perry
Teenage Dream|Katy Perry
Roar|Katy Perry
Love Story|Taylor Swift
You Belong With Me|Taylor Swift
Shake It Off|Taylor Swift
Anti-Hero|Taylor Swift
Cruel Summer|Taylor Swift
Rolling in the Deep|Adele
Someone Like You|Adele
Hello|Adele
Uptown Funk|Mark Ronson ft. Bruno Mars
Just the Way You Are|Bruno Mars
Grenade|Bruno Mars
Shape of You|Ed Sheeran
Perfect|Ed Sheeran
Thinking Out Loud|Ed Sheeran
Call Me Maybe|Carly Rae Jepsen
Party in the U.S.A.|Miley Cyrus
Wrecking Ball|Miley Cyrus
Flowers|Miley Cyrus
Since U Been Gone|Kelly Clarkson
A Thousand Miles|Vanessa Carlton
Complicated|Avril Lavigne
Sk8er Boi|Avril Lavigne
Mr. Brightside|The Killers
All the Small Things|Blink-182
The Middle|Jimmy Eat World
In the End|Linkin Park
Bring Me to Life|Evanescence
Smells Like Teen Spirit|Nirvana
Wonderwall|Oasis
Zombie|The Cranberries
Iris|Goo Goo Dolls
Semi-Charmed Life|Third Eye Blind
All Star|Smash Mouth
Torn|Natalie Imbruglia
Bitch|Meredith Brooks
You Oughta Know|Alanis Morissette
Ironic|Alanis Morissette
MMMBop|Hanson
Ice Ice Baby|Vanilla Ice
U Can't Touch This|MC Hammer
Baby Got Back|Sir Mix-a-Lot
Lose Yourself|Eminem
In da Club|50 Cent
Hey Ya!|OutKast
Ms. Jackson|OutKast
Yeah!|Usher
Hot in Herre|Nelly
Gold Digger|Kanye West
Empire State of Mind|Jay-Z and Alicia Keys
Fallin'|Alicia Keys
Super Bass|Nicki Minaj
Old Town Road|Lil Nas X
God's Plan|Drake
Hotline Bling|Drake
Blinding Lights|The Weeknd
Can't Feel My Face|The Weeknd
Levitating|Dua Lipa
Don't Start Now|Dua Lipa
bad guy|Billie Eilish
drivers license|Olivia Rodrigo
good 4 u|Olivia Rodrigo
As It Was|Harry Styles
What Makes You Beautiful|One Direction
Sugar|Maroon 5
She Will Be Loved|Maroon 5
Counting Stars|OneRepublic
Radioactive|Imagine Dragons
Believer|Imagine Dragons
Pompeii|Bastille
Ho Hey|The Lumineers
Riptide|Vance Joy
Royals|Lorde
Chandelier|Sia
Stay With Me|Sam Smith
All of Me|John Legend
Happy|Pharrell Williams
Despacito|Luis Fonsi and Daddy Yankee
Jolene|Dolly Parton
9 to 5|Dolly Parton
Friends in Low Places|Garth Brooks
Before He Cheats|Carrie Underwood
Wagon Wheel|Darius Rucker
Man! I Feel Like a Woman!|Shania Twain
Tennessee Whiskey|Chris Stapleton
Cruise|Florida Georgia Line
Take Me Home, Country Roads|John Denver
Ring of Fire|Johnny Cash
I Will Survive|Gloria Gaynor
Dancing Queen|ABBA
Mamma Mia|ABBA
Stayin' Alive|Bee Gees
September|Earth, Wind & Fire
Respect|Aretha Franklin
My Girl|The Temptations
I Want to Hold Your Hand|The Beatles
Hey Jude|The Beatles
Let It Be|The Beatles
Brown Eyed Girl|Van Morrison
Piano Man|Billy Joel
Tiny Dancer|Elton John
Your Song|Elton John
Go Your Own Way|Fleetwood Mac
Dreams|Fleetwood Mac
Girls Just Want to Have Fun|Cyndi Lauper
Like a Virgin|Madonna
I Wanna Dance with Somebody|Whitney Houston
I Will Always Love You|Whitney Houston
Total Eclipse of the Heart|Bonnie Tyler
Eye of the Tiger|Survivor
Every Breath You Take|The Police
Don't You (Forget About Me)|Simple Minds
Never Gonna Give You Up|Rick Astley
Summer of '69|Bryan Adams
Jessie's Girl|Rick Springfield
Unwritten|Natasha Bedingfield
`.trim().split('\n').map(line => line.split('|'));
