import "dotenv/config";
import assert from "node:assert/strict";
import sharp from "sharp";
import { DatabaseSync } from "node:sqlite";

const base = new URL(process.env.SMOKE_URL ?? "http://localhost:3000");
const postgresSmoke = process.argv.includes("--postgres");
const password = process.env.DEMO_PASSWORD || (postgresSmoke ? process.env.DEPLOY_CUSTOMER_PASSWORD : undefined);
assert.ok(password, "Set DEMO_PASSWORD locally and seed accounts first.");
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(base.hostname), "Smoke tests must target a local server.");

async function fixtureReader() {
  if (!postgresSmoke) {
    const filename = process.env.SMOKE_DATABASE_FILE;
    assert.ok(filename && /smoke[-\w]*\.db$/i.test(filename), "Use a disposable smoke*.db SQLite file.");
    const database = new DatabaseSync(filename, { readOnly: true });
    return {
      get: (sql, ...params) => database.prepare(sql).get(...params),
      all: (sql, ...params) => database.prepare(sql).all(...params),
      close: () => database.close(),
    };
  }
  const url = new URL(process.env.DATABASE_URL);
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && /^\/smoke[_-]/.test(url.pathname),
    "Use a disposable local PostgreSQL database with a smoke_ prefix.");
  const { createDatabaseClient } = await import("../lib/db.ts");
  const database = createDatabaseClient();
  function all(sql, ...params) {
    let position = 0;
    // SQLite accepts unquoted mixed-case identifiers. Quote the same names on PostgreSQL.
    const postgresSql = sql.split(/('[^']*')/).map((segment, index) => index % 2 ? segment
      : segment.replace(/\b(?=[A-Za-z]*[A-Z])(?=[A-Za-z]*[a-z])[A-Za-z]+\b/g, (identifier) => `"${identifier}"`)
        .replace(/COUNT\(\*\)/gi, "COUNT(*)::integer")
        .replace(/\?/g, () => "$" + ++position)).join("");
    return database.$queryRawUnsafe(postgresSql, ...params);
  }
  return { get: async (...args) => (await all(...args))[0], all, close: () => database.$disconnect() };
}

function unescape(value) {
  const entities = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">" };
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (_, code) =>
    code.startsWith("#x") ? String.fromCodePoint(Number.parseInt(code.slice(2), 16))
      : code.startsWith("#") ? String.fromCodePoint(Number(code.slice(1))) : entities[code]);
}

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, key, value]) => [key, unescape(value)]));
}

function session() {
  const jar = new Map();

  async function request(path, options = {}) {
    const headers = new Headers(options.headers);
    headers.set("origin", base.origin);
    if (jar.size) headers.set("cookie", [...jar].map(([key, value]) => `${key}=${value}`).join("; "));
    const response = await fetch(new URL(path, base), { ...options, headers, redirect: "manual", signal: AbortSignal.timeout(90_000) });
    for (const cookie of response.headers.getSetCookie()) {
      const pair = cookie.split(";")[0];
      const equals = pair.indexOf("=");
      jar.set(pair.slice(0, equals), pair.slice(equals + 1));
    }
    return response;
  }

  async function page(path, expected) {
    const response = await request(path);
    const html = await response.text();
    assert.equal(response.status, 200, path);
    if (expected) assert.ok(unescape(html.replace(/<!--[^]*?-->/g, "")).includes(expected), `Missing page content: ${path}`);
    return html;
  }

  async function credentials(email, accountPassword = password) {
    const csrf = await request("/api/auth/csrf");
    assert.equal(csrf.status, 200);
    const { csrfToken } = await csrf.json();
    return request("/api/auth/callback/credentials", {
      method: "POST",
      body: new URLSearchParams({ csrfToken, email, password: accountPassword, callbackUrl: new URL("/account", base).href }),
    });
  }

  async function logIn(email, destination, accountPassword) {
    const result = await credentials(email, accountPassword);
    assert.equal(result.status, 302);
    assert.equal(new URL(result.headers.get("location"), base).pathname, "/account");
    const account = await request("/account");
    assert.equal(account.status, 307);
    assert.equal(new URL(account.headers.get("location"), base).pathname, destination);
  }

  async function submit(path, marker, values) {
    const html = await page(path);
    const form = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/g)].map(([fragment]) => fragment)
      .find((fragment) => fragment.includes(marker) && fragment.includes("$ACTION_"));
    assert.ok(form, `Missing form at ${path} with marker ${marker}`);
    const body = new FormData();
    for (const [tag] of form.matchAll(/<input\b[^>]*>/g)) {
      const attributes = attrs(tag);
      if (attributes.type === "hidden" && attributes.name?.startsWith("$ACTION_")) {
        body.append(attributes.name, attributes.value ?? "");
      }
    }
    for (const [key, value] of Object.entries(values)) body.set(key, value instanceof Blob ? value : String(value));
    const response = await request(path, { method: "POST", body });
    assert.ok([200, 303].includes(response.status), `Action at ${path} returned ${response.status}`);
    const location = response.headers.get("location");
    return location ? new URL(location, base) : null;
  }

  return { request, page, credentials, logIn, submit };
}

