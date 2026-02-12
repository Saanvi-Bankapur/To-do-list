const nameEl = document.getElementById("username-display");
const selectedListsContainer = document.getElementById("selected-lists-container");

const CUSTOM_LIST_STORAGE_KEY = "customTodoLists";
const VISIBLE_LISTS_KEY = "homeVisibleListIds";

/* ================= USERNAME ================= */

const currentUser = localStorage.getItem("currentUser");
if (nameEl && currentUser) {
    nameEl.textContent = currentUser;
}

/* ================= STORAGE ================= */
function getStorageKey() {
    const currentUser = localStorage.getItem("currentUser");
    return `customTodoLists_${currentUser}`;
}
function loadCustomLists() {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}
function saveCustomLists(lists) {
    localStorage.setItem(getStorageKey(), JSON.stringify(lists));
    window.dispatchEvent(new Event("customListsUpdated"));
}


function loadVisibleListIds() {
    try {
        const raw = localStorage.getItem(VISIBLE_LISTS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

/* ================= CONFETTI ================= */

function triggerConfetti() {
    for (let i = 0; i < 25; i++) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = Math.random() * 100 + "vw";
        piece.style.backgroundColor = ["#6fb19b", "#f2d17a", "#e98181", "#8cb8ff"][i % 4];
        piece.style.animationDuration = 1 + Math.random() + "s";
        document.body.appendChild(piece);
        setTimeout(() => piece.remove(), 2000);
    }
}

/* ================= RENDER LISTS ================= */

function renderSelectedLists() {
    if (!selectedListsContainer) return;

    const allLists = loadCustomLists();
    const visibleIds = loadVisibleListIds();
    const visibleLists = allLists.filter(list => visibleIds.includes(list.id));

    if (visibleLists.length === 0) {
        selectedListsContainer.innerHTML =
            `<p class="empty-state">Select a list from the dropdown to display it here.</p>`;
        return;
    }

    selectedListsContainer.innerHTML = visibleLists.map(list => {

        const tasksHtml = list.tasks.map(task => `
            <div class="todo-item" data-task-id="${task.id}">
                <input type="checkbox" id="${task.id}" ${task.completed ? "checked" : ""}>
                <label>${task.text}</label>
                <div class="todo-actions">
                    <button type="button" class="todo-btn edit-btn">Edit</button>
                    <button type="button" class="todo-btn delete-btn">Delete</button>
                </div>
            </div>
        `).join("");

        return `
            <article class="todo custom-todo" data-list-id="${list.id}">
                <div class="todo-header">
                    <h2 class="todo-title">${list.title}</h2>
                    <div class="todo-progress">
                        <div class="progress">
                            <div class="progress-bar"></div>
                        </div>
                        <span class="progress-label">0%</span>
                    </div>
                    
                </div>

                <div class="todo-complete-banner"></div>

                <div class="todo-items">
                    ${tasksHtml}
                </div>

                <div class="todo-add">
                    <input type="text" class="new-task-input" placeholder="Add a new task">
                    <button type="button" class="todo-btn add-task-btn">Add Task</button>
                </div>
                <div class="todo-remove">
                    <button type="button" class="todo-btn remove-list-btn">
                        Remove List
                    </button>
                </div>

            </article>
        `;
    }).join("");

    attachListEvents();
}

/* ================= LIST EVENTS ================= */
function attachListEvents() {

    document.querySelectorAll(".custom-todo").forEach(card => {

        const listId = card.dataset.listId;
        const allLists = loadCustomLists();
        const list = allLists.find(l => l.id === listId);
        if (!list) return;

        const taskContainer = card.querySelector(".todo-items");
        const progressBar = card.querySelector(".progress-bar");
        const progressLabel = card.querySelector(".progress-label");
        const banner = card.querySelector(".todo-complete-banner");
        const addBtn = card.querySelector(".add-task-btn");
        const input = card.querySelector(".new-task-input");
        const removeBtn = card.querySelector(".remove-list-btn");

        // ===== REMOVE LIST =====
        if (removeBtn) {
            removeBtn.addEventListener("click", () => {
                let visibleIds = loadVisibleListIds();
                visibleIds = visibleIds.filter(id => id !== listId);
                localStorage.setItem(VISIBLE_LISTS_KEY, JSON.stringify(visibleIds));
                renderSelectedLists();
            });
        }

        // ===== UPDATE PROGRESS =====
        function updateProgress(triggerConfettiFlag = false) {
            const checkboxes = taskContainer.querySelectorAll("input[type='checkbox']");
            const total = checkboxes.length;
            const checked = Array.from(checkboxes).filter(cb => cb.checked).length;

            const percent = total === 0 ? 0 : Math.round((checked / total) * 100);
            const isComplete = total > 0 && checked === total;

            progressBar.style.width = percent + "%";
            progressLabel.textContent = isComplete ? "Completed" : percent + "%";

            if (isComplete) {
                banner.textContent = "Completed! Great job! 🎉";
                banner.classList.add("visible");

                if (triggerConfettiFlag) {
                    triggerConfetti(); // ✅ Only triggers on user action
                }

            } else {
                banner.classList.remove("visible");
                banner.textContent = "";
            }
        }

        // ===== DELETE / EDIT TASK =====
        taskContainer.addEventListener("click", e => {
            const item = e.target.closest(".todo-item");
            if (!item) return;
            const taskId = item.dataset.taskId;

            if (e.target.classList.contains("delete-btn")) {
                list.tasks = list.tasks.filter(t => t.id !== taskId);
                saveCustomLists(allLists);
                renderSelectedLists();
                return;
            }

            if (e.target.classList.contains("edit-btn")) {
                const label = item.querySelector("label");
                label.setAttribute("contenteditable", "true");
                label.focus();

                label.addEventListener("blur", () => {
                    const newText = label.textContent.trim() || "Untitled task";
                    const task = list.tasks.find(t => t.id === taskId);
                    if (task) task.text = newText;
                    saveCustomLists(allLists);
                    renderSelectedLists();
                }, { once: true });
            }
        });

        // ===== ADD TASK =====
        addBtn.addEventListener("click", () => {
            const text = input.value.trim();
            if (!text) return;

            list.tasks.push({
                id: "task-" + Date.now(),
                text,
                completed: false
            });

            saveCustomLists(allLists);
            renderSelectedLists();
        });

        input.addEventListener("keydown", e => {
            if (e.key === "Enter") addBtn.click();
        });

        // ===== INITIAL PROGRESS =====
        // Do NOT trigger confetti on initial render
        updateProgress(false);

        // ===== CHECKBOX CHANGE =====
        taskContainer.addEventListener("change", e => {
            if (!e.target.matches("input[type='checkbox']")) return;

            const checkbox = e.target;
            const taskItem = checkbox.closest(".todo-item");
            if (!taskItem) return;

            const taskId = taskItem.dataset.taskId;
            const task = list.tasks.find(t => t.id === taskId);
            if (!task) return;

            const wasComplete = list.tasks.every(t => t.completed);
            task.completed = checkbox.checked;
            saveCustomLists(allLists);

            // Trigger confetti only if the list just became complete
            const nowComplete = list.tasks.every(t => t.completed);
            updateProgress(nowComplete && !wasComplete);
        });

    });
}


/* ================= INIT ================= */

renderSelectedLists();

window.addEventListener("addListToHome", () => {
    renderSelectedLists();
});

