export default async function handler(req, res) {
  // รับเฉพาะคำสั่งแบบ POST เท่านั้น
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 1. ดึง API Key จากตู้เซฟของ Vercel
    const apiKey = process.env.GEMINI_API_KEY; 
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;

    // 2. รับข้อมูลภาพและคำสั่งที่หน้าเว็บส่งมา
    const { base64Data, promptText } = req.body;

    const requestBody = {
      contents: [{
        parts: [
          { text: promptText },
          { inline_data: { mime_type: "image/jpeg", data: base64Data } }
        ]
      }]
    };

    // 3. ส่งไปให้ Gemini
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || response.statusText });
    }

    // 4. ส่งผลลัพธ์กลับไปให้หน้าเว็บ
    const resultText = data.candidates[0].content.parts[0].text;
    res.status(200).json({ result: resultText });

  } catch (error) {
    console.error("Backend Error:", error);
    res.status(500).json({ error: error.message });
  }
}
