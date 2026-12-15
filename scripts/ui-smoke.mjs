import assert from "node:assert/strict";
import "dotenv/config";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright";

const origin = new URL(process.env.UI_SMOKE_URL ?? "http://localhost:3022");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) && origin.port !== "3000");
const database = process.env.UI_SMOKE_DATABASE_FILE;
assert.match(database ?? "", /smoke[-\w]*\.db$/i, "Use the isolated production smoke database.");
const output = resolve(process.env.UI_SCREENSHOTS ?? "docs/screenshots");
await mkdir(output, { recursive: true });

const db = new DatabaseSync(database, { readOnly: true });
const event = db.prepare("SELECT id FROM Event WHERE name = 'Smoke Buxoro' ORDER BY createdAt DESC LIMIT 1").get();
const plan = db.prepare("SELECT id FROM AIPlan ORDER BY createdAt DESC LIMIT 1").get();
const table = db.prepare("SELECT id FROM TableConfiguration ORDER BY createdAt DESC LIMIT 1").get();
const invitation = db.prepare("SELECT token FROM DigitalInvitation WHERE eventId = ?").get(event?.id ?? "");
db.close();
assert.ok(event && plan && table && invitation, "Run the full production smoke suite first.");

const areas = {
  public: [
    ["/", "home"], ["/services", "services"], ["/services/demo-zarafshon-zali", "venue"],
    ["/services/compare"], ["/products", "products"], ["/products/demo-atlas-quti"],
    ["/ai-planner"], ["/table-builder", "builder"], ["/partners"], ["/customs"], ["/invitations"],
    ["/login", "login"], ["/register", "register"], ["/register?kind=business"],
    ["/join/" + "a".repeat(32)],
  ],
  customer: [
    ["/dashboard", "customer"], ["/account"], ["/dashboard/events"], ["/dashboard/events/" + event.id, "event"],
    ["/dashboard/events/" + event.id + "/coordination"], ["/dashboard/events/" + event.id + "/sarpo"],
    ["/dashboard/ai", "assistant"], ["/dashboard/budget"], ["/dashboard/bookings"], ["/dashboard/cart"],
    ["/dashboard/orders"], ["/dashboard/favorites"], ["/dashboard/notifications"], ["/dashboard/guests"],
    ["/dashboard/invitations"], ["/dashboard/sarpo"], ["/dashboard/tasks"], ["/dashboard/table-builder"],
    ["/ai-planner?plan=" + plan.id, "planner"], ["/ai-planner/compare?id=" + plan.id],
    ["/table-builder?id=" + table.id], ["/table-builder/compare?id=" + table.id],
  ],
  business: [
    ["/business", "business"], ["/business/advertising"], ["/business/analytics"], ["/business/bookings"],
    ["/business/calendar"], ["/business/catering"], ["/business/menus"], ["/business/products"],
    ["/business/profile"], ["/business/services"], ["/business/settings"],
  ],
  admin: [
    ["/admin", "admin"], ["/admin/advertising"], ["/admin/bookings"], ["/admin/categories"], ["/admin/orders"],
    ["/admin/payments"], ["/admin/products"], ["/admin/regions"], ["/admin/reviews"], ["/admin/services"], ["/admin/settings"],
  ],
};

const browser = await chromium.launch({
  executablePath: process.env.UI_CHROME_PATH,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const issues = [];
let inspected = 0;

async function inspect(page, path, name, device) {
  const response = await page.goto(new URL(path, origin).href, { waitUntil: "load" });
  assert.ok(response?.ok(), `${device} ${path}: ${response?.status()}`);
  await page.locator("main h1").first().waitFor({ state: "visible" });
  const layout = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return { width, overflow: document.documentElement.scrollWidth - width, heading: document.querySelector("main h1")?.textContent };
  });
  if (layout.overflow > 2) issues.push(`${device} ${path}: ${layout.overflow}px horizontal overflow`);
  if (!layout.heading?.trim()) issues.push(`${device} ${path}: missing heading`);
  if (name) {
    for (const image of await page.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((element) => element.decode());
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: resolve(output, `${name}-${device}.jpg`), type: "jpeg", quality: 82, fullPage: ["home", "builder"].includes(name), animations: "disabled", caret: "initial" });
  }
  inspected++;
}

