const tmi = require('tmi.js');
const { chromium } = require('playwright');
const chalk = require('chalk');

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const TARGET_CHANNEL = 'crowloh';
const MIN_VIEWERS = 290;
const MAX_VIEWERS = 510;
const VIEWERS_PER_BROWSER = 40;
const MAX_CONCURRENT_BROWSERS = Math.ceil(MAX_VIEWERS / VIEWERS_PER_BROWSER);

// ─── BOT ACCOUNTS ─────────────────────────────────────────────────────────────
// [username, oauth_token] — fill in tokens from https://twitchapps.com/tmi/
const BOTS = [
  ['xXDragonSlayer99Xx', ''],
  ['LunaNightshade', ''],
  ['PixelWarrior42', ''],
  ['ShadowVortex_', ''],
  ['CrimsonEcho', ''],
  ['NeonTiger_YT', ''],
  ['StarGazer_88', ''],
  ['BlazeFury_', ''],
  ['CyberKitten_', ''],
  ['MysticFrost', ''],
  ['ThunderBolt_7', ''],
  ['SilentWraith', ''],
  ['FrostByte__', ''],
  ['VoidWalker_', ''],
  ['EmberRose_', ''],
  ['StormChaser_1', ''],
  ['NightOwl_22', ''],
  ['CrystalMyth', ''],
  ['IronWolf_77', ''],
  ['VelvetShadow', ''],
  ['DarkPhoenix_', ''],
  ['RadiantAura', ''],
  ['FrozenEmber', ''],
  ['GhostRider_9', ''],
  ['LunarTides', ''],
  ['SavageDemon_', ''],
  ['GoldenFleece', ''],
  ['TwilightFox', ''],
  ['ArcaneMage_', ''],
  ['StormDancer', ''],
  ['BloodMoon__', ''],
  ['SilverStrike', ''],
  ['FireCracker_', ''],
  ['OceanEyes_1', ''],
  ['ShadowMist_', ''],
  ['CrimsonTide', ''],
  ['WildHeart__', ''],
  ['FrostFang_', ''],
  ['StarDust_77', ''],
  ['ViperStrike', ''],
  ['NightShade_', ''],
  ['BlazingSun', ''],
  ['EchoChamber', ''],
  ['GhostWalker', ''],
  ['IronClad__', ''],
  ['MoonlitPath', ''],
  ['StormBringer', ''],
  ['FallenAngel', ''],
  ['CrystalClear', ''],
  ['DarkMatter_', ''],
  ['ElectricSheep', ''],
  ['FrostBitten', ''],
  ['GoldenEagle', ''],
  ['IcePhoenix_', ''],
  ['JadeDragon_', ''],
  ['LunarEclipse', ''],
  ['MysticRiver', ''],
  ['NightCrawler', ''],
  ['OceanBreeze', ''],
  ['PhantomX__', ''],
  ['QuantumLeap', ''],
  ['RavenClaw_', ''],
  ['ShadowFang_', ''],
  ['SilentStorm', ''],
  ['SolarFlare_', ''],
  ['Starlight__', ''],
  ['StormSurge_', ''],
  ['ThunderClap', ''],
  ['TwilightZone', ''],
  ['VenomStrike', ''],
  ['WildFire___', ''],
  ['WinterFrost', ''],
  ['XenonBlast', ''],
  ['YellowBrick', ''],
  ['ZenMaster__', ''],
  ['AlphaWolf__', ''],
  ['BetaTest_1', ''],
  ['ChaosTheory', ''],
  ['DeltaForce_', ''],
  ['EchoLima___', ''],
  ['Foxtrot___', ''],
  ['GammaRay___', ''],
  ['HotelBravo', ''],
  ['IndigoRain', ''],
  ['Juliett___', ''],
  ['KiloPascal', ''],
  ['LimaCharlie', ''],
  ['MikeRomeo_', ''],
  ['November_7', ''],
  ['OscarMike_', ''],
  ['PapaBear__', ''],
  ['Quebec___', ''],
  ['RomeoDelta', ''],
  ['SierraTango', ''],
  ['TangoUniform', ''],
  ['Uniform___', ''],
  ['Victor____', ''],
  ['Whiskey___', ''],
  ['XRayVision', ''],
  ['YankeeDoodle', ''],
  ['ZuluWarrior', ''],
  ['AlphaBravo', ''],
  ['CharlieDog', ''],
  ['EchoFoxtrot', ''],
  ['GolfHotel_', ''],
  ['IndiaJuliet', ''],
  ['KiloLima__', ''],
  ['MikeNov_', ''],
  ['OscarPapa_', ''],
  ['QuebecRomeo', ''],
  ['SierraTango', ''],
  ['UniformVictor', ''],
  ['WhiskeyXRay', ''],
  ['YankeeZulu', ''],
  ['AlphaBeta_', ''],
  ['GammaDelta', ''],
  ['Epsilon___', ''],
  ['ZetaTheta_', ''],
  ['IotaKappa_', ''],
  ['LambdaMu__', ''],
  ['NuXiOmi__', ''],
  ['PiRhoSigma', ''],
  ['TauUpsilon', ''],
  ['PhiChiPsi', ''],
  ['Omega____', ''],
  ['Aether____', ''],
  ['Boreas____', ''],
  ['Chronos___', ''],
  ['Demeter___', ''],
  ['Erebus____', ''],
  ['Gaia_______', ''],
  ['Hades_____', ''],
  ['Iris_______', ''],
  ['Kronos____', ''],
  ['Leto_______', ''],
  ['Moros_____', ''],
  ['Nyx________', ''],
  ['Oceanus___', ''],
  ['Pontus____', ''],
  ['Rhea_______', ''],
  ['Selene____', ''],
  ['Thanatos__', ''],
  ['Uranus____', ''],
  ['Vesta_____', ''],
  ['Zephyrus__', ''],
  ['Athena____', ''],
  ['Apollo____', ''],
  ['Artemis___', ''],
  ['Ares_______', ''],
  ['Aphrodite', ''],
  ['Dionysus__', ''],
  ['Hephaestus', ''],
  ['Hermes____', ''],
  ['Hestia_____', ''],
  ['Persephone', ''],
  ['Poseidon__', ''],
  ['Zeus_______', ''],
  ['Achilles__', ''],
  ['Heracles__', ''],
  ['Perseus___', ''],
  ['Odysseus__', ''],
  ['Orpheus___', ''],
  ['Jason_____', ''],
  ['Theseus___', ''],
  ['Hector____', ''],
  ['Paris______', ''],
  ['Ajax_______', ''],
  ['Diomedes__', ''],
  ['Nestor____', ''],
  ['Menelaus_', ''],
  ['Agamemnon', ''],
  ['Patroclus', ''],
  ['Cassandra', ''],
  ['Andromache', ''],
  ['Helen_____', ''],
  ['Clytemnest', ''],
  ['Iphigenia', ''],
  ['Electra___', ''],
  ['Orestes___', ''],
  ['Antigone__', ''],
  ['Ismene____', ''],
  ['Creon_____', ''],
  ['Oedipus___', ''],
  ['Jocasta___', ''],
  ['Tiresias__', ''],
  ['Medea_____', ''],
  ['Circe_____', ''],
  ['Calypso___', ''],
  ['Penelope__', ''],
  ['Nausicaa_', ''],
  ['Alcinous_', ''],
  ['Laertes___', ''],
  ['Telemachus', ''],
  ['Eumaeus___', ''],
  ['Polyphemus', ''],
  ['Scylla____', ''],
  ['Charybdis', ''],
  ['Cerberus_', ''],
  ['Chimera___', ''],
  ['Hydra______', ''],
  ['Minotaur_', ''],
  ['Pegasus___', ''],
  ['Phoenix___', ''],
  ['Griffin___', ''],
  ['Basilisk_', ''],
  ['Kraken____', ''],
  ['Leviathan', ''],
  ['Behemoth_', ''],
  ['Sphinx____', ''],
  ['Harpy_____', ''],
  ['Centaur___', ''],
  ['Satyr_____', ''],
  ['Nymph_____', ''],
  ['Dryad_____', ''],
  ['Naiad_____', ''],
  ['Oread_____', ''],
  ['Aura______', ''],
  ['Nike_______', ''],
  ['Eris_______', ''],
  ['Nemesis___', ''],
  ['Tyche_____', ''],
  ['Hebe_______', ''],
  ['Eileithyia', ''],
  ['Horae_____', ''],
  ['Moirai____', ''],
  ['Furies____', ''],
  ['Gorgon____', ''],
  ['Medusa____', ''],
  ['Stheno____', ''],
  ['Euryale___', ''],
  ['Graeae____', ''],
  ['Hesperides', ''],
  ['Charites__', ''],
  ['Muses_____', ''],
  ['Calliope_', ''],
  ['Clio_______', ''],
  ['Erato_____', ''],
  ['Euterpe__', ''],
  ['Melpomene', ''],
  ['Polyhymnia', ''],
  ['Terpsichore', ''],
  ['Thalia____', ''],
  ['Urania____', ''],
  ['Aeolus____', ''],
  ['Notus_____', ''],
  ['Boreas____', ''],
  ['Eurus_____', ''],
  ['Zephyrus__', ''],
  ['Helios____', ''],
  ['Eos________', ''],
  ['Selene____', ''],
  ['Atlas_____', ''],
  ['Prometheus', ''],
  ['Epimetheus', ''],
  ['Cronus____', ''],
  ['Rhea_______', ''],
  ['Coeus_____', ''],
  ['Phoebe____', ''],
  ['Crius_____', ''],
  ['Theia_____', ''],
  ['Hyperion_', ''],
  ['Themis____', ''],
  ['Mnemosyne', ''],
  ['Iapetus__', ''],
  ['Tethys____', ''],
  ['Oceanus___', ''],
  ['Python____', ''],
  ['Ladon_____', ''],
  ['Cetus_____', ''],
  ['Echidna___', ''],
  ['Typhon____', ''],
  ['Orthrus___', ''],
  ['Lernaean__', ''],
  ['Nemean____', ''],
  ['Stymphalian', ''],
  ['Ceryneian', ''],
  ['Erymanthian', ''],
  ['Cretan____', ''],
  ['Pentheus__', ''],
  ['Actaeon___', ''],
  ['Callisto__', ''],
  ['Io_________', ''],
  ['Europa____', ''],
  ['Leda_______', ''],
  ['Danae_____', ''],
  ['Alcmene___', ''],
  ['Semele____', ''],
  ['Maia_______', ''],
  ['Metis_____', ''],
  ['Thetis____', ''],
  ['Peleus____', ''],
  ['Anchises_', ''],
  ['Aeneas____', ''],
  ['Dido_______', ''],
  ['Turnus____', ''],
  ['Latinus___', ''],
  ['Amata_____', ''],
  ['Lavinia___', ''],
  ['Ascanius_', ''],
  ['Evander___', ''],
  ['Pallas____', ''],
  ['Camilla___', ''],
  ['Lausus____', ''],
  ['Mezentius', ''],
  ['Tarquinus', ''],
  ['Brutus____', ''],
  ['Collatinus', ''],
  ['Lucretia_', ''],
  ['Cloelia___', ''],
  ['Mucius____', ''],
  ['Horatius_', ''],
  ['Cocles____', ''],
  ['Scaevola_', ''],
  ['Coriolanus', ''],
  ['Cincinnatus', ''],
  ['Fabius____', ''],
  ['Marcellus', ''],
  ['Scipio____', ''],
  ['Hannibal_', ''],
  ['Hasdrubal', ''],
  ['Mago_______', ''],
  ['Syphax____', ''],
  ['Masinissa', ''],
  ['Jugurtha_', ''],
  ['Mithridates', ''],
  ['Tigranes_', ''],
  ['Cleopatra', ''],
  ['Ptolemy___', ''],
  ['Seleucus_', ''],
  ['Antiochus', ''],
  ['Demetrius', ''],
  ['Philip____', ''],
  ['Alexander', ''],
  ['Darius____', ''],
  ['Xerxes____', ''],
  ['Cyrus______', ''],
  ['Cambyses_', ''],
  ['Artaxerxes', ''],
  ['Tomyris___', ''],
  ['Sargon____', ''],
  ['Hammurabi', ''],
  ['Nebuchadnezzar', ''],
  ['Ashurbanipal', ''],
  ['Sennacherib', ''],
  ['TiglathPileser', ''],
  ['Shalmaneser', ''],
  ['Esarhaddon', ''],
  ['Nabopolassar', ''],
  ['Nabonidus_', ''],
  ['Belshazzar', ''],
  ['Esther____', ''],
  ['Mordecai_', ''],
  ['Nehemiah_', ''],
  ['Ezra_______', ''],
  ['Zerubbabel', ''],
  ['Joshua____', ''],
  ['Judas______', ''],
  ['Simon_____', ''],
  ['John_______', ''],
  ['James_____', ''],
  ['Andrew____', ''],
  ['Thomas____', ''],
  ['Matthew___', ''],
  ['Bartholomew', ''],
  ['Thaddaeus', ''],
  ['Matthias_', ''],
  ['Paul_______', ''],
  ['Barnabas_', ''],
  ['Silas______', ''],
  ['Timothy___', ''],
  ['Titus______', ''],
  ['Luke_______', ''],
  ['Mark_______', ''],
  ['Priscilla', ''],
  ['Aquila____', ''],
  ['Apollos___', ''],
  ['Phoebe____', ''],
  ['Junia_____', ''],
  ['Andronicus', ''],
  ['Urbanus___', ''],
  ['Stachys___', ''],
  ['Apelles___', ''],
  ['Tryphena_', ''],
  ['Tryphosa_', ''],
  ['Persis____', ''],
  ['Rufus______', ''],
  ['Asyncritus', ''],
  ['Phlegon___', ''],
  ['Hermas____', ''],
  ['Patrobas_', ''],
  ['Philologus', ''],
  ['Nereus____', ''],
  ['Olympas___', ''],
  ['Gaius______', ''],
  ['Erastus___', ''],
  ['Quartus___', ''],
  ['Tertius___', ''],
  ['Sopater___', ''],
  ['Secundus_', ''],
  ['Aristarchus', ''],
  ['Tychicus_', ''],
  ['Trophimus', ''],
  ['Onesimus_', ''],
  ['Epaphras_', ''],
  ['Archippus', ''],
  ['Carpus____', ''],
  ['Crescens_', ''],
  ['Demas_____', ''],
  ['Zenas______', ''],
  ['Artemas___', ''],
  ['Eubulus___', ''],
  ['Pudens____', ''],
  ['Linus______', ''],
  ['Claudia___', ''],
  ['Epenetus_', ''],
  ['Ampliatus', ''],
  ['Herodion_', ''],
  ['Narcissus', ''],
  ['Julia______', ''],
  ['Tryphena_', ''],
  ['Persis____', ''],
];// ─── CHAT MESSAGES ────────────────────────────────────────────────────────────
const GREETINGS = [
  "Hey guys! Just got here!",
  "What's up everyone?",
  "Yo, just joined!",
  "Hello! First time watching!",
  "Hey hey hey!",
  "What's going on chat?",
  "Just popped in!",
  "Hi all!",
  "Hey! How's it going?",
  "Good evening everyone!",
  "Hello from [country]!",
  "Yo yo yo!",
  "Hey Crowloh!",
  "Just came from the raid!",
  "Hi! Let's go!",
  "Finally made it!",
  "What's good fam?",
  "Hey everyone!",
  "Just got the notification!",
  "Hello hello!",
  "What's happening?",
  "Hey hey!",
  "Good morning everyone!",
  "Afternoon all!",
  "Just woke up let's go!",
  "Let's get this bread!",
  "Yo chat!",
  "What's poppin?",
  "How we doing today?",
  "Let's gooo!",
];

