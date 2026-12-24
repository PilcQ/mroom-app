# M Room -jono puhelimeen

[![Deploy](https://github.com/PilcQ/mroom-app/actions/workflows/pages.yml/badge.svg)](https://github.com/PilcQ/mroom-app/actions/workflows/pages.yml)
[![Release](https://img.shields.io/github/v/release/PilcQ/mroom-app)](https://github.com/PilcQ/mroom-app/releases)
[![License](https://img.shields.io/github/license/PilcQ/mroom-app)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/PilcQ/mroom-app)](https://github.com/PilcQ/mroom-app/commits/main)
[![Issues](https://img.shields.io/github/issues/PilcQ/mroom-app)](https://github.com/PilcQ/mroom-app/issues)
[![Stars](https://img.shields.io/github/stars/PilcQ/mroom-app?style=flat)](https://github.com/PilcQ/mroom-app/stargazers)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-pilcq-FFDD00?logo=buymeacoffee&logoColor=black)](https://www.buymeacoffee.com/pilcq)

**Avaa: https://pilcq.github.io/mroom-app/**

Yhden M Room -liikkeen jonotilanne puhelimen kotinäytöllä. Valitse liike kerran, tallenna sivu kotinäytölle, ja kuvake avaa aina saman liikkeen tiedot. Epävirallinen, ei M Roomin tekemä.

<img src="images/sovellus.png" width="300" alt="Sovellus: suosikkiliikkeet ja niiden odotusajat yläreunassa, valitun liikkeen odotusaika 12 minuuttia ja parturit">

Kuvassa on esimerkkitietoja.

## Mitä näkyy

- **Suosikkiliikkeet** yläreunassa ja kunkin odotusaika vierekkäin. Lisää liike suosikkeihin tähdestä
- Arvioitu odotusaika isolla, värinä vihreä (alle 20 min), keltainen (alle 60 min) tai punainen
- Auki, sulkeutuu pian tai suljettu, ja milloin liike seuraavaksi aukeaa
- Jonossa, palveltavana ja partureita töissä
- Parturit kuvineen ja kunkin oma jono, kun liike on auki
- **Liity jonoon** -painike M Roomin omaan jonotukseen
- Aukioloajat seuraavalle seitsemälle päivälle
- Osoite, reittiohjeet, puhelin ja sähköposti
- Palvelut ja hinnat
- Tiedot päivittyvät minuutin välein, ja viimeisimmät tiedot näkyvät myös ilman verkkoa

## Tallenna kotinäytölle

1. Avaa https://pilcq.github.io/mroom-app/ ja valitse kaupunki ja liike, tai napauta **Lähin liike**, joka valitsee lähimmän liikkeen puhelimen sijainnin perusteella.
2. Sovelluksen yläosassa on puhelimella ohje **Lisää puhelimen aloitusnäytölle** (sen voi sulkea ×-napista):
   - **iPhone ja iPad:** avaa osoite Safarissa, valitse **Jaa** (neliö ja nuoli ylös; uudemmissa iOS-versioissa valikon **⋯** takana) → **Lisää Koti-valikkoon** → **Lisää**.
   - **Android:** avaa osoite Chromessa ja valitse **Asenna**, jos sivu ehdottaa sitä. Muuten valikko **⋮** → **Lisää aloitusnäytölle** → **Asenna**.
3. Kuvake avaa aina valitsemasi liikkeen. Liikkeen tunnus on osoitteessa (`?shop=72`), ja jokaisella liikkeellä on oma sovellusmanifestinsa, joten voit tallentaa useamman liikkeen omiksi kuvakkeikseen.

Liikkeen voi vaihtaa sivun alalaidan **Vaihda liike** -linkistä.

## Miten se toimii

- `app/`: staattinen sivusto (HTML, CSS, JavaScript, ei riippuvuuksia). GitHub Pages julkaisee sen.
- `supabase/functions/mroom/`: pieni välityspalvelu (Supabase Edge Function). M Roomin julkinen jonorajapinta ei salli hakua selaimesta, joten välitys hakee tiedot, lisää CORS-otsakkeen ja karsii vastauksesta pois kaiken, mitä sovellus ei näytä.
- `supabase/migrations/`: suuntaa-antava käyttäjälaskuri. Puhelin luo satunnaisen tunnisteen ja kertoo sen enintään kerran päivässä Supabaseen. Sivun alareunassa näkyy, montako eri laitetta on ollut käytössä viimeisen 7 päivän aikana. Tauluun ei tallenneta nimeä, IP-osoitetta tai valittua liikettä, ja yli viikon vanhat rivit poistetaan.
- `tools/build.mjs`: rakentaa `dist/`-kansion ja tekee jokaiselle liikkeelle oman manifestin. Julkaisu ajetaan joka pushilla ja kerran viikossa, jotta uudet liikkeet saavat manifestin.

```sh
npm test          # välityspalvelun testit
npm run build     # dist/
```

Välityspalvelun julkaisu: `supabase functions deploy mroom --no-verify-jwt`, ja osoite `app/config.js`:ään.

## Liittyvät

- [M Room Home Assistant -integraatio](https://github.com/PilcQ/ha-mroom)
- [M Room -kortti Home Assistantiin](https://github.com/PilcQ/ha-mroom-card)

## Tuki

Löysitkö vian tai keksitkö parannuksen? Avaa [issue](https://github.com/PilcQ/mroom-app/issues).

Jos sovellus säästää jonotusaikaa, voit tarjota kahvin:

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-pilcq-FFDD00?logo=buymeacoffee&logoColor=black&style=for-the-badge)](https://www.buymeacoffee.com/pilcq)

Tämä on epävirallinen sovellus. M Room on omistajansa tavaramerkki. Jonotiedot tulevat M Roomin julkisesta palvelusta.
