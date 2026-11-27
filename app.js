import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ======================================
// إعدادات Firebase
// ======================================

const firebaseConfig = {
  apiKey: "AIzaSyDWXpZ2nxJpJ81sQCiiM6bO2SfkBp2zi5M",
  authDomain: "tell-professor-ai-ac46e.firebaseapp.com",
  projectId: "tell-professor-ai-ac46e",
  storageBucket: "tell-professor-ai-ac46e.firebasestorage.app",
  messagingSenderId: "332172483738",
  appId: "1:332172483738:web:e776431c904f1fa4821323",
  measurementId: "G-GFET594NSB"
};

// رابط Apps Script الحالي
const API_URL = "https://script.google.com/macros/s/AKfycbyF5JihmoxmYeYD2v2lzA4cvPdbkPYCc35QziISCveazCN4ScBMFJ-e0Dl6gifWtoTf5w/exec";

// ======================================
// تشغيل Firebase
// ======================================

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);

// ======================================
// عناصر الصفحة
// ======================================

const $ = id => document.getElementById(id);

const messages = $("messages");
const promptBox = $("prompt");
const sendBtn = $("send");
const imageInput = $("imageInput");

let selectedTool = "Chat";
let selectedImage = null;
let authMode = "login";
let currentUser = null;

const toolNames = {
  Chat: "المحادثة الذكية",
  Vision: "فهم الصور",
  Voice: "الصوت",
  Writer: "الكتابة",
  Translate: "الترجمة",
  Study: "المذاكرة",
  Summary: "التلخيص",
  Code: "البرمجة"
};

const instructions = {
  Chat: "",
  Vision: "حلل الصورة المرفقة واشرح محتواها بالتفصيل المناسب. ",
  Voice: "",
  Writer: "اكتب بصياغة واضحة ومنظمة ومناسبة للطلب. ",
  Translate: "ترجم بدقة واشرح المعاني عند الحاجة. ",
  Study: "اشرح ببساطة، ثم أعط أمثلة وأسئلة تدريبية مناسبة. ",
  Summary: "لخّص في نقاط مرتبة مع الحفاظ على المعلومات المهمة. ",
  Code: "اشرح الحل واكتب كودًا واضحًا مع توضيح طريقة الاستخدام. "
};

// ======================================
// الرسائل
// ======================================

function addMessage(role, value) {
  const row = document.createElement("div");
  row.className = "message " + role;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = role === "user" ? "YOU" : "TP";

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = value;

  row.append(avatar, bubble);
  messages.appendChild(row);

  messages.scrollTop = messages.scrollHeight;

  return bubble;
}

function showToast(text) {
  const toast = $("toast");
  toast.textContent = text;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function clearChat() {
  messages.innerHTML = `
    <div class="empty-state">
      <div class="assistant-avatar">TP</div>
      <div>
        <b>محادثة جديدة</b>
        <p>اكتب سؤالك وسأساعدك.</p>
      </div>
    </div>
  `;

  promptBox.value = "";
  removeSelectedImage();
}

// ======================================
// اختيار الأدوات
// ======================================

function chooseTool(tool) {
  selectedTool = tool;

  document.querySelectorAll(".tool").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.tool === tool
    );
  });

  $("currentMode").textContent = toolNames[tool] || tool;

  if (tool === "Vision") {
    promptBox.placeholder = "ارفع صورة واكتب سؤالك عنها...";
    showToast("ارفق صورة لبدء تحليلها.");
  } else if (tool === "Translate") {
    promptBox.placeholder = "اكتب النص واللغة المطلوبة...";
  } else {
    promptBox.placeholder = "اكتب سؤالك هنا...";
  }

  $("sidebar").classList.remove("open");
}

document.querySelectorAll(".tool").forEach(button => {
  button.addEventListener("click", () => {
    chooseTool(button.dataset.tool);
  });
});

document.querySelectorAll(".quick-card").forEach(button => {
  button.addEventListener("click", () => {
    promptBox.value = button.dataset.prompt;
    promptBox.focus();
  });
});

$("newChat").addEventListener("click", clearChat);
$("clear").addEventListener("click", clearChat);

$("menuBtn").addEventListener("click", () => {
  $("sidebar").classList.toggle("open");
});

// ======================================
// تسجيل الدخول وإنشاء الحساب
// ======================================

function openAuth(mode = "login") {
  authMode = mode;
  updateAuthWindow();
  $("authModal").classList.remove("hidden");
}

function closeAuth() {
  $("authModal").classList.add("hidden");
}

