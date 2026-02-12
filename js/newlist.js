function getStorageKey() {
    const currentUser = localStorage.getItem("currentUser");
    return `customTodoLists_${currentUser}`;
}


const listTitleInput = document.getElementById("list-title-input");
const createListBtn = document.getElementById("create-list-btn");
const listsContainer = document.getElementById("lists-container");

let lists = loadLists();

function loadLists() {
    const raw = localStorage.getItem(getStorageKey());
    if (!raw) return [];
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}


function saveLists() {
    localStorage.setItem(getStorageKey(), JSON.stringify(lists));
    window.dispatchEvent(new Event("customListsUpdated"));
}


function escapeHtml(text) {
    return text
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

function render() {
    if (!listsContainer) {
        return;
    }

    if (lists.length === 0) {
        listsContainer.innerHTML = `<p class="empty-state">No lists yet. Create your first to-do list above.</p>`;
        return;
    }

    const cards = lists
        .map((list) => {
            const tasksHtml = list.tasks
                .map(
                    (task) => `
                    <div class="task-item" data-task-id="${task.id}">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                        <div class="task-actions">
                            <button type="button" class="action-btn edit-task-btn">Edit</button>
                            <button type="button" class="action-btn delete delete-task-btn">Delete</button>
                        </div>
                    </div>
                `
                )
                .join("");

            return `
                <article class="todo-list-card" data-list-id="${list.id}">
                    <div class="list-header">
                        <h3 class="list-title">${escapeHtml(list.title)}</h3>
                        <div class="list-actions">
                            <button type="button" class="action-btn edit-list-btn">Edit List</button>
                            <button type="button" class="action-btn delete delete-list-btn">Delete List</button>
                        </div>
                    </div>
                    <div class="task-add-row">
                        <input type="text" class="task-input" placeholder="Add a task">
                        <button type="button" class="action-btn add-task-btn">Add Task</button>
                    </div>
                    <div class="task-list">${tasksHtml}</div>
                </article>
            `;
        })
        .join("");

    listsContainer.innerHTML = cards;
}

function createList() {
    if (!listTitleInput) {
        return;
    }

    const title = listTitleInput.value.trim();
    if (!title) {
        return;
    }

    lists.push({
        id: `list-${Date.now()}`,
        title,
        tasks: []
    });
    listTitleInput.value = "";
    saveLists();
    render();
}

function findList(listId) {
    return lists.find((list) => list.id === listId);
}

function editTextElement(element, onSave) {
    if (!element) {
        return;
    }
    element.setAttribute("contenteditable", "true");
    element.classList.add("editing");
    element.focus();

    const onBlur = () => {
        const value = element.textContent.trim();
        onSave(value);
        element.removeAttribute("contenteditable");
        element.classList.remove("editing");
        element.removeEventListener("blur", onBlur);
    };

    element.addEventListener("blur", onBlur);
}

if (createListBtn) {
    createListBtn.addEventListener("click", createList);
}

if (listTitleInput) {
    listTitleInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            createList();
        }
    });
}

if (listsContainer) {
    listsContainer.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) {
            return;
        }

        const card = button.closest(".todo-list-card");
        if (!card) {
            return;
        }
        const listId = card.dataset.listId;
        const list = findList(listId);
        if (!list) {
            return;
        }

        if (button.classList.contains("delete-list-btn")) {
            lists = lists.filter((item) => item.id !== listId);
            saveLists();
            render();
            return;
        }

        if (button.classList.contains("edit-list-btn")) {
            const titleEl = card.querySelector(".list-title");
            editTextElement(titleEl, (value) => {
                list.title = value || "Untitled List";
                saveLists();
                render();
            });
            return;
        }

        if (button.classList.contains("add-task-btn")) {
            const input = card.querySelector(".task-input");
            const taskText = input ? input.value.trim() : "";
            if (!taskText) {
                return;
            }
            list.tasks.push({
                id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                text: taskText,
                completed: false
            });
            saveLists();
            render();
            return;
        }

        const taskItem = button.closest(".task-item");
        if (!taskItem) {
            return;
        }
        const taskId = taskItem.dataset.taskId;
        const task = list.tasks.find((item) => item.id === taskId);
        if (!task) {
            return;
        }

        if (button.classList.contains("delete-task-btn")) {
            list.tasks = list.tasks.filter((item) => item.id !== taskId);
            saveLists();
            render();
            return;
        }

        if (button.classList.contains("edit-task-btn")) {
            const textEl = taskItem.querySelector(".task-text");
            editTextElement(textEl, (value) => {
                task.text = value || "Untitled Task";
                saveLists();
                render();
            });
        }
    });

    listsContainer.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") {
            return;
        }

        const input = event.target.closest(".task-input");
        if (!input) {
            return;
        }

        const card = input.closest(".todo-list-card");
        if (!card) {
            return;
        }
        const addButton = card.querySelector(".add-task-btn");
        if (addButton) {
            addButton.click();
        }
    });
}

render();
