(function () {
  function syncSelectedAppFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const ixApp = params.get("ix_app");
      if (ixApp) {
        sessionStorage.setItem("ix_selected_app", ixApp);
      }
    } catch (e) {}
  }

  function applySidebarFilter() {
    syncSelectedAppFromUrl();
    const selected = sessionStorage.getItem("ix_selected_app");
    const sidebar = document.querySelector(".desk-sidebar");
    if (!sidebar) return;

    // Add "Volver a Módulos" button at top of sidebar
    if (!sidebar.querySelector(".ix-back-launcher")) {
      const btnWrap = document.createElement("div");
      btnWrap.className = "ix-back-launcher";
      btnWrap.style.cssText = "padding: 8px 10px 10px 10px; border-bottom: 1px solid var(--ix-navy-lighter, #223a5c); margin-bottom: 6px;";
      btnWrap.innerHTML = `
        <a href="/launcher" style="
          display: flex; align-items: center; gap: 8px;
          padding: 8px 12px; border-radius: 8px;
          background: rgba(23, 163, 152, 0.16);
          border: 1px solid var(--ix-teal, #17a398);
          color: var(--ix-text, #eaf2f2);
          font-size: 13px; font-weight: 600; text-decoration: none;
        ">
          <span>←</span><span>Módulos</span>
        </a>`;
      sidebar.prepend(btnWrap);
    }

    if (!selected) return;

    const sections = sidebar.querySelectorAll(".standard-sidebar-section");
    sections.forEach((sec) => {
      let visibleCount = 0;
      const items = sec.querySelectorAll(":scope > .sidebar-item-container");
      items.forEach((container) => {
        const name = container.getAttribute("item-name");
        if (name === selected) {
          container.style.display = "";
          visibleCount++;
          const childWrap = container.querySelector(".sidebar-child-item");
          if (childWrap) childWrap.classList.remove("hidden");
        } else {
          container.style.display = "none";
        }
      });
      sec.style.display = visibleCount > 0 ? "" : "none";
    });
  }

  function initObserver() {
    applySidebarFilter();
    const target = document.body;
    if (!target || window.__ixLauncherObserver) return;
    window.__ixLauncherObserver = new MutationObserver(() => {
      applySidebarFilter();
    });
    window.__ixLauncherObserver.observe(target, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initObserver);
  } else {
    initObserver();
  }

  if (window.frappe && frappe.router && frappe.router.on) {
    frappe.router.on("change", () => setTimeout(applySidebarFilter, 100));
  }
})();