const customer = session();
const business = session();
const admin = session();
const guest = session();
for (const [path, label] of [
  ["/", "Orzuingizdagi tadbirni"], ["/services?region=buxoro&capacity=200", "Zarafshon"],
  ["/services/demo-zarafshon-zali", "Kalendar va bron"], ["/ai-planner", "AI tadbir rejalashtiruvchi"],
  ["/table-builder", "Taom va ichimliklar"], ["/partners", "hamkoriga aylaning"],
  ["/login", "Hisobga kirish"], ["/register", "Hisob yaratish"],
]) await guest.page(path, label);
const protectedAdmin = await guest.request("/admin");
assert.equal(protectedAdmin.status, 307);
assert.equal(new URL(protectedAdmin.headers.get("location"), base).pathname, "/login");
await customer.logIn(process.env.DEPLOY_CUSTOMER_EMAIL || "mijoz@demo.tuychi-ai.uz", "/dashboard", process.env.DEPLOY_CUSTOMER_PASSWORD);
await business.logIn(process.env.DEPLOY_BUSINESS_EMAIL || "hamkor@demo.tuychi-ai.uz", "/business", process.env.DEPLOY_BUSINESS_PASSWORD);
if (process.argv.includes("--production")) {
  const login = await guest.page("/login", "Hisobga kirish");
  assert.ok(!login.includes("Mahalliy demo hisoblari"));
  const rejected = await guest.credentials("admin@demo.tuychi-ai.uz");
  assert.equal(rejected.status, 302);
  assert.notEqual(new URL(rejected.headers.get("location"), base).pathname, "/account");
  assert.equal(new URL((await guest.request("/admin")).headers.get("location"), base).pathname, "/login");
  assert.ok(process.env.DEPLOY_ADMIN_EMAIL || process.env.SMOKE_ADMIN_EMAIL, "Set SMOKE_ADMIN_EMAIL to the isolated production test administrator.");
}
await admin.logIn(process.env.DEPLOY_ADMIN_EMAIL || process.env.SMOKE_ADMIN_EMAIL || "admin@demo.tuychi-ai.uz", "/admin", process.env.DEPLOY_ADMIN_PASSWORD);
await customer.page("/dashboard", "Mijoz kabineti");
await business.page("/business", "Hamkor kabineti");
const wrongRole = await customer.request("/admin");
assert.equal(wrongRole.status, 307);
assert.equal(new URL(wrongRole.headers.get("location"), base).pathname, "/dashboard");
await admin.page("/admin", "Administrator paneli");
await customer.page("/dashboard/ai", "Tadbir yordamchisi");
console.info("Public routes, three demo logins, role boundaries, and assistant route passed.");

