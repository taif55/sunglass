const GEMINI_API_KEY = "AQ.Ab8RN6Jhc2IUeuDB6Wvf30P7x6-BdTBorLdj9JCsiDxXgpALvw"; // ใส่ API Key จาก Google AI Studio

async function analyzeGlassesImage(base64Image) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  
  // ตัดข้อความ header ออกเอาแค่ตัว Base64 data
  const base64Data = base64Image.split(',')[1];

  const promptText = `คุณคือ Expert Eyewear Stylist ประจำร้านแว่น
  วิเคราะห์ผู้ใช้จากภาพถ่ายนี้:
  1. ประเมินแว่นตาที่ใส่อยู่ว่าขนาด (กว้าง/แคบ) และรูปทรง เข้ากับโครงหน้าหรือไม่
  2. ให้คำแนะนำสั้นๆ กระชับ ภาษาไทยเป็นกันเอง สุภาพ 3-4 บรรทัด สำหรับแสดงบนจอ Kiosk`;

  const requestBody = {
    contents: [{
      parts: [
        { text: promptText },
        { inline_data: { mime_type: "image/jpeg", data: base64Data } }
      ]
    }]
  };

 try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody)
    });
    const data = await response.json();
    
    if (!response.ok) {
      console.error("API Error Response:", data);
      return `เกิดข้อผิดพลาดจาก API: ${data.error?.message || response.statusText}`;
    }
    
    return data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return `ขออภัย เกิดข้อผิดพลาดในระบบ: ${error.message}`;
  }
}
