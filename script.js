"use strict";
const sessionsTemplate = document.querySelector("#session-template");
const messageTemplate = document.querySelector("#message-template");
const planTemplate = document.querySelector("#plan-template");
const signalTemplate = document.querySelector("#signal-template");
const sessionList = document.querySelector("#session-list");
const messageList = document.querySelector("#message-list");
const planList = document.querySelector("#plan-list");
const signalList = document.querySelector("#signal-list");
const terminalOutput = document.querySelector("#terminal-output");
const activeSessionTitle = document.querySelector("#active-session-title");
const activeSessionSummary = document.querySelector("#active-session-summary");
const lastAction = document.querySelector("#last-action");
const lastActionTime = document.querySelector("#last-action-time");
const composerForm = document.querySelector("#composer-form");
const promptInput = document.querySelector("#prompt-input");
const sendButton = document.querySelector("#send-button");
const composerCount = document.querySelector("#composer-count");
const newSessionButton = document.querySelector("#new-session-button");
const quickActions = Array.from(document.querySelectorAll(".quick-action"));
const state = {
    activeSessionId: "shipping-command-palette",
    sessions: [
        {
            id: "shipping-command-palette",
            title: "Shipping the command palette",
            description: "Audit the repo, redesign the interaction model, and keep the run notes readable.",
            branch: "codex/ui-shell",
            updated: "2m ago",
            status: "in progress"
        },
        {
            id: "fixing-ci",
            title: "Fixing the CI snapshot failure",
            description: "Checking flaky visual assertions and aligning the golden files with the latest spacing rules.",
            branch: "codex/ci-snapshots",
            updated: "18m ago",
            status: "needs review"
        },
        {
            id: "triaging-pr-feedback",
            title: "Triaging PR feedback",
            description: "Grouping review comments into behavior changes, cleanup, and tests before implementation.",
            branch: "feature/review-pass",
            updated: "41m ago",
            status: "ready"
        },
        {
            id: "mobile-layout-pass",
            title: "Mobile layout pass",
            description: "Keeping the inspector useful without overwhelming the main conversation view on narrow screens.",
            branch: "codex/mobile-ui",
            updated: "1h ago",
            status: "queued"
        }
    ],
    messages: [
        {
            id: crypto.randomUUID(),
            role: "assistant",
            body: "I inspected the workspace first so I could shape the UI around the existing project instead of starting from scratch.",
            time: "09:41"
        },
        {
            id: crypto.randomUUID(),
            role: "assistant",
            body: "The current app is a social feed, so I’m replacing the structure with a Codex-style shell: sessions on the left, live run log in the center, and execution context on the right.",
            time: "09:42"
        },
        {
            id: crypto.randomUUID(),
            role: "user",
            body: "Please create me a UI similar to Codex, in the Typescript programming language.",
            time: "09:43"
        }
    ],
    plan: [
        {
            id: crypto.randomUUID(),
            status: "done",
            title: "Inspect the existing static frontend",
            label: "Completed"
        },
        {
            id: crypto.randomUUID(),
            status: "active",
            title: "Rebuild the layout into a Codex-style workspace",
            label: "In progress"
        },
        {
            id: crypto.randomUUID(),
            status: "pending",
            title: "Compile the TypeScript source back to browser JavaScript",
            label: "Queued"
        }
    ],
    signals: [
        {
            id: crypto.randomUUID(),
            label: "Workspace",
            value: "/Users/funky/Documents/New project",
            detail: "Static HTML, CSS, and browser script files detected."
        },
        {
            id: crypto.randomUUID(),
            label: "Environment",
            value: "TypeScript 5.9.2",
            detail: "Compiler available locally, so the UI can ship with a real TS source file."
        },
        {
            id: crypto.randomUUID(),
            label: "Interaction Model",
            value: "Prompt -> run notes -> execution context",
            detail: "The new shell mirrors how Codex feels without copying exact product chrome."
        }
    ],
    terminalLines: [
        "$ rg --files",
        "index.html",
        "styles.css",
        "script.js",
        "",
        "$ tsc --version",
        "Version 5.9.2",
        "",
        "$ editing workspace...",
        "Replacing social-feed layout with Codex-style shell"
    ]
};
const MAX_PROMPT_LENGTH = 320;
function currentTime() {
    return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
    }).format(new Date());
}
function setLastAction(text) {
    lastAction.textContent = text;
    lastActionTime.textContent = "Just now";
}
function renderSessions() {
    sessionList.replaceChildren();
    state.sessions.forEach((session) => {
        const fragment = sessionsTemplate.content.cloneNode(true);
        const button = fragment.querySelector(".session-card");
        const title = fragment.querySelector(".session-title");
        const status = fragment.querySelector(".session-status");
        const description = fragment.querySelector(".session-description");
        const branch = fragment.querySelector(".session-branch");
        const updated = fragment.querySelector(".session-updated");
        if (!button || !title || !status || !description || !branch || !updated) {
            return;
        }
        title.textContent = session.title;
        status.textContent = session.status;
        description.textContent = session.description;
        branch.textContent = session.branch;
        updated.textContent = session.updated;
        button.classList.toggle("active", session.id === state.activeSessionId);
        button.addEventListener("click", () => activateSession(session.id));
        sessionList.appendChild(fragment);
    });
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
        role.textContent = message.role === "assistant" ? "Codex" : "User";
        time.textContent = message.time;
        body.textContent = message.body;
        messageList.appendChild(fragment);
    });
}
function renderPlan() {
    planList.replaceChildren();
    state.plan.forEach((item) => {
        const fragment = planTemplate.content.cloneNode(true);
        const card = fragment.querySelector(".plan-item");
        const status = fragment.querySelector(".plan-status");
        const title = fragment.querySelector(".plan-title");
        if (!card || !status || !title) {
            return;
        }
        card.classList.add(item.status);
        status.textContent = item.label;
        title.textContent = item.title;
        planList.appendChild(fragment);
    });
}
function renderSignals() {
    signalList.replaceChildren();
    state.signals.forEach((signal) => {
        const fragment = signalTemplate.content.cloneNode(true);
        const label = fragment.querySelector(".signal-label");
        const value = fragment.querySelector(".signal-value");
        const detail = fragment.querySelector(".signal-detail");
        if (!label || !value || !detail) {
            return;
        }
        label.textContent = signal.label;
        value.textContent = signal.value;
        detail.textContent = signal.detail;
        signalList.appendChild(fragment);
    });
}
function renderTerminal() {
    terminalOutput.textContent = state.terminalLines.join("\n");
}
function renderComposerState() {
    const count = promptInput.value.length;
    composerCount.textContent = `${count} / ${MAX_PROMPT_LENGTH}`;
    sendButton.disabled = !promptInput.value.trim();
    sendButton.style.opacity = sendButton.disabled ? "0.65" : "1";
}
function activateSession(sessionId) {
    const session = state.sessions.find((entry) => entry.id === sessionId);
    if (!session) {
        return;
    }
    state.activeSessionId = session.id;
    activeSessionTitle.textContent = session.title;
    activeSessionSummary.textContent = session.description;
    setLastAction(`Switched to ${session.title}`);
    state.terminalLines = [
        "$ open session",
        `session=${session.title}`,
        `branch=${session.branch}`,
        "",
        "$ context restored",
        session.description
    ];
    renderSessions();
    renderTerminal();
}
function updatePlanForPrompt(prompt) {
    state.plan = [
        {
            id: crypto.randomUUID(),
            status: "done",
            title: "Capture the latest user request",
            label: "Completed"
        },
        {
            id: crypto.randomUUID(),
            status: "active",
            title: truncate(prompt, 54),
            label: "Working"
        },
        {
            id: crypto.randomUUID(),
            status: "pending",
            title: "Verify the updated UI and keep the inspector in sync",
            label: "Queued"
        }
    ];
    renderPlan();
}
function updateSignalsForPrompt(prompt) {
    state.signals = [
        {
            id: crypto.randomUUID(),
            label: "User Intent",
            value: truncate(prompt, 48),
            detail: "The active prompt is now steering the next run."
        },
        {
            id: crypto.randomUUID(),
            label: "Execution Style",
            value: "Fast feedback, visible context",
            detail: "The UI keeps plan state and terminal notes readable during iteration."
        },
        {
            id: crypto.randomUUID(),
            label: "Output Shape",
            value: "TypeScript-first browser UI",
            detail: "Edits live in a TS source file and compile down to the shipped script."
        }
    ];
    renderSignals();
}
function buildAssistantReply(prompt) {
    const lowered = prompt.toLowerCase();
    if (lowered.includes("mobile")) {
        return "I’d preserve the conversation column as the primary surface on small screens, then stack the inspector panels below it so the workspace still feels capable without becoming cramped.";
    }
    if (lowered.includes("diff") || lowered.includes("pull request")) {
        return "I’d summarize the UI changes around layout, interaction flow, and TypeScript conversion first, then call out any follow-up polish before opening a PR.";
    }
    if (lowered.includes("sidebar")) {
        return "I’d split the sidebar into reusable groups with a compact mode, keeping sessions readable while giving the shell a more scalable navigation model.";
    }
    return "I’d inspect the relevant files first, then make the smallest clean set of edits that keeps the UI cohesive and the TypeScript source easy to extend.";
}
function truncate(value, maxLength) {
    if (value.length <= maxLength) {
        return value;
    }
    return `${value.slice(0, maxLength - 1)}…`;
}
function submitPrompt(prompt) {
    const trimmed = prompt.trim();
    if (!trimmed) {
        return;
    }
    state.messages.push({
        id: crypto.randomUUID(),
        role: "user",
        body: trimmed,
        time: currentTime()
    });
    const reply = buildAssistantReply(trimmed);
    state.messages.push({
        id: crypto.randomUUID(),
        role: "assistant",
        body: reply,
        time: currentTime()
    });
    updatePlanForPrompt(trimmed);
    updateSignalsForPrompt(trimmed);
    state.terminalLines = [
        "$ prompt received",
        trimmed,
        "",
        "$ planning",
        "1. gather context",
        "2. edit relevant files",
        "3. verify the result",
        "",
        "$ assistant note",
        reply
    ];
    setLastAction(`Processed: ${truncate(trimmed, 34)}`);
    renderMessages();
    renderTerminal();
    promptInput.value = "";
    renderComposerState();
    messageList.scrollTop = messageList.scrollHeight;
}
function createSession() {
    const createdAt = currentTime();
    const newSession = {
        id: crypto.randomUUID(),
        title: "Untitled implementation thread",
        description: "Fresh workspace ready for a new request, with the same Codex-style structure intact.",
        branch: "codex/new-thread",
        updated: "just now",
        status: "new"
    };
    state.sessions.unshift(newSession);
    state.activeSessionId = newSession.id;
    activeSessionTitle.textContent = newSession.title;
    activeSessionSummary.textContent = newSession.description;
    state.messages = [
        {
            id: crypto.randomUUID(),
            role: "assistant",
            body: "New session created. Describe the change you want, and I’ll treat this panel like a live run log.",
            time: createdAt
        }
    ];
    state.plan = [
        {
            id: crypto.randomUUID(),
            status: "active",
            title: "Wait for the next request",
            label: "Ready"
        },
        {
            id: crypto.randomUUID(),
            status: "pending",
            title: "Inspect local context before editing",
            label: "Queued"
        },
        {
            id: crypto.randomUUID(),
            status: "pending",
            title: "Implement and verify the requested change",
            label: "Queued"
        }
    ];
    state.signals = [
        {
            id: crypto.randomUUID(),
            label: "Session",
            value: "Fresh thread",
            detail: "No prompt submitted yet."
        },
        {
            id: crypto.randomUUID(),
            label: "Prompt State",
            value: "Waiting for input",
            detail: "Use the composer to simulate a Codex workflow."
        },
        {
            id: crypto.randomUUID(),
            label: "Branch",
            value: newSession.branch,
            detail: "A placeholder branch keeps the UI feeling tool-oriented."
        }
    ];
    state.terminalLines = [
        "$ create session",
        `title=${newSession.title}`,
        "",
        "$ status",
        "Awaiting prompt..."
    ];
    setLastAction("Created a new session");
    renderAll();
}
function renderAll() {
    renderSessions();
    renderMessages();
    renderPlan();
    renderSignals();
    renderTerminal();
    renderComposerState();
}
composerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitPrompt(promptInput.value);
});
promptInput.addEventListener("input", () => {
    if (promptInput.value.length > MAX_PROMPT_LENGTH) {
        promptInput.value = promptInput.value.slice(0, MAX_PROMPT_LENGTH);
    }
    renderComposerState();
});
promptInput.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        submitPrompt(promptInput.value);
    }
});
newSessionButton.addEventListener("click", createSession);
quickActions.forEach((button) => {
    button.addEventListener("click", () => {
        const prompt = button.dataset.prompt ?? "";
        promptInput.value = prompt;
        renderComposerState();
        submitPrompt(prompt);
    });
});
renderAll();