const CHAT_PHRASES = [
  "LOL",
  "LMAO",
  "Pog",
  "PogChamp",
  "KEKW",
  "LUL",
  "OMEGALUL",
  "Nice!",
  "W",
  "LET'S GO",
  "GG",
  "EZ",
  "clap",
  "PogU",
  "Sadge",
  "That was sick!",
  "BROOOO",
  "AYO",
  "Wait what",
  "HUH",
  "??",
  "!",
  "No way",
  "WHAT",
  "BRO",
  "YOOO",
  "Sheesh",
  "Fire",
  "Actually insane",
  "Bro what",
  "That's crazy",
  "Insane",
  "POGGERS",
  "Let's goooo",
  "W move",
  "Big W",
  "Actually goated",
  "Underrated",
  "That's actually so good",
  "Can't believe that",
  "How???",
  "What just happened",
  "I'm dead",
  "I can't",
  "Bro stop",
  "AYO WTF",
  "Hold up",
  "Wait what",
  "Actually clean",
  "That's clean",
  "Respect",
  "Massive respect",
  "True",
  "Facts",
  "W take",
  "L take",
  "Based",
  "Real",
  "Fax",
  "No cap",
  "Fr fr",
  "Deadass",
  "Ong",
  "This is actually fire",
  "Stream is lit",
  "Vibe check passed",
  "This is a vibe",
  "Chill vibes",
  "We love to see it",
  "Love the energy",
  "Keep it up",
  "You're cracked",
  "You're actually insane at this",
  "Teach me pls",
  "How do you do that",
  "That was smooth",
  "Smooth af",
  "Clean as always",
  "Goated streamer",
  "Underrated streamer",
  "This dude is different",
  "Built different",
  "Main character energy",
  "W stream",
  "S tier stream",
  "Best stream I've seen today",
  "Glad I caught this live",
  "This is peak content",
  "I'm never leaving this stream",
  "Chat go crazy",
  "Chat is wild",
  "We out here",
  "We vibing",
  "Perfect timing",
  "Timing is impeccable",
  "Let's get this bread",
  "Grind never stops",
  "Respect the grind",
  "The grind is real",
  "Work hard play hard",
  "We love the dedication",
  "Consistency is key",
  "Keep grinding king",
  "You inspire me",
  "This is why I watch",
  "Never miss a stream",
  "Always worth it",
  "Worth staying up for",
  "Best part of my day",
  "This is therapy",
  "Better than TV",
  "Peak entertainment",
  "Can't get enough",
  "Addicted to this stream",
  "One more hour please",
  "Don't stop now",
  "We need more of this",
  "This is gold",
  "Absolute cinema",
  "Art.",
  "Beautiful",
  "Magnificent",
  "Chef's kiss",
  "Perfection",
  "No notes",
  "10/10",
  "Perfect score",
  "God tier",
  "Legendary",
  "Iconic",
  "Historical moment",
  "We witnessed greatness",
  "Tell your kids about this",
  "I was here",
  "I'm screenshoting this",
  "Clip that",
  "Someone clip that",
  "This better be clipped",
  "Clip or it didn't happen",
  "Already clipped",
  "Front page incoming",
  "Reddit front page",
  "This is going viral",
  "Twitter moment",
  "TikTok worthy",
  "YT shorts material",
  "Highlight of the week",
  "Moment of the year",
  "Actually historic",
];

