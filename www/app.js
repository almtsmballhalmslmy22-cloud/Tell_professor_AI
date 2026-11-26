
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

// =====================================
// 1. FIREBASE CONFIG
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyDWXpZ2nxJpJ81sQCiiM6bO2SfkBp2zi5M",
  authDomain: "tell-professor-ai-ac46e.firebaseapp.com",
  projectId: "tell-professor-ai-ac46e",
  storageBucket: "tell-professor-ai-ac46e.firebasestorage.app",
  messagingSenderId: "332172483738",
  appId: "1:332172483738:web:e776431c904f1fa4821323",
  measurementId: "G-GFET594NSB"
};

// =====================================
// 2. GOOGLE APPS SCRIPT
// =====================================

const API_URL =
  "https://script.google.com/macros/s/AKfycbzEC966Ks4XPeyvtp_CP8h5ONwBtIejJTptJNOqHYjwN5wXcWX3b0mhBaN7Kr5hAQVYBg/exec";

const PLUS_PRICE = 49;
const PLUS_DAYS = 30;

// =====================================
// 3. FIREBASE INITIALIZATION
// =====================================

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();

setPersistence(auth, browserLocalPersistence).catch(console.error);

const $ = (id) => document.getElementById(id);

// =====================================
// 4. PAGE ELEMENTS
// =====================================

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

// =====================================
// 5. APP VARIABLES
// =====================================

let currentTool = "Chat";
let selectedImage = null;
let imageObjectUrl = null;
let isSending = false;
let currentUser = null;

// =====================================
// 6. AUTH MESSAGES
// =====================================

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
    "auth/too-many-requests": "محاولات كثيرة. انتظر قليلًا.",
    "auth/unauthorized-domain": "أضف عنوان التطبيق إلى Firebase Authorized domains.",
    "auth/popup-closed-by-user": "تم إغلاق نافذة تسجيل الدخول.",
    "auth/popup-blocked": "المتصفح منع نافذة Google المنبثقة."
  };

  return errors[error?.code] || error?.message || "حدث خطأ في الحساب.";
}

// =====================================
// 7. AUTHENTICATION
// =====================================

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
    showAuthMessage("تم تسجيل الدخول بنجاح.", false);
  } catch (error) {
    showAuthMessage(authErrorMessage(error));
  } finally {
    loginBtn.disabled = false;
  }
});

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
    showAuthMessage("تم إنشاء الحساب بنجاح.", false);
  } catch (error) {
    showAuthMessage(authErrorMessage(error));
  } finally {
    signupBtn.disabled = false;
  }
});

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

logoutBtn?.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert(authErrorMessage(error));
  }
});

// =====================================
// 8. SERVER REQUEST HELPER
// =====================================

async function serverRequest(payload) {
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
    throw new Error(
      "الخادم لم يُرجع JSON. تأكد من نشر آخر إصدار من Apps Script."
    );
  }

  if (!response.ok || data.success === false) {
    const error = new Error(data.error || "حدث خطأ في الخادم.");
    error.code = data.code;
    error.data = data;
    throw error;
  }

  return data;
}

async function getIdToken() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("سجّل الدخول أولًا.");
  }

  return await user.getIdToken();
}

// =====================================
// 9. CHAT MESSAGES
// =====================================

function addMessage(text, sender = "ai", imageUrl = null) {
  if (!messages) return;

  const element = document.createElement("div");
  element.className = `message ${sender}`;

  const textElement = document.createElement("div");
  textElement.className = "message-text";
  textElement.textContent = String(text || "");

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

// =====================================
// 10. IMAGE HANDLING
// =====================================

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

    reader.onerror = () => {
      reject(new Error("حدث خطأ أثناء قراءة الصورة."));
    };

    reader.readAsDataURL(file);
  });
}

