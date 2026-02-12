document.addEventListener("DOMContentLoaded", () => {

    const toggleBtn = document.getElementById("account-toggle");
    const dropdown = document.querySelector(".account-dropdown");

    const usernameEl = document.getElementById("account-username");
    const emailEl = document.getElementById("account-email");
    const completedCountEl = document.getElementById("completed-count");
    const ongoingCountEl = document.getElementById("ongoing-count");
    const initialEl = document.getElementById("account-initial");

    const currentUser = localStorage.getItem("currentUser");
    if (!currentUser) return;

    // ==============================
    // Load user details
    // ==============================

    const usersRaw = localStorage.getItem("users");

    if (usersRaw) {
        const users = JSON.parse(usersRaw);
        const user = users.find(u => u.username === currentUser);

        if (user) {
            usernameEl.textContent = user.username;
            emailEl.textContent = user.email;

            if (initialEl) {
                initialEl.textContent =
                    user.username.charAt(0).toUpperCase();
            }
        }
    }

    // ==============================
    // Function to update counts
    // ==============================

    function updateAccountStats() {

        const listsRaw = localStorage.getItem(`customTodoLists_${currentUser}`);

        if (!listsRaw) {
            completedCountEl.textContent = 0;
            ongoingCountEl.textContent = 0;
            return;
        }

        const lists = JSON.parse(listsRaw);

        const completedLists = lists.filter(list =>
            list.tasks &&
            list.tasks.length > 0 &&
            list.tasks.every(task => task.completed)
        );

        const ongoingLists = lists.filter(list =>
            !(
                list.tasks &&
                list.tasks.length > 0 &&
                list.tasks.every(task => task.completed)
            )
        );

        completedCountEl.textContent = completedLists.length;
        ongoingCountEl.textContent = ongoingLists.length;
    }

    // Run once on load
    updateAccountStats();

    // Update automatically when lists change
    window.addEventListener("customListsUpdated", updateAccountStats);

    // ==============================
    // Toggle dropdown
    // ==============================

    if (toggleBtn && dropdown) {
        toggleBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.classList.toggle("open");
        });

        document.addEventListener("click", (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("open");
            }
        });
    }

});

document.addEventListener("DOMContentLoaded", () => {
    const signOutBtn = document.getElementById("signout-btn");

    if (signOutBtn) {
        signOutBtn.addEventListener("click", (e) => {
            e.preventDefault();

            // Remove logged in user
            localStorage.removeItem("currentUser");

            // Redirect to landing page
            window.location.href = "../index.html";
        });
    }
});

