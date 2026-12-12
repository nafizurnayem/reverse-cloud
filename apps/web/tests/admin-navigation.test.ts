import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ pathname: "/admin" }));
vi.mock("next/navigation", () => ({ usePathname: () => mocks.pathname }));
vi.mock("next/link", () => ({ default: ({ children, ...props }: ComponentProps<"a">) => createElement("a", props, children) }));
import { AdminNavigation } from "../src/components/admin-navigation";

describe("staff navigation through locale rewrites", () => {
  it.each(["admin", "developer", "project_manager"])("keeps server and browser navigation identical for %s", (role) => {
    const items = [
      { href: `/${role}`, label: "Dashboard", slug: "dashboard" },
      { href: `/${role}/content`, label: "Content", slug: "content" },
    ];
    for (const suffix of ["", "/content/services"]) {
      mocks.pathname = `/en/admin${suffix}`;
      const server = renderToStaticMarkup(createElement(AdminNavigation, { items, label: "Staff navigation" }));
      mocks.pathname = `/${role}${suffix}`;
      const client = renderToStaticMarkup(createElement(AdminNavigation, { items, label: "Staff navigation" }));
      expect(server).toBe(client);
      expect(server.match(/aria-current="page"/g)).toHaveLength(1);
    }
  });
});
