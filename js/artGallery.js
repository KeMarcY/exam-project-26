
//? Changes the image on the slideshow
document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-img");
    const artImg = document.getElementById("art-img");
    if (btn && artImg) {
        artImg.src = btn.src;
        artImg.alt = btn.alt;
    }
});
