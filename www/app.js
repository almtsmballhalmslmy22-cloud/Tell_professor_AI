
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// Firebase - المشروع الجديد
const firebaseConfig = {
  apiKey: "AIzaSyDWXpZ2nxJpJ81sQCiiM6bO2SfkBp2zi5M",
  authDomain: "tell-professor-ai-ac46e.firebaseapp.com",
  projectId: "tell-professor-ai-ac46e",
  storageBucket: "tell-professor-ai-ac46e.firebasestorage.app",
  messagingSenderId: "332172483738",
  appId: "1:332172483738:web:e776431c904f1fa4821323",
  measurementId: "G-GFET594NSB"
};

// Google Apps Scriptconst API_URL = "https://script.google.com/macros/s/AKfycbzEC966Ks4XPeyvtp_CP8h5ONwBtIejJTptJNOqHYjwN5wXcWX3b0mhBaN7Kr5hAQVYBg/exec";
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();

setPersistence(auth, browserLocalPersistence).catch(console.error);

const $ = (id) => document.getElementById(id);

const authGate = $("authGate");
const appContent = $("appContent");
const authEmail = $("authEmail");
const authPassword = $("authPassword");
const authMessage = $("authMessage");
const loginBtn = $("loginBtn");
const signupBtn = $("signupBtn");
const googleBtn = $("googleBtn");
const logoutBtn = $("logoutBtn");
const userEmail = $("userEmail");

const messages = $("messages");
const promptInput = $("prompt");
const sendBtn = $("send");
const modeTitle = $("modeTitle");

const galleryBtn = $("galleryBtn");
const cameraBtn = $("cameraBtn");
const galleryInput = $("galleryInput");
const cameraInput = $("cameraInput");
const imagePreview = $("imagePreview");
const previewImage = $("previewImage");
const removeImageBtn = $("removeImage");
const clearBtn = $("clear");
const generateBtn = $("generateBtn");

let currentTool = "Chat";
let selectedImage = null;
let imageObjectUrl = null;
let isSending = false;

function showAuthMessage(message, error = true) {
  if (!authMessage) return;
  authMessage.textContent = message;
  authMessage.style.color = error ? "#ff7777" : "#65e6a5";
}

function authErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use": "البريد الإلكتروني مستخدم بالفعل.",
    "auth/invalid-email": "البريد الإلكتروني غير صحيح.",
    "auth/weak-password": "كلمة المرور يجب أن تكون 6 أحرف على الأقل.",
    "auth/user-not-found": "الحساب غير موجود.",
    "auth/wrong-password": "كلمة المرور غير صحيحة.",
    "auth/invalid-credential": "بيانات تسجيل الدخول غير صحيحة.",
    "auth/too-many-requests": "محاولات كثيرة. انتظر قليلًا ثم حاول.",
    "auth/unauthorized-domain": "أضف عنوان التطبيق إلى Firebase Authorized domains.",
    "auth/popup-closed-by-user": "تم إغلاق نافذة تسجيل الدخول.",
    "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "مفتاح Firebase غير صحيح. راجع إعدادات المشروع."
  };

  return errors[error?.code] || error?.message || "حدث خطأ في الحساب.";
}

// Login
loginBtn?.addEventListener("click", async () => {
  const email = authEmail?.value.trim();
  const password = authPassword?.value || "";

  if (!email || !password) {
    showAuthMessage("اكتب البريد الإلكتروني وكلمة المرور.");
    return;
  }

  loginBtn.disabled = true;
  showAuthMessage("جارٍ تسجيل الدخول...", false);

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    showAuthMessage(authErrorMessage(error));
  } finally {
    loginBtn.disabled = false;
  }
});

// Sign up
signupBtn?.addEventListener("click", async () => {
  const email = authEmail?.value.trim();
  const password = authPassword?.value || "";

  if (!email || !password) {
    showAuthMessage("اكتب البريد الإلكتروني وكلمة المرور.");
    return;
  }

  if (password.length < 6) {
    showAuthMessage("كلمة المرور يجب أن تكون 6 أحرف على الأقل.");
    return;
  }

  signupBtn.disabled = true;
  showAuthMessage("جارٍ إنشاء الحساب...", false);

  try {
    await createUserWithEmailAndPassword(auth, email, password);
  } catch (error) {
    showAuthMessage(authErrorMessage(error));
  } finally {
    signupBtn.disabled = false;
  }
});

// Google login
googleBtn?.addEventListener("click", async () => {
  googleBtn.disabled = true;
  showAuthMessage("جارٍ فتح Google...", false);

  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    showAuthMessage(authErrorMessage(error));
  } finally {
    googleBtn.disabled = false;
  }
});

// Logout
logoutBtn?.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert(authErrorMessage(error));
  }
});

// Authentication state
onAuthStateChanged(auth, (user) => {
  if (authGate) authGate.hidden = Boolean(user);
  if (appContent) appContent.hidden = !user;
  if (userEmail) userEmail.textContent = user?.email || "";
});

