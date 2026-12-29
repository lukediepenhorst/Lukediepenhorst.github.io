import { roomPoint } from "./nav.js";

/*
  Client-side chat for the nine bots.

  Nothing here calls a server. Typed text is matched against a small set of
  keywords, the bot answers in the panel, and the scene callback performs
  the walk, the elevator ride, or the animation.
*/

const FLOORS = [
  { id: 0, words: ["lobby", "ground", "floor g", "floor 0", " g ", "to g"] },
  { id: 41, words: ["sales", "floor 41", "41"] },
  { id: 42, words: ["hq", "floor 42", "42", "home floor"] },
  { id: 43, words: ["lab", "floor 43", "43"] },
  { id: 44, words: ["penthouse", "pent", "floor ph", "ph", "44"] },
];

const ROOMS = [
  ["reception", "reception"],
  ["lounge", "lounge"],
  ["art", "art"],
  ["pipeline", "pipeline"],
  ["desk", "desks"],
  ["meeting", "meeting"],
  ["holo", "holo"],
  ["server", "racks"],
  ["rack", "racks"],
  ["kitchen", "kitchen"],
  ["pool", "pool"],
  ["study", "study"],
  ["door", "door"],
];

export function parseCommand(raw) {
  const text = " " + String(raw || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ") + " ";
  if (/\b(wave|hello|hi)\b/.test(text)) return { type: "wave" };
  if (/\bdance\b/.test(text)) return { type: "dance" };
  if (/\bfollow\b/.test(text)) return { type: "follow" };
  if (/\bstop\b/.test(text)) return { type: "stop" };
  if (/\b(come|here)\b/.test(text)) return { type: "come" };
  if (/\b(go home|home base|ceo home|the house|luke'?s home)\b/.test(text) || (/\bhome\b/.test(text) && !/\bhome floor\b/.test(text))) {
    return { type: "home" };
  }
  if (/\b(work|working|desk|return)\b/.test(text) && !/\bfloor\b/.test(text)) return { type: "desk" };
  let floor = null;
  for (let i = 0; i < FLOORS.length; i += 1) {
    const row = FLOORS[i];
    for (let w = 0; w < row.words.length; w += 1) {
      if (text.indexOf(row.words[w]) >= 0) floor = row.id;
    }
  }
  let room = null;
  for (let i = 0; i < ROOMS.length; i += 1) {
    if (text.indexOf(ROOMS[i][0]) >= 0) room = ROOMS[i][1];
  }
  if (floor != null || room) return { type: room && floor == null ? "room" : "floor", floor: floor, room: room || "door" };
  return { type: "unknown" };
}

export function replyFor(bot, order) {
  const name = bot ? bot.name : "Bot";
  if (order.type === "unknown") {
    return name + " can wave, dance, follow, come here, go back to work, or head to the lobby, 41, 42, 43, or the penthouse. This chat is a small simulation, not a live assistant.";
  }
  if (order.type === "wave") return "On it. Waving from here.";
  if (order.type === "dance") return "One short dance. Still a simulation.";
  if (order.type === "follow") return "I'll follow. Say stop when you want me to hold.";
  if (order.type === "stop") return "Holding still.";
  if (order.type === "come") return "Coming to you.";
  if (order.type === "desk") return "Back to my desk.";
  if (order.type === "home") return "Heading home with you. Luke's house is next to the tower.";
  if (order.room && order.room !== "door") return "Walking to the " + order.room + ".";
  if (order.floor === 0) return "Riding down to the lobby.";
  if (order.floor === 44) return "Heading up to the penthouse.";
  if (order.floor != null) return "Taking the elevator to floor " + order.floor + ".";
  return "Walking.";
}

export function mountChat(root) {
  const sheet = document.createElement("section");
  sheet.id = "bot-chat";
  sheet.className = "bot-chat";
  sheet.hidden = true;
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-labelledby", "bot-chat-name");
  sheet.innerHTML = [
    '<header class="bot-chat-head">',
    '<div><p class="bot-chat-kicker">Simulation</p><h2 id="bot-chat-name">Bot</h2>',
    '<p id="bot-chat-role"></p></div>',
    '<button type="button" id="bot-chat-close">Close</button>',
    "</header>",
    '<div id="bot-chat-log" class="bot-chat-log"></div>',
    '<div class="bot-chat-actions" id="bot-chat-actions"></div>',
    '<form id="bot-chat-form" class="bot-chat-form">',
    '<input id="bot-chat-input" type="text" maxlength="80" placeholder="Try: dance, come here, floor 41" autocomplete="off">',
    '<button type="submit">Send</button>',
    "</form>",
    '<p class="bot-chat-note">Scripted commands on this page. No outside service is called.</p>',
  ].join("");
  root.appendChild(sheet);
  const log = sheet.querySelector("#bot-chat-log");
  const actions = sheet.querySelector("#bot-chat-actions");
  const nameEl = sheet.querySelector("#bot-chat-name");
  const roleEl = sheet.querySelector("#bot-chat-role");
  let current = null;
  let onCommand = function () {};

  const buttons = [
    ["Wave", "wave"],
    ["Dance", "dance"],
    ["Come here", "come here"],
    ["Follow me", "follow me"],
    ["Back to desk", "return to desk"],
    ["Lobby", "go to the lobby"],
    ["Sales 41", "go to floor 41"],
    ["Lab 43", "go to the lab"],
    ["Penthouse", "go to the penthouse"],
    ["Go home", "go home"],
    ["Stop", "stop"],
  ];
  buttons.forEach((pair) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = pair[0];
    button.addEventListener("click", () => submit(pair[1]));
    actions.appendChild(button);
  });

  function line(who, text) {
    const p = document.createElement("p");
    p.className = who === "you" ? "bot-chat-you" : "bot-chat-bot";
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }

  function submit(text) {
    if (!current || !text) return;
    line("you", text);
    const order = parseCommand(text);
    const answer = replyFor(current, order);
    line("bot", answer);
    onCommand(current, order, text);
  }

  sheet.querySelector("#bot-chat-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = sheet.querySelector("#bot-chat-input");
    const text = input.value.trim();
    input.value = "";
    submit(text);
  });
  sheet.querySelector("#bot-chat-close").addEventListener("click", () => {
    sheet.hidden = true;
  });

  return {
    open: function (bot) {
      current = bot;
      nameEl.textContent = bot.name;
      roleEl.textContent = bot.role || "";
      log.textContent = "";
      line("bot", "Hi, I'm " + bot.name + ". Ask me to wave, dance, follow, go home, or go to a floor. I'm a simulation.");
      sheet.hidden = false;
    },
    close: function () { sheet.hidden = true; },
    setHandler: function (fn) { onCommand = fn; },
    isOpen: function () { return !sheet.hidden; },
  };
}

export function orderFromParse(order, here) {
  const floor = order.floor != null ? order.floor : here.floor;
  if (order.type === "floor" || order.type === "room") {
    return {
      type: order.type,
      floor: floor,
      room: order.room || "door",
      point: roomPoint(floor, order.room || "door"),
    };
  }
  if (order.type === "come" || order.type === "follow") {
    return { type: order.type, floor: here.floor, x: here.x, z: here.z };
  }
  return order;
}
