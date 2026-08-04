async function analyzeGlassesImage(base64Image) {
  // ตัดข้อความ header ออกเอาแค่ตัว Base64 data
  const base64Data = base64Image.split(',')[1];
  
  const promptText = `คุณคือ Expert Eyewear Stylist ประจำร้านแว่น
  วิเคราะห์ผู้ใช้จากภาพถ่ายนี้:
  1. ประเมินแว่นตาที่ใส่อยู่ว่าขนาด (กว้าง/แคบ) และรูปทรง เข้ากับโครงหน้าหรือไม่
  2. ให้คำแนะนำสั้นๆ กระชับ ภาษาไทยเป็นกันเอง สุภาพ 3-4 บรรทัด สำหรับแสดงบนจอ Kiosk`;

  try {
    // ยิงรูปภาพไปที่ระบบหลังบ้านของเราเอง (ไม่มี API Key ในหน้านี้แล้ว ปลอดภัย 100%)
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base64Data, promptText })
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.error("API Error Response:", data);
      return `เกิดข้อผิดพลาดจาก API: ${data.error}`;
    }
    
    return data.result;
    
  } catch (error) {
    console.error("System Error:", error);
    return `ขออภัย เกิดข้อผิดพลาดในระบบ: ${error.message}`;
  }
}
