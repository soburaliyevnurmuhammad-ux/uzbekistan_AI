const form = document.getElementById("chatForm");
const promptInput = document.getElementById("prompt");
const messagesEl = document.getElementById("messages");
const welcomeEl = document.getElementById("welcome");
const sendButton = document.getElementById("sendButton");
const historyEl = document.getElementById("history");
const toastEl = document.getElementById("toast");
const newChatButton = document.getElementById("newChat");
const menuButton = document.getElementById("menuButton");
const sidebar = document.getElementById("sidebar");

let messages = [];
let chats = [];
let busy = false;

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toastEl.classList.remove("show"), 3200);
}

function addMessage(role, text) {
  welcomeEl.style.display = "none";
  const row = document.createElement("div");
  row.className = `message ${role}`;
  const icon = document.createElement("div");
  icon.className = "message-icon";
  icon.textContent = role === "user" ? "S" : "AI";
  const content = document.createElement("div");
  content.className = "message-content";
  content.textContent = text;
  if (role === "user") {
    row.appendChild(content);
    row.appendChild(icon);
  } else {
    row.appendChild(icon);
    row.appendChild(content);
  }
  messagesEl.appendChild(row);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  row.scrollIntoView({ behavior: "smooth", block: "end" });
  return content;
}

function renderHistory() {
  historyEl.innerHTML = "";
  if (!chats.length) {
    historyEl.innerHTML = '<div class="empty-history">Hozircha suhbatlar yo‘q</div>';
    return;
  }
  chats.forEach((chat, index) => {
    const button = document.createElement("button");
    button.className = "history-item";
    button.textContent = chat.title;
    button.title = chat.title;
    button.addEventListener("click", () => {
      messages = chat.messages.slice();
      messagesEl.innerHTML = "";
      welcomeEl.style.display = messages.length ? "none" : "flex";
      messages.forEach((message) => addMessage(message.role, message.text));
      sidebar.classList.remove("open");
    });
    historyEl.appendChild(button);
  });
}

function saveCurrentChat() {
  if (!messages.length) return;
  const title = (messages.find((m) => m.role === "user")?.text || "Yangi suhbat").slice(0, 34);
  chats.unshift({ title, messages: messages.slice() });
  chats = chats.slice(0, 12);
  renderHistory();
}

async function sendMessage(text) {
  const cleanText = text.trim();
  if (!cleanText || busy) return;
  busy = true;
  sendButton.disabled = true;
  promptInput.value = "";
  promptInput.style.height = "auto";

  messages.push({ role: "user", text: cleanText });
  addMessage("user", cleanText);
  const loading = addMessage("assistant", "Javob tayyorlanmoqda…");
  loading.classList.add("typing");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Noma’lum xatolik yuz berdi.");
    loading.classList.remove("typing");
    loading.textContent = data.answer;
    messages.push({ role: "assistant", text: data.answer });
    saveCurrentChat();
  } catch (error) {
    loading.classList.remove("typing");
    loading.textContent = `Xatolik: ${error.message}`;
    toast(error.message);
  } finally {
    busy = false;
    sendButton.disabled = false;
    promptInput.focus();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(promptInput.value);
});

promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});
promptInput.addEventListener("input", () => {
  promptInput.style.height = "auto";
  promptInput.style.height = `${Math.min(promptInput.scrollHeight, 150)}px`;
});

document.querySelectorAll(".suggestion").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt || ""));
});

newChatButton.addEventListener("click", () => {
  if (messages.length) saveCurrentChat();
  messages = [];
  messagesEl.innerHTML = "";
  welcomeEl.style.display = "flex";
  sidebar.classList.remove("open");
  promptInput.focus();
});
menuButton.addEventListener("click", () => sidebar.classList.toggle("open"));

fetch("/api/status")
  .then((response) => response.json())
  .then((data) => {
    if (!data.configured) toast("Boshlash uchun .env fayliga Gemini API kalitini kiriting.");
  })
  .catch(() => toast("Server bilan aloqa yo‘q. npm start buyrug‘ini tekshiring."));
