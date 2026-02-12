document.addEventListener("DOMContentLoaded", () => {

    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;

    const otherToggle = document.getElementById("other-list-toggle");
    const otherMenu = document.getElementById("other-list-menu");

    const ongoingToggle = document.getElementById("ongoing-list-toggle");
    const ongoingMenu = document.getElementById("ongoing-list-menu");

    const VISIBLE_LISTS_KEY = "homeVisibleListIds";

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

    function loadVisibleIds() {
        const raw = localStorage.getItem(VISIBLE_LISTS_KEY);
        return raw ? JSON.parse(raw) : [];
    }

    function saveVisibleIds(ids) {
        localStorage.setItem(VISIBLE_LISTS_KEY, JSON.stringify(ids));
    }

    function isListCompleted(list) {
        return list.tasks &&
               list.tasks.length > 0 &&
               list.tasks.every(task => task.completed);
    }

    function addListToHome(listId) {
    let visibleIds = loadVisibleIds();

    if (!visibleIds.includes(listId)) {
        visibleIds.push(listId);
        saveVisibleIds(visibleIds);
    }

    // If not on home page, redirect
    if (!window.location.pathname.includes("home.html")) {
        window.location.href = "home.html";
    } else {
        // If already on home page, just refresh lists
        window.dispatchEvent(new Event("addListToHome"));
    }
}


    function renderDropdown(menuElement, lists) {
        if (!menuElement) return;

        if (lists.length === 0) {
            menuElement.innerHTML =
                `<li><span class="dropdown-item-disabled">No lists found</span></li>`;
            return;
        }

        menuElement.innerHTML = lists.map(list => `
            <li>
                <button type="button" data-id="${list.id}">
                    ${list.title}
                </button>
            </li>
        `).join("");

        menuElement.querySelectorAll("button").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.id;
                addListToHome(id);
                menuElement.parentElement.classList.remove("open");
            });
        });
    }

    function renderMenus() {
        const allLists = loadLists();

        // 1️⃣ Other List (ALL lists)
        renderDropdown(otherMenu, allLists);

        // 2️⃣ Ongoing List (NOT completed lists)
        const ongoingLists = allLists.filter(list => !isListCompleted(list));
        renderDropdown(ongoingMenu, ongoingLists);
    }

    // Toggle dropdowns
    if (otherToggle) {
        otherToggle.addEventListener("click", () => {
            otherToggle.parentElement.classList.toggle("open");
        });
    }

    if (ongoingToggle) {
        ongoingToggle.addEventListener("click", () => {
            ongoingToggle.parentElement.classList.toggle("open");
        });
    }

    // Close when clicking outside
    document.addEventListener("click", (e) => {
        document.querySelectorAll(".nav-dropdown").forEach(drop => {
            if (!drop.contains(e.target)) {
                drop.classList.remove("open");
            }
        });
    });

    renderMenus();

    // Re-render when lists change
    window.addEventListener("customListsUpdated", renderMenus);
});
