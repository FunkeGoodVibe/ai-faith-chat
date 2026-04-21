"use strict";
const messageTemplate = document.querySelector("#message-template");
const messageList = document.querySelector("#message-list");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const sendButton = document.querySelector("#send-button");
const composerCount = document.querySelector("#composer-count");
const newChatButton = document.querySelector("#new-chat-button");
const promptChips = Array.from(document.querySelectorAll(".prompt-chip"));
const replyRules = [
    {
        match: ["stress", "anxious", "overwhelmed"],
        reply: "Take one slow breath and let this be enough for the moment. A simple prayer could be: 'God, hold my mind steady, give me peace, and help me take the next small step.'"
    },
    {
        match: ["hope", "verse", "bible"],
        reply: "A gentle verse for hope is Romans 15:13: 'May the God of hope fill you with all joy and peace as you trust in him.'"
    },
    {
        match: ["grieving", "grief", "friend"],
        reply: "You could say: 'I am so sorry you are carrying this pain. I am here for you, and I am praying that you feel comfort, love, and strength today.'"
    }
];
const initialMessages = [
    {
        id: crypto.randomUUID(),
        role: "assistant",
        body: "Welcome. This simple chat panel is ready to use. Ask a question, request a prayer, or start a gentle conversation.",
        time: "09:00"
    }
];
const state = {
    messages: [...initialMessages]
};
const MAX_LENGTH = 320;
function getCurrentTime() {
    return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
    }).format(new Date());
}
function renderMessages() {
    messageList.replaceChildren();
    state.messages.forEach((message) => {
        const fragment = messageTemplate.content.cloneNode(true);
        const card = fragment.querySelector(".message-card");
        const role = fragment.querySelector(".message-role");
        const time = fragment.querySelector(".message-time");
        const body = fragment.querySelector(".message-body");
        if (!card || !role || !time || !body) {
            return;
        }
        card.classList.add(message.role);
        role.textContent = message.role === "assistant" ? "Faith Chat" : "You";
        time.textContent = message.time;
        body.textContent = message.body;
        messageList.appendChild(fragment);
    });
    messageList.scrollTop = messageList.scrollHeight;
}
function renderComposerState() {
    const count = chatInput.value.length;
    composerCount.textContent = `${count} / ${MAX_LENGTH}`;
    sendButton.disabled = !chatInput.value.trim();
    sendButton.style.opacity = sendButton.disabled ? "0.6" : "1";
}
function buildReply(prompt) {
    const lowered = prompt.toLowerCase();
    const matchedRule = replyRules.find((rule) => rule.match.some((token) => lowered.includes(token)));
    if (matchedRule) {
        return matchedRule.reply;
    }
    return "I’m here with you. If you want, tell me a little more and I can respond with encouragement, a short prayer, or a thoughtful message.";
}
function addMessage(role, body) {
    state.messages.push({
        id: crypto.randomUUID(),
        role,
        body,
        time: getCurrentTime()
    });
}
function submitMessage(messageText) {
    const trimmed = messageText.trim();
    if (!trimmed) {
        return;
    }
    addMessage("user", trimmed);
    addMessage("assistant", buildReply(trimmed));
    renderMessages();
    chatInput.value = "";
    renderComposerState();
}
function resetChat() {
    state.messages = [...initialMessages];
    renderMessages();
    chatInput.value = "";
    renderComposerState();
}
chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitMessage(chatInput.value);
});
chatInput.addEventListener("input", () => {
    if (chatInput.value.length > MAX_LENGTH) {
        chatInput.value = chatInput.value.slice(0, MAX_LENGTH);
    }
    renderComposerState();
});
chatInput.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        submitMessage(chatInput.value);
    }
});
newChatButton.addEventListener("click", resetChat);
promptChips.forEach((button) => {
    button.addEventListener("click", () => {
        const prompt = button.dataset.prompt ?? "";
        chatInput.value = prompt;
        renderComposerState();
        submitMessage(prompt);
    });
});
renderMessages();
renderComposerState();
