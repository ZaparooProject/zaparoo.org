import type { ClientModule } from "@docusaurus/types";

function scrollActiveSidebarItemIntoView(isInitialLoad: boolean): void {
  const sidebarNav = document.querySelector<HTMLElement>(
    "aside.theme-doc-sidebar-container nav.menu",
  );
  if (!sidebarNav) return;

  const activeLink =
    sidebarNav.querySelector<HTMLElement>(
      '.menu__link--active[aria-current="page"]',
    ) ??
    Array.from(
      sidebarNav.querySelectorAll<HTMLElement>(".menu__link--active"),
    ).at(-1);
  if (!activeLink) return;

  const navRect = sidebarNav.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  if (navRect.height === 0) return;

  const padding = 32;
  const isVisible =
    linkRect.top >= navRect.top + padding &&
    linkRect.bottom <= navRect.bottom - padding;
  if (isVisible) return;

  const targetTop =
    sidebarNav.scrollTop +
    (linkRect.top - navRect.top) -
    navRect.height / 2 +
    linkRect.height / 2;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  sidebarNav.scrollTo({
    top: Math.max(0, targetTop),
    behavior: isInitialLoad || prefersReducedMotion ? "auto" : "smooth",
  });
}

const module: ClientModule = {
  onRouteDidUpdate({ location, previousLocation }) {
    const isInitialLoad = !previousLocation;
    if (!isInitialLoad && location.pathname === previousLocation.pathname) {
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        scrollActiveSidebarItemIntoView(isInitialLoad);
      });
    });
  },
};

export default module;