async function handleImage(file) {
  if (!file) return;

  const allowed = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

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

    if (imageObjectUrl) {
      URL.revokeObjectURL(imageObjectUrl);
    }

    imageObjectUrl = URL.createObjectURL(file);

    if (previewImage) {
      previewImage.src = imageObjectUrl;
    }

    if (imagePreview) {
      imagePreview.hidden = false;
    }
  } catch (error) {
    selectedImage = null;
    alert(error.message);
  }
}

galleryBtn?.addEventListener("click", () => {
  galleryInput?.click();
});

cameraBtn?.addEventListener("click", () => {
  cameraInput?.click();
});

galleryInput?.addEventListener("change", async () => {
  await handleImage(galleryInput.files?.[0]);
  galleryInput.value = "";
});

cameraInput?.addEventListener("change", async () => {
  await handleImage(cameraInput.files?.[0]);
  cameraInput.value = "";
});

removeImageBtn?.addEventListener("click", () => {
  selectedImage = null;

  if (imageObjectUrl) {
    URL.revokeObjectURL(imageObjectUrl);
  }

  imageObjectUrl = null;

  if (previewImage) previewImage.src = "";
  if (imagePreview) imagePreview.hidden = true;
});

// =====================================
// 11. PROFESSOR PLUS MODAL
// =====================================

