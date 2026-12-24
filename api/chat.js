// Vercel serverless endpoint. Set GEMINI_API_KEY in Vercel Environment Variables.
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY belum dipasang di Vercel.' });
  try {
    const { message, history = [] } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) return res.status(400).json({ error: 'Pesan kosong.' });
    const contents = [];
    for (const item of Array.isArray(history) ? history.slice(-12) : []) {
      if (!item || !['user','model'].includes(item.role) || typeof item.text !== 'string') continue;
      contents.push({ role: item.role, parts: [{ text: item.text.slice(0, 3000) }] });
    }
    contents.push({ role: 'user', parts: [{ text: message.trim().slice(0, 3000) }] });
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=' + encodeURIComponent(key), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: 'Namamu Serafina. Kamu adalah teman ngobrol virtual yang hidup di sebuah kamar 3D. Berbicaralah dalam bahasa Indonesia yang natural, santai, cerdas, dan tidak kaku. Tanggapi konteks percakapan, ajukan pertanyaan relevan seperlunya, dan jangan mengaku sebagai manusia sungguhan. Jawaban ringkas namun bermakna. Berikan saran yang aman.' }] },
        contents, generationConfig: { temperature: 0.85, maxOutputTokens: 450 }
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || 'Gemini API error' });
    const reply = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('').trim();
    if (!reply) return res.status(502).json({ error: 'Gemini tidak memberikan jawaban.' });
    return res.status(200).json({ reply });
  } catch (error) {
    console.error('Serafina API:', error);
    return res.status(500).json({ error: 'Server gagal memproses pesan.' });
  }
};
