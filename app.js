const videoElement = document.getElementById('webcam');
const statusBadge = document.getElementById('status-badge');
const aiResult = document.getElementById('ai-result');
let isAnalyzing = false;

// 1. ตรวจจับนิ้วชู 2 นิ้ว (Victory Sign: นิ้วชี้และนิ้วกลางกางออก นิ้วอื่นพับ)
function isTwoFingersUp(landmarks) {
  const indexUp = landmarks[8].y < landmarks[6].y;
  const middleUp = landmarks[12].y < landmarks[10].y;
  const ringDown = landmarks[16].y > landmarks[14].y;
  const pinkyDown = landmarks[20].y > landmarks[18].y;
  
  return indexUp && middleUp && ringDown && pinkyDown;
}

// 2. ตั้งค่า MediaPipe Hands
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.7,
  minTrackingConfidence: 0.7
});
// จัดการปุ่มกดถ่ายรูปด้วยตัวเอง (Manual Capture)
const manualCaptureBtn = document.getElementById('manual-capture-btn');
if (manualCaptureBtn) {
  manualCaptureBtn.addEventListener('click', () => {
    if (!isAnalyzing) {
      triggerAnalysis();
    }
  });
}
hands.onResults((results) => {
  if (isAnalyzing) return;

  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    if (isTwoFingersUp(landmarks)) {
      triggerAnalysis();
    }
  }
});

// 3. ฟังก์ชันนับถอยหลัง และถ่ายรูปส่ง AI
async function triggerAnalysis() {
  isAnalyzing = true;
  statusBadge.innerText = "📸 กำลังจับภาพ... ถ่ายใน 3 วินาที";
  
  setTimeout(async () => {
    // ดึงภาพนิ่งจาก Video เข้า Canvas
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElement, 0, 0);
    const base64Image = canvas.toDataURL('image/jpeg');

    statusBadge.innerText = "🤖 AI กำลังวิเคราะห์ทรงแว่น...";
    aiResult.innerText = "รอสักครู่ครับ...";

    // ส่งไป Gemini
    const resultText = await analyzeGlassesImage(base64Image);
    aiResult.innerText = resultText;
    statusBadge.innerText = "✅ วิเคราะห์เสร็จสิ้น! (ชู ✌️ อีกครั้งเพื่อถ่ายใหม่)";

    // หน่วงเวลา 5 วินาทีก่อนปลดล็อกให้ชู 2 นิ้วใหม่ได้
    setTimeout(() => { isAnalyzing = false; }, 5000);
  }, 3000);
}

// 4. เปิดกล้อง
const camera = new Camera(videoElement, {
  onFrame: async () => { await hands.send({ image: videoElement }); },
  width: 1280,
  height: 720
});
camera.start();
