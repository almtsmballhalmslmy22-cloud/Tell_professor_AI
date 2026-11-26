import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

// إعدادات Firebase الخاصة بمشروعك
const firebaseConfig = {
  apiKey: "AIzaSyDYI_WCQSrSnEtDXJWMnft3aO_PQUP8gtA",
  authDomain: "tell-professor-ai.firebaseapp.com",
  projectId: "tell-professor-ai",
  storageBucket: "tell-professor-ai.firebasestorage.app",
  messagingSenderId: "428530460091",
  appId: "1:428530460091:web:8c84e71fec9dbd94a9909e",
  measurementId: "G-XEXTHG073M"
};

// اتصال Firebase
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();

// رابط خادم الذكاء الاصطناعي الحالي
const API_URL = "https://script.google.com/macros/s/AKfycbxCrXROzx9GDsjJrh4ukg7gE94OPbojstKmpsTZ89DQJ443JKCOETO2c3Q1Knyhfmcx2A/exec";

// عناصر تسجيل الدخول
const authGate = document.getElementById("authGate");
const appContent = document.getElementById("appContent");
const authEmail = document.getElementById("authEmail");
const authPassword = document.getElementById("authPassword");
const authMessage = document.getElementById("authMessage");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const googleBtn = document.getElementById("googleBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userEmail = document.getElementById("userEmail");

function showAuthMessage(message, isError = true) {
  authMessage.textContent = message;
  authMessage.classList.toggle("success", !isError);
}

function setAuthButtonsDisabled(disabled) {
  loginBtn.disabled = disabled;
  signupBtn.disabled = disabled;
  googleBtn.disabled = disabled;
}

function getFirebaseError(error) {
  const code = error.code || "";

  const messages = {
    "auth/invalid-email": "البريد الإلكتروني غير صحيح.",
    "auth/missing-password": "اكتب كلمة المرور.",
    "auth/weak-password": "كلمة المرور ضعيفة. استخدم 6 أحرف على الأقل.",
    "auth/email-already-in-use": "هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.",
    "auth/invalid-credential": "البريد أو كلمة المرور غير صحيحة.",
    "auth/user-not-found": "لا يوجد حساب بهذا البريد.",
    "auth/wrong-password": "كلمة المرور غير صحيحة.",
    "auth/popup-closed-by-user": "أغلقت نافذة Google قبل إكمال الدخول.",
    "auth/popup-blocked": "المتصفح منع نافذة Google المنبثقة.",
    "auth/unauthorized-domain": "هذا النطاق غير مسموح له في إعدادات Firebase.",
    "auth/network-request-failed": "تحقق من اتصال الإنترنت وحاول مرة أخرى."
  };

  return messages[code] || error.message || "حدث خطأ غير معروف.";
}

// إنشاء حساب جديد بالبريد الإلكتروني
signupBtn.addEventListener("click", async () => {
  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (!email || !password) {
    showAuthMessage("اكتب البريد الإلكتروني وكلمة المرور أولاً.");
    return;
  }

  setAuthButtonsDisabled(true);
  showAuthMessage("جاري إنشاء الحساب...", false);

  try {
    await createUserWithEmailAndPassword(auth, email, password);
    showAuthMessage("تم إنشاء الحساب بنجاح.", false);
  } catch (error) {
    showAuthMessage(getFirebaseError(error));
  } finally {
    setAuthButtonsDisabled(false);
  }
});

// تسجيل الدخول بالبريد الإلكتروني
loginBtn.addEventListener("click", async () => {
  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (!email || !password) {
    showAuthMessage("اكتب البريد الإلكتروني وكلمة المرور أولاً.");
    return;
  }

  setAuthButtonsDisabled(true);
  showAuthMessage("جاري تسجيل الدخول...", false);

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showAuthMessage("تم تسجيل الدخول بنجاح.", false);
  } catch (error) {
    showAuthMessage(getFirebaseError(error));
  } finally {
    setAuthButtonsDisabled(false);
  }
});

// تسجيل الدخول باستخدام Google
googleBtn.addEventListener("click", async () => {
  setAuthButtonsDisabled(true);
  showAuthMessage("جاري فتح تسجيل الدخول باستخدام Google...", false);

  try {
    await signInWithPopup(auth, googleProvider);
  } catch (error) {
    showAuthMessage(getFirebaseError(error));
  } finally {
    setAuthButtonsDisabled(false);
  }
});

// تسجيل الخروج
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert("تعذر تسجيل الخروج: " + getFirebaseError(error));
  }
});

// الاحتفاظ بتسجيل الدخول ومراقبة حالة الحساب
async function startAuthentication() {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch (error) {
    console.warn("تعذر حفظ جلسة الدخول:", error);
  }

  onAuthStateChanged(auth, user => {
    if (user) {
      authGate.hidden = true;
      appContent.hidden = false;
      userEmail.textContent = user.email || "حساب Google";
    } else {
      appContent.hidden = true;
      authGate.hidden = false;
      userEmail.textContent = "";
    }
  });
}

startAuthentication();

// عناصر الشات والصور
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

// اختيار الأدوات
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

// فتح المعرض والكاميرا
galleryBtn.addEventListener("click", () => galleryInput.click());
cameraBtn.addEventListener("click", () => cameraInput.click());

// تحميل الصورة المختارة
function loadImage(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    addMessage("assistant", "من فضلك اختر ملف صورة صحيح.");
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    addMessage("assistant", "حجم الصورة أكبر من 3 ميجابايت. اختر صورة أصغر.");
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

// إزالة الصورة
removeImage.addEventListener("click", () => {
  selectedImage = null;
  previewImage.removeAttribute("src");
  imagePreview.hidden = true;
});

// زر توليد الصور - يحتاج خدمة توليد منفصلة
generateBtn.addEventListener("click", () => {
  addMessage(
    "assistant",
    "توليد الصور لم يتم ربطه بالخادم بعد. الزر موجود، لكن الميزة نفسها لم تُفعّل."
  );
});

// إرسال الرسالة
async function sendMessage() {
  const text = promptBox.value.trim();

  if ((!text && !selectedImage) || sendBtn.disabled) return;

  const messageText = text || "حلل الصورة واشرح ما يظهر فيها.";

  addMessage("user", messageText);

  if (selectedImage) {
    const userImage = document.createElement("div");
    userImage.className = "message user";

    const image = document.createElement("img");
    image.src =
      "data:" + selectedImage.mimeType + ";base64," + selectedImage.data;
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

// مسح المحادثة
document.getElementById("clear").addEventListener("click", () => {
  messages.innerHTML =
    '<div class="message assistant"><div class="avatar">TP</div><div class="bubble">بدأنا محادثة جديدة. اسألني أي سؤال! ✨</div></div>';
});