function updateAuthWindow() {
  if (authMode === "login") {
    $("authTitle").textContent = "تسجيل الدخول";
    $("authDescription").textContent = "سجل الدخول إلى حسابك للمتابعة.";
    $("authSubmit").textContent = "تسجيل الدخول";
    $("switchText").textContent = "ليس لديك حساب؟";
    $("switchAuth").textContent = "إنشاء حساب";
  } else {
    $("authTitle").textContent = "إنشاء حساب جديد";
    $("authDescription").textContent = "أنشئ حسابك في Tell Professor AI.";
    $("authSubmit").textContent = "إنشاء الحساب";
    $("switchText").textContent = "لديك حساب بالفعل؟";
    $("switchAuth").textContent = "تسجيل الدخول";
  }
}

$("loginBtn").addEventListener("click", () => openAuth("login"));

$("logoutBtn").addEventListener("click", async () => {
  try {
    await signOut(auth);
    showToast("تم تسجيل الخروج.");
  } catch (error) {
    showToast("تعذر تسجيل الخروج: " + error.message);
  }
});

$("closeAuth").addEventListener("click", closeAuth);

$("switchAuth").addEventListener("click", () => {
  authMode = authMode === "login" ? "register" : "login";
  updateAuthWindow();
});

$("authForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("authEmail").value.trim();
  const password = $("authPassword").value;

  const submit = $("authSubmit");
  submit.disabled = true;

  try {
    if (authMode === "register") {
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      showToast("تم إنشاء حسابك بنجاح.");
    } else {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      showToast("تم تسجيل الدخول بنجاح.");
    }

    closeAuth();
    $("authForm").reset();

  } catch (error) {
    const errors = {
      "auth/email-already-in-use": "البريد الإلكتروني مستخدم بالفعل.",
      "auth/invalid-email": "البريد الإلكتروني غير صحيح.",
      "auth/weak-password": "كلمة المرور ضعيفة. استخدم 6 أحرف على الأقل.",
      "auth/invalid-credential": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      "auth/network-request-failed": "تحقق من اتصال الإنترنت."
    };

    showToast(
      errors[error.code] ||
      "حدث خطأ في الحساب: " + error.message
    );

  } finally {
    submit.disabled = false;
  }
});

// ======================================
// متابعة حالة تسجيل الدخول
// ======================================

onAuthStateChanged(auth, user => {
  currentUser = user;

  if (user) {
    $("accountStatus").textContent = user.email;
    $("loginBtn").classList.add("hidden");
    $("logoutBtn").classList.remove("hidden");
  } else {
    $("accountStatus").textContent = "زائر";
    $("loginBtn").classList.remove("hidden");
    $("logoutBtn").classList.add("hidden");
  }
});

// ======================================
// رفع الصور ومعاينتها
// ======================================

$("attachImage").addEventListener("click", () => {
  if (!currentUser) {
    showToast("سجل الدخول أولًا لاستخدام تحليل الصور.");
    openAuth("login");
    return;
  }

  imageInput.click();
});

imageInput.addEventListener("change", () => {
  const file = imageInput.files[0];

  if (!file) return;

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (!allowedTypes.includes(file.type)) {
    showToast("نوع الصورة غير مدعوم. استخدم JPG أو PNG أو WEBP.");
    imageInput.value = "";
    return;
  }

  // حد تقريبي لحجم الملف حتى لا يتجاوز حد الخادم بعد تحويله
  if (file.size > 2.8 * 1024 * 1024) {
    showToast("حجم الصورة كبير. اختر صورة أصغر من 2.8 ميجابايت.");
    imageInput.value = "";
    return;
  }

  selectedImage = file;

  const previewURL = URL.createObjectURL(file);
  $("previewImage").src = previewURL;
  $("imagePreview").classList.remove("hidden");

  chooseTool("Vision");
  showToast("تم اختيار الصورة. اكتب سؤالك ثم اضغط إرسال.");
});

function removeSelectedImage() {
  selectedImage = null;
  imageInput.value = "";
  $("previewImage").removeAttribute("src");
  $("imagePreview").classList.add("hidden");
}

$("removeImage").addEventListener("click", removeSelectedImage);

// تحويل الصورة إلى Base64
function imageToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result || "");
      const commaIndex = result.indexOf(",");

      if (commaIndex === -1) {
        reject(new Error("تعذر قراءة الصورة."));
        return;
      }

      resolve(result.substring(commaIndex + 1));
    };

    reader.onerror = () => {
      reject(new Error("حدث خطأ أثناء قراءة الصورة."));
    };

    reader.readAsDataURL(file);
  });
}

// ======================================
// إرسال الطلب إلى Apps Script
// ======================================

async function callServer(payload) {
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
    throw new Error(
      "الخادم لم يرجع بيانات مفهومة. تأكد من نشر Apps Script كتطبيق ويب."
    );
  }

  if (!response.ok || data.success === false || data.error) {
    const error = new Error(
      data.error || "حدث خطأ في الاتصال بالخادم."
    );

    error.serverData = data;
    throw error;
  }

  return data;
}

