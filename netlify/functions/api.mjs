
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";

const store = getStore("mrdfw-app-data", { region: "ap-southeast-1" });
const DATA_KEY = "main";

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "content-type,authorization",
    "access-control-allow-methods": "GET,POST,OPTIONS"
  }
});

const readData = async () =>
  await store.get(DATA_KEY, { type: "json" }) ||
  { products: [], gallery: [], reviews: [], orders: [] };

const writeData = async d => store.setJSON(DATA_KEY, d);
const secret = () => process.env.ADMIN_TOKEN_SECRET || process.env.ADMIN_PASSWORD || "";
const sign = value => createHmac("sha256", secret()).update(value).digest("hex");

const validToken = req => {
  const token = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const [stamp, mac] = token.split(".");
  if (!stamp || !mac || !secret()) return false;
  const age = Date.now() - Number(stamp);
  if (!Number.isFinite(age) || age < 0 || age > 12 * 60 * 60 * 1000) return false;
  const expected = sign(stamp);
  try {
    return timingSafeEqual(Buffer.from(mac), Buffer.from(expected));
  } catch {
    return false;
  }
};

const clean = v => String(v ?? "").trim().slice(0, 5000);

export default async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204 });

  try {
    if (req.method === "GET") {
      const d = await readData();
      return json({
        products: d.products.filter(x => x.active !== false),
        gallery: d.gallery,
        reviews: d.reviews.filter(x => x.approved === true)
      });
    }

    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const body = await req.json();
    const action = clean(body.action);

    if (action === "login") {
      if (!process.env.ADMIN_PASSWORD || !secret())
        return json({ error: "Set ADMIN_PASSWORD and ADMIN_TOKEN_SECRET in Netlify environment variables first." }, 503);

      const a = Buffer.from(clean(body.password));
      const b = Buffer.from(process.env.ADMIN_PASSWORD);
      if (a.length !== b.length || !timingSafeEqual(a, b))
        return json({ error: "Incorrect admin password" }, 401);

      const stamp = String(Date.now());
      return json({ token: stamp + "." + sign(stamp) });
    }

    if (action === "order") {
      const name = clean(body.name), phone = clean(body.phone);
      if (!name || !phone) return json({ error: "Name and phone are required" }, 400);
      const d = await readData();
      d.orders.unshift({
        id: randomUUID(), name, phone,
        product: clean(body.product), message: clean(body.message),
        status: "New", createdAt: new Date().toISOString()
      });
      await writeData(d);
      return json({ ok: true });
    }

    if (action === "review") {
      const name = clean(body.name), text = clean(body.text);
      const rating = Math.max(1, Math.min(5, Number(body.rating) || 5));
      if (!name || !text) return json({ error: "Name and review are required" }, 400);
      const d = await readData();
      d.reviews.unshift({
        id: randomUUID(), name, text, rating,
        approved: false, createdAt: new Date().toISOString()
      });
      await writeData(d);
      return json({ ok: true, message: "Review submitted for approval" });
    }

    if (!validToken(req)) return json({ error: "Admin login required" }, 401);

    const d = await readData();

    if (action === "saveProduct") {
      const item = {
        id: clean(body.id) || randomUUID(),
        name: clean(body.name), price: clean(body.price),
        desc: clean(body.desc), image: clean(body.image), active: true
      };
      if (!item.name) return json({ error: "Product name is required" }, 400);
      const i = d.products.findIndex(x => x.id === item.id);
      if (i >= 0) d.products[i] = item;
      else d.products.unshift(item);
    } else if (action === "deleteProduct") {
      d.products = d.products.filter(x => x.id !== clean(body.id));
    } else if (action === "saveGallery") {
      d.gallery.unshift({ id: randomUUID(), caption: clean(body.caption), image: clean(body.image) });
    } else if (action === "deleteGallery") {
      d.gallery = d.gallery.filter(x => x.id !== clean(body.id));
    } else if (action === "approveReview") {
      const x = d.reviews.find(x => x.id === clean(body.id));
      if (x) x.approved = !!body.approved;
    } else if (action === "deleteReview") {
      d.reviews = d.reviews.filter(x => x.id !== clean(body.id));
    } else if (action === "updateOrder") {
      const x = d.orders.find(x => x.id === clean(body.id));
      if (x) x.status = clean(body.status) || "New";
    } else if (action === "deleteOrder") {
      d.orders = d.orders.filter(x => x.id !== clean(body.id));
    } else {
      return json({ error: "Unknown action" }, 400);
    }

    await writeData(d);
    return json({ ok: true, data: d });
  } catch (e) {
    return json({ error: "Server error", detail: String(e?.message || e) }, 500);
  }
};
