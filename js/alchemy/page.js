const db = createAlchemy(alchemyRows);
const names = ["Blue Mountain Flower", "Wheat", ""];
const wanted = ["Restore Health"];
const pageSize = 15;
let finding = false, page = 0, descending = true, matches = [], mixture, settings, timer;
const element = (tag, text, css) => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (css) el.className = css;
  return el;
};
const pretty = name => db.source(name) === "CC" ? name + " · CC" : name;
const title = mix => (mix.potion ? "Potion" : "Poison") + " of " + mix.effects[0].row.effect;
const magnitude = item => item.magnitude ? item.magnitude + (item.row.description.includes("<mag>%") ? "%" : "") : "—";
const duration = item => item.duration ? item.duration + " s" : "—";
const focusItem = mix => mix.effects.find(item => item.row.effect === $("focus-effect").value);

// Only a listed option commits a selection. Typing filters the menu without changing a saved mix.
function picker(container, id, label, options, current, commit, display = name => name) {
  const box = element("div", null, "picker");
  const caption = element("label", label);
  caption.htmlFor = id;
  const field = element("input");
  field.id = id;
  field.placeholder = "Search " + (id === "effect" ? "effects" : "ingredients") + "…";
  field.autocomplete = "off";
  field.setAttribute("role", "combobox");
  field.setAttribute("aria-autocomplete", "list");
  const menu = element("div", null, "suggestions");
  menu.id = id + "-list";
  menu.setAttribute("role", "listbox");
  field.setAttribute("aria-controls", menu.id);
  const button = element("button", "", "text-btn");
  box.append(caption, field, button, menu);
  container.append(box);
  let list = [], position = 0;
  function close() {
    menu.hidden = true;
    field.value = current();
    button.textContent = current() ? "×" : "⌄";
    button.setAttribute("aria-label", (current() ? "Clear " : "Show ") + label);
    field.setAttribute("aria-expanded", "false");
    field.removeAttribute("aria-activedescendant");
  }
  function choose(name) {
    commit(name);
    close();
    field.blur();
  }
  function highlight(index) {
    if (!list.length) return;
    menu.children[position]?.setAttribute("aria-selected", "false");
    position = (index + list.length) % list.length;
    const option = menu.children[position];
    option.setAttribute("aria-selected", "true");
    field.setAttribute("aria-activedescendant", option.id);
    if (option.offsetTop < menu.scrollTop) menu.scrollTop = option.offsetTop;
    if (option.offsetTop + option.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = option.offsetTop + option.offsetHeight - menu.clientHeight;
  }
  function open(filter = "") {
    const query = filter.trim().toLowerCase();
    list = options().filter(name => name.toLowerCase().includes(query));
    list.sort((a,b) => Number(b.toLowerCase().startsWith(query)) - Number(a.toLowerCase().startsWith(query)));
    menu.replaceChildren();
    field.removeAttribute("aria-activedescendant");
    field.setAttribute("aria-expanded", "true");
    menu.hidden = false;
    list.forEach((name,i) => {
      const option = element("div", display(name));
      option.setAttribute("role", "option");
      option.id = id + "-" + i;
      option.onmousedown = event => event.preventDefault();
      option.onclick = () => choose(name);
      menu.append(option);
    });
    if (!list.length) menu.append(element("div", "No available matches"));
    highlight(0);
  }
  button.onclick = () => {
    if (current()) choose("");
    else { field.focus(); open(); }
  };
  field.onfocus = () => { open(); field.select(); };
  field.onclick = () => { if (menu.hidden) open(); };
  field.oninput = () => open(field.value);
  field.onblur = () => {
    const exact = list.find(name => name.toLowerCase() === field.value.trim().toLowerCase());
    if (!menu.hidden && exact && exact !== current()) commit(exact);
    close();
  };
  field.onkeydown = e => {
    if (e.key === "Escape") { close(); field.blur(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (menu.hidden) open();
      else highlight(position + (e.key === "ArrowDown" ? 1 : -1));
    }
    if (e.key === "Enter" && !menu.hidden && list.length) {
      e.preventDefault();
      choose(list[position]);
    }
  };
  close();
  return close;
}

const fields = names.map((_, i) => picker($("ingredients"), "ingredient-" + i,
  "Ingredient " + (i + 1) + (i === 2 ? " (optional)" : ""),
  () => db.ingredients.filter(name => !names.includes(name) || names[i] === name),
  () => names[i], name => { names[i] = name; update(); }, pretty));

picker($("effect-picker"), "effect", "Add an effect",
  () => db.effects.filter(name => !wanted.includes(name)), () => "",
  name => { if (name) { wanted.push(name); tags(); update(); } });

function tags() {
  const select = $("focus-effect");
  const previous = select.value;
  select.replaceChildren(...wanted.map(name => new Option(name, name)));
  if (wanted.includes(previous)) select.value = previous;
  select.disabled = wanted.length < 2;
  $("tags").replaceChildren(...wanted.map((name, i) => {
    const tag = element("button", name + " ×", "tag");
    tag.setAttribute("aria-label", "Remove " + name);
    tag.onclick = () => { wanted.splice(i, 1); tags(); update(); };
    return tag;
  }));
}

function readSettings() {
  return {
    skill: numberValue("skill"), rank: numberValue("rank"), gear: numberValue("gear"),
    physician: checked("physician"), benefactor: checked("benefactor"), poisoner: checked("poisoner"),
    seeker: checked("seeker"), purity: checked("purity")
  };
}

function showMix() {
  $("metric").textContent = mixture ? (mixture.potion ? "Potion" : "Poison") + " value · gold" : "Mixture value · gold";
  $("amount").textContent = mixture ? mixture.gold : "—";
  $("headline").textContent = mixture ? title(mixture) : "No mixture";
  $("result-title").textContent = mixture ? title(mixture) : "Your mixture";
  $("saveResult").disabled = !mixture;
  const output = $("result");
  output.replaceChildren();
  if (!mixture) {
    output.textContent = names.filter(Boolean).length < 2 ? "Choose two different ingredients to begin." :
      "These ingredients share no effect. Try a different combination.";
    return;
  }
  for (const item of mixture.effects) {
    const { row, gold } = item;
    const block = element("div", null, row.positive ? "effect" : "effect harmful");
    const heading = element("div");
    heading.append(element("b", row.effect), element("em", gold + " gold"));
    const description = row.effect === "Slow"
      ? `Slows movement by ${item.magnitude}% for ${item.duration} seconds.`
      : row.description.replace("<mag>", item.magnitude).replace("<dur>", item.duration);
    block.append(heading, element("p", description),
      element("small", "Magnitude " + magnitude(item) + " · Duration " + duration(item)),
      element("small", "Strength from " + row.ingredient));
    output.append(block);
  }
  output.append(element("p", "Values include internal magnitudes and durations used for pricing.", "muted"));
}

function update() {
  clearTimeout(timer);
  settings = readSettings();
  $("skill-value").value = settings.skill;
  $("rank-value").value = settings.rank;
  $("recipes").hidden = true;
  $("show-matches").hidden = $("mobile-jump").hidden = true;
  if (!$("gear").validity.valid || !Number.isFinite(settings.gear * 100000)) {
    $("amount").textContent = "—";
    $("headline").textContent = "Check Fortify Alchemy";
    $("result-title").textContent = "Check gear bonus";
    $("result").textContent = "Enter a nonnegative percentage.";
    $("saveResult").disabled = true;
    return;
  }
  const brewer = db.brewer(settings);
  if (!finding) {
    mixture = brewer.brew(names.filter(Boolean));
    showMix();
    return;
  }
  $("metric").textContent = "Matching recipes";
  $("headline").textContent = wanted.length > 2 ? wanted.length + " required effects" : wanted.join(" + ") || "Select an effect";
  $("amount").textContent = "—";
  $("result-title").textContent = "Recipe search";
  $("result").textContent = wanted.length ? "Checking recipes…" : "Add at least one effect to search.";
  if (!wanted.length) return;
  timer = setTimeout(() => {
    matches = brewer.find(wanted, { size: numberValue("size"), useful: checked("useful"), includeCC: checked("cc") });
    $("amount").textContent = matches.length.toLocaleString("en-US");
    $("recipes").hidden = false;
    $("show-matches").hidden = $("mobile-jump").hidden = !matches.length;
    sortMatches();
  }, 110);
}

function sortMatches() {
  const key = $("sort").value;
  const score = mix => key === "gold" ? mix.gold : key === "count" ? mix.effects.length : focusItem(mix)[key];
  matches.sort((a,b) => (score(a) - score(b)) * (descending ? -1 : 1) ||
    a.names.length - b.names.length || b.gold - a.gold || a.names.join().localeCompare(b.names.join()));
  page = 0;
  const best = matches[0];
  $("result-title").textContent = best ? "First in current sort" : "No matching recipes";
  $("result").replaceChildren();
  if (best) {
    const focus = focusItem(best);
    $("result").append(element("b", title(best)), element("p", best.names.map(pretty).join(" + ")),
      element("p", best.gold + " gold · " + best.effects.length + " effects", "muted"),
      element("p", focus.row.effect + " · Magnitude " + magnitude(focus) + " · Duration " + duration(focus)));
  } else $("result").textContent = "Remove a required effect or change the filters. Purity removes opposing effects.";
  renderTable();
}

function renderTable() {
  const pages = Math.ceil(matches.length / pageSize);
  $("focus-label").textContent = "Magnitude and duration · " + $("focus-effect").value;
  $("order").textContent = descending ? "Highest first ↓" : "Lowest first ↑";
  $("matches").textContent = matches.length.toLocaleString("en-US") + (matches.length === 1 ? " matching recipe" : " matching recipes");
  $("rows").replaceChildren();
  $("recipe-table").hidden = !matches.length;
  $("empty").textContent = matches.length ? "" : "No recipes meet every condition.";
  $("prev").disabled = !page;
  $("next").disabled = page + 1 >= pages;
  $("page-count").textContent = pages ? "Page " + (page + 1) + " of " + pages : "0 results";
  for (const mix of matches.slice(page * pageSize, (page + 1) * pageSize)) {
    const tr = element("tr");
    const focus = focusItem(mix);
    const effects = element("td");
    effects.append(element("strong", mix.potion ? "Potion" : "Poison"));
    for (const item of mix.effects) effects.append(element("small", item.row.effect));
    tr.append(element("td", mix.names.map(pretty).join(" + ")), effects);
    for (const [label, value] of [["Magnitude", magnitude(focus)], ["Duration", duration(focus)], ["Gold", mix.gold]]) {
      const cell = element("td", value);
      cell.dataset.label = label;
      tr.append(cell);
    }
    const action = element("td");
    const inspect = element("button", "Mix →", "text-btn");
    inspect.onclick = () => {
      fields.forEach((refresh,i) => { names[i] = mix.names[i] || ""; refresh(); });
      mode(false);
      $("mix-mode").focus({preventScroll:true});
      window.scrollTo(0,0);
    };
    action.append(inspect);
    tr.append(action);
    $("rows").append(tr);
  }
}

function mode(search) {
  finding = search;
  $("mix-mode").setAttribute("aria-pressed", !search);
  $("find-mode").setAttribute("aria-pressed", search);
  $("mix").hidden = $("comparison").hidden = search;
  $("find").hidden = !search;
  update();
}

$("reset").onclick = () => { names.fill(""); fields.forEach(refresh => refresh()); update(); };
$("clear-effects").onclick = () => { wanted.length = 0; tags(); update(); };
$("mix-mode").onclick = () => mode(false);
$("find-mode").onclick = () => mode(true);
$("settings").oninput = update;
for (const id of ["cc", "size", "useful"]) $(id).onchange = update;
$("focus-effect").onchange = update;
$("sort").onchange = sortMatches;
$("order").onclick = () => { descending = !descending; sortMatches(); };
function jump() { $("recipes").scrollIntoView(); $("matches").focus({preventScroll:true}); }
$("mobile-jump").onclick = $("show-matches").onclick = jump;
$("next").onclick = () => { page++; renderTable(); jump(); };
$("prev").onclick = () => { page--; renderTable(); jump(); };
$("back").onclick = () => { window.scrollTo(0,0); $("find-mode").focus({preventScroll:true}); };

setupComparison({
  columns: ["Name", "Mixture", "Gold"],
  example: "Health potion, no gear",
  filename: "alchemy-results.csv",
  snapshot: () => ({
    Mixture: title(mixture), Gold: mixture.gold, Ingredients: mixture.names.join(" + "), ...settings,
    Effects: mixture.effects.map(item =>
      item.row.effect + " (mag " + item.magnitude + ", " + item.duration + " s, " + item.gold + " gold)").join(" | ")
  })
});
tags();
mode(false);
