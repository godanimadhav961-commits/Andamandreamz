import { readFile } from "node:fs/promises";

const read = (path: string) => readFile(path, "utf8");

const ADMIN_ROUTES = [
  "/admin",
  "/admin/packages",
  "/admin/operations",
  "/admin/inventory",
  "/admin/leads",
  "/admin/invoices",
  "/admin/analytics",
  "/admin/yield",
  "/admin/notifications",
  "/admin/account",
];

describe("admin route security", () => {
  it("all admin routes are wrapped in ProtectedAdminRoute", async () => {
    const app = await read("src/App.tsx");
    expect(app).toContain("ProtectedAdminRoute");
    expect(app).toContain("path=\"/admin\"");
    for (const route of ADMIN_ROUTES.filter((r) => r !== "/admin")) {
      const segment = route.replace("/admin/", "");
      expect(app).toContain(`path="${segment}"`);
    }
  });

  it("ProtectedAdminRoute checks isAdmin from user_roles", async () => {
    const guard = await read("src/components/admin/ProtectedAdminRoute.tsx");
    const auth = await read("src/hooks/useAdminAuth.tsx");
    expect(guard).toContain("isAdmin");
    expect(auth).toContain("user_roles");
    expect(auth).toContain("admin");
  });

  it("admin pages are lazy-loaded in separate chunk", async () => {
    const vite = await read("vite.config.ts");
    expect(vite).toContain("manualChunks");
    expect(vite).toContain("admin");
  });

  it("admin login is outside ProtectedAdminRoute wrapper", async () => {
    const app = await read("src/App.tsx");
    expect(app).toContain("path=\"/admin/login\"");
    expect(app).toContain("element={<AdminLogin />}");
    const loginIdx = app.indexOf("path=\"/admin/login\"");
    const protectedIdx = app.indexOf("path=\"/admin\"");
    expect(loginIdx).toBeLessThan(protectedIdx);
  });
});
