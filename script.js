/* That Time I Got Reincarnated: modular life-simulation prototype. */
"use strict";

const $ = (id) => document.getElementById(id);
const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const SAVE_KEY = "isekai-life-save-v2";
const SOUND_KEY = "isekai-sound-enabled";
let soundEnabled = true;
let audioContext = null;

function playSound(type = "click") {
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioContext || audioContext.state === "closed") audioContext = new AudioContextClass();
    if (audioContext.state === "suspended") audioContext.resume();
    const now = audioContext.currentTime;
    const presets = {
      click: [[520, 0.045, "sine", 0.035]],
      success: [[523, 0.09, "sine", 0.045], [659, 0.12, "sine", 0.035], [784, 0.18, "sine", 0.025]],
      event: [[392, 0.12, "triangle", 0.04], [523, 0.16, "triangle", 0.035]],
      transition: [[440, 0.1, "sine", 0.025], [587, 0.14, "sine", 0.02]],
      error: [[220, 0.12, "triangle", 0.04], [180, 0.16, "triangle", 0.03]]
    };
    (presets[type] || presets.click).forEach(([frequency, duration, waveform, volume], index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = now + index * 0.085;
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.01);
    });
  } catch { /* Audio is an optional enhancement. */ }
}

const OLD_SAVE_KEY = "isekai-life-save";
const affinityKeys = ["Wisdom", "Compassion", "Ambition", "Adaptability", "Perseverance", "Curiosity", "Cunning", "Intelligence", "Strength", "Happiness"];
let currentLanguage = "pt";

const ptText = {
  "THE SOUL REMEMBERS": "A ALMA RECORDA",
  "BEFORE THE BEGINNING": "ANTES DO COMEÇO",
  "A HUMAN STORY": "UMA HISTÓRIA HUMANA",
  "MEMORIES": "MEMÓRIAS",
  "THE SOUL": "A ALMA",
  "REINCARNATION": "REENCARNAÇÃO",
  "A NAME FOR YOUR NEW LIFE": "UM NOME PARA SUA NOVA VIDA",
  "YOUR CHRONICLE": "SUA CRÔNICA",
  "COINS": "MOEDAS",
  "AGE": "IDADE",
  "RACE": "RAÇA",
  "YEARLY ACTIONS": "AÇÕES ANUAIS",
  "origin": "origem",
  "years": "anos",
  "remaining": "restantes",
  "Progress saved automatically": "Progresso salvo automaticamente",
  "A LIFE BEYOND THIS WORLD": "UMA VIDA ALÉM DESTE MUNDO",
  "THAT TIME I GOT": "AQUELE MOMENTO EM QUE",
  "REINCARNATED": "RENASCÍ",
  "Your new existence begins here.": "Sua nova existência começa aqui.",
  "Every life leaves a mark. Every choice shapes a soul.<br>What will you carry into the world beyond?": "Toda vida deixa uma marca. Toda escolha molda uma alma.<br>O que você levará para o mundo além?",
  "Begin a new life": "Começar uma nova vida",
  "Continue your story": "Continuar sua história",
  "BEFORE THE BEGINNING": "ANTES DO COMEÇO",
  "Your previous life": "Sua vida anterior",
  "Before your new existence, you had another life...": "Antes da sua nova existência, você teve outra vida...",
  "A MOMENT THAT SHAPED YOU": "UM MOMENTO QUE TE TRANSFORMOU",
  "A choice to make": "Uma escolha a fazer",
  "THE SOUL REMEMBERS": "A ALMA RECORDA",
  "Your previous existence has": "Sua existência anterior",
  "shaped your soul...": "formou sua alma...",
  "UNIQUE SKILL": "HABILIDADE ÚNICA",
  "Face your new destiny": "Enfrente seu novo destino",
  "REINCARNATION": "REENCARNAÇÃO",
  "A new existence awaits you...": "Uma nova existência aguarda você...",
  "The threads of fate are taking shape.": "Os fios do destino estão tomando forma.",
  "YOUR SOUL IS IN TRANSIT": "SUA ALMA ESTÁ EM TRÂNSITO",
  "Reveal your form": "Revelar sua forma",
  "YOUR NEW FORM": "SUA NOVA FORMA",
  "Human": "Humano",
  "Continue": "Continuar",
  "A NAME FOR YOUR NEW LIFE": "UM NOME PARA SUA NOVA VIDA",
  "Who will you become?": "Quem você vai se tornar?",
  "Character name": "Nome do personagem",
  "Enter a name": "Digite um nome",
  "Your previous life and unique skill will follow you.": "Sua vida anterior e sua habilidade única irão com você.",
  "Begin this life": "Começar esta vida",
  "YOUR CHRONICLE": "SUA CRÔNICA",
  "A new story": "Uma nova história",
  "INFANCY": "INFÂNCIA",
  "CHILDHOOD": "INFÂNCIA",
  "ADOLESCENCE": "ADOLESCÊNCIA",
  "ADULTHOOD": "VIDA ADULTA",
  "ELDER YEARS": "IDOSO",
  "YOUR CONDITION": "SEU ESTADO",
  "Attributes": "Atributos",
  "SOULBOUND": "LIGADO À ALMA",
  "Skills & traits": "Habilidades e traços",
  "A MOMENT IN YOUR LIFE": "UM MOMENTO NA SUA VIDA",
  "A quiet year": "Um ano tranquilo",
  "Your story is waiting to unfold.": "Sua história está esperando para se desenrolar.",
  "SHAPE YOUR YEAR": "MOLDÁ SUA VIDA",
  "Choose an action": "Escolha uma ação",
  "Age up": "Avançar idade",
  "YOUR UNIQUE SKILL": "SUA HABILIDADE ÚNICA",
  "YOUR JOURNEY": "SUA JORNADA",
  "Life history": "Histórico da vida",
  "Progress saved automatically": "Progresso salvo automaticamente",
  "THE FINAL CHAPTER": "O CAPÍTULO FINAL",
  "A life remembered": "Uma vida lembrada",
  "Every end carries the shape of everything that came before.": "Todo fim carrega a forma de tudo que veio antes.",
  "IN MEMORY OF": "EM MEMÓRIA DE",
  "SOULBOUND SKILLS": "HABILIDADES LIGADAS À ALMA",
  "MOMENTS THAT REMAIN": "MOMENTOS QUE PERMANECEM",
  "Begin another life": "Começar outra vida",
  "A MOMENT OF DECISION": "UM MOMENTO DE DECISÃO",
  "Are you sure?": "Tem certeza?",
  "Cancel": "Cancelar",
  "Erase progress": "Apagar progresso"
};

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language === "pt" ? "pt-BR" : "en";
  const reverseText = Object.fromEntries(Object.entries(ptText).map(([english, portuguese]) => [portuguese, english]));
  const map = language === "pt" ? ptText : reverseText;
  document.querySelectorAll("body *").forEach((element) => {
    if (element.children.length === 0 && element.textContent) {
      const text = element.textContent.trim();
      if (map[text]) element.textContent = map[text];
    }
  });
  const heroTitle = document.querySelector(".hero h1");
  if (heroTitle) heroTitle.innerHTML = language === "pt" ? "AQUELE MOMENTO EM QUE<br><em>RENASCÍ</em>" : "THAT TIME I GOT<br><em>REINCARNATED</em>";
  const revealTitle = document.querySelector(".reveal-content h2");
  if (revealTitle) revealTitle.innerHTML = language === "pt"
    ? "Sua existência anterior formou<br><em>sua alma...</em>"
    : "Your previous existence has<br><em>shaped your soul...</em>";
  const heroCopy = document.querySelector(".hero-copy");
  if (heroCopy) heroCopy.innerHTML = language === "pt"
    ? "Toda vida deixa uma marca. Toda escolha molda uma alma.<br>O que você levará para o mundo além?"
    : "Every life leaves a mark. Every choice shapes a soul.<br>What will you carry into the world beyond?";
  const toggle = $("language-toggle");
  if (toggle) toggle.textContent = language === "pt" ? "EN" : "PT";
  if (toggle) toggle.setAttribute("aria-label", language === "pt" ? "Switch to English" : "Mudar para português");
  try { window.localStorage.setItem("isekai-language", language); } catch {}
}