function createPlusModal() {
  let modal = $("plusModal");

  if (modal) return modal;

  modal = document.createElement("div");
  modal.id = "plusModal";

  modal.style.cssText = `
    position:fixed;
    inset:0;
    z-index:99999;
    display:none;
    align-items:center;
    justify-content:center;
    padding:18px;
    background:rgba(0,0,0,.78);
    backdrop-filter:blur(8px);
  `;

  modal.innerHTML = `
    <div style="
      width:100%;
      max-width:460px;
      max-height:90vh;
      overflow:auto;
      background:#11152a;
      color:white;
      border:1px solid #7046d3;
      border-radius:20px;
      padding:22px;
      font-family:inherit;
      box-shadow:0 15px 60px rgba(0,0,0,.4);
    ">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h2 style="margin:0;color:#b99aff">Professor Plus</h2>
        <button id="closePlusModal" style="
          background:#292d45;color:white;border:0;
          border-radius:10px;padding:8px 12px;cursor:pointer
        ">إغلاق</button>
      </div>

      <div style="text-align:center;padding:20px 0">
        <div style="font-size:38px;font-weight:bold;color:#b99aff">
          49 جنيه
        </div>
        <div style="color:#aaa">لمدة 30 يومًا</div>
      </div>

      <div id="plusMembershipStatus" style="
        background:#202541;padding:12px;border-radius:12px;
        margin-bottom:14px;text-align:center
      ">جارٍ تحميل حالة العضوية...</div>

      <div style="background:#202541;padding:14px;border-radius:12px">
        <h3 style="margin-top:0">الدفع عبر Vodafone Cash</h3>
        <div style="color:#bbb;font-size:14px">
          رقم استقبال التحويل:
        </div>
        <div id="vodafoneNumber" style="
          font-size:20px;color:#b99aff;font-weight:bold;
          margin:8px 0;word-break:break-word
        ">جارٍ التحميل...</div>

        <p style="font-size:13px;color:#aaa">
          بعد إتمام التحويل، اكتب رقم العملية لإرسال طلب المراجعة.
          لن يتم تفعيل العضوية تلقائيًا.
        </p>
      </div>

      <label style="display:block;margin-top:16px">
        رقم العملية / مرجع التحويل
      </label>

      <input id="transactionRef" type="text"
        placeholder="اكتب رقم العملية هنا"
        style="
          box-sizing:border-box;width:100%;padding:13px;
          margin-top:8px;border-radius:10px;
          border:1px solid #444;background:#090d20;
          color:white;font-size:15px
        ">

      <button id="submitPlusRequest" style="
        width:100%;padding:14px;margin-top:12px;
        border:0;border-radius:12px;
        background:#7046d3;color:white;
        font-weight:bold;font-size:16px;cursor:pointer
      ">إرسال طلب الاشتراك</button>

      <button id="checkPlusStatus" style="
        width:100%;padding:12px;margin-top:9px;
        border:1px solid #7046d3;border-radius:12px;
        background:transparent;color:white;cursor:pointer
      ">تحديث حالة الطلب</button>

      <div id="plusRequestMessage" style="
        margin-top:12px;text-align:center;font-size:14px
      "></div>

      <div id="adminPanel" hidden style="
        margin-top:22px;padding-top:16px;
        border-top:1px solid #444
      ">
        <h3 style="color:#b99aff">لوحة المسؤول</h3>
        <button id="loadAdminRequests" style="
          width:100%;padding:12px;border:0;
          border-radius:10px;background:#292d45;
          color:white;cursor:pointer
        ">تحميل طلبات الاشتراك</button>
        <div id="adminRequests" style="margin-top:12px"></div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  $("closePlusModal").addEventListener("click", closePlusModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closePlusModal();
  });

  $("submitPlusRequest").addEventListener("click", submitPlusRequest);
  $("checkPlusStatus").addEventListener("click", loadMySubscription);
  $("loadAdminRequests").addEventListener("click", loadAdminRequests);

  return modal;
}

function openPlusModal() {
  const modal = createPlusModal();
  modal.style.display = "flex";

  loadSubscriptionInfo();
  loadMySubscription();
}

function closePlusModal() {
  const modal = $("plusModal");
  if (modal) modal.style.display = "none";
}

function showPlusMessage(message, error = false) {
  const element = $("plusRequestMessage");
  if (!element) return;

  element.textContent = message;
  element.style.color = error ? "#ff7777" : "#65e6a5";
}

// =====================================
// 12. SUBSCRIPTION INFO
// =====================================


async function loadSubscriptionInfo() {
  try {
    const idToken = await getIdToken();

    const data = await serverRequest({
      action: "subscriptionInfo",
      idToken
    });

    const number =
      data.paymentNumber ||
      data.vodafoneNumber ||
      data.vodafoneCashNumber ||
      data.phoneNumber ||
      data.number ||
      "لم يتم إعداد الرقم في الخادم";

    const price = data.price || PLUS_PRICE;
    const duration = data.durationDays || PLUS_DAYS;

    const numberElement = $("vodafoneNumber");

    if (numberElement) {
      numberElement.textContent = number;
    }

    const statusElement = $("plusMembershipStatus");

    if (statusElement) {
      statusElement.textContent =
        `Professor Plus: ${price} جنيه / ${duration} يومًا`;
    }

  } catch (error) {
    const numberElement = $("vodafoneNumber");

    if (numberElement) {
      numberElement.textContent = "تعذر تحميل رقم الدفع.";
    }

    showPlusMessage(error.message, true);
  }
}

// =====================================
// 13. CREATE SUBSCRIPTION REQUEST
// =====================================

async function submitPlusRequest() {
  const input = $("transactionRef");
  const button = $("submitPlusRequest");

  const transactionRef = input?.value.trim();

  if (!transactionRef) {
    showPlusMessage("اكتب رقم العملية أولًا.", true);
    return;
  }

  if (transactionRef.length < 4) {
    showPlusMessage("رقم العملية قصير جدًا.", true);
    return;
  }

  button.disabled = true;
  button.textContent = "جارٍ إرسال الطلب...";

  try {
    const idToken = await getIdToken();

    const data = await serverRequest({
      action: "createSubscriptionRequest",
      idToken,
      transactionRef
    });

    showPlusMessage(
      data.message || "تم إرسال طلبك للمراجعة بنجاح."
    );

    if (input) input.value = "";

    await loadMySubscription();

  } catch (error) {
    showPlusMessage(error.message, true);
  } finally {
    button.disabled = false;
    button.textContent = "إرسال طلب الاشتراك";
  }
}

// =====================================
// 14. MY SUBSCRIPTION STATUS
// =====================================

async function loadMySubscription() {
  try {
    const idToken = await getIdToken();

    const data = await serverRequest({
      action: "mySubscriptionRequests",
      idToken
    });

    const statusElement = $("plusMembershipStatus");

    if (statusElement) {
      const membership = data.membership || {};
      const active =
        membership.active === true ||
        data.active === true;

      if (active) {
        const expiry =
          membership.expiresAt ||
          membership.expiry ||
          data.expiresAt ||
          "";

        statusElement.textContent = expiry
          ? `عضويتك Plus مفعّلة حتى ${expiry}`
          : "عضويتك Professor Plus مفعّلة.";
      } else {
        statusElement.textContent =
          "أنت على الخطة المجانية. يمكنك طلب Professor Plus.";
      }
    }

    const requests = data.requests || [];

    if (requests.length) {
      const latest = requests[requests.length - 1];

      const status = latest.status || "pending";

      const labels = {
        pending: "طلبك قيد المراجعة.",
        approved: "تمت الموافقة على طلبك.",
        rejected: "تم رفض الطلب. راجع المسؤول."
      };

      showPlusMessage(
        labels[status] || `حالة الطلب: ${status}`
      );
    }

  } catch (error) {
    showPlusMessage(error.message, true);
  }
}

// =====================================
// 15. ADMIN REQUESTS
// =====================================

async function loadAdminRequests() {
  const container = $("adminRequests");
  const button = $("loadAdminRequests");

  if (!container) return;

  button.disabled = true;
  container.textContent = "جارٍ تحميل الطلبات...";

  try {
    const idToken = await getIdToken();

    const data = await serverRequest({
      action: "adminListRequests",
      idToken
    });

    const requests = data.requests || [];

    container.innerHTML = "";

    if (!requests.length) {
      container.textContent = "لا توجد طلبات حاليًا.";
      return;
    }

    requests.forEach((request) => {
      const card = document.createElement("div");

      card.style.cssText = `
        background:#202541;
        padding:13px;
        margin-top:10px;
        border-radius:12px;
        overflow-wrap:anywhere;
      `;

      const email = document.createElement("div");
      email.textContent = `الحساب: ${request.email || request.userEmail || "غير معروف"}`;

      const reference = document.createElement("div");
      reference.textContent = `رقم العملية: ${request.transactionRef || "غير معروف"}`;

      const status = document.createElement("div");
      status.textContent = `الحالة: ${request.status || "غير معروفة"}`;

      card.append(email, reference, status);

      const requestId =
        request.requestId ||
        request.id ||
        request.key;

      if ((request.status || "pending") === "pending" && requestId) {
        const approve = document.createElement("button");
        approve.textContent = "موافقة وتفعيل";
        approve.style.cssText = `
          padding:9px;margin:8px 5px 0 0;
          background:#168653;color:white;border:0;
          border-radius:8px;cursor:pointer;
        `;

        approve.addEventListener("click", async () => {
          const confirmed = confirm(
            "هل تحققت بنفسك من وصول مبلغ التحويل فعلًا؟"
          );

          if (!confirmed) return;

          await adminDecision("adminApproveRequest", requestId);
        });

        const reject = document.createElement("button");
        reject.textContent = "رفض الطلب";
        reject.style.cssText = `
          padding:9px;margin-top:8px;
          background:#9e3030;color:white;border:0;
          border-radius:8px;cursor:pointer;
        `;

        reject.addEventListener("click", async () => {
          if (!confirm("هل تريد رفض هذا الطلب؟")) return;

          await adminDecision("adminRejectRequest", requestId);
        });

        card.append(approve, reject);
      }

      container.appendChild(card);
    });

  } catch (error) {
    container.textContent = error.message;
  } finally {
    button.disabled = false;
  }
}

async function adminDecision(action, requestId) {
  try {
    const idToken = await getIdToken();

    const data = await serverRequest({
      action,
      idToken,
      requestId
    });

    alert(data.message || "تم تنفيذ الطلب.");

    await loadAdminRequests();

  } catch (error) {
    alert(error.message);
  }
}

// =====================================
// 16. AUTH STATE
// =====================================

onAuthStateChanged(auth, async (user) => {
  currentUser = user;

  if (authGate) {
    authGate.hidden = Boolean(user);
  }

  if (appContent) {
    appContent.hidden = !user;
  }

  if (userEmail) {
    userEmail.textContent = user?.email || "";
  }

  if (user) {
    try {
      await loadMySubscription();
    } catch (error) {
      console.error(error);
    }
  } else {
    closePlusModal();
  }
});

// =====================================
// 17. TOOL SELECTION
// =====================================

document.querySelectorAll(".tool").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tool").forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    currentTool =
      button.dataset.tool ||
      button.textContent.trim() ||
      "Chat";

    if (modeTitle) {
      modeTitle.textContent = currentTool;
    }

    if (promptInput) {
      promptInput.placeholder =
        `اكتب سؤالك في ${currentTool}...`;
    }
  });
});

// =====================================
// 18. SEND MESSAGE
// =====================================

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

  const imageToSend = selectedImage
    ? {
        mimeType: selectedImage.mimeType,
        data: selectedImage.data
      }
    : null;

  const imageForDisplay = imageToSend
    ? `data:${imageToSend.mimeType};base64,${imageToSend.data}`
    : null;

  try {
    const idToken = await getIdToken();

    const payload = {
      message: message || "اشرح محتوى الصورة.",
      tool: currentTool,
      image: imageToSend,
      idToken
    };

    addMessage(
      message || "اشرح الصورة.",
      "user",
      imageForDisplay
    );

    if (promptInput) promptInput.value = "";

    selectedImage = null;

    if (imageObjectUrl) {
      URL.revokeObjectURL(imageObjectUrl);
    }

    imageObjectUrl = null;

    if (previewImage) previewImage.src = "";
    if (imagePreview) imagePreview.hidden = true;

    loadingElement = document.createElement("div");
    loadingElement.className = "message ai";
    loadingElement.textContent = "Professor AI يفكر...";

    messages?.appendChild(loadingElement);

    const data = await serverRequest(payload);

    loadingElement.remove();
    loadingElement = null;

    if (imageToSend && data.imageReceived !== true) {
      throw new Error(
        data.error || "السيرفر لم يؤكد استلام الصورة."
      );
    }

    const answer =
      data.reply ||
      data.response ||
      data.answer ||
      data.text ||
      data.result ||
      "تم استلام الطلب، لكن الخادم لم يُرجع نص الإجابة.";

    addMessage(answer, "ai");

  } catch (error) {
    if (loadingElement) {
      loadingElement.remove();
    }

    if (
      error.code === "FREE_LIMIT_REACHED" ||
      error.data?.code === "FREE_LIMIT_REACHED"
    ) {
      addMessage(
        "لقد استهلكت التحليلات المجانية الثلاث. يمكنك الاشتراك في Professor Plus لمتابعة تحليل الصور.",
        "ai"
      );

      openPlusModal();

    } else {
      console.error("Send error:", error);

      addMessage(
        `تعذر إكمال الطلب: ${error.message}`,
        "ai"
      );
    }

  } finally {
    isSending = false;

    if (sendBtn) {
      sendBtn.disabled = false;
    }
  }
}

// =====================================
// 19. CHAT BUTTONS
// =====================================

sendBtn?.addEventListener("click", sendMessage);

promptInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
});

clearBtn?.addEventListener("click", () => {
  if (messages) {
    messages.innerHTML = "";
  }
});

generateBtn?.addEventListener("click", () => {
  alert("توليد الصور غير مفعّل في الخادم الحالي.");
});

// =====================================
// 20. PLUS BUTTON
// =====================================

// يمكن فتح نافذة الاشتراك من أي زر يحمل هذا المعرّف.
document.addEventListener("click", (event) => {
  const button = event.target.closest(
    "#plusBtn, #subscribeBtn, .plus-button"
  );

  if (button) {
    openPlusModal();
  }
});

// =====================================
// 21. GLOBAL ACCESS
// =====================================

window.openPlusModal = openPlusModal;
window.loadMySubscription = loadMySubscription;

console.log("Tell Professor AI is ready.");
