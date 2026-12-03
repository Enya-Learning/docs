(() => {
  const roles = new Set(["Students", "Teachers", "Parents", "Admins"]);
  let nextNavigationId = 0;

  function initializeRoleSidebarToggles(openActive = false) {
    document.querySelectorAll("#sidebar h3.sidebar-title, #mobile-nav h3.sidebar-title").forEach((heading) => {
      const role = heading.textContent.trim();
      if (!roles.has(role)) {
        return;
      }

      const header = heading.closest(".sidebar-group-header");
      const list = header?.nextElementSibling;
      if (!(list instanceof HTMLUListElement) || !list.classList.contains("sidebar-group")) {
        return;
      }

      const active = Boolean(list.querySelector("[data-active]"));
      const existing = heading.querySelector(".role-sidebar-toggle");
      if (existing) {
        if (openActive && active) {
          existing.setAttribute("aria-expanded", "true");
          list.classList.remove("role-sidebar-collapsed");
        }
        return;
      }

      const icon = Array.from(header.children).find((child) =>
        child.matches("svg.sidebar-group-icon"),
      );
      const button = document.createElement("button");
      const label = document.createElement("span");
      const navigationId = list.id || `role-sidebar-navigation-${++nextNavigationId}`;
      const expanded = role === "Students" || active;

      button.type = "button";
      button.className = "role-sidebar-toggle";
      button.setAttribute("aria-expanded", String(expanded));
      button.setAttribute("aria-controls", navigationId);
      label.textContent = role;
      list.id = navigationId;

      if (icon) {
        button.append(icon);
      }
      button.append(label);
      heading.classList.add("role-sidebar-heading");
      heading.replaceChildren(button);
      list.classList.toggle("role-sidebar-collapsed", !expanded);
    });
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const button = event.target.closest(".role-sidebar-toggle");
    if (!(button instanceof HTMLButtonElement)) {
      return;
    }

    const list = button.closest(".sidebar-group-header")?.nextElementSibling;
    if (!(list instanceof HTMLUListElement) || list.id !== button.getAttribute("aria-controls")) {
      return;
    }

    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    list.classList.toggle("role-sidebar-collapsed", expanded);
  });

  initializeRoleSidebarToggles();
  window.addEventListener("mintlify:navigate", () => initializeRoleSidebarToggles(true));

  // The mobile drawer can mount after the initial page render.
  new MutationObserver((records) => {
    if (records.some(({ addedNodes }) => Array.from(addedNodes).some((node) =>
      node instanceof Element && (
        node.matches("#mobile-nav, h3.sidebar-title") ||
        node.querySelector("#mobile-nav, h3.sidebar-title")
      ),
    ))) {
      initializeRoleSidebarToggles();
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
