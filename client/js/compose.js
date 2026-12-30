const newEmailButton = document.getElementById("NewEmail");
const composeWindow = document.getElementById("composeWindow");
const closeComposeButton = document.getElementById("closeCompose");
const discardComposeButton = document.getElementById("discardCompose");
const composeRecipient = document.getElementById("composeRecipient");
const composeForm = document.getElementById("composeForm");

function closeComposeWindow() {
    composeWindow.hidden = true;
    newEmailButton.setAttribute("aria-expanded", "false");
    newEmailButton.focus();
}

newEmailButton.addEventListener("click", () => {
    composeWindow.hidden = false;
    newEmailButton.setAttribute("aria-expanded", "true");
    composeRecipient.focus();
});

closeComposeButton.addEventListener("click", closeComposeWindow);
discardComposeButton.addEventListener("click", () => {
    composeForm.reset();
    closeComposeWindow();
});

composeForm.addEventListener("submit", (event) => {
    event.preventDefault();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !composeWindow.hidden) {
        closeComposeWindow();
    }
});