const RESPONSES = {
  greeting: [
    "Hey @{user}!",
    "Hello @{user}!",
    "What's up @{user}?",
    "Yo @{user}!",
    "Welcome @{user}!",
    "Hi @{user}!",
    "Hey hey @{user}!",
    "Good to see you @{user}!",
    "Hey @{user} welcome!",
    "Yo @{user} what's good!",
  ],
  question: [
    "Great question!",
    "I was wondering that too",
    "Good point",
    "True true",
    "Facts",
    "This ^",
    "What they said",
    "I think so?",
    "Not sure tbh",
    "Let me know when you find out",
  ],
  hype: [
    "LET'S GOOOO",
    "HYPE",
    "WE GOING CRAZY",
    "LETS GO CHAT",
    "CRAZY",
    "ABSOLUTE CINEMA",
    "YOOOOO",
    "HYPEEEEE",
    "GOATED",
    "WE LOVE TO SEE IT",
  ],
  agreement: [
    "True",
    "Facts",
    "This",
    "Big facts",
    "100%",
    "Literally this",
    "Couldn't agree more",
    "Exactly what I was thinking",
    "Same",
    "Word",
  ],
  farewell: [
    "GG @{user}!",
    "Later @{user}!",
    "See you @{user}!",
    "Peace @{user}!",
    "Goodnight @{user}!",
    "Cya @{user}!",
    "Bye @{user}!",
    "See you next time @{user}!",
    "Take care @{user}!",
    "Until next time @{user}!",
  ],
};

