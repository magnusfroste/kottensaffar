# Kottens affär – leka handla

A Skolappar app for förskolan (children aged 3–5): pretend play in a small, invented shop with Kotten.
Nothing needs reading: every instruction is a recorded line, and everything works by dragging or tapping.

Plain HTML, CSS and JavaScript, no build step, no packages. Built from Skolappar's "grund" starter:
`app.js` is the engine (store on the device, play data, sounds, recorded lines, drag-or-tap, hints),
`tasks.js` the content (the things, their shelves and prices, the games).

## Lpfö 18 (förskolans läroplan)

Förskolan has no centralt innehåll, so `curriculum.json` is `[]`. The app supports these goals,
in plain words – barnet får utveckla:

- sin förmåga att urskilja, uttrycka och använda **matematiska begrepp – antal och räkning**
  (ett mynt för varje prick, lika många saker som kunden ber om, för få och för många);
- sin förmåga att **leka**, fantisera och ta olika roller (kund och den som jobbar i affären);
- sin förmåga att **samspela och turas om** – att lyssna på vad den andra vill ha;
- ett rikt **språk**: ord för mat, och att sortera i grupper (frukt, grönsaker, bröd).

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