const regions = {
  elaria: { name: "Kingdom of Elaria", icon: "♜", traits: ["human", "common"] },
  grum: { name: "Grum Territories", icon: "⚒", traits: ["orc", "physical"] },
  forest: { name: "Luminous Forest", icon: "✧", traits: ["slime", "magic", "explore"] }
};

const races = {
  human: { name: "Human", rarity: "Common", chance: "70%", icon: "♙", description: "Versatile and adaptable, humanity flourishes wherever opportunity appears.", stats: { Health: 72, Strength: 48, Intelligence: 58, Agility: 52, Magic: 35, Happiness: 58 }, passive: "Adaptable", passiveText: "A balanced beginning offers many paths." },
  elf: { name: "Elf", rarity: "Rare", chance: "15%", icon: "♧", description: "Long-lived and keen-minded, elves are naturally attuned to magic and nature.", stats: { Health: 68, Strength: 38, Intelligence: 72, Agility: 62, Magic: 78, Happiness: 58 }, passive: "Arcane Affinity", passiveText: "Magic develops more readily." },
  dwarf: { name: "Dwarf", rarity: "Uncommon", chance: "10%", icon: "⚒", description: "Resilient craftspeople, dwarves are renowned for their endurance and strength.", stats: { Health: 86, Strength: 76, Intelligence: 52, Agility: 38, Magic: 32, Happiness: 58 }, passive: "Stoneheart", passiveText: "Exceptional resilience in difficult years." },
  slime: { name: "Slime", rarity: "Legendary", chance: "5%", icon: "◉", description: "A rare magical being whose unusual form hides extraordinary potential.", stats: { Health: 82, Strength: 36, Intelligence: 65, Agility: 56, Magic: 88, Happiness: 68 }, passive: "Rapid Growth", passiveText: "A mysterious body adapts quickly." }
};

const uniqueSkills = {
  sage: { name: "Sage", category: "Unique Skill", description: "A quiet voice within helps you understand the world and make measured choices.", effects: { Intelligence: 8, Wisdom: 2 }, tags: ["learn", "study"] },
  survivor: { name: "Survivor", category: "Unique Skill", description: "You endure hardships that would stop others, carrying hard-won resolve into each new day.", effects: { Health: 8, Perseverance: 2 }, tags: ["survive", "train"] },
  empath: { name: "Empath", category: "Unique Skill", description: "You sense the feelings of those around you and build trust with unusual ease.", effects: { Happiness: 8, Compassion: 2 }, tags: ["social", "help"] },
  opportunist: { name: "Opportunist", category: "Unique Skill", description: "You spot openings others miss and turn resourcefulness into practical gains.", effects: { Agility: 6, Cunning: 2 }, tags: ["work", "explore"] }
};

const preLifeEvents = [
  { title: "A difficult day", text: "A classmate is being left out while everyone else hurries past.", choices: [{ label: "Stay and listen to them", effects: { Compassion: 2, Happiness: 1 } }, { label: "Invite them to join your group", effects: { Adaptability: 2, Compassion: 1 } }, { label: "Keep moving; you have somewhere to be", effects: { Ambition: 2 } }] },
  { title: "A tempting shortcut", text: "You discover an answer key before an important exam.", choices: [{ label: "Study the material instead", effects: { Wisdom: 2, Perseverance: 1 } }, { label: "Use it, but learn from the answers", effects: { Cunning: 2, Curiosity: 1 } }, { label: "Tell the teacher what you found", effects: { Compassion: 1, Wisdom: 2 } }] },
  { title: "A new challenge", text: "A community project needs help, though you have never tried anything like it.", choices: [{ label: "Volunteer and learn as you go", effects: { Adaptability: 2, Curiosity: 1 } }, { label: "Plan carefully before joining", effects: { Wisdom: 2, Perseverance: 1 } }, { label: "Encourage someone else to lead", effects: { Compassion: 2, Cunning: 1 } }] },
  { title: "A promise", text: "You promised a friend you would help, but an exciting opportunity appears at the same time.", choices: [{ label: "Keep your promise", effects: { Perseverance: 2, Compassion: 1 } }, { label: "Explain honestly and reschedule", effects: { Adaptability: 1, Wisdom: 2 } }, { label: "Take the opportunity and make amends later", effects: { Ambition: 2, Cunning: 1 } }] },
  { title: "A lost keepsake", text: "Someone has lost a cherished item in a crowded place.", choices: [{ label: "Help search until it is found", effects: { Compassion: 2, Perseverance: 1 } }, { label: "Ask nearby people to help", effects: { Adaptability: 2, Cunning: 1 } }, { label: "Leave a clear message where it was lost", effects: { Wisdom: 2, Curiosity: 1 } }] },
  { title: "The unfamiliar path", text: "A chance to explore somewhere new arrives just when routine feels comfortable.", choices: [{ label: "Go and see what you discover", effects: { Curiosity: 2, Adaptability: 1 } }, { label: "Research the place first", effects: { Wisdom: 2, Curiosity: 1 } }, { label: "Bring a friend along", effects: { Compassion: 1, Adaptability: 2 } }] },
  { title: "A hard-won skill", text: "You struggle to master a skill that seems easy for everyone else.", choices: [{ label: "Practice a little every day", effects: { Perseverance: 2, Wisdom: 1 } }, { label: "Try a completely different method", effects: { Adaptability: 2, Curiosity: 1 } }, { label: "Ask someone experienced for guidance", effects: { Compassion: 1, Wisdom: 2 } }] }
];