// ======================================
// إرسال الرسائل والصور
// ======================================

async function sendMessage() {
  const text = promptBox.value.trim();

  if ((!text && !selectedImage) || sendBtn.disabled) {
    return;
  }

  if (selectedImage && !currentUser) {
    showToast("سجل الدخول أولًا لتحليل الصور.");
    openAuth("login");
    return;
  }

  const userText = text || "حلل الصورة المرفقة واشرح محتواها.";

  addMessage(
    "user",
    selectedImage
      ? userText + "\n[تم إرفاق صورة]"
      : userText
  );

  promptBox.value = "";

  const imageFile = selectedImage;
  removeSelectedImage();

  sendBtn.disabled = true;

  const waiting = addMessage(
    "assistant",
    "جاري تجهيز الرد..."
  );

  try {
    const payload = {
      message: (instructions[selectedTool] || "") + userText
    };

    if (imageFile) {
      const idToken = await currentUser.getIdToken();

      const base64 = await imageToBase64(imageFile);

      payload.idToken = idToken;

      payload.image = {
        mimeType: imageFile.type,
        data: base64
      };
    }

    const data = await callServer(payload);

    waiting.textContent = data.reply || "وصل رد فارغ من الخادم.";

    if (data.imageReceived) {
      const remaining = data.freeImagesRemaining;

      if (remaining === null) {
        waiting.textContent += "\n\nاشتراك Professor Plus نشط.";
      } else {
        waiting.textContent +=
          "\n\nالصور المجانية المتبقية: " + remaining;
      }
    }

  } catch (error) {
    const serverData = error.serverData || {};

    if (serverData.code === "FREE_LIMIT_REACHED") {
      waiting.textContent =
        "انتهت الصور المجانية الثلاث لهذا الحساب.\n" +
        "يمكنك معرفة تفاصيل الاشتراك من زر Professor Plus.\n" +
        "السعر: 49 جنيهًا لمدة 30 يومًا.";

    } else {
      waiting.textContent =
        "مش قادر أكمل الطلب حاليًا.\n" +
        (error.message || "خطأ غير معروف") +
        "\n\nراجع اتصال الإنترنت وإعدادات الخادم.";
    }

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

// ======================================
// الإملاء الصوتي في المتصفح
// ======================================

$("mic").addEventListener("click", () => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showToast("الإملاء الصوتي غير مدعوم في هذا المتصفح.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "ar-EG";
  recognition.interimResults = false;

  recognition.onresult = event => {
    promptBox.value +=
      (promptBox.value ? " " : "") +
      event.results[0][0].transcript;

    promptBox.focus();
  };

  recognition.onerror = () => {
    showToast("لم يتم التقاط الصوت. راجع إذن الميكروفون.");
  };

  recognition.start();
});

// ======================================
// تفاصيل الاشتراك
// ======================================

$("subscribeBtn").addEventListener("click", async () => {
  if (!currentUser) {
    showToast("سجل الدخول أولًا.");
    openAuth("login");
    return;
  }

  try {
    const idToken = await currentUser.getIdToken();

    const info = await callServer({
      action: "subscriptionInfo",
      idToken: idToken
    });

    if (info.membership && info.membership.active) {
      alert(
        "اشتراك Professor Plus نشط.\n" +
        "تاريخ الانتهاء: " +
        info.membership.expiresAt
      );
      return;
    }

    const paymentNumber = info.paymentNumber;

    if (!paymentNumber) {
      showToast("رقم الدفع غير مضبوط في إعدادات الخادم.");
      return;
    }

    const confirmed = confirm(
      "اشتراك Professor Plus\n\n" +
      "السعر: " + info.price + " جنيه\n" +
      "المدة: " + info.durationDays + " يومًا\n" +
      "طريقة الدفع: " + info.paymentMethod + "\n" +
      "رقم الدفع: " + paymentNumber + "\n\n" +
      "بعد إتمام التحويل، اضغط موافق لإدخال رقم العملية."
    );

    if (!confirmed) return;

    const transactionRef = prompt(
      "اكتب رقم عملية التحويل كما ظهر لك:"
    );

    if (!transactionRef || !transactionRef.trim()) {
      showToast("لم يتم إرسال طلب الاشتراك.");
      return;
    }

    const result = await callServer({
      action: "createSubscriptionRequest",
      idToken: idToken,
      transactionRef: transactionRef.trim()
    });

    showToast(
      result.message ||
      "تم إرسال طلب الاشتراك للمراجعة."
    );

  } catch (error) {
    showToast(error.message || "تعذر جلب بيانات الاشتراك.");
  }
});

// ======================================
// بداية التشغيل
// ======================================

console.log("Tell Professor AI is ready.");