# PokeValue Collector 📦

Un'app mobile per tracciare e valorizzare la tua collezione di carte e prodotti Pokémon. Integra i prezzi in tempo reale da **CardMarket** e permette di gestire ogni elemento con condizione, lingua e quantità.

---

## ✨ Funzionalità

- **Aggiunta manuale** di carte e prodotti sigillati (ETB, booster box, ecc.)
- **Auto-fill da CardMarket** — incolla un link e l'app estrae automaticamente prezzo e foto
- **Collezione personale** — griglia con filtro, ricerca e ordinamento per nome/valore/data
- **Aggiornamento prezzi** — rifetch automatico dei prezzi CardMarket per tutti gli elementi con link salvato
- **Valore totale** della collezione calcolato in tempo reale
- Supporto per **condizione**, **lingua** e **quantità** per ogni elemento
- [In arrivo] Ricerca carta da API quando viene trovata un'API con prezzi completi

---

## 🛠️ Stack tecnico

| Tecnologia | Uso |
|---|---|
| [Expo SDK 54](https://expo.dev) | Framework React Native |
| [React Navigation v7](https://reactnavigation.org) | Navigazione Stack + Bottom Tabs |
| [NativeWind v4](https://www.nativewind.dev) | Styling con Tailwind CSS |
| [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) | Persistenza locale della collezione |
| [TCGDex API](https://tcgdex.dev) | Dati carte Pokémon (disabilitato, prezzi incompleti) |
| CardMarket (scraping HTML) | Prezzi e immagini prodotti |

---

## 🚀 Setup — Come farlo girare sul tuo PC

### Prerequisiti

- **Node.js** 18+ → [nodejs.org](https://nodejs.org)
- **npm** (incluso con Node.js)
- **Expo Go** installato sul telefono → [App Store](https://apps.apple.com/app/expo-go/id982107779) / [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
- Telefono e PC sulla **stessa rete Wi-Fi**

### 1. Clona il repository

```bash
git clone https://github.com/guglielmoserpenti/PokeValue-Collector.git
cd PokeValue-Collector
```

### 2. Installa le dipendenze

```bash
npm install
```

### 3. Avvia il server di sviluppo

```bash
npx expo start --clear
```

### 4. Apri l'app sul telefono

- **Android**: scansiona il QR code che appare nel terminale con l'app Expo Go
- **iOS**: scansiona il QR code con la **fotocamera** di sistema (non serve aprire Expo Go manualmente)

> ⚠️ Se il QR code non funziona, premi `w` nel terminale per aprire nel browser, o `a`/`i` per emulatori Android/iOS.

---

## 📱 Come usare l'app

### Aggiungere un prodotto o carta

1. Apri la tab **Aggiungi** (icona +)
2. Nella sezione **Auto-fill da CardMarket**:
   - Vai su [cardmarket.com](https://www.cardmarket.com), cerca il prodotto
   - Copia il link della pagina e incollalo nel campo
   - Premi ↓ per importare automaticamente prezzo, nome e foto
3. Completa i campi mancanti (lingua, quantità, ecc.)
4. Premi **Salva in Collezione**

### Visualizzare la collezione

- Apri la tab **Collection**
- Usa la barra di ricerca o i filtri per trovare elementi specifici
- Premi **Aggiorna Prezzi** per rinfrescare i prezzi di tutti gli elementi con link CardMarket

### Dettaglio carta

- Tocca qualsiasi elemento nella collezione o in Home per aprire il dettaglio completo
- Da lì puoi modificare condizione, lingua e quantità

---

## 📁 Struttura del progetto

```
PokeValue-Collector/
├── App.tsx                      # Entry point — NavigationContainer + SafeAreaProvider
├── src/
│   ├── components/
│   │   ├── HomeHeader.tsx       # Header home con valore totale
│   │   ├── RecentAdditions.tsx  # Sezione "aggiunti di recente" in Home
│   │   ├── ScanCardButton.tsx   # Pulsante CTA in Home
│   │   └── BentoStats.tsx       # Statistiche collezione (placeholder)
│   ├── navigation/
│   │   └── AppNavigator.tsx     # Stack + Tab navigator
│   ├── screens/
│   │   ├── HomeScreen.tsx
│   │   ├── CollectionScreen.tsx # Griglia collezione + refresh prezzi
│   │   ├── ScannerScreen.tsx    # Aggiunta manuale + auto-fill CardMarket
│   │   └── CardDetailScreen.tsx # Dettaglio e modifica elemento
│   └── utils/
│       ├── storage.ts           # AsyncStorage CRUD + calcoli valore
│       ├── cardmarket.ts        # Scraper HTML CardMarket (prezzo + immagine)
│       └── imageHelper.ts       # Gestione header Referer per immagini S3 CardMarket
```

---

## ⚙️ Note tecniche

### Immagini CardMarket
Le immagini dei prodotti su CardMarket sono ospitate su `product-images.s3.cardmarket.com` e richiedono un header `Referer: https://www.cardmarket.com/` per essere caricate. Questo viene gestito automaticamente da `imageHelper.ts`.

### Dati locali
Tutti i dati della collezione sono salvati localmente sul dispositivo tramite `AsyncStorage`. Non è richiesto nessun account o backend. Ogni utente ha la propria collezione privata.

### Aggiornamento prezzi
Solo gli elementi aggiunti con un link CardMarket possono essere aggiornati automaticamente. Gli elementi senza link devono essere aggiornati manualmente.

---

## 📄 Licenza

MIT