const actionData = {
  train: { label: "Train", icon: "⚔", description: "Build strength and discipline", cost: 5, effects: { Strength: 5, Health: 2, Happiness: -1 }, tags: ["train", "survive"] },
  study: { label: "Study", icon: "✦", description: "Learn and sharpen your mind", cost: 4, effects: { Intelligence: 5, Magic: 2 }, tags: ["study", "learn"] },
  socialize: { label: "Socialize", icon: "❧", description: "Spend time with the people around you", cost: 3, effects: { Happiness: 5 }, tags: ["social", "help"] },
  work: { label: "Work", icon: "◈", description: "Earn coins through honest work", cost: 0, effects: { Happiness: -1 }, coins: 12, tags: ["work"] },
  explore: { label: "Explore", icon: "⌖", description: "Discover something beyond the familiar", cost: 8, effects: { Agility: 2, Happiness: 3 }, tags: ["explore"] },
  rest: { label: "Rest", icon: "☾", description: "Recover your energy and health", cost: 0, effects: { Health: 7, Happiness: 2 }, tags: ["survive"] }
};

const lifeEvents = [
  { title: "A wandering merchant", ptTitle: "Um mercador viajante", text: "A traveling merchant offers an unusual trinket and a story from far away.", ptText: "Um mercador viajante oferece uma bugiganga incomum e uma história de muito longe.", icon: "◈", choices: [{ label: "Listen and ask questions", ptLabel: "Ouvir e fazer perguntas", ptLog: "Você aprendeu um pouco sobre o mundo.", effects: { Intelligence: 2, Happiness: 2 }, log: "You learned a little about the wider world." }, { label: "Trade a few coins for the trinket", ptLabel: "Trocar algumas moedas pela bugiganga", ptLog: "A bugiganga alegrou seu dia.", effects: { Happiness: 4 }, cost: 5, log: "The trinket brightened your day." }] },
  { title: "A call for help", ptTitle: "Um pedido de ajuda", text: "A neighbor needs a hand before the day's work is done.", ptText: "Um vizinho precisa de ajuda antes que o trabalho do dia termine.", icon: "❧", choices: [{ label: "Offer your time", ptLabel: "Oferecer seu tempo", ptLog: "Sua bondade fortaleceu um vínculo com o vizinho.", effects: { Happiness: 3 }, log: "Your kindness strengthened a neighborly bond." }, { label: "Share a practical suggestion", ptLabel: "Dar uma sugestão prática", ptLog: "Seu conselho ajudou a resolver o problema.", effects: { Intelligence: 2 }, log: "Your advice helped solve the problem." }] },
  { title: "A quiet discovery", ptTitle: "Uma descoberta tranquila", text: "You notice a hidden path near the edge of the settlement.", ptText: "Você nota um caminho oculto na borda da vila.", icon: "⌖", choices: [{ label: "Explore carefully", ptLabel: "Explorar com cuidado", ptLog: "Você encontrou um lugar tranquilo para voltar.", effects: { Agility: 2, Happiness: 3 }, log: "You found a peaceful place to return to." }, { label: "Mark the path for later", ptLabel: "Marcar o caminho para depois", ptLog: "Você fez uma anotação útil para outro dia.", effects: { Intelligence: 2 }, log: "You made a useful note for another day." }] },
  { title: "A test of resolve", ptTitle: "Um teste de determinação", text: "A setback threatens to undo something you have worked hard to build.", ptText: "Um revés ameaça desfazer algo que você trabalhou muito para construir.", icon: "⚒", choices: [{ label: "Start again, one step at a time", ptLabel: "Começar de novo, um passo por vez", ptLog: "Você enfrentou o revés com determinação.", effects: { Strength: 2, Happiness: -1 }, log: "You met the setback with determination." }, { label: "Change your approach", ptLabel: "Mudar sua abordagem", ptLog: "Uma nova perspectiva revelou um caminho melhor.", effects: { Intelligence: 2 }, log: "A new perspective revealed a better way." }] },
  { title: "A festival in town", ptTitle: "Um festival na cidade", text: "Music and lanterns fill the streets as the community gathers to celebrate.", ptText: "Música e lanternas iluminam as ruas enquanto todos celebram.", icon: "✧", choices: [{ label: "Join the celebration", ptLabel: "Participar da celebração", ptLog: "Você criou uma lembrança feliz no festival.", effects: { Happiness: 6 }, log: "You made a happy memory at the festival." }, { label: "Help organize the lanterns", ptLabel: "Ajudar a organizar as lanternas", ptLog: "Sua ajuda fez o festival ficar ainda mais bonito.", effects: { Happiness: 3, Intelligence: 1 }, log: "Your help made the festival brighter." }] },
  { title: "A lesson in nature", ptTitle: "Uma lição da natureza", text: "You find a wounded creature beside the road, frightened but still alert.", ptText: "Você encontra uma criatura ferida à beira da estrada, assustada, mas alerta.", icon: "♧", choices: [{ label: "Give it water and space", ptLabel: "Dar água e espaço", ptLog: "A criatura recuperou forças e seguiu seu caminho.", effects: { Happiness: 2 }, log: "The creature recovered enough to move on." }, { label: "Find someone who can help", ptLabel: "Encontrar alguém que possa ajudar", ptLog: "Você encontrou uma forma segura de ajudar.", effects: { Intelligence: 1, Happiness: 1 }, log: "You found a safe way to help." }] }
];

const localizedNames = {
  race: {
    human: ["Human", "Humano"], elf: ["Elf", "Elfo"], dwarf: ["Dwarf", "Anão"], slime: ["Slime", "Gosma"]
  },
  rarity: { Common: "Comum", Rare: "Raro", Uncommon: "Incomum", Legendary: "Lendário" },
  region: { elaria: ["Kingdom of Elaria", "Reino de Elaria"], grum: ["Grum Territories", "Territórios de Grum"], forest: ["Luminous Forest", "Floresta Luminosa"] },
  attribute: { Health: "Vida", Strength: "Força", Intelligence: "Inteligência", Agility: "Agilidade", Magic: "Magia", Happiness: "Felicidade", Wisdom: "Sabedoria", Compassion: "Compaixão", Ambition: "Ambição", Adaptability: "Adaptabilidade", Perseverance: "Perseverança", Curiosity: "Curiosidade", Cunning: "Astúcia" },
  action: {
    train: ["Train", "Treinar", "Build strength and discipline", "Desenvolva força e disciplina"],
    study: ["Study", "Estudar", "Learn and sharpen your mind", "Aprenda e aguçe sua mente"],
    socialize: ["Socialize", "Socializar", "Spend time with the people around you", "Passe tempo com as pessoas ao seu redor"],
    work: ["Work", "Trabalhar", "Earn coins through honest work", "Ganhe moedas com trabalho honesto"],
    explore: ["Explore", "Explorar", "Discover something beyond the familiar", "Descubra algo além do conhecido"],
    rest: ["Rest", "Descansar", "Recover your energy and health", "Recupere sua energia e sua vida"]
  }
};
function localizeRace(key) {
  const race = races[key]; if (!race) return "";
  const pair = localizedNames.race[key];
  return currentLanguage === "pt" && pair ? pair[1] : race.name;
}
function localizeRegion(key) {
  const pair = localizedNames.region[key];
  return currentLanguage === "pt" && pair ? pair[1] : (regions[key]?.name || "");
}