async function run(device, width, height) {
  const viewport = { width, height };
  let currentPath = "";
  const publicContext = await browser.newContext({ viewport, baseURL: origin.origin, reducedMotion: "reduce" });
  const attach = (page) => {
    page.on("pageerror", (error) => issues.push(`${device} ${currentPath}: ${error.message}`));
    page.on("console", (message) => { if (message.type() === "error") issues.push(`${device} ${currentPath}: ${message.text()}`); });
  };
  const publicPage = await publicContext.newPage();
  attach(publicPage);

  try {
    for (const [path, screenshot] of areas.public) {
      currentPath = path;
      await inspect(publicPage, path, screenshot, device);
    }
    if (device === "mobile") {
      await publicPage.goto("/");
      const menu = publicPage.getByRole("button", { name: "Menyuni ochish" });
      await menu.click();
      await publicPage.locator("#site-nav a[href='/services']").click();
      await publicPage.waitForURL("**/services");
      assert.equal(await publicPage.getByRole("button", { name: "Menyuni ochish" }).getAttribute("aria-expanded"), "false");
    }
    currentPath = "/table-builder (interaction)";
    await publicPage.goto("/table-builder");
    await publicPage.getByRole("button", { name: "3D boshqaruvi bo‘yicha yordam" }).click();
    assert.ok(await publicPage.getByRole("dialog").isVisible());
    await publicPage.getByRole("button", { name: "Yopish", exact: true }).click();
    await publicPage.getByRole("button", { name: "Issiq taom", exact: true }).click();
    const addFood = publicPage.getByRole("button", { name: "Buxoro oshi qo‘shish", exact: true });
    await addFood.click();
    assert.match(await publicPage.locator(".builder-summary").innerText(), /1 848 000/);
    if (device === "desktop") {
      await publicPage.getByRole("button", { name: "3D", exact: true }).click();
      await publicPage.locator("main canvas").waitFor({ state: "visible", timeout: 30_000 });
      await publicPage.screenshot({ path: resolve(output, "builder-webgl-desktop.jpg"), type: "jpeg", quality: 85, animations: "disabled", caret: "initial" });
    }
    await publicPage.getByRole("button", { name: "Buxoro oshi miqdorini kamaytirish", exact: true }).click();
    assert.match(await publicPage.locator(".builder-summary strong").innerText(), /^0/);

    for (const [role, label, landing] of [["customer", "Mijoz", "/dashboard"], ["business", "Hamkor", "/business"], ["admin", "Super Admin", "/admin"]]) {
      const context = await browser.newContext({ viewport, baseURL: origin.origin, reducedMotion: "reduce" });
      try {
        const page = await context.newPage();
        attach(page);
        currentPath = "/login (" + role + ")";
        await page.goto("/login");
        await page.getByRole("button", { name: label, exact: true }).click();
        await page.waitForURL("**" + landing, { timeout: 25_000 });
        assert.equal(await page.locator(".workspace-shell").getAttribute("data-role"), role);
        if (device === "mobile") {
          await page.locator(".mobile-workspace-nav summary").click();
          assert.ok(await page.locator(".mobile-workspace-nav nav").isVisible());
        }
        for (const [path, screenshot] of areas[role]) {
          currentPath = path;
          await inspect(page, path, screenshot, device);
        }
        if (role === "customer") {
          currentPath = "/invitation/" + invitation.token;
          await page.goto("/dashboard/events/" + event.id + "/coordination");
          const publish = page.getByLabel("Ochiq havolani yoqish");
          if (!(await publish.isChecked())) {
            await publish.check();
            await page.getByRole("button", { name: "Taklifnomani saqlash", exact: true }).click();
            await page.getByRole("link", { name: "Ochiq taklifnomani ko‘rish" }).waitFor();
          }
          await inspect(publicPage, currentPath, "invitation", device);
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await publicContext.close();
  }
}

try {
  await run("desktop", 1440, 1000);
  await run("mobile", 390, 844);
  assert.deepEqual([...new Set(issues)], []);
  console.info(`Inspected ${inspected} page visits. Three local demo logins, mobile menus, modal, food controls and WebGL passed.`);
} finally {
  await browser.close();
}
