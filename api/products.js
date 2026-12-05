// Vercel Serverless Function: GET /api/products?cat=&q=&max=&sort=
// Har item: [naam, spec, qeemat (PKR)]. Qeematein approximate hain.
const CATALOG = require("../products.json");

module.exports = (req, res) => {
  const { cat = "", q = "", sort = "featured" } = req.query;
  const max = Number(req.query.max) || Infinity;
  const term = String(q).trim().toLowerCase().slice(0, 60);

  const all = Object.entries(CATALOG).flatMap(([c, items], ci) =>
    items.map(([name, spec, price, x = {}], i) => ({ id: `${ci}-${i}`, cat: c, name, spec, price, ...x })));

  const matched = all.filter(p => p.price <= max && (!term || (p.name + " " + p.spec + " " + p.cat).toLowerCase().includes(term)));
  const categories = Object.keys(CATALOG).map(name => ({ name, count: matched.filter(p => p.cat === name).length }));

  const results = matched.filter(p => !cat || p.cat === cat);
  if (sort === "low") results.sort((a, b) => a.price - b.price);
  if (sort === "high") results.sort((a, b) => b.price - a.price);
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).json({ total: results.length, categories, results });
};