// Tool selection
document.querySelectorAll(".tool").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tool").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");
    currentTool = button.dataset.tool || button.textContent.trim() || "Chat";

    if (modeTitle) modeTitle.textContent = currentTool;
    if (promptInput) {
      promptInput.placeholder = `اكتب سؤالك في ${currentTool}...`;
    }
  });
});

// Add message to chat
function addMessage(text, sender = "ai", imageUrl = null) {
  if (!messages) return;

  const element = document.createElement("div");
  element.className = `message ${sender}`;

  const textElement = document.createElement("div");
  textElement.className = "message-text";
  textElement.textContent = text;
  element.appendChild(textElement);

  if (imageUrl) {
    const image = document.createElement("img");
    image.src = imageUrl;
    image.alt = "الصورة المرفقة";
    image.className = "chat-image";
    element.appendChild(image);
  }

  messages.appendChild(element);
  messages.scrollTop = messages.scrollHeight;
}

// Convert image to Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");

      if (comma < 0) {
        reject(new Error("تعذرت قراءة الصورة."));
        return;
      }

      resolve(result.slice(comma + 1));
    };

    reader.onerror = () => reject(new Error("حدث خطأ أثناء قراءة الصورة."));
    reader.readAsDataURL(file);
  });
}

// Select image
async function handleImage(file) {
  if (!file) return;

  const allowed = ["image/jpeg", "image/png", "image/webp"];

  if (!allowed.includes(file.type)) {
    alert("اختر صورة JPG أو PNG أو WEBP.");
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    alert("حجم الصورة يجب ألا يتجاوز 3 ميجابايت.");
    return;
  }

  try {
    const base64 = await fileToBase64(file);

    selectedImage = {
      mimeType: file.type,
      data: base64
    };

    if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
    imageObjectUrl = URL.createObjectURL(file);

    if (previewImage) previewImage.src = imageObjectUrl;
    if (imagePreview) imagePreview.hidden = false;
  } catch (error) {
    selectedImage = null;
    alert(error.message);
  }
}

galleryBtn?.addEventListener("click", () => galleryInput?.click());
cameraBtn?.addEventListener("click", () => cameraInput?.click());

galleryInput?.addEventListener("change", async () => {
  await handleImage(galleryInput.files?.[0]);
  galleryInput.value = "";
});

cameraInput?.addEventListener("change", async () => {
  await handleImage(cameraInput.files?.[0]);
  cameraInput.value = "";
});

// Remove selected image
removeImageBtn?.addEventListener("click", () => {
  selectedImage = null;

  if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
  imageObjectUrl = null;

  if (previewImage) previewImage.src = "";
  if (imagePreview) imagePreview.hidden = true;
});

// Send message and image
async function sendMessage() {
  if (isSending) return;

  const message = promptInput?.value.trim() || "";

  if (!message && !selectedImage) {
    alert("اكتب رسالة أو اختر صورة.");
    return;
  }

  isSending = true;
  if (sendBtn) sendBtn.disabled = true;

  let loadingElement = null;

  try {
    const imageToSend = selectedImage
      ? {
          mimeType: selectedImage.mimeType,
          data: selectedImage.data
        }
      : null;

    const imageForDisplay = imageToSend
      ? `data:${imageToSend.mimeType};base64,${imageToSend.data}`
      : null;

const user = auth.currentUser;

if (!user) {
  throw new Error("سجّل الدخول أولًا.");
}

const idToken = await user.getIdToken();

const payload = {
  message: message || "اشرح محتوى الصورة.",
  tool: currentTool,
  image: imageToSend,
  idToken: idToken
};

    addMessage(
      message || "اشرح الصورة.",
      "user",
      imageForDisplay
    );

    if (promptInput) promptInput.value = "";

    selectedImage = null;
    if (imageObjectUrl) URL.revokeObjectURL(imageObjectUrl);
    imageObjectUrl = null;

    if (previewImage) previewImage.src = "";
    if (imagePreview) imagePreview.hidden = true;

    loadingElement = document.createElement("div");
    loadingElement.className = "message ai";
    loadingElement.textContent = "Professor AI يفكر...";
    messages?.appendChild(loadingElement);

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(payload),
      redirect: "follow"
    });

    const responseText = await response.text();
    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error("استجابة الخادم ليست JSON. تأكد من نشر إصدار Apps Script الصحيح.");
    }

    if (!response.ok || data.success === false) {
      throw new Error(data.error || `خطأ في الخادم: ${response.status}`);
    }

    addMessage(data.reply || "لم يصل رد من الذكاء الاصطناعي.", "ai");

  } catch (error) {
    console.error("Send error:", error);
    addMessage("تعذر إرسال الرسالة: " + error.message, "ai");
  } finally {
    loadingElement?.remove();
    isSending = false;
    if (sendBtn) sendBtn.disabled = false;
    promptInput?.focus();
  }
}

sendBtn?.addEventListener("click", sendMessage);

promptInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

// Clear conversation
clearBtn?.addEventListener("click", () => {
  if (messages) messages.innerHTML = "";
});

// Image generation placeholder
generateBtn?.addEventListener("click", () => {
  alert("توليد الصور غير مفعّل في الخادم الحالي.");
});

console.log("Tell Professor AI is ready.");
