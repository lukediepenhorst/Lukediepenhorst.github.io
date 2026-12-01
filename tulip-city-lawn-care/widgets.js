/* Instant estimate and a scripted helper. The quote form in app.js is unchanged. */
(function () {
  var root = document.getElementById("app");
  if (!root) return;
  var block = document.createElement("section");
  block.className = "widget-band";
  block.innerHTML =
    '<div class="widget-grid">' +
    '<div class="widget-card"><p class="kicker">Instant estimate</p><h2>A starting number, not a contract</h2>' +
    '<label>Yard size <select id="est-size"><option value="4000">Small, about 4,000 sq ft</option><option value="8000">Typical, about 8,000 sq ft</option><option value="15000">Large, about 15,000 sq ft</option></select></label>' +
    '<label>Services <select id="est-work"><option value="mow">Mow only</option><option value="mow-edge">Mow and edge</option><option value="full">Mow, edge, and beds</option></select></label>' +
    '<label>How often <select id="est-often"><option value="weekly">Weekly</option><option value="biweekly">Every two weeks</option><option value="once">One visit</option></select></label>' +
    '<p id="est-out" class="est-out">Instant estimate: $0 a visit</p>' +
    '<p class="fine">Rule-based math on this page. A real price would come from a look at the yard.</p></div>' +
    '<div class="widget-card"><p class="kicker">Questions</p><h2>Ask the sample helper</h2>' +
    '<div id="chat-log" class="chat-log"></div>' +
    '<div class="chat-row"><input id="chat-q" type="text" placeholder="Try pricing, booking, or hours">' +
    '<button type="button" id="chat-go">Ask</button></div></div></div>';
  var hero = root.querySelector(".hero");
  if (hero && hero.parentNode) hero.parentNode.insertBefore(block, hero.nextSibling);
  else root.appendChild(block);
  var answers = [
    ["price", "Weekly mowing on a typical yard is often in the $45–$75 sample range. Use the estimator, then send the quote form if you want a person to follow up."],
    ["book", "The quote form on this page is the way to ask. It still sends to the same place it always has. This helper does not book a visit by itself."],
    ["hour", "Sample hours are weekdays 8am to 5pm. This is a student demo, not a live crew."],
    ["real", "Tulip City Lawn Care is fictional. No lawn care is being offered."],
    ["faq", "Mowing, edging, and bed work are the sample services. The form is how you would ask for a visit."],
  ];
  function reply(text) {
    var q = text.toLowerCase();
    var hit = answers.filter(function (pair) { return q.indexOf(pair[0]) >= 0; })[0];
    return hit ? hit[1] : "I can talk about pricing, booking, or hours. For anything else, use the quote form. This is a scripted demo, not a live assistant.";
  }
  function addLine(who, text) {
    var line = document.createElement("p");
    line.className = who === "you" ? "chat-you" : "chat-bot";
    line.textContent = text;
    document.getElementById("chat-log").appendChild(line);
  }
  addLine("bot", "Hi. Ask about pricing, booking, or hours. Answers are scripted.");
  document.getElementById("chat-go").addEventListener("click", function () {
    var input = document.getElementById("chat-q");
    var text = input.value.trim();
    if (!text) return;
    addLine("you", text);
    addLine("bot", reply(text));
    input.value = "";
  });
  function estimate() {
    var size = Number(document.getElementById("est-size").value);
    var work = document.getElementById("est-work").value;
    var often = document.getElementById("est-often").value;
    var base = size / 8000 * 55;
    if (work === "mow-edge") base *= 1.25;
    if (work === "full") base *= 1.55;
    if (often === "once") base *= 1.35;
    if (often === "biweekly") base *= 1.1;
    document.getElementById("est-out").textContent = "Instant estimate: $" + Math.round(base) + " a visit";
  }
  ["est-size", "est-work", "est-often"].forEach(function (id) {
    document.getElementById(id).addEventListener("change", estimate);
  });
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