const EMOJIS = ["Kappa", "KappaPride", "PogChamp", "LUL", "KEKW", "OMEGALUL", "Pog", "Sadge", "Clap", "EZ", "GG", "W", "L", "FeelsGoodMan", "FeelsBadMan", "FeelsWeirdMan", "monkaS", "monkaW", "PepeLaugh", "PepeHands", "Pepega", "WeirdChamp", "WideHard", "OkayChamp", "SourPls", "5Head", "3Head", "4Head", "HYPERCLAP", "PogU", "PogO", "Wokege", "Nodgers", "KKona", "Bedge", "COPIUM", "HOPIUM", "MODS", "SMOrc", "DansGame", "TriHard", "D:", ":) ", ":( ", ":D", ";)", ">:(", "B)", "O.o", ":O", ":thumbsup:", ":thumbsdown:", ":fire:", ":pog:", ":catJAM:", ":catKISS:"];

const STREAMER_MENTIONS = [
  "Crowloh",
  "crowloh",
  "Crow",
  "the streamer",
  "streamer",
  "CrowLoh",
];// ─── UTILITY ──────────────────────────────────────────────────────────────────
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function weightedPick(arr, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < arr.length; i++) {
    r -= weights[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function randomMessage() {
  const r = Math.random();
  if (r < 0.1) return pick(EMOJIS);
  if (r < 0.25) return `${pick(EMOJIS)} ${pick(CHAT_PHRASES)}`;
  if (r < 0.35) return pick(CHAT_PHRASES);
  return `${pick(CHAT_PHRASES)} ${pick(CHAT_PHRASES)}`;
}

// ─── STATE ────────────────────────────────────────────────────────────────────
class BotState {
  constructor() {
    this.active = new Map();  // username -> { client, browser, tab, viewerCount }
    this.chatHistory = [];
    this.streamStarted = Date.now();
    this.targetCount = rand(MIN_VIEWERS, MAX_VIEWERS);
    this.joinLeaveTimer = null;
    this.chatTimer = null;
    this.streamerLastMessage = '';
    this.replyCooldowns = new Map();
  }

  get viewerCount() { return this.active.size; }
}// ─── BROWSER VIEWERS ──────────────────────────────────────────────────────────
class BrowserPool {
  constructor() {
    this.browsers = [];
    this.readyTabs = [];
  }

  async init(count) {
    console.log(chalk.blue(`[BROWSER] Starting ${count} browser instances...`));
    for (let i = 0; i < count; i++) {
      const browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu',
               '--disable-dev-shm-usage', '--mute-audio']
      });
      this.browsers.push(browser);
      console.log(chalk.green(`[BROWSER] Instance ${i + 1}/${count} launched`));
    }
  }

  async spawnViewer(count) {
    const opened = [];
    for (let i = 0; i < count; i++) {
      const browser = pick(this.browsers);
      const context = await browser.newContext({
        userAgent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${rand(90, 119)}.0.${rand(1000, 5000)}.${rand(100, 300)} Safari/537.36`,
        viewport: { width: rand(1280, 1920), height: rand(720, 1080) },
        locale: pick(['en-US', 'en-GB', 'de-DE', 'fr-FR', 'es-ES', 'pt-BR', 'ja-JP']),
      });
      const page = await context.newPage();
      await page.goto(`https://www.twitch.tv/${TARGET_CHANNEL}`, {
        waitUntil: 'domcontentloaded',
        timeout: 30000
      });
      opened.push({ page, context });
      if (i % 20 === 0) await sleep(100);
    }
    return opened;
  }

  async closeViewer(viewer) {
    try {
      await viewer.page.close();
      await viewer.context.close();
    } catch(e) { /* ignore */ }
  }

  async closeAll() {
    for (const b of this.browsers) {
      try { await b.close(); } catch(e) {}
    }
  }
}// ─── IRC CHAT BOT ─────────────────────────────────────────────────────────────
let CHAT_BOTS = Array.from({ length: 150 }, (_, i) => [`justinfan${10000 + i}`, 'oauth:whatever']);
try {
  const real = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'accounts.json'), 'utf8'));
  if (real.length) CHAT_BOTS = real.map(a => [a.username, a.oauth]);
  console.log(`[ACCOUNTS] Loaded ${real.length} real accounts from accounts.json`);
} catch (e) { /* no accounts.json yet — use justinfan */ }

