# Pravidla pro úpravy webu gymplikace

Platí pro každého, kdo do repozitáře `gympb/aplikace` (web https://aplikace.gympb.cz) zapisuje: lidi i nástroje (Claude, Macaly a další). Před každou úpravou si tato pravidla přečti.

## 1. Jediný zdroj údajů

- Údaje o aplikacích jsou **pouze** v souboru `katalog.json` v kořeni repozitáře. Web čte jen ten.
- Soupis aplikací (např. pro přehled nových aplikací) se čte z `katalog.json`.
- Soubory `metadata.json` ve složkách aplikací nevytvářej a nepoužívej je jako zdroj údajů.
- Před každou úpravou stáhni aktuální verzi repozitáře. Nikdy nepřepisuj soubor starší verzí.

## 2. Úprava katalog.json

- Měň jen záznam aplikace, které se úprava týká, a v něm jen pole, která se mají změnit.
- Ostatní pole zachovej beze změny. Nevyprazdňuj je a nepřepisuj výchozími hodnotami.
- Zachovej formát: kódování UTF-8, odsazení 2 mezery, pořadí záznamů i polí.
- Po úpravě musí být soubor platný JSON.

## 3. Pole záznamu

| Pole | Povinné | Hodnota |
|---|---|---|
| `slug` | ano | název složky aplikace: malá písmena, bez diakritiky, slova oddělená pomlčkou |
| `nazev` | ano | název aplikace |
| `popis` | ano | 1–2 věty o tom, co aplikace ukazuje |
| `predmet` | ano | jeden nebo více předmětů, viz bod 5 |
| `rocnik` | ano | jeden nebo více štítků ročníků, viz bod 4; seznam nesmí být prázdný |
| `temata` | ano | slova, podle kterých aplikaci najde hledání |
| `motiv` | ne | krátký text na kartu, pokud aplikace nemá ilustraci |
| `autor` | ano | jméno autora, jak se zobrazí na kartě a v patičce (např. jméno žáka se souhlasem nebo „žáci 3. ročníku“); nemusí to být ten, kdo aplikaci zveřejnil |
| `zverejneno` | ano* | datum prvního zveřejnění v katalogu `RRRR-MM-DD`; vyplní se jednou a **nikdy se nemění**. *Skrytá aplikace ho do prvního zveřejnění v katalogu nemá, viz bod 6c |
| `aktualizace` | ano | datum poslední úpravy `RRRR-MM-DD` |
| `zarizeni` | ano | `mobil` nebo `pocitac`, viz bod 6b |
| `stav` | ano | `nasazeno`, `skryta`, `priprava` nebo `archiv`, viz bod 6 |
| `obrazek` | ano | `karta.svg`, viz bod 7 |
| `odkaz` | ne | adresa aplikace, pokud není v tomto repozitáři |
| `pripnuto` | ne | datum připnutí na začátek výpisu `RRRR-MM-DD`, viz bod 6a |
| `plus` | ne | `true`, pokud je aplikace (nebo její podstatná část) nad rámec učiva přiřazených ročníků. Na kartě se ukáže tmavě modrý štítek PLUS. Označí se i příslušná část uvnitř aplikace a vysvětlí se, co PLUS znamená |
| `rada` | ne | Identifikátor řady, do které aplikace patří (například `pod-lupou`). Řady se definují v `katalog.json` v poli `rady` (`nazev`, krátký `popis` do jedné věty, volitelný delší `text` do 1500 znaků, odstavce se oddělují prázdným řádkem, jen čistý text) a v administraci Macaly. Jedna aplikace patří nejvýše do jedné řady. Na kartě je malý štítek s názvem řady nad názvem aplikace, klepnutím se otevře okno s popisem řady a seznamem jejích aplikací. U aplikací bez řady se řádek nezobrazí |

Ukázka:

```json
{
  "slug": "vigenerova-sifra",
  "nazev": "Vigenèrova šifra",
  "popis": "Šifrování heslem a jeho prolomení Kasiského metodou.",
  "predmet": ["Informatika"],
  "rocnik": ["TER", "2R"],
  "temata": ["kryptografie", "heslo", "šifra"],
  "autor": "Jméno Příjmení",
  "zverejneno": "2026-11-02",
  "aktualizace": "2026-11-02",
  "zarizeni": "pocitac",
  "stav": "nasazeno",
  "obrazek": "karta.svg"
}
```

## 4. Ročníky: pevný seznam štítků

Používej **jen** tyto štítky. Nové nevytvářej.

| Štítek | Význam |
|---|---|
| `PRI`, `SEK`, `TER`, `KVA` | prima, sekunda, tercie, kvarta |
| `1R`, `2R`, `3R`, `4R` | 1.–4. ročník; zároveň kvinta, sexta, septima, oktáva |
| `NG` | celé nižší gymnázium (PRI, SEK, TER, KVA) |
| `VG` | celé vyšší gymnázium (1R, 2R, 3R, 4R) |
| `All` | všechny ročníky |

- Zapisuj jako text v seznamu, např. `["TER", "1R"]`. Čísla (`1`) ani názvy tříd (`"tercie"`) nepoužívej.
- Pro celou skupinu použij `NG`, `VG` nebo `All` místo výčtu jednotlivých ročníků.
- Na kartě se zobrazují zkratky tak, jak jsou zapsané.
- Filtr na úvodní stránce nabízí ročníky PRI až 4R. Skupiny se při filtrování rozbalí: aplikace se štítkem `NG` se ukáže u PRI, SEK, TER i KVA, aplikace se štítkem `All` u všech ročníků.

## 5. Předměty: otevřený seznam

- Aplikace má jeden nebo více předmětů, např. `["Fyzika", "GymTV"]`.
- Používej existující předměty z `katalog.json` (Biologie, Chemie, Fyzika, GymTV, Informatika, Nástroje …).
- Nový předmět lze založit, když je potřeba:
  - celým českým názvem s velkým počátečním písmenem (`"Dějepis"`, ne `"dějepis"` ani `"D"`),
  - jen pokud už neexistuje v jiném zápisu.
- **Agenda předmětů.** V `katalog.json` je pole `predmety`: seznam `{"nazev": "Fyzika", "zobrazit": true}`. Řídí, zda se předmět ukáže na úvodní stránce. Předmět s `zobrazit: false` nemá složku ani tlačítko filtru a aplikace, které mají jen vypnuté předměty, se v katalogu neukážou (fungují dál na své adrese). Aplikace s dalším zapnutým předmětem zůstane, jen bez štítku vypnutého předmětu. Předmět, který v seznamu chybí, se zobrazuje. Seznam se spravuje v administraci Macaly (sekce Předměty): zapnout a vypnout, přidat, přejmenovat (změní se i u všech aplikací) a smazat nepoužitý předmět.
- Pro zkušební aplikace je povolený předmět `Test` (zapisuje se takto, ne `TEST`).
- **Složky na úvodní stránce.** Katalog má přepínač Podle předmětů (výchozí) / Hromada. Složky se tvoří za běhu z štítků `predmet`, nic se pro ně nezakládá. Aplikace se dvěma předměty je ve dvou složkách. Na dlaždici je název předmětu, počet aplikací a datum zveřejnění poslední z nich. Pozor na přesný zápis: „Fyzika“ a „fyzika“ by byly dvě různé složky.
- **Ilustrace předmětu** je `assets/obrazky/predmety/<slug>.svg` (slug je název malými písmeny bez diakritiky, např. `dejepis.svg`, poměr stran 360 × 310, jednoduchá ručně kreslená ilustrace v barvách školy bez cizích postav a značek). Předmět bez vlastní ilustrace dostane záložní `zaloha.svg`.

## 6. Stav a štítek „Nové“

| Stav | Význam |
|---|---|
| `nasazeno` | aplikace je zveřejněná (běžný stav) |
| `skryta` | živá aplikace mimo katalog: funguje na své adrese a s QR kódem, v katalogu ani v počtech na úvodní stránce není, viz bod 6c |
| `priprava` | rozpracovaná aplikace: karta bez odkazu, se štítkem „V přípravě“ |
| `archiv` | vyřazená aplikace: skrytá z katalogu, adresa a QR kód dál fungují |

- Štítek **„Nové“** si úvodní stránka spočítá sama z pole `zverejneno`: zobrazuje se 14 dní od zveřejnění a pak sám zmizí.
- Stav se proto kvůli štítku „Nové“ nepřepíná. Stavy `nove` a `bezne` se už nepoužívají.
- Novou aplikaci zveřejni se stavem `nasazeno` a s dnešním datem v `zverejneno` i `aktualizace`.

## 6a. Pořadí a připnutí

- Úvodní stránka řadí aplikace sama, pořadí záznamů v `katalog.json` na výpis nemá vliv:
  1. připnuté aplikace (naposledy připnutá první),
  2. ostatní od nejnovější podle `zverejneno`,
  3. aplikace ve stavu `priprava` na konci.
- Připnutí = pole `pripnuto` s dnešním datem. Připnutá karta má vpravo v řádku štítků bombu, po najetí na ni se rozvine vlaječka „BOMBA!“.
- Připnutí platí 30 dní od data v `pripnuto`, pak se aplikace zařadí mezi ostatní sama. Pole lze smazat i dříve (odepnutí).
- Připnuté smějí být nejvýš 3 aplikace. Při připnutí čtvrté se pole `pripnuto` odstraní u té, která je připnutá nejdéle.
- Připínat a odepínat smí jen správce katalogu. Aplikace ve stavu `priprava` se nepřipínají.

## 6b. Vhodnost pro mobil

| Hodnota `zarizeni` | Význam | Štítek na kartě |
|---|---|---|
| `mobil` | aplikace je optimalizována pro použití na mobilu | ikonka telefonu, „mobil“ |
| `pocitac` | aplikace potřebuje větší obrazovku nebo myš | ikonka monitoru, „na počítač“ |

- Hodnotu `mobil` smí mít jen aplikace, která na šířce displeje 390 px:
  - se vejde bez posouvání stránky do strany,
  - jde celá ovládat prstem, bez najetí myší a bez klávesnice,
  - má tlačítka a ovládací prvky nejméně 40 px velké.
- Ostatní aplikace mají `pocitac`. Když si autor není jistý, zvolí `pocitac`.
- Lišta na úvodní stránce má přepínač „Jen pro mobil“.

## 6c. Skrytá aplikace

- Stav `skryta` použije učitel, když chce aplikaci používat nebo vyzkoušet jen přes odkaz či QR kód, bez karty v katalogu (zkouška naostro, aplikace pro jednu třídu, rozpracovaná verze pro kolegu nebo garanta).
- Skrytá aplikace má normální složku `slug/` se všemi soubory podle bodu 7 a adresu `https://aplikace.gympb.cz/slug/`.
- **Skrytí nic nechrání.** Aplikace je ve veřejném repozitáři i v souboru `katalog.json` a otevře ji každý, kdo zná odkaz. Nesmí proto obsahovat nic, co by nemělo být veřejné.
- Pro skrytou aplikaci platí všechna pravidla jako pro ostatní (soukromí, cizí zdroje, licence, patička s autorem).
- Do hlavičky skryté aplikace se vloží `<meta name="robots" content="noindex">`, aby ji nezobrazovaly vyhledávače. Při přepnutí do stavu `nasazeno` se značka odstraní.
- Skrytá aplikace nemá `zverejneno`, dokud se poprvé neobjeví v katalogu. Při prvním přepnutí do stavu `nasazeno` dostane dnešní datum, a tedy i štítek „Nové“. Aplikace, která už v katalogu byla a znovu se skryje, si původní `zverejneno` ponechá.
- Skrytou aplikaci nelze připnout.

## 7. Složka aplikace

Každá aplikace má vlastní složku `slug/` s těmito soubory:

| Soubor | Obsah |
|---|---|
| `index.html` | aplikace v jednom souboru |
| `karta.svg` | ilustrace na kartu v katalogu, poměr stran 8 : 3 (např. 320 × 120) |
| `nahled.png` | náhled 1200 × 630 px pro sdílení odkazu, PNG nejvýše 300 KB (snímek aplikace nebo karta s názvem; obrázek zmenši, např. na 256 barev) |
| `qr.png` | QR kód na adresu `https://aplikace.gympb.cz/slug/` |
| `fonty/` | písma aplikace (pokud je používá) |

V aplikaci musí být:
- nahoře odkaz „← Všechny školní aplikace“ s `href="../"`,
- dole patička: `Autor: Jméno Příjmení · Licence CC BY 4.0 · Aktualizace: D. M. RRRR`,
- v hlavičce `<html lang="cs">`, `<meta charset="utf-8">`, `<title>`, `<meta name="description">`, `<meta name="author">`.
- v hlavičce také značky pro náhled při sdílení odkazu (chat, Classroom, Teams, e-mail). Adresy musí být **úplné** (relativní `og:image` většina služeb ignoruje). Použij tento blok, `slug`, název a popis vezmi z `katalog.json`:

```html
<meta property="og:type" content="website">
<meta property="og:site_name" content="gymplikace">
<meta property="og:locale" content="cs_CZ">
<meta property="og:title" content="Název aplikace">
<meta property="og:description" content="Popis aplikace">
<meta property="og:url" content="https://aplikace.gympb.cz/slug/">
<meta property="og:image" content="https://aplikace.gympb.cz/slug/nahled.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

  Stejné značky má i úvodní stránka katalogu (náhled `assets/obrazky/nahled.png`). U archivovaných aplikací se nepoužívají. Při změně názvu nebo popisu aplikace v `katalog.json` uprav i tyto značky a při změně vzhledu aplikace obnov `nahled.png`.

### Styl ilustrace karty

Humorná knižní perokresba tenkou, lehce roztřesenou sépiovou linkou s volnými, nedotaženými obrysy. Kolorovaná průsvitnými vodovými barvami s rozpitými okraji, které přesahují linku. Tlumená zemitá paleta (okr, cihlová, olivová, šedomodrá) na teplém krémovém papíře se zrnitou texturou. Stíny se šrafují šikmými čarami. Postavy jsou dobromyslné karikatury s velkou hlavou a drobným tělem. Popisky jsou psané kurzívou patkového písma. Žádné barevné přechody, 3D efekty, fotografie ani loga a značky výrobců.

## 8. Soukromí a cizí zdroje

- Aplikace nesbírají osobní údaje, nevyžadují přihlášení a **neměří návštěvnost**: žádná počítadla, analytika ani identifikátory návštěvníků.
- Nic se nenačítá z cizích serverů: písma jsou ve složce aplikace nebo v `assets/fonty/`, žádné Google Fonts, CDN ani vložené přehrávače.
- Odkazy na cizí stránky (např. video na YouTube) jsou jen obyčejné odkazy, které se otevřou v novém okně.

## 9. Co neměnit bez výslovného pokynu

- `manifest.webmanifest`, `sw.js` (instalace jako aplikace; při změně seznamu souborů v `sw.js` zvyš `VERZE`), `index.html` v kořeni (úvodní stránka katalogu), `README.md`, `PRAVIDLA.md`, `CNAME`, `robots.txt`, `assets/`, `nastroje/`, `.github/`.
- Záznamy v katalogu a složky jiných aplikací.
- Složku aplikace nikdy nemaž. Vyřazená aplikace dostane stav `archiv`.

## 10. Commity

- Jeden commit = jedna změna.
- Zpráva česky ve tvaru „Název aplikace: co se změnilo“.

## 11. Portfolio studentských prací

Portfolio je oddělené od katalogu: nepatří do `katalog.json`, nezobrazuje se v katalogu a na hlavní stránce na něj vede jen odkaz v patičce. Prohlíží se na stránce `portfolio/`, která ukazuje složky jako v průzkumníku. Vyhledávače je nesmějí indexovat (`robots.txt` a značka `noindex`).

**Struktura (přesně pět úrovní):**

```
portfolio/
  2026-27/                      školní rok (tvar 2026-27)
    informatika/                předmět
      4a-sen/                   skupina studentů
        binarni-soustava/       téma
          kocour-tom_prevodnik/ práce: prezdivka_nazev-prace
            index.html
```

- Názvy všech složek jsou malá písmena bez diakritiky a mezer, slova se oddělují pomlčkou. Složka práce má tvar `prezdivka_nazev-prace` (mezi přezdívkou a názvem jedno podtržítko).
- Zobrazované názvy (např. „Binární soustava“, „4A-SEN“) se berou z názvu složky. Název s diakritikou lze doplnit v `portfolio/nazvy.json` (klíč je název složky nebo celá cesta, hodnota zobrazovaný název). Žádné další soubory s údaji o práci se nepíšou.
- **Autoři jsou uvedeni přezdívkou nebo iniciály, celým jménem jen s jejich souhlasem.** Při celém jméně je v názvu složky jméno bez diakritiky (`jan-novak_prevodnik`) a zobrazovaný tvar s diakritikou je v `portfolio/nazvy.json` (klíč `jan-novak`).
- Práce nahrává vyučující, ověří, že splňuje pravidla z bodu 8, a **zodpovídá za její obsah**. Na žádost autora nebo zákonného zástupce se práce stáhne.
- Platí totéž co pro aplikace: žádné cizí zdroje, žádná analytika, žádné odesílání dat.
- **Jednotný rámec.** Každá zveřejněná práce má nahoře odkaz „← Zpět do portfolia“ (na složku tématu) a dole patičku „Gymnázium Příbram · Autor: přezdívka · Licence CC BY 4.0 (jen autorský obsah práce)“ s druhým řádkem „Případná jména, postavy a značky třetích stran patří jejich vlastníkům a jsou použity jen pro výukové účely.“ Licence CC BY 4.0 se nevztahuje na cizí postavy, značky a díla; práce, která cizí postavu nebo logo přímo zobrazuje, se zveřejňuje jen po zvážení vyučujícím. Rámec je v práci označen komentáři `gp-ramec` (styl, pruh, patička) a při úpravě se nahrazuje, ne zdvojuje. Fonty se berou ze sdíleného `assets/fonty/fonty.css` (od složky práce `../../../../../../assets/fonty/fonty.css`), ne z internetu.
- **Sdílené knihovny.** Ikony (Font Awesome, Lucide), React a písma jsou jednou v `assets/portfolio/` (`pisma/pisma.css`, `fa/css/all.min.css`, `lucide.min.js`, `react/`) a práce je načítá cestou `../../../../../../assets/portfolio/…`. Do složky práce se nekopírují. Chybějící písmo nebo knihovna se přidá do této složky.
- Jedna práce má nejvýše **5 MB**. Žádná videa ani velké obrázky.
- Práce se do portfolia nepřidávají přes `katalog.json` ani přes administraci v Macaly, jen nahráním složky do repozitáře.

**Kontrola a seznam prací.** Skript `nastroje/portfolio-index.py` (spouští se automaticky po každé změně ve složce `portfolio/`, ručně `python3 nastroje/portfolio-index.py`) ověří strukturu a názvy, velikost, přítomnost `index.html` a cizí zdroje, doplní `noindex` a sestaví `portfolio/index.json`. Práci s chybou ani s varováním (cizí zdroj) neuvede v seznamu. Varování může vyučující potvrdit přidáním cesty práce do `portfolio/povolene.json`. `portfolio/index.json` se nikdy nepíše ručně.

## 12. Zajímavé weby a aplikace (odkazy na cizí tvůrce)

Zajímavé aplikace a stránky jiných tvůrců se uvádějí na samostatné stránce `odkazy/` (https://aplikace.gympb.cz/odkazy/). Nepatří do `katalog.json`, nepočítají se mezi naše aplikace a na úvodní stránce na ně vede jen odkaz v patičce.

- Údaje jsou **pouze** v souboru `odkazy.json` v kořeni repozitáře (`{"aktualizace", "odkazy": [...]}`). Platí pro něj stejná pravidla úpravy jako pro `katalog.json` (bod 2): měň jen dotčený záznam, UTF-8, odsazení 2 mezery, platný JSON.
- Pole záznamu: `nazev`, `autor`, `url` (úplná adresa `https://…`), `popis` (1–2 věty vlastními slovy, nikdy ne zkopírovaný text z cizího webu), `predmet` (jako v bodě 5), `rocnik` (jen štítky z bodu 4), `jazyk` (seznam kódů, např. `cs`, `en`, `de`), `pridano` a `overeno` (`RRRR-MM-DD`), `stav` (`aktivni`, `nedostupny`, `skryty`). Volitelně `licence` (licence cílového obsahu, jen pokud ji autor uvádí).
- `pridano` se nastaví jednou a nemění se, `overeno` se mění při každé kontrole, že odkaz funguje. Stav `nedostupny` se na stránce označí, `skryty` se nezobrazí.
- Na stránce je vždy viditelné upozornění, že odkazy vedou mimo web gymplikace a že se na ně nevztahuje licence CC BY 4.0, pod kterou jsou naše aplikace, ani když je vytvořili naši studenti. Upozornění je záměrně stručné. Každý odkaz je označen jako externí, ukazuje doménu a otevírá se v novém okně s `rel="noopener noreferrer"`. Upozornění ani označení se neodstraňují. Totéž platí pro tlačítko „Web nebo webová aplikace“, které v překryvném okně vysvětluje rozdíl mezi webem (obsah ke čtení) a webovou aplikací (program v prohlížeči); seznam oba druhy záměrně nerozlišuje.
- Z cizích webů se nic nenačítá a nekopíruje: žádné ikony, náhledy, snímky, písma ani vložený obsah, jen text a odkaz (bod 8).
- Odkazy se spravují v administraci Macaly (záložka Odkazy, průvodce o třech krocích) nebo přímo v souboru. Administrace zapisuje stejný formát jako web čte: pevné pořadí polí, 2 mezery, každý prvek pole na vlastním řádku.
- Zveřejňovat smí jen správce katalogu a pověření učitelé. Do seznamu se nepřidávají stránky s osobními údaji žáků ani stránky, které vyžadují přihlášení nebo platbu, aniž by to bylo v popisu uvedeno.

## Kontrolní seznam pro novou aplikaci

1. Složka `slug/` s `index.html`, `karta.svg`, `nahled.png`, `qr.png`.
2. V aplikaci odkaz zpět, patička s autorem a licencí, žádné cizí zdroje ani počítadla.
   V hlavičce značky `og:*` s úplnými adresami a `nahled.png` do 300 KB (bod 7).
3. Záznam v `katalog.json` se všemi povinnými poli, ročníky jen ze seznamu v bodě 4, `zarizeni` podle bodu 6b, `stav: "nasazeno"`, `zverejneno` a `aktualizace` s dnešním datem.
4. Soubor `katalog.json` je platný JSON a ostatní záznamy zůstaly beze změny.
