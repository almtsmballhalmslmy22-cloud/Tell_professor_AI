// Gemini is called through the user's existing Google Apps Script web app.
const API_URL = "https://script.google.com/macros/s/AKfycbxCrXROzx9GDsjJrh4ukg7gE94OPbojstKmpsTZ89DQJ443JKCOETO2c3Q1Knyhfmcx2A/exec";
const messages = document.getElementById('messages');
const promptBox = document.getElementById('prompt');
const sendBtn = document.getElementById('send');
const modeTitle = document.getElementById('modeTitle');
let selectedTool = 'Chat';
function addMessage(role, text) {
  const row = document.createElement('div');
  row.className = 'message ' + role;
  const avatar = document.createElement('div'); avatar.className = 'avatar'; avatar.textContent = role === 'user' ? 'YOU' : 'TP';
  const bubble = document.createElement('div'); bubble.className = 'bubble'; bubble.textContent = text;
  row.append(avatar, bubble); messages.appendChild(row); messages.scrollTop = messages.scrollHeight;
  return bubble;
}
document.querySelectorAll('.tool').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.tool').forEach(x => x.classList.remove('active'));
  btn.classList.add('active'); selectedTool = btn.dataset.tool;
  modeTitle.textContent = selectedTool === 'Chat' ? 'محادثة جديدة' : 'وضع ' + selectedTool;
  if (selectedTool !== 'Chat') addMessage('assistant', 'تم اختيار وضع ' + selectedTool + '. اكتب طلبك وسأحاول مساعدتك. بعض الأدوات المتخصصة مثل تحليل الصور والصوت تحتاج تفعيلًا إضافيًا.');
}));
async function sendMessage() {
  const text = promptBox.value.trim(); if (!text || sendBtn.disabled) return;
  addMessage('user', text); promptBox.value = ''; sendBtn.disabled = true;
  const waiting = addMessage('assistant', 'جاري التفكير...');
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ message: selectedTool === 'Chat' ? text : '[' + selectedTool + '] ' + text }),
      redirect: 'follow'
    });
    const raw = await response.text();
    let data;
    try { data = JSON.parse(raw); } catch { throw new Error('استجابة غير مفهومة من الخادم. تأكد من نشر Google Apps Script كتطبيق ويب.'); }
    if (!response.ok || data.success === false || data.error) throw new Error(data.error || 'حدث خطأ في الاتصال بالخادم.');
    const cleanReply = (data.reply || data.text || 'وصل رد فارغ من الخادم.')
      .replace(/\\\\([*_`#])/g, '$1');
    waiting.textContent = cleanReply;
  } catch (err) {
    waiting.textContent = 'تعذر الاتصال بالذكاء الاصطناعي: ' + (err.message || 'خطأ غير معروف') + '\n\nلو ظهرت مشكلة CORS أو Failed to fetch، نحتاج وسيط API مستضاف؛ لا تضع مفتاح Gemini داخل ملفات التطبيق.';
  } finally { sendBtn.disabled = false; promptBox.focus(); }
}
sendBtn.addEventListener('click', sendMessage);
promptBox.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
document.getElementById('clear').addEventListener('click', () => {
  messages.innerHTML = '<div class="message assistant"><div class="avatar">TP</div><div class="bubble">بدأنا محادثة جديدة. اسألني أي سؤال! ✨</div></div>';
});