function createChatClient(username, oauth, state) {
  const client = new tmi.Client({
    identity: { username, password: oauth },
    channels: [TARGET_CHANNEL],
    connection: { reconnect: true, secure: true },
    options: { skipUpdatingEmotesets: true }
  });

  client.on('message', (channel, userstate, message, self) => {
    if (!self && userstate.username.toLowerCase() === TARGET_CHANNEL && state) {
      state.streamerLastMessage = message;
    }
  });

  client.on('connected', () => {
    console.log(chalk.green(`[IRC] ${username} connected`));
  });

  client.on('disconnected', (reason) => {
    console.log(chalk.yellow(`[IRC] ${username} disconnected: ${reason}`));
  });

  return client;
}

function connectAllBots(state, limit) {
  const bots = CHAT_BOTS.slice(0, limit || CHAT_BOTS.length);
  const connected = [];
  for (const [user, oauth] of bots) {
    const client = createChatClient(user, oauth, state);
    client.connect().catch(e => {
      console.log(chalk.red(`[IRC] ${user} failed: ${e.message}`));
    });
    connected.push({ user, client });
    state.active.set(user, { client, isChat: true });
  }
  return connected;
}// ─── CHAT LOOP ────────────────────────────────────────────────────────────────
async function chatLoop(state) {
  while (state.viewerCount > 0) {
    const elapsed = (Date.now() - state.streamStarted) / 1000;
    const isGreetingPhase = elapsed < 180;  // first 3 minutes

    // Pick a random subset of active bots to chat (about 1 per second per ~50 viewers)
    const chatRate = Math.max(1, Math.floor(state.viewerCount / 50));
    const chatters = [...state.active.keys()]
      .filter(u => state.active.get(u).isChat)
      .sort(() => Math.random() - 0.5)
      .slice(0, chatRate);

    for (const username of chatters) {
      const entry = state.active.get(username);
      if (!entry || !entry.client) continue;

      try {
        let msg;
        if (isGreetingPhase) {
          // First 3 minutes: bots say hi and basic chat
          if (Math.random() < 0.4) {
            msg = pick(GREETINGS);
          } else {
            msg = randomMessage();
          }
        } else {
          // Normal chat: mostly random messages with occasional responses
          const r = Math.random();
          if (r < 0.05 && state.streamerLastMessage) {
            // Respond to streamer
            msg = respondToStreamer(username, state);
          } else if (r < 0.15) {
            msg = randomMessage();
          } else if (r < 0.25) {
            msg = pick(CHAT_PHRASES);
          } else if (r < 0.35) {
            msg = pick(EMOJIS);
          } else {
            msg = randomMessage();
          }
        }

        if (msg) {
          await entry.client.say(TARGET_CHANNEL, msg);
          state.chatHistory.push({ username, msg, time: Date.now() });
        }
      } catch (e) {
        // Rate limited — skip
      }

      // Stagger messages within the batch
      await sleep(rand(200, 1200));
    }

    // Wait ~1 second before next batch
    await sleep(rand(800, 1500));
  }
}// ─── RESPOND TO STREAMER ─────────────────────────────────────────────────────
function respondToStreamer(username, state) {
  const msg = state.streamerLastMessage.toLowerCase();

  // Check cooldown
  const lastReply = state.replyCooldowns.get(username) || 0;
  if (Date.now() - lastReply < 30000) return null;
  state.replyCooldowns.set(username, Date.now());

  // Check if streamer said something that looks like a question
  const isQuestion = msg.includes('?') || msg.startsWith('what') ||
    msg.startsWith('how') || msg.startsWith('does') ||
    msg.startsWith('is ') || msg.startsWith('are ') ||
    msg.startsWith('do ') || msg.startsWith('did ');

  // Check if streamer said a greeting
  const isGreeting = msg.includes('hey') || msg.includes('hello') ||
    msg.includes('what\'s up') || msg.includes('yo') ||
    msg.includes('welcome') || msg.includes('hi ');

  // Check if streamer is hyped
  const isHype = msg.includes('lets go') || msg.includes('let\'s go') ||
    msg.includes('hype') || msg.includes('yeah') ||
    msg.includes('yoo') || msg.includes('pog');

  if (isQuestion) {
    return pick(RESPONSES.question).replace('@{user}', 'Crowloh');
  }
  if (isGreeting) {
    return pick(RESPONSES.greeting).replace('@{user}', 'Crowloh');
  }
  if (isHype) {
    return pick(RESPONSES.hype);
  }

  // Random response
  const r = Math.random();
  if (r < 0.3) return pick(RESPONSES.agreement);
  if (r < 0.5) return pick(RESPONSES.hype);
  return randomMessage();
}