const state = { stage: "start", preLife: null, character: null, rollResult: null, rollLocked: false, modalCallback: null, toastTimer: null };
function emptyAffinities() { return Object.fromEntries(affinityKeys.map((key) => [key, 0])); }
function getSaved() { try { return window.localStorage.getItem(SAVE_KEY) || window.localStorage.getItem(OLD_SAVE_KEY); } catch { return null; } }
function removeSaved() { try { window.localStorage.removeItem(SAVE_KEY); window.localStorage.removeItem(OLD_SAVE_KEY); return true; } catch { toast("O navegador bloqueou o acesso ao progresso salvo.", "error"); return false; } }
function saveGame() {
  try { window.localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 2, stage: state.stage, preLife: state.preLife, character: state.character, rollResult: state.rollResult, rollLocked: state.rollLocked })); }
  catch { toast("Não foi possível salvar. Verifique o espaço disponível no navegador.", "error"); }
  updateContinueButton();
}
function loadGame() {
  let raw = getSaved();
  if (!raw) return false;
  try {
    const data = JSON.parse(raw);
    if (!data || ![1, 2].includes(data.version)) { removeSaved(); return false; }
    state.preLife = data.preLife || null;
    state.character = data.character || null;
    state.rollResult = data.rollResult || null;
    state.rollLocked = Boolean(data.rollLocked);
    state.stage = data.stage || (state.character ? (state.character.dead ? "death" : "game") : state.preLife ? "skill" : "start");
    if (!["start", "prelife", "skill", "roll", "creation", "game", "death"].includes(state.stage)) state.stage = state.character ? (state.character.dead ? "death" : "game") : "start";
    if (state.character && !state.character.dead && (!state.character.stats || !races[state.character.race] || !uniqueSkills[state.character.uniqueSkill])) { removeSaved(); state.character = null; state.stage = "start"; return false; }
    showScreen(state.stage);
    return true;
  } catch { removeSaved(); return false; }
}
function updateContinueButton() { const button = $("continue-life"); if (button) button.classList.toggle("hidden", !getSaved()); }
function showScreen(name, persist = true) {
  const screens = { start: "screen-start", prelife: "screen-prelife", skill: "screen-skill-reveal", roll: "screen-roll", creation: "screen-creation", game: "screen-game", death: "screen-death" };
  const target = screens[name] && $(screens[name]);
  if (!target) { console.error(`Unknown screen: ${name}`); return; }
  playSound("transition");
  document.querySelectorAll(".screen").forEach((screen) => screen.classList.remove("screen--active"));
  target.classList.add("screen--active");
  state.stage = name;
  syncMusicWithStage(name);
  if (name === "prelife") renderPreLife();
  if (name === "skill") renderSkillReveal();
  if (name === "roll") renderRaceRoll();
  if (name === "creation") renderCreation();
  if (name === "game") renderGame();
  if (name === "death") renderDeath();
  if (persist) saveGame();
}
function beginPreLife() {
  const startingAge = 18 + Math.floor(Math.random() * 18);
  const shuffled = [...preLifeEvents].sort(() => Math.random() - 0.5).slice(0, 5);
  state.preLife = { age: startingAge, startingAge, situation: ["A quiet life", "A life of learning", "A life of travel"][Math.floor(Math.random() * 3)], events: shuffled, index: 0, affinities: emptyAffinities(), memories: [] };
  state.character = null; state.rollResult = null; state.rollLocked = false;
  showScreen("prelife");
}
function renderPreLife() {
  const life = state.preLife;
  if (!life) return;
  const situations = { "A quiet life": "Uma vida tranquila", "A life of learning": "Uma vida de aprendizado", "A life of travel": "Uma vida de viagens" };
  $("prelife-age").textContent = currentLanguage === "pt" ? `Idade ${life.startingAge}` : `Age ${life.startingAge}`;
  $("prelife-intro").textContent = currentLanguage === "pt"
    ? `${situations[life.situation] || life.situation}. Cinco momentos dessa vida formarão a alma que você levará consigo.`
    : `${life.situation}. Five moments from that life will shape the soul you carry forward.`;
  $("prelife-count").textContent = `${life.index} / ${life.events.length}`;
  $("prelife-progress").style.width = `${(life.index / life.events.length) * 100}%`;
  const current = life.events[life.index];
  if (!current) { showScreen("skill"); return; }
  const prelifePt = {
    "A difficult day": ["Um dia difícil", "Um colega de classe está sendo excluído enquanto todos passam apressados."],
    "A tempting shortcut": ["Um atalho tentador", "Você encontra o gabarito antes de uma prova importante."],
    "A new challenge": ["Um novo desafio", "Um projeto comunitário precisa de ajuda, embora você nunca tenha feito nada parecido."],
    "A promise": ["Uma promessa", "Você prometeu ajudar um amigo, mas uma oportunidade empolgante aparece ao mesmo tempo."],
    "A lost keepsake": ["Um objeto perdido", "Alguém perdeu um item querido em um lugar cheio de gente."],
    "The unfamiliar path": ["O caminho desconhecido", "Uma chance de explorar um lugar novo aparece justamente quando a rotina se torna confortável."],
    "A hard-won skill": ["Uma habilidade conquistada", "Você luta para dominar uma habilidade que parece fácil para todos."]
  };
  const choicePt = {
    "Stay and listen to them": "Ficar e ouvi-lo", "Invite them to join your group": "Convidá-lo para seu grupo", "Keep moving; you have somewhere to be": "Seguir em frente; você tem outro compromisso",
    "Study the material instead": "Estudar o conteúdo", "Use it, but learn from the answers": "Usar, mas aprender com as respostas", "Tell the teacher what you found": "Avisar o professor",
    "Volunteer and learn as you go": "Se voluntariar e aprender no caminho", "Plan carefully before joining": "Planejar antes de participar", "Encourage someone else to lead": "Incentivar outra pessoa a liderar",
    "Keep your promise": "Cumprir sua promessa", "Explain honestly and reschedule": "Explicar com sinceridade e reagendar", "Take the opportunity and make amends later": "Aceitar a oportunidade e se desculpar depois",
    "Help search until it is found": "Ajudar a procurar até encontrar", "Ask nearby people to help": "Pedir ajuda a quem estiver por perto", "Leave a clear message where it was lost": "Deixar um recado claro onde foi perdido",
    "Go and see what you discover": "Ir e descobrir o que encontrar", "Research the place first": "Pesquisar o lugar primeiro", "Bring a friend along": "Levar um amigo",
    "Practice a little every day": "Praticar um pouco todos os dias", "Try a completely different method": "Tentar um método completamente diferente", "Ask someone experienced for guidance": "Pedir orientação a alguém experiente"
  };
  $("prelife-step-label").textContent = currentLanguage === "pt" ? `MEMÓRIA ${life.index + 1} DE ${life.events.length}` : `MEMORY ${life.index + 1} OF ${life.events.length}`;
  const prelifePair = prelifePt[current.title];
  $("prelife-event-title").textContent = currentLanguage === "pt" && prelifePair ? prelifePair[0] : current.title;
  $("prelife-event-description").textContent = currentLanguage === "pt" && prelifePair ? prelifePair[1] : current.text;
  const list = $("prelife-choices"); list.replaceChildren();
  current.choices.forEach((choice, index) => {
    const button = document.createElement("button"); button.type = "button"; button.className = "choice-button"; button.textContent = currentLanguage === "pt" ? (choicePt[choice.label] || choice.label) : choice.label;
    button.addEventListener("click", () => choosePreLife(current, index)); list.append(button);
  });
}
function choosePreLife(event, index) {
  const life = state.preLife;
  if (!life || life.events[life.index] !== event) return;
  const choice = event.choices[index]; if (!choice) return;
  Object.entries(choice.effects).forEach(([key, amount]) => { if (key in life.affinities) life.affinities[key] += amount; });
  life.memories.push({ title: event.title, choice: choice.label }); life.index++;
  if (life.index >= life.events.length) showScreen("skill"); else { renderPreLife(); saveGame(); }
}
function chooseUniqueSkill() {
  const scores = state.preLife?.affinities || emptyAffinities();
  const candidates = [
    { key: "sage", score: scores.Wisdom + scores.Curiosity + scores.Intelligence },
    { key: "survivor", score: scores.Perseverance + scores.Strength },
    { key: "empath", score: scores.Compassion + scores.Happiness },
    { key: "opportunist", score: scores.Cunning + scores.Ambition + scores.Adaptability }
  ];
  const max = Math.max(...candidates.map((entry) => entry.score));
  return candidates.filter((entry) => entry.score === max)[Math.floor(Math.random() * candidates.filter((entry) => entry.score === max).length)].key;
}
function renderSkillReveal() {
  if (!state.preLife) return showScreen("start");
  const key = state.preLife.uniqueSkill || chooseUniqueSkill();
  state.preLife.uniqueSkill = key;
  const skill = uniqueSkills[key];
  const ptSkills = {
    sage: ["SÁBIO", "Uma voz tranquila interior ajuda você a entender o mundo e fazer escolhas ponderadas."],
    survivor: ["SOBREVIVENTE", "Você suporta dificuldades que fariam outros parar, levando determinação para cada novo dia."],
    empath: ["EMPÁTICO", "Você percebe os sentimentos ao redor e cria vínculos com facilidade incomum."],
    opportunist: ["APROVEITADOR", "Você encontra oportunidades que outros não veem e transforma recursos em ganhos práticos."]
  };
  const pair = ptSkills[key];
  $("reveal-category").textContent = currentLanguage === "pt" ? "HABILIDADE ÚNICA" : skill.category.toUpperCase();
  $("reveal-name").textContent = currentLanguage === "pt" ? pair[0] : skill.name.toUpperCase();
  $("reveal-description").textContent = currentLanguage === "pt" ? pair[1] : skill.description;
  $("reveal-effects").textContent = Object.entries(skill.effects).map(([name, value]) => `${currentLanguage === "pt" ? (localizedNames.attribute[name] || name) : name} +${value}`).join(" · ");
  const affinityPt = { Wisdom: "Sabedoria", Compassion: "Compaixão", Ambition: "Ambição", Adaptability: "Adaptabilidade", Perseverance: "Perseverança", Curiosity: "Curiosidade", Cunning: "Astúcia", Intelligence: "Inteligência", Strength: "Força", Happiness: "Felicidade" };
  $("reveal-affinities").replaceChildren(...Object.entries(state.preLife.affinities).filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, value]) => { const span = document.createElement("span"); span.className = "skill-pill"; span.textContent = `${currentLanguage === "pt" ? (affinityPt[name] || name) : name} ${value}`; return span; }));
}
function renderRaceRoll() {
  $("roll-continue").disabled = !state.rollResult;
  if ($("roll-button")) $("roll-button").disabled = Boolean(state.rollResult || state.rollLocked);
  $("race-result").classList.toggle("hidden", !state.rollResult);
  if (state.rollResult) revealRace(state.rollResult);
}
function rollRace() {
  if (state.rollLocked) return;
  playSound("success");
  state.rollLocked = true;
  const rollButton = $("roll-button");
  if (rollButton) rollButton.disabled = true;
  const random = Math.random();
  const result = random < 0.05 ? "slime" : random < 0.20 ? "elf" : random < 0.30 ? "dwarf" : "human";
  // 5% gosma, 15% elfo, 10% anão, 70% humano
  state.rollResult = result; revealRace(result); saveGame();
  $("roll-continue").disabled = false;
  if ($("roll-button")) $("roll-button").disabled = true;
}
function revealRace(key) {
  const race = races[key]; if (!race) return;
  const names = { human: "Humano", elf: "Elfo", dwarf: "Anão", slime: "Gosma" };
  const rarity = { Common: "Comum", Rare: "Raro", Uncommon: "Incomum", Legendary: "Lendário" };
  const descriptions = {
    human: "Versátil e adaptável, a humanidade floresce onde aparece uma oportunidade.",
    elf: "Longínquo e perspicaz, o elfo é naturalmente ligado à magia e à natureza.",
    dwarf: "Resiliente artesão, o anão é conhecido por sua resistência e força.",
    slime: "Ser mágico raro cuja forma incomum esconde um potencial extraordinário."
  };
  $("result-name").textContent = currentLanguage === "pt" ? names[key] : race.name;
  $("result-rarity").textContent = `${currentLanguage === "pt" ? rarity[race.rarity].toUpperCase() : race.rarity.toUpperCase()} · ${race.chance}`;
  $("result-description").textContent = currentLanguage === "pt" ? descriptions[key] : race.description;
  const passivePt = { Adaptable: "Adaptável", "Arcane Affinity": "Afinidade Arcana", Stoneheart: "Coração de Pedra", "Rapid Growth": "Crescimento Rápido" };
  $("result-traits").textContent = (currentLanguage === "pt" ? passivePt[race.passive] : race.passive) + ": " + (currentLanguage === "pt" ? ({ Adaptable: "Um início equilibrado oferece muitos caminhos.", "Arcane Affinity": "A magia se desenvolve mais facilmente.", Stoneheart: "Resiliência excepcional em anos difíceis.", "Rapid Growth": "Um corpo misterioso se adapta rapidamente." }[race.passive] || race.passiveText) : race.passiveText);
  $("roll-race-name").textContent = currentLanguage === "pt" ? names[key] : race.name;
  $("roll-race-tier").textContent = `${currentLanguage === "pt" ? rarity[race.rarity].toUpperCase() : race.rarity.toUpperCase()} · ${race.chance}`;
  $("race-result").classList.remove("hidden");
  $("roll-emblem").textContent = race.icon;
}
function renderCreation() {
  if (!state.rollResult) return showScreen("roll");
  const raceName = localizeRace(state.rollResult);
  $("input-name").placeholder = currentLanguage === "pt" ? "Digite um nome" : "Enter a name";
  $("creation-race-summary").textContent = currentLanguage === "pt"
    ? `Você nascerá como ${raceName}. Sua vida anterior e sua habilidade única irão com você.`
    : `You will be born as ${raceName}. Your previous life and unique skill will follow you.`;
}
function createCharacter() {
  if (!state.rollResult || !state.preLife || state.character) return;
  const name = $("input-name").value.trim().slice(0, 24);
  if (!name) { toast(currentLanguage === "pt" ? "Digite um nome para sua nova vida." : "Enter a name for your new life.", "error"); $("input-name").focus(); return; }
  const race = races[state.rollResult]; const skillKey = state.preLife.uniqueSkill || chooseUniqueSkill(); const skill = uniqueSkills[skillKey];
  const stats = { ...race.stats };
  Object.entries(skill.effects).forEach(([key, amount]) => { if (key in stats) stats[key] = clamp(stats[key] + amount); });
  state.character = { name, race: state.rollResult, uniqueSkill: skillKey, age: 0, coins: 20, stats, skills: [skill.name], affinities: { ...state.preLife.affinities }, location: "elaria", history: [], yearActions: 0, yearEventSeen: false, dead: false };
  logHistory("A new beginning", `${name} was born as a ${race.name}.`, `Unique skill: ${skill.name}`);
  showScreen("game");
}
function logHistory(title, text, note = "") {
  if (!state.character) return;
  state.character.history.unshift({ title, text, note, age: state.character.age });
  state.character.history = state.character.history.slice(0, 30);
}
function applyEffects(effects = {}) {
  const c = state.character;
  Object.entries(effects).forEach(([key, amount]) => { if (key in c.stats) c.stats[key] = clamp(c.stats[key] + amount); else if (key in c.affinities) c.affinities[key] += amount; });
}
function hasActionTag(tag) { return uniqueSkills[state.character.uniqueSkill]?.tags.includes(tag) || false; }
function addCoins(amount) { state.character.coins = Math.max(0, state.character.coins + amount); }
function performAction(type) {
  const c = state.character; const action = actionData[type];
  if (!c || !action || c.yearActions >= 3) return;
  if (c.coins < action.cost) return toast(currentLanguage === "pt" ? "Moedas insuficientes para esta atividade." : "Not enough coins for this activity.", "error");
  c.coins -= action.cost; applyEffects(action.effects);
  if (action.coins) addCoins(action.coins + Math.floor(c.age / 10));
  if (hasActionTag(action.tags[0])) applyEffects({ Happiness: 1 });
  c.yearActions++; logHistory(action.label, action.description, `Year ${c.age}`); renderGame();
}
function currentLifeEvent() {
  if (!state.character) return;
  const choices = [...lifeEvents].sort(() => Math.random() - 0.5);
  return choices[0];
}
function renderEvent(event, healthRisk = 0) {
  const panel = document.querySelector(".event-card"); if (!panel) return;
  const title = $("current-event-title");
  const description = $("current-event-description");
  const list = $("event-choices");
  list.replaceChildren();
  if (!event) {
    title.textContent = currentLanguage === "pt" ? "Um ano tranquilo" : "A quiet year";
    description.textContent = currentLanguage === "pt" ? "Sua história está esperando para se desenrolar." : "Your story is waiting to unfold.";
    return;
  }
  title.textContent = currentLanguage === "pt" ? event.ptTitle || event.title : event.title;
  description.textContent = currentLanguage === "pt" ? event.ptText || event.text : event.text;
  event.choices.forEach((choice) => {
    const button = document.createElement("button"); button.type = "button"; button.className = "choice-button"; button.textContent = currentLanguage === "pt" ? (choice.ptLabel || choice.label) : choice.label;
    button.addEventListener("click", () => resolveEvent(event, choice, healthRisk)); list.append(button);
  });
}
function resolveEvent(event, choice, healthRisk = 0) {
  playSound("event");
  const c = state.character; if (!c || c.yearEventSeen || !choice) return;
  if (choice.cost && c.coins < choice.cost) return toast(currentLanguage === "pt" ? "Moedas insuficientes para essa escolha." : "Not enough coins for that choice.", "error");
  if (choice.cost) c.coins -= choice.cost;
  applyEffects(choice.effects);
  if (healthRisk && Math.random() < healthRisk) c.stats.Health = clamp(c.stats.Health - 12);
  c.yearEventSeen = true;
  logHistory(currentLanguage === "pt" ? event.ptTitle || event.title : event.title, currentLanguage === "pt" ? event.ptText || event.text : event.text, currentLanguage === "pt" ? choice.ptLog || choice.log || choice.ptLabel || choice.label : choice.log || choice.label);
  $("event-choices").replaceChildren();
  if (c.stats.Health <= 0 || c.age >= 90 || (c.age > 75 && c.stats.Health < 18)) { c.dead = true; logHistory("The end of a journey", `${c.name} completed a life of ${c.age} years.`); showScreen("death"); }
  else { saveGame(); renderGame(); }
}
function renderGame() {
  const c = state.character; if (!c) return showScreen("start");
  $("character-title").textContent = c.name; $("profile-name").textContent = c.name;
  $("profile-race").textContent = localizeRace(c.race); $("profile-location").textContent = localizeRegion(c.location || "elaria");
  $("profile-coins").textContent = c.coins; $("profile-age").textContent = c.age; $("profile-rarity").textContent = currentLanguage === "pt" ? (localizedNames.rarity[races[c.race].rarity] || races[c.race].rarity) : races[c.race].rarity;
  $("life-stage").textContent = c.age < 13 ? (currentLanguage === "pt" ? "INFÂNCIA" : "CHILDHOOD") : c.age < 20 ? (currentLanguage === "pt" ? "ADOLESCÊNCIA" : "ADOLESCENCE") : c.age < 60 ? (currentLanguage === "pt" ? "VIDA ADULTA" : "ADULTHOOD") : (currentLanguage === "pt" ? "IDOSO" : "ELDER YEARS");
  $("profile-avatar").textContent = races[c.race].icon;
  const inGameSkillPt = { sage: ["SÁBIO", "Uma voz tranquila interior ajuda você a entender o mundo e fazer escolhas ponderadas."], survivor: ["SOBREVIVENTE", "Você suporta dificuldades que fariam outros parar, levando determinação para cada novo dia."], empath: ["EMPÁTICO", "Você percebe os sentimentos ao redor e cria vínculos com facilidade incomum."], opportunist: ["APROVEITADOR", "Você encontra oportunidades que outros não veem e transforma recursos em ganhos práticos."] };
  const inGameSkill = inGameSkillPt[c.uniqueSkill];
  $("unique-skill-name").textContent = currentLanguage === "pt" ? inGameSkill[0] : uniqueSkills[c.uniqueSkill].name.toUpperCase();
  $("unique-skill-description").textContent = currentLanguage === "pt" ? inGameSkill[1] : uniqueSkills[c.uniqueSkill].description;
  const tagPt = { learn: "aprender", study: "estudar", survive: "sobreviver", train: "treinar", social: "social", help: "ajudar", work: "trabalhar", explore: "explorar" };
  $("unique-skill-tags").textContent = uniqueSkills[c.uniqueSkill].tags.map((tag) => currentLanguage === "pt" ? (tagPt[tag] || tag) : tag).join(" · ");
  $("actions-left").textContent = `${Math.max(0, 3 - c.yearActions)} / 3`;
  $("action-status").textContent = c.yearActions >= 3 ? (currentLanguage === "pt" ? "Nenhuma ação restante este ano" : "No actions remain this year") : (currentLanguage === "pt" ? `${3 - c.yearActions} ações restantes` : `${3 - c.yearActions} actions remaining`);
  $("age-up").disabled = !c.yearEventSeen;
  const grid = $("attributes-grid"); grid.replaceChildren();
  Object.entries(c.stats).forEach(([name, value]) => { const row = document.createElement("div"); row.className = "attr-row"; const displayName = currentLanguage === "pt" ? (localizedNames.attribute[name] || name) : name; row.innerHTML = `<div class="attr-row__meta"><span>${displayName}</span><b>${value}</b></div><div class="attr-bar"><i style="width:${value}%"></i></div>`; grid.append(row); });
  const ptSkillNames = { Sage: "SÁBIO", Survivor: "SOBREVIVENTE", Empath: "EMPÁTICO", Opportunist: "APROVEITADOR" };
  const skills = $("skills-list"); skills.replaceChildren(...c.skills.map((name) => { const item = document.createElement("span"); item.className = "skill-pill"; item.textContent = currentLanguage === "pt" ? (ptSkillNames[name] || name) : name; return item; }));
  const actions = $("actions-grid"); actions.replaceChildren();
  Object.entries(actionData).forEach(([key, action]) => { const button = document.createElement("button"); button.type = "button"; button.className = "action-button"; button.disabled = c.yearActions >= 3 || c.coins < action.cost; const pair = localizedNames.action[key]; const label = currentLanguage === "pt" ? pair[1] : action.label; const description = currentLanguage === "pt" ? pair[3] : action.description; button.innerHTML = `<span class="action-icon">${action.icon}</span><span><b>${label}</b><small>${description}</small></span><em>${action.cost ? `${action.cost} ◈` : (currentLanguage === "pt" ? "GRÁTIS" : "FREE")}</em>`; button.addEventListener("click", () => performAction(key)); actions.append(button); });
  const history = $("life-history"); history.replaceChildren();
  c.history.slice(0, 8).forEach((entry) => { const item = document.createElement("div"); item.className = "history-item"; const title = document.createElement("b"); title.textContent = `${entry.title} · Age ${entry.age}`; const text = document.createElement("p"); text.textContent = entry.note || entry.text; item.append(title, text); history.append(item); });
  if (c.yearEventSeen) renderEvent(null); else renderEvent(currentLifeEvent());
  saveGame();
}
function renderDeath() {
  const c = state.character; if (!c) return;
  $("death-name").textContent = c.name;
  $("death-summary").textContent = currentLanguage === "pt"
    ? `${c.name} viveu até os ${c.age} anos como ${localizeRace(c.race)}. Sua jornada começou em ${localizeRegion(c.location || "elaria")}.`
    : `${c.name} lived to age ${c.age} as a ${races[c.race].name}. Their journey began in ${regions[c.location]?.name || regions.elaria.name}.`;
  $("death-stats").textContent = currentLanguage === "pt"
    ? `Vida ${c.stats.Health} · Força ${c.stats.Strength} · Inteligência ${c.stats.Intelligence} · Magia ${c.stats.Magic}`
    : `Health ${c.stats.Health} · Strength ${c.stats.Strength} · Intelligence ${c.stats.Intelligence} · Magic ${c.stats.Magic}`;
  $("death-skills").textContent = c.skills.join(" · ");
  const list = $("death-highlights"); list.replaceChildren(...c.history.slice(0, 5).map((entry) => { const item = document.createElement("div"); item.className = "history-item"; item.textContent = `${entry.title}: ${entry.note || entry.text}`; return item; }));
}
function ageUp() {
  playSound("success");
  const c = state.character; if (!c || !c.yearEventSeen) return;
  if (c.age >= 90 || (c.age > 75 && c.stats.Health < 18)) { c.dead = true; logHistory("The end of a journey", `${c.name} completed a life of ${c.age} years.`); showScreen("death"); return; }
  c.age++; c.yearActions = 0; c.yearEventSeen = false;
  c.stats.Health = clamp(c.stats.Health + (c.age < 18 ? 2 : -1));
  const event = currentLifeEvent(); renderGame(); renderEvent(event); saveGame();
}
function toast(message, type = "success") {
  const container = $("toast-container"); if (!container) return;
  container.replaceChildren(); const item = document.createElement("div"); item.className = `toast toast--${type}`; item.textContent = message; container.append(item);
  clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => item.remove(), 3200);
}
function openModal(title, message, callback) {
  const titles = {
    "Begin a new life?": "Começar uma nova vida?",
    "Erase saved progress?": "Apagar o progresso salvo?",
    "Begin another life?": "Começar outra vida?"
  };
  const messages = {
    "Any current progress will be replaced. Your previous life will begin at a random age between 18 and 35.": "Todo progresso atual será substituído. Sua vida anterior começará em uma idade aleatória entre 18 e 35 anos.",
    "This permanently removes the saved life from this browser.": "Isso remove permanentemente a vida salva deste navegador.",
    "Your completed life will be replaced by a new journey.": "Sua vida concluída será substituída por uma nova jornada."
  };
  $("modal-title").textContent = currentLanguage === "pt" ? (titles[title] || title) : title;
  $("modal-description").textContent = currentLanguage === "pt" ? (messages[message] || message) : message;
  state.modalCallback = callback;
  $("modal-overlay").classList.add("is-open"); $("modal-overlay").setAttribute("aria-hidden", "false"); $("modal-confirm").focus();
}
function closeModal() { $("modal-overlay").classList.remove("is-open"); $("modal-overlay").setAttribute("aria-hidden", "true"); state.modalCallback = null; }

