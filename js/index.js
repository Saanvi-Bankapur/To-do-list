document.addEventListener("DOMContentLoaded", () => {

    const getStartedBtn = document.getElementById("get-started-btn");
    const signInBtn = document.getElementById("signin-btn");

    if (getStartedBtn) {
        getStartedBtn.addEventListener("click", () => {
        window.location.href = "html/sign_up_page.html";
        });
    }

    if (signInBtn) {
        signInBtn.addEventListener("click", () => {
            window.location.href = "html/signin_page.html";
        });
    }

});