if (process.argv.includes("--write")) {
  assert.notEqual(base.port, "3000", "Run the write suite on a separate local server.");
  const queries = await fixtureReader();
  try {
    const region = (await queries.get("SELECT id FROM Region WHERE slug = 'buxoro'")).id;
    const item = (await queries.get("SELECT id FROM CateringItem WHERE slug = 'osh'")).id;
    const resource = (await queries.get("SELECT r.id FROM BookableResource r JOIN Service s ON s.id = r.serviceId WHERE s.slug = 'demo-zarafshon-zali'")).id;
    const runNumber = (await queries.get("SELECT count(*) AS count FROM Booking")).count;
    const date = new Date(Date.now() + (52 + runNumber) * 86_400_000).toISOString().slice(0, 10);
    const startsAt = date + "T18:00";
    const endsAt = date + "T22:00";

    const registration = await guest.submit("/register", "Hisob yaratish", {
      email: `smoke-${Date.now()}@example.invalid`, name: "Smoke test", password,
    });
    assert.equal(registration?.pathname, "/login");
    assert.equal(registration.searchParams.get("registered"), "1");
    const event = await customer.submit("/dashboard/events", "Tadbir yaratish", {
      name: "Smoke Buxoro", type: "WEDDING", startsAt, endsAt, guests: 200, budgetUzs: 200_000_000, regionId: region,
    });
    assert.match(event?.pathname ?? "", /^\/dashboard\/events\/[^/]+$/);
    const eventId = event.pathname.split("/").at(-1);
    const plan = await customer.submit("/ai-planner", "Reja yaratish", {
      prompt: "Buxoroda 200 kishilik to‘y. Byudjet 200 million so‘m.", regionId: region, group: "To‘y",
      strategy: "BALANCED", guests: "", budget: "",
    });
    assert.equal(plan?.pathname, "/ai-planner");
    assert.ok(plan.searchParams.get("plan"));
    await customer.page(plan.pathname + plan.search, "Muvozanatli reja");
    const applied = await customer.submit(plan.pathname + plan.search, "Tadbirga qo‘shish", { eventId, confirm: "yes" });
    assert.equal(applied?.pathname, event.pathname);
    await customer.page(event.pathname, "Dasturxon");

    const listing = "/services/demo-zarafshon-zali";
    const booked = await customer.submit(listing, "Bron so‘rovini yuborish", { resourceId: resource, eventId, startsAt, endsAt });
    assert.equal(booked?.pathname, "/dashboard/bookings");
    await business.submit("/business/bookings", ">Tasdiqlash</button>", {});
    await customer.page("/dashboard/bookings", "Tasdiqlangan");
    const paid = await customer.submit("/dashboard/bookings", "Demo to‘lovni tasdiqlayman", { confirmation: "yes", method: "CLICK_DEMO", result: "success" });
    assert.equal(paid?.pathname, "/dashboard/bookings");
    assert.ok(paid.searchParams.get("receipt"));
    await customer.page(paid.pathname + paid.search, "Demo chek");
    await customer.page(event.pathname, "38 000 000 so‘m");

    const table = await customer.submit("/table-builder", 'name="payload"', {
      name: "Smoke dasturxon", eventId, addToBudget: "yes", payload: JSON.stringify({
        design: { shape: "ROUND", seats: 10, cloth: "IVORY", centerpiece: true, rotation: 0 },
        guests: 200, budget: 45_000_000, selection: [{ itemId: item, quantity: 2 }],
      }),
    });
    assert.equal(table?.pathname, "/table-builder");
    assert.ok(table.searchParams.get("id"));
    await customer.page(table.pathname + table.search, "Smoke dasturxon");
    assert.equal((await queries.get("SELECT totalUzs FROM TableConfiguration WHERE id = ?", table.searchParams.get("id"))).totalUzs, 3_696_000);
    assert.equal((await queries.get("SELECT COUNT(*) AS count FROM Payment WHERE status = 'SIMULATED_SUCCESS' AND id = ?", paid.searchParams.get("receipt"))).count, 1);
    if (process.argv.includes("--quote")) {
      const tablePath = table.pathname + table.search;
      const businessId = (await queries.get("SELECT id FROM BusinessProfile WHERE slug = 'demo-zarafshon-zali'")).id;
      const requested = await customer.submit(tablePath, "Dasturxonni hamkorga yuborish", { businessId });
      assert.equal(requested?.pathname, "/table-builder");
      await business.submit("/business/catering", "Narx taklifini yuborish", { totalUzs: 4_100_000, note: "Smoke quote" });
      await customer.page(tablePath, "4 100 000 so‘m");
      if (process.argv.includes("--operations")) {
        await customer.page("/dashboard/notifications", "Katering narx taklifi");
        await business.submit("/business/catering", "Narx taklifini yuborish", { totalUzs: 4_100_000, note: "Smoke quote" });
        const notice = (await queries.get("SELECT COUNT(*) AS count FROM Notification WHERE path = ?", tablePath));
        assert.equal(notice.count, 1);
      }
      const accepted = await customer.submit(tablePath, "Taklifni tasdiqlayman", { confirm: "yes" });
      assert.equal(accepted?.pathname, "/table-builder");
      await customer.page(tablePath, "Buyurtma tasdiqlandi");
      const expense = (await queries.get("SELECT amountUzs, status FROM Expense WHERE tableConfigurationId = ?", table.searchParams.get("id")));
      assert.equal(expense.amountUzs, 4_100_000);
      assert.equal(expense.status, "COMMITTED");
      console.info("Catering request, quote, acceptance, and committed budget update passed.");
    }
    if (process.argv.includes("--invite")) {
      const coordination = event.pathname + "/coordination";
      await customer.page(coordination, "Mehmonlar sonini aniqlang");
      await customer.submit(coordination, "Stol qo‘shish", { label: "Smoke stol", capacity: 2 });
      const seating = (await queries.get("SELECT id FROM SeatingTable WHERE eventId = ?", eventId));
      await customer.submit(coordination, "Mehmon qo‘shish", { name: "Smoke mehmon", contact: "", groupName: "Oila", rsvp: "CONFIRMED", plusOnes: 1, notes: "", tableId: seating.id });
      await customer.submit(coordination, "Dasturga qo‘shish", { title: "Kirish marosimi", notes: "", startsAt });
      await customer.submit(coordination, "Taklifnomani saqlash", {
        title: "Smoke taklifnoma", hosts: "Demo mezbonlar", address: "Buxoro", message: "Sizni tadbirimizga taklif qilamiz.",
        template: "GOLD", accent: "#89500a", startsAt, isPublic: "yes",
      });
      const invitation = (await queries.get("SELECT token FROM DigitalInvitation WHERE eventId = ?", eventId));
      const qrPage = await customer.page(coordination, "Ochiq taklifnomani ko‘rish");
      assert.ok(qrPage.includes("data:image/png;base64,"));
      const publicPath = "/invitation/" + invitation.token;
      const publicPage = await guest.page(publicPath, "Smoke taklifnoma");
      assert.ok(!publicPage.includes("Smoke mehmon"));
      assert.ok(!publicPage.includes("200 000 000"));
      const response = await guest.submit(publicPath, "RSVP yuborish", { name: "Smoke tashrifchi", status: "CONFIRMED", plusOnes: 1 });
      assert.equal(response?.searchParams.get("reply"), "saved");
      await customer.page(coordination, "Smoke tashrifchi");
      console.info("AI checklist, seating, timeline, QR invitation, public data separation, and RSVP passed.");
    }
    if (process.argv.includes("--community")) {
      await guest.page("/services?rating=5", "Zarafshon");
      await guest.page("/customs?region=buxoro", "Hududiy urf-odatlar");
      const listing = "/services/demo-zarafshon-zali";
      await customer.submit(listing, "Saralanganlarga qo‘shish", {});
      await customer.page("/dashboard/favorites", "Zarafshon");
      const compare = (await queries.all("SELECT id FROM Service WHERE slug IN ('demo-zarafshon-zali','demo-karvon-foto') ORDER BY slug"));
      await guest.page(`/services/compare?id=${compare[0].id}&id=${compare[1].id}`, "Taqqoslash".toLowerCase());
      await customer.page("/dashboard/notifications", "Bron tasdiqlandi");
      const sarpo = event.pathname + "/sarpo";
      await customer.submit(sarpo, "Sarpo qo‘shish", { name: "Smoke sarpo", priceUzs: 400_000, side: "BRIDE" });
      await customer.page(sarpo, "Smoke sarpo");
      await customer.submit(sarpo, "Olindi deb belgilash", {});
      assert.equal(Boolean((await queries.get("SELECT purchased FROM SarpoItem WHERE name = 'Smoke sarpo' ORDER BY createdAt DESC LIMIT 1")).purchased), true);
      await admin.page("/admin/reviews", "Demo");
      console.info("Rating filter, comparison, favorites, notifications, customs, reviews and Sarpo passed.");
    }
    if (process.argv.includes("--commerce")) {
      const productPath = "/products/demo-atlas-quti";
      await guest.page("/products", "Atlas bezakli sovg‘a qutisi");
      const oldStock = (await queries.get("SELECT stock FROM Product WHERE slug = 'demo-atlas-quti'")).stock;
      const cart = await customer.submit(productPath, "Savatga qo‘shish", { quantity: 2 });
      assert.equal(cart?.pathname, "/dashboard/cart");
      const receipt = await customer.submit("/dashboard/cart", "Demo buyurtma berish", { method: "PAYME_DEMO", confirm: "yes" });
      await customer.page(receipt.pathname + receipt.search, "Demo chek");
      assert.equal((await queries.get("SELECT stock FROM Product WHERE slug = 'demo-atlas-quti'")).stock, oldStock - 2);
      assert.equal((await queries.get("SELECT totalUzs FROM ProductOrder WHERE id = ?", receipt.searchParams.get("receipt"))).totalUzs, 150_000);

      const serviceId = (await queries.get("SELECT id FROM Service WHERE slug = 'demo-zarafshon-zali'")).id;
      const campaignName = `Smoke reklama ${runNumber}`;
      const startDay = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
      const endDay = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
      await business.submit("/business/advertising", "Kampaniya yaratish", {
        name: campaignName, format: "BANNER", target: "service:" + serviceId, regionId: "", budgetUzs: 100_000,
        start: startDay + "T00:00", end: endDay + "T23:00",
      });
      await admin.submit("/admin/advertising", ">Tasdiqlash</button>", {});
      await guest.page("/", campaignName);
      const id = (await queries.get("SELECT id FROM Campaign WHERE name = ?", campaignName)).id;
      for (let count = 0; count < 2; count++) {
        assert.equal((await guest.request("/api/ads/" + id, { method: "POST" })).status, 204);
        const click = await guest.request("/ad/" + id);
        assert.equal(click.status, 307);
        assert.equal(new URL(click.headers.get("location"), base).pathname, "/services/demo-zarafshon-zali");
      }
      assert.equal((await queries.get("SELECT COUNT(*) AS count FROM Advertisement WHERE campaignId = ?", id)).count, 2);
      await business.page("/business/advertising", "Ko‘rish:");
      await business.page("/business/analytics", "Hamkor analitikasi");
      await admin.page("/admin/settings", "Tariflar va komissiyalar");
      await business.submit("/business/settings", "Faollashtirish", { confirm: "yes" });
      await business.page("/business/settings", "Faol");
      console.info("Product stock and demo checkout, campaign moderation and tracking, charts, tariffs and demo subscription passed.");
    }
    if (process.argv.includes("--release")) {
      const image = await sharp({ create: { width: 24, height: 24, channels: 3, background: "#c88a17" } }).png().toBuffer();
      const photo = new File([image], "smoke.png", { type: "image/png" });
      const listing = "/services/demo-zarafshon-zali";
      await business.submit("/business/services", "Rasm qo‘shish", { photo, alt: "Smoke venue photo" });
      await business.submit("/business/services", "Paketni saqlash", { name: "Smoke paket", description: "Smoke tavsif", priceUzs: 100_000 });
      await guest.page(listing, "Smoke paket");
      const serviceImage = (await queries.get("SELECT assetId FROM ServiceImage WHERE alt = 'Smoke venue photo' ORDER BY id DESC LIMIT 1"));
      const media = await guest.request("/api/media/" + serviceImage.assetId);
      assert.equal(media.status, 200);
      assert.equal(media.headers.get("content-type"), "image/webp");
      const invalid = await business.submit("/business/services", "Rasm qo‘shish", { photo: new File(["invalid"], "invalid.png", { type: "image/png" }), alt: "Invalid" });
      assert.equal(invalid?.searchParams.get("error"), "photo");

      const coord = event.pathname + "/coordination";
      await customer.submit(coord, "Taklifnomani saqlash", {
        title: "Smoke cover", hosts: "Demo mezbonlar", address: "Buxoro", message: "Taklif matni", template: "FLORAL",
        accent: "#803952", startsAt, cover: photo,
      });
      const draft = (await queries.get("SELECT token, coverId FROM DigitalInvitation WHERE eventId = ?", eventId));
      assert.equal((await guest.request("/invitation/" + draft.token)).status, 404);
      assert.equal((await guest.request("/api/media/" + draft.coverId)).status, 404);

      const menu = (await queries.get("SELECT id FROM CateringMenu WHERE name = 'Oila taomnomasi'"));
      await guest.page("/table-builder?menu=" + menu.id, "3 034 500 so‘m");
      await customer.page("/ai-planner/compare", "AI rejalarni taqqoslash");
      await customer.page("/table-builder/compare", "Dasturxonlarni taqqoslash");
      const moderation = "/admin/services?q=Zarafshon+tantanalar";
      await admin.submit(moderation, ">Yashirish</button>", {});
      assert.equal((await guest.request(listing)).status, 404);
      await admin.submit(moderation, ">Tiklash</button>", {});
      await guest.page(listing, "Zarafshon");
      console.info("Safe media upload, private covers, service packages, ready menus, comparison routes, and moderation passed.");
    }
    if (process.argv.includes("--operations")) {
      for (const section of ["bookings", "orders", "payments"]) {
        const path = "/admin/" + section + "?q=Smoke+Buxoro";
        await admin.page(path, "38 000 000 so‘m");
        assert.equal((await customer.request(path)).status, 307);
        assert.equal((await business.request(path)).status, 307);
      }
      await admin.page("/admin/bookings?q=missing-event-name", "Mos yozuv topilmadi.");
      console.info("Admin operations search and access boundaries, plus deduplicated quotation notifications passed.");
    }
    console.info("Registration, event creation, AI plan, budget, bookings, demo payment, and table persistence passed.");
  } finally {
    await queries.close();
  }
}
