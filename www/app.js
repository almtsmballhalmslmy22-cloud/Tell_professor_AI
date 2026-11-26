
const API_URL = "https://script.google.com/macros/s/AKfycbxCrXROzx9GDsjJrh4ukg7gE94OPbojstKmpsTZ89DQJ443JKCOETO2c3Q1Knyhfmcx2A/exec";

const messages = document.getElementById("messages");
const promptBox = document.getElementById("prompt");
const sendBtn = document.getElementById("send");
const modeTitle = document.getElementById("modeTitle");

const galleryInput = document.getElementById("galleryInput");
const cameraInput = document.getElementById("cameraInput");
const galleryBtn = document.getElementById("galleryBtn");
const cameraBtn = document.getElementById("cameraBtn");
const generateBtn = document.getElementById("generateBtn");
const imagePreview = document.getElementById("imagePreview");
const previewImage = document.getElementById("previewImage");
const removeImage = document.getElementById("removeImage");

let selectedTool = "Chat";
let selectedImage = null;

function addMessage(role, text) {
  const row = document.createElement("div");
  row.className = "message " + role;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "YOU" : "TP";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  row.append(avatar, bubble);
  messages.appendChild(row);
  messages.scrollTop = messages.scrollHeight;

  return bubble;
}

document.querySelectorAll(".tool").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tool").forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");
    selectedTool = button.dataset.tool;

    modeTitle.textContent =
      selectedTool === "Chat"
        ? "محادثة جديدة"
        : "وضع " + selectedTool;

    if (selectedTool !== "Chat") {
      addMessage(
        "assistant",
        "تم اختيار وضع " + selectedTool + ". اكتب طلبك وسأساعدك."
      );
    }
  });
});

function openGallery() {
  galleryInput.click();
}

function openCamera() {
  cameraInput.click();
}

galleryBtn.addEventListener("click", openGallery);
cameraBtn.addEventListener("click", openCamera);

function loadImage(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    addMessage("assistant", "من فضلك اختر ملف صورة صحيح.");
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    addMessage(
      "assistant",
      "حجم الصورة أكبر من 3 ميجابايت. اختر صورة أصغر."
    );
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    selectedImage = {
      mimeType: file.type,
      data: String(reader.result).split(",")[1]
    };

    previewImage.src = reader.result;
    imagePreview.hidden = false;

    addMessage("assistant", "تم اختيار الصورة. اكتب سؤالك عنها ثم اضغط إرسال.");
  };

  reader.onerror = () => {
    addMessage("assistant", "لم أتمكن من قراءة الصورة.");
  };

  reader.readAsDataURL(file);
}

galleryInput.addEventListener("change", () => {
  loadImage(galleryInput.files[0]);
  galleryInput.value = "";
});

cameraInput.addEventListener("change", () => {
  loadImage(cameraInput.files[0]);
  cameraInput.value = "";
});

removeImage.addEventListener("click", () => {
  selectedImage = null;
  previewImage.removeAttribute("src");
  imagePreview.hidden = true;
});

generateBtn.addEventListener("click", () => {
  addMessage(
    "assistant",
    "ميزة توليد الصور تحتاج ربط خدمة توليد صور بالخادم. سنكمل إعدادها في الخطوات التالية."
  );
});

async function sendMessage() {
  const text = promptBox.value.trim();

  if ((!text && !selectedImage) || sendBtn.disabled) return;

  const messageText = text || "حلل الصورة واشرح ما يظهر فيها.";

  addMessage("user", messageText);

  if (selectedImage) {
    const userImage = document.createElement("div");
    userImage.className = "message user";

    const image = document.createElement("img");
    image.src = "data:" + selectedImage.mimeType + ";base64," + selectedImage.data;
    image.alt = "الصورة المرسلة";
    image.style.maxWidth = "180px";
    image.style.maxHeight = "180px";
    image.style.borderRadius = "12px";

    userImage.appendChild(image);
    messages.appendChild(userImage);
  }

  promptBox.value = "";
  sendBtn.disabled = true;

  const waiting = addMessage("assistant", "جاري التفكير...");

  try {
    const payload = {
      message:
        selectedTool === "Chat"
          ? messageText
          : "[" + selectedTool + "] " + messageText
    };

    if (selectedImage) {
      payload.image = selectedImage;
    }

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload),
      redirect: "follow"
    });

    const raw = await response.text();
    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("استجابة غير مفهومة من الخادم.");
    }

    if (!response.ok || data.success === false || data.error) {
      throw new Error(data.error || "حدث خطأ في الاتصال بالخادم.");
    }

    waiting.textContent =
      data.reply || data.text || "وصل رد فارغ من الخادم.";

    selectedImage = null;
    imagePreview.hidden = true;
    previewImage.removeAttribute("src");

  } catch (error) {
    waiting.textContent =
      "تعذر الاتصال بالذكاء الاصطناعي: " +
      (error.message || "خطأ غير معروف");
  } finally {
    sendBtn.disabled = false;
    promptBox.focus();
  }
}

sendBtn.addEventListener("click", sendMessage);

promptBox.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

document.getElementById("clear").addEventListener("click", () => {
  messages.innerHTML =
    '<div class="message assistant"><div class="avatar">TP</div><div class="bubble">بدأنا محادثة جديدة. اسألني أي سؤال! ✨</div></div>';
});

