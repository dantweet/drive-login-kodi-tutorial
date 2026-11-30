(function () {
  var btn = document.querySelector(".menu-btn"), menu = document.getElementById("menu");
  if (btn && menu) {
    btn.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
      btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    });
    menu.addEventListener("click", function (e) { if (e.target.tagName === "A") { menu.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } });
  }
  // Marca o link da página atual
  var path = location.pathname.replace(/index\.html$/, "");
  document.querySelectorAll(".menu a").forEach(function (a) {
    var p = new URL(a.href, location.href).pathname.replace(/index\.html$/, "");
    if (!a.hash && p === path && p.split("/").filter(Boolean).length) a.setAttribute("aria-current", "page");
  });
  // Índice navegável: destaque da seção visível
  var links = document.querySelectorAll(".toc a");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { links.forEach(function (l) { l.classList.remove("on"); }); map[e.target.id] && map[e.target.id].classList.add("on"); }
      });
    }, { rootMargin: "-80px 0px -70% 0px" });
    document.querySelectorAll(".legal h2[id]").forEach(function (h) { io.observe(h); });
  }
})();
