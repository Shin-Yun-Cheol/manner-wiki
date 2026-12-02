const view = document.querySelector("#view");
const query = document.querySelector("#query");
const labels = { situations: "상황별 매너", world: "세계의 매너" };

function element(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function link(label, href) {
  const node = element("a", label);
  node.href = href;
  return node;
}

function list(entries) {
  const result = element("ul", "");
  result.className = "entries";
  for (const entry of entries) {
    const item = element("li", "");
    item.append(link(entry.title, "#doc/" + entry.id), element("p", entry.summary));
    result.append(item);
  }
  return result;
}

function showArticle(article) {
  view.append(link(labels[article.category], "#" + article.category));
  view.append(element("h1", article.title), element("p", article.summary));
  const contents = element("ol", "");
  contents.className = "contents";
  const sections = article.sections.map(([heading, paragraph], index) => {
    const id = "section-" + (index + 1);
    const item = element("li", "");
    const jump = link(heading, "#doc/" + article.id + "/" + id);
    item.append(jump);
    contents.append(item);
    const title = element("h2", heading);
    title.id = id;
    title.tabIndex = -1;
    return [title, element("p", paragraph)];
  });
  view.append(contents, ...sections.flat());
  if (article.source) {
    view.append(element("h2", "출처"), link(...article.source));
  }
}

function render(moveFocus = false) {
  const hash = location.hash.slice(1);
  const sectionRoute = /^(doc\/[a-z]+)\/(section-\d+)$/u.exec(hash);
  const route = sectionRoute?.[1] || hash || "home";
  view.replaceChildren();
  const article = articles.find((entry) => route === "doc/" + entry.id);
  const search = new URLSearchParams(route.startsWith("search?") ? route.slice(7) : "");
  const phrase = (search.get("q") || "").trim();
  query.value = phrase;
  if (article) {
    showArticle(article);
  } else if (route.startsWith("search?")) {
    const terms = phrase.toLowerCase().split(/\s+/u).filter(Boolean);
    const matches = terms.length ? articles.filter((entry) => {
      const content = [entry.title, entry.tags, entry.summary, ...entry.sections.flat()].join(" ").toLowerCase();
      return terms.every((term) => content.includes(term));
    }) : [];
    view.append(element("h1", "검색 결과"), element("p", phrase ? "“" + phrase + "” · " + matches.length + "개 문서" : "검색어를 입력해 주세요."));
    if (matches.length) view.append(list(matches));
    else if (phrase) view.append(element("p", "다른 단어로 검색해 보세요."));
  } else if (Object.hasOwn(labels, route)) {
    view.append(element("h1", labels[route]), list(articles.filter((entry) => entry.category === route)));
  } else if (route === "home") {
    view.append(element("h1", "좋은 매너를 함께 배웁니다"), element("p", "지하철에서부터 여행지의 공용 사우나까지, 그 상황에서 어떻게 행동하면 좋을지 찾아보세요."));
    for (const [category, label] of Object.entries(labels)) {
      const heading = element("h2", "");
      heading.append(link(label, "#" + category));
      view.append(heading, list(articles.filter((entry) => entry.category === category)));
    }
  } else {
    view.append(element("h1", "문서를 찾을 수 없습니다"), link("대문으로 돌아가기", "#home"));
  }

  const heading = view.querySelector("h1");
  document.title = route === "home" ? "매너위키" : heading.textContent + " | 매너위키";
  for (const item of document.querySelectorAll("nav a")) {
    if (item.hash === "#" + (article?.category || route)) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  const section = sectionRoute && document.getElementById(sectionRoute[2]);
  if (section) {
    section.focus();
  } else if (moveFocus) {
    heading.tabIndex = -1;
    heading.focus();
    window.scrollTo(0, 0);
  }
}

document.querySelector("#search").addEventListener("submit", (event) => {
  event.preventDefault();
  const phrase = query.value.trim();
  if (!phrase) return;
  const target = "#search?" + new URLSearchParams({ q: phrase });
  if (location.hash === target) render(true);
  else location.hash = target;
});
document.querySelector(".skip").addEventListener("click", (event) => {
  event.preventDefault();
  document.querySelector("#main").focus();
});
window.addEventListener("hashchange", () => render(true));
render();