function bind(id, event, handler) {
  const element = $(id);
  if (!element) { console.error(`Missing #${id}; cannot initialize its interaction.`); return; }
  element.addEventListener(event, handler);
}

const soundToggle = $("sound-toggle");
const musicAudio = $("background-music");
const musicToggle = $("music-toggle");
let musicEnabled = true;
let musicAwaitingGesture = false;
let musicFadeFrame = 0;
const MUSIC_VOLUME = 0.1;
const CREATION_MUSIC_VOLUME = 0.025;
const MUSIC_FADE_DURATION = 700;
try { soundEnabled = window.localStorage.getItem(SOUND_KEY) !== "false"; } catch { soundEnabled = true; }
musicAudio.loop = true;
musicAudio.preload = "auto";
musicAudio.volume = 0;
function musicVolumeForStage() {
  return state.stage === "creation" ? CREATION_MUSIC_VOLUME : MUSIC_VOLUME;
}
function updateMusicToggle() {
  if (!musicToggle) return;
  musicToggle.setAttribute("aria-pressed", String(musicEnabled));
  const label = currentLanguage === "pt"
    ? (musicEnabled ? (musicAwaitingGesture ? "Iniciar música" : "Pausar música") : "Retomar música")
    : (musicEnabled ? (musicAwaitingGesture ? "Start music" : "Pause music") : "Resume music");
  musicToggle.setAttribute("aria-label", label);
  musicToggle.innerHTML = `${musicEnabled ? "♫" : "♪"} <span>${currentLanguage === "pt" ? (musicAwaitingGesture ? "Clique para ouvir" : (musicEnabled ? "Música ligada" : "Música pausada")) : (musicAwaitingGesture ? "Click to start music" : (musicEnabled ? "Music on" : "Music paused"))}</span>`;
}
function fadeMusicTo(target, pauseAtEnd = false) {
  if (musicFadeFrame) cancelAnimationFrame(musicFadeFrame);
  const startVolume = musicAudio.volume;
  const startTime = performance.now();
  const animate = (now) => {
    const progress = Math.min(1, (now - startTime) / MUSIC_FADE_DURATION);
    musicAudio.volume = startVolume + (target - startVolume) * progress;
    if (progress < 1) {
      musicFadeFrame = requestAnimationFrame(animate);
      return;
    }
    musicFadeFrame = 0;
    if (pauseAtEnd && target === 0) musicAudio.pause();
  };
  musicFadeFrame = requestAnimationFrame(animate);
}
function startMusic() {
  if (!musicEnabled || !musicAudio.src || state.stage === "roll") return;
  if (musicAudio.paused) musicAudio.volume = 0;
  musicAudio.play().then(() => {
    musicAwaitingGesture = false;
    updateMusicToggle();
    if (musicEnabled && state.stage !== "roll") fadeMusicTo(musicVolumeForStage());
  }).catch((error) => {
    if (error.name === "AbortError") return;
    if (error.name === "NotAllowedError") {
      musicAwaitingGesture = true;
      updateMusicToggle();
      return;
    }
    musicEnabled = false;
    updateMusicToggle();
    toast(currentLanguage === "pt" ? "Não foi possível reproduzir a trilha do site." : "The site's music could not be played.", "error");
  });
}
function syncMusicWithStage(stage) {
  if (!musicAudio.src || !musicEnabled) return;
  if (stage === "roll") {
    fadeMusicTo(0, true);
    return;
  }
  if (musicAudio.paused) startMusic();
  else fadeMusicTo(musicVolumeForStage());
}
updateMusicToggle();
if (musicToggle) musicToggle.addEventListener("click", () => {
  if (musicAwaitingGesture && musicEnabled) {
    startMusic();
    return;
  }
  musicEnabled = !musicEnabled;
  musicAwaitingGesture = false;
  updateMusicToggle();
  if (musicEnabled) startMusic();
  else fadeMusicTo(0, true);
});
function startMusicAfterInteraction() {
  if (musicEnabled && musicAudio.paused && state.stage !== "roll") startMusic();
}
document.addEventListener("pointerdown", startMusicAfterInteraction);
document.addEventListener("keydown", startMusicAfterInteraction);
if (musicAudio) musicAudio.addEventListener("error", () => {
  musicEnabled = false;
  musicAwaitingGesture = false;
  updateMusicToggle();
  toast(currentLanguage === "pt" ? "A trilha do site não pôde ser carregada." : "The site's music could not be loaded.", "error");
});
function updateSoundToggle() {
  if (!soundToggle) return;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  const label = currentLanguage === "pt"
    ? (soundEnabled ? "Desativar efeitos sonoros" : "Ativar efeitos sonoros")
    : (soundEnabled ? "Disable sound effects" : "Enable sound effects");
  soundToggle.setAttribute("aria-label", label);
  soundToggle.innerHTML = `${soundEnabled ? "♪" : "♫"} <span>${currentLanguage === "pt" ? "Efeitos sonoros" : "Sound effects"}</span>`;
  soundToggle.title = label;
}
updateSoundToggle();
if (soundToggle) soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  try { window.localStorage.setItem(SOUND_KEY, String(soundEnabled)); } catch { /* Audio preference is optional. */ }
  updateSoundToggle();
  if (soundEnabled) playSound("success");
});

