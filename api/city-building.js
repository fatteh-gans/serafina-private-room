export default async function handler(req, res) {
  try {
    const upstream = await fetch("https://mint.gg/free-3d-models/download/realistic-city-building.glb", {
      headers: { "User-Agent": "Serafina-Game/1.0", "Accept": "model/gltf-binary, application/octet-stream, */*" }
    });
    if (!upstream.ok) {
      res.status(upstream.status).json({ error: "Building asset source returned " + upstream.status });
      return;
    }
    const type = upstream.headers.get("content-type") || "model/gltf-binary";
    const bytes = Buffer.from(await upstream.arrayBuffer());
    if (bytes.length < 1000 || (bytes[0] !== 0x67 || bytes[1] !== 0x6c || bytes[2] !== 0x54 || bytes[3] !== 0x46)) {
      res.status(502).json({ error: "Building asset source did not return a valid GLB file" });
      return;
    }
    res.setHeader("Content-Type", type);
    res.setHeader("Content-Length", String(bytes.length));
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800");
    res.status(200).send(bytes);
  } catch (error) {
    res.status(502).json({ error: "Could not load building asset: " + error.message });
  }
}
