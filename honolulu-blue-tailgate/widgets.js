/* Package estimate and a scripted helper. The reservation form in app.js is unchanged. */
(function () {
  var root = document.getElementById("app");
  if (!root) return;
  var block = document.createElement("section");
  block.className = "widget-band";
  block.innerHTML =
    '<div class="widget-grid">' +
    '<div class="widget-card"><p class="kicker">Package estimate</p><h2>Build a sample party</h2>' +
    '<label>Guests <input id="est-guests" type="number" min="4" max="80" value="12"></label>' +
    '<label>Spread <select id="est-pack"><option value="snack">Snack table</option><option value="grill">Grill package</option><option value="full">Full watch party</option></select></label>' +
    '<p id="est-out" class="est-out">Instant estimate: $0</p>' +
    '<p class="fine">Sample math only. Not a real catering quote, and not affiliated with the NFL or the Detroit Lions.</p></div>' +
    '<div class="widget-card"><p class="kicker">Questions</p><h2>Ask the sample helper</h2>' +
    '<div id="chat-log" class="chat-log"></div>' +
    '<div class="chat-row"><input id="chat-q" type="text" placeholder="Try packages, date, or parking">' +
    '<button type="button" id="chat-go">Ask</button></div></div></div>';
  var hero = root.querySelector(".hero");
  if (hero && hero.parentNode) hero.parentNode.insertBefore(block, hero.nextSibling);
  else root.appendChild(block);
  var answers = [
    ["pack", "Snack, grill, and full watch-party spreads are the sample packages. The estimator uses your guest count. The reservation form is still how you would ask a real host."],
    ["price", "The estimator multiplies guests by a sample package price. Nothing here takes a payment."],
    ["date", "Put a preferred date on the reservation form. This demo does not hold a date."],
    ["park", "Sample note: arrive early and use the lot the host names. Nothing here reserves a real spot."],
    ["lion", "This is an unofficial fan demo. It is not affiliated with the NFL or the Detroit Lions."],
    ["faq", "Pick a package, set a guest count, and use the reservation form if you want a person to follow up."],
  ];
  function reply(text) {
    var q = text.toLowerCase();
    var hit = answers.filter(function (pair) { return q.indexOf(pair[0]) >= 0; })[0];
    return hit ? hit[1] : "I can talk about packages, dates, or parking. This is a scripted demo, not a live host.";
  }
  function addLine(who, text) {
    var line = document.createElement("p");
    line.className = who === "you" ? "chat-you" : "chat-bot";
    line.textContent = text;
    document.getElementById("chat-log").appendChild(line);
  }
  addLine("bot", "Hi. Ask about packages, a date, or parking.");
  document.getElementById("chat-go").addEventListener("click", function () {
    var input = document.getElementById("chat-q");
    var text = input.value.trim();
    if (!text) return;
    addLine("you", text);
    addLine("bot", reply(text));
    input.value = "";
  });
  function estimate() {
    var guests = Math.max(4, Number(document.getElementById("est-guests").value) || 12);
    var pack = document.getElementById("est-pack").value;
    var each = pack === "snack" ? 12 : pack === "grill" ? 22 : 36;
    document.getElementById("est-out").textContent = "Instant estimate: $" + guests * each + " for " + guests + " guests";
  }
  document.getElementById("est-guests").addEventListener("input", estimate);
  document.getElementById("est-pack").addEventListener("change", estimate);
  estimate();
  var nodes = root.querySelectorAll("section");
  nodes.forEach(function (node) { node.classList.add("reveal"); });
  function show(node) { node.classList.add("in"); }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    nodes.forEach(show);
  } else {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) show(entry.target); });
    }, { threshold: 0.08 });
    nodes.forEach(function (node) { watcher.observe(node); });
    requestAnimationFrame(function () {
      nodes.forEach(function (node) {
        if (node.getBoundingClientRect().top < window.innerHeight) show(node);
      });
    });
  }
})();
