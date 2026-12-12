# Kottens affär – leka handla

Leka affär med Kotten: hitta sakerna på bildlistan, betala med lika många mynt som prickar, jobba i kassan och fyll på hyllorna. För 3–5 år.

![Kottens affär – leka handla](https://www.skolappar.org/images/0caf7bd21e16fc02a966fdd8b1a0e2ee.png)

**Spela:** https://kottensaffar.skolappar.org · **På Skolappar:** [skolappar.org/app/kottensaffar](https://www.skolappar.org/app/kottensaffar) · öppen källkod (MIT)

## Om appen

Barnet hjälper Kotten att handla i en liten påhittad affär. Kotten har en bildlista med två till fyra saker som barnet hittar på hyllorna och lägger i korgen. I kassan kostar varje sak ett till fem mynt, som visas som prickar: barnet lägger ett mynt på varje prick medan Kotten räknar högt. Sedan byter barnet roll och jobbar i affären: kunden ber om "tre äpplen, tack", och barnet ger rätt antal. I den fria leken fyller barnet på hyllorna med frukt, grönsaker och bröd. Allt läses upp, inget kräver läsning, och det finns ingen tidtagning och inget att förlora. Gratis, ingen reklam och inga köp.

## Läroplanen

Kottens affär är gjord för förskolan och utgår från förskolans läroplan, Lpfö 18.

Förskolan has no centralt innehåll, so `curriculum.json` is `[]`. The app supports these goals,
in plain words – barnet får utveckla:

- sin förmåga att urskilja, uttrycka och använda **matematiska begrepp – antal och räkning**
  (ett mynt för varje prick, lika många saker som kunden ber om, för få och för många);
- sin förmåga att **leka**, fantisera och ta olika roller (kund och den som jobbar i affären);
- sin förmåga att **samspela och turas om** – att lyssna på vad den andra vill ha;
- ett rikt **språk**: ord för mat, och att sortera i grupper (frukt, grönsaker, bröd).

## Om Skolappar

Kottens affär är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lpfö 18 för förskolan, Lgr22 för grundskolan), är gratis att använda och är öppen källkod. Kottens affär körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

## The three games (a round each, then Kotten cheers)

1. **Handla med Kotten** – four trips. Kotten's picture list has 2–4 things; find them on the shelves,
   put them in the basket (a thing not on the list wiggles and gets a spoken hint; after two tries Kotten
   shows the right ones), then pay at the till: each thing costs 1–5 coins shown as dots, and the child
   puts one coin on every dot while the count is said aloud.
2. **Jobba i affären** – the roles switch: five customers (a mouse, a bear, children) ask for 1–4 of one
   thing ("Kan jag få tre äpplen, tack?", with a picture and dots in the speech bubble). Give from the
   crates, take back with a tap, press the green bag button. Too few or too many gets a hint; after two
   tries Kotten lays out exactly as many as the dots.
3. **Fyll på hyllorna** – free play without counting: six deliveries to the fruit, vegetable and bread
   shelves (each shelf has a sign of two pictures); the shelves fill up as you go.

The first round of each game is easier; from the second the lists grow, prices go up to five and
customers ask for more. No timer, no losing. Prices are the app's own; the shop and coins are invented.

## For the adult

The start screen has a calm line on what the app trains; "För vuxna" has the Lpfö 18 goals, tips for
talking together, today's summary from the device ("I dag": rounds, things bought, coins paid, things
given, things sorted) and "Gratis – ingen reklam, inga köp, inget sparas utanför enheten".

## Assets

- `ljud/` – 51 recorded lines (Shipholm `speak`, voice `omni`), texts in `ljud/lines.json`. The attribution
  is in the "För vuxna" box.
- `bilder/` – pear drawn with Shipholm `draw`; apple, banana, milk carton, basket, mouse, teddy bear and
  four children reused from other Skolappar förskola apps (drawn with `draw`); orange, tomato, carrot,
  cucumber, bread and cinnamon bun drawn by hand in the same style, because `draw` did not answer that day.
  Coins, price tags, shelves, crates and the give button are drawn in code.
- `kotten/` – the official Kotten pictures from skolappar.org/kotten/.

Progress (rounds played, today's summary, sound on/off) is kept in `localStorage` on the device only.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
