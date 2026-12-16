
//? Allows the user to click on the card to open the art page instead of just "More Info"
document.querySelectorAll(".card-item").forEach((card) => {
    const moreInfoLink = card.querySelector('.button-container a[href]:not([target="_blank"])');
    if (!moreInfoLink) return;

    card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        window.location.href = moreInfoLink.href;
    });
});