// ─── JOIN / LEAVE LOOP ───────────────────────────────────────────────────────
async function joinLeaveLoop(state, browserPool) {
  while (state.viewerCount >= 0) {
    // Every 30-90 seconds, have 1-5 viewers join/leave
    await sleep(rand(30000, 90000));

    const change = rand(-5, 5);
    const target = clamp(state.targetCount + change, MIN_VIEWERS, MAX_VIEWERS);
    state.targetCount = target;

    const diff = target - state.viewerCount;

    if (diff > 0) {
      // Join
      const joinCount = Math.min(diff, rand(1, 5));
      console.log(chalk.cyan(`[JOIN] +${joinCount} viewers (total: ${state.viewerCount + joinCount})`));

      // Add some chat bots if available
      let added = 0;
      const inactiveBots = CHAT_BOTS.filter(([u]) => !state.active.has(u));
      for (let i = 0; i < Math.min(joinCount, inactiveBots.length); i++) {
        const [user, oauth] = inactiveBots[i];
        const client = createChatClient(user, oauth, state);
        try {
          await client.connect();
          state.active.set(user, { client, isChat: true });
          added++;
        } catch(e) {
          console.log(chalk.red(`[JOIN] ${user} failed: ${e.message}`));
        }
      }

      // Fill rest with browser viewers
      if (added < joinCount) {
        const viewers = await browserPool.spawnViewer(joinCount - added);
        for (let i = 0; i < viewers.length; i++) {
          const fakeName = `viewer_${Date.now()}_${i}`;
          state.active.set(fakeName, { isChat: false, browser: viewers[i] });
        }
      }
    } else if (diff < 0) {
      // Leave
      const leaveCount = Math.min(Math.abs(diff), rand(1, 5), state.viewerCount);
      console.log(chalk.magenta(`[LEAVE] -${leaveCount} viewers (total: ${state.viewerCount - leaveCount})`));

      const toRemove = [...state.active.keys()].sort(() => Math.random() - 0.5).slice(0, leaveCount);
      for (const username of toRemove) {
        const entry = state.active.get(username);
        if (entry.client) {
          try { entry.client.disconnect(); } catch(e) {}
        }
        if (entry.browser) {
          await browserPool.closeViewer(entry.browser);
        }
        state.active.delete(username);
      }
    }
  }
}// ─── MAIN ─────────────────────────────────────────────────────────────────────
async function main() {
  console.clear();
  console.log(chalk.bold.magenta('╔══════════════════════════════════════════════════╗'));
  console.log(chalk.bold.magenta('║       TWITCH VIEWER BOT SWARM  —  Crowloh        ║'));
  console.log(chalk.bold.magenta('╚══════════════════════════════════════════════════╝'));
  console.log(chalk.yellow(`Target: ${TARGET_CHANNEL}  |  Viewers: ${MIN_VIEWERS}–${MAX_VIEWERS}`));
  console.log(chalk.gray(`Using ${CHAT_BOTS.length} anonymous justinfan chat accounts (no signup needed)`));
  console.log('');

  const state = new BotState();
  const browserPool = new BrowserPool();

  console.log(chalk.blue('[BROWSER] Initializing viewer browser pool...'));
  await browserPool.init(MAX_CONCURRENT_BROWSERS);

  console.log(chalk.blue('[IRC] Connecting 150 anonymous chat bots...'));
  const connectedBots = await connectAllBots(state, 150);

  // Spawn initial viewer tabs to reach MIN_VIEWERS
  const targetInitial = rand(MIN_VIEWERS, MAX_VIEWERS);
  state.targetCount = targetInitial;
  const neededViewers = Math.max(0, targetInitial - state.active.size);
  console.log(chalk.blue(`[VIEWER] Spawning ${neededViewers} browser viewers...`));
  const viewers = await browserPool.spawnViewer(neededViewers);
  for (let i = 0; i < viewers.length; i++) {
    state.active.set(`viewer_${Date.now()}_${i}`, { isChat: false, browser: viewers[i] });
  }

  console.log(chalk.green(`✓ Swarm online! ${state.viewerCount} viewers active`));
  console.log(chalk.gray('Press Ctrl+C to stop'));
  console.log('');

  // Start loops
  chatLoop(state);
  joinLeaveLoop(state, browserPool);

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log(chalk.yellow('\nShutting down...'));
    for (const [, entry] of state.active) {
      if (entry.client) try { entry.client.disconnect(); } catch(e) {}
      if (entry.browser) await browserPool.closeViewer(entry.browser);
    }
    await browserPool.closeAll();
    process.exit(0);
  });
}

main().catch(err => {
  console.error(chalk.red('Fatal error:'), err);
  process.exit(1);
});