document.addEventListener("click", (event) => {
  if (event.target.closest("button") && !event.target.closest("#sound-toggle")) playSound("click");
});
bind("start-new", "click", () => openModal("Begin a new life?", "Any current progress will be replaced. Your previous life will begin at a random age between 18 and 35.", beginPreLife));
bind("continue-life", "click", () => { if (!loadGame()) toast("No saved life was found.", "error"); });
bind("delete-save", "click", () => openModal("Erase saved progress?", "This permanently removes the saved life from this browser.", () => { if (removeSaved()) { state.character = null; state.preLife = null; state.rollResult = null; state.rollLocked = false; updateContinueButton(); showScreen("start", false); toast(currentLanguage === "pt" ? "Progresso salvo apagado." : "Saved progress erased."); } }));
bind("modal-cancel", "click", closeModal);
bind("modal-confirm", "click", () => { const callback = state.modalCallback; closeModal(); if (typeof callback === "function") callback(); });
bind("modal-overlay", "click", (event) => { if (event.target === $("modal-overlay")) closeModal(); });
bind("continue-to-roll", "click", () => { if (state.preLife) showScreen("roll"); });
bind("roll-button", "click", rollRace);
bind("roll-continue", "click", () => { if (state.rollResult) showScreen("creation"); });
bind("create-character", "click", createCharacter);
bind("age-up", "click", ageUp);
bind("new-life-after-death", "click", () => openModal("Begin another life?", "Your completed life will be replaced by a new journey.", beginPreLife));
bind("input-name", "input", (event) => { const count = $("name-count"); if (count) count.textContent = `${event.target.value.length}/24`; });
bind("language-toggle", "click", () => {
  applyLanguage(currentLanguage === "pt" ? "en" : "pt");
  updateMusicToggle();
  updateSoundToggle();
  showScreen(state.stage);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && $("modal-overlay").classList.contains("is-open")) closeModal();
  if (event.key === "Enter" && event.target === $("input-name")) createCharacter();
});

try { currentLanguage = window.localStorage.getItem("isekai-language") === "en" ? "en" : "pt"; } catch { currentLanguage = "pt"; }
applyLanguage(currentLanguage);
updateContinueButton();
if (!loadGame()) showScreen("start");
