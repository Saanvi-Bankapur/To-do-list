// ==========================
// COMPLETED LISTS JS
// ==========================

document.addEventListener("DOMContentLoaded", () => {
    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) {
        window.location.href = "../html/signin_page.html";
        return;
    }

    const container = document.getElementById("completed-lists-container");
    if (!container) return;

    function getStorageKey() {
        return `customTodoLists_${currentUser}`;
    }

    function loadLists() {
        const raw = localStorage.getItem(getStorageKey());
        if (!raw) return [];
        try {
            return JSON.parse(raw);
        } catch {
            return [];
        }
    }

    function isListCompleted(list) {
        return list.tasks && list.tasks.length > 0 && list.tasks.every(t => t.completed === true);
    }

    function renderCompletedLists() {
        const allLists = loadLists();
        const completedLists = allLists.filter(isListCompleted);

        if (completedLists.length === 0) {
            container.innerHTML = `<p class="empty-state">No completed lists yet. Finish a list to see it here.</p>`;
            return;
        }

        container.innerHTML = completedLists.map(list => {
            const tasksHtml = list.tasks.map(task => `
                <div class="completed-task">
                    <input type="checkbox" checked disabled>
                    <span>${task.text}</span>
                </div>
            `).join("");

            return `
                <article class="completed-card">
                    <h2 class="completed-title">${list.title || "Untitled List"}</h2>
                    <div class="completed-tasks">
                        ${tasksHtml}
                    </div>
                </article>
            `;
        }).join("");
    }

    // Initial render
    renderCompletedLists();

    // Re-render if localStorage changes
    window.addEventListener("storage", () => {
        renderCompletedLists();
    });
});
