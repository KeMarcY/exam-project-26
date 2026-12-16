//? Adds the header to the page
fetch("components/header.html")
    .then((response) => {
        if (!response.ok) {
            throw new Error(`Failed to load header: ${response.status}`);
        }
        return response.text();
    })
    .then((html) => {
        document.body.insertAdjacentHTML("afterbegin", html);
        const path = window.location.pathname;
        const isHome = path === "/" || path.endsWith("/index.html");
        const logoLink = document.querySelector("header a:first-child");
        if (logoLink && !isHome) {
            logoLink.classList.add("header-back");
            logoLink.insertAdjacentHTML(
                "afterbegin",
                '<img class="header-back-arrow" src="/assets/icons/arrow.svg" alt="">'
            );
        }
    })
    .catch((error) => {
        console.error(error);
    });

//? Adds the quiz footer to every art page
if (document.querySelector(".art-container") && document.body.id) {
    fetch("components/quizFoot.html")
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Failed to load quiz footer: ${response.status}`);
            }
            return response.text();
        })
        .then((html) => {
            document.body.insertAdjacentHTML("beforeend", html);
            const quizLink = document.getElementById("quiz-footer-link");
            if (quizLink) {
                quizLink.href = `quiz.html?art=${encodeURIComponent(document.body.id)}`;
            }
        })
        .catch((error) => {
            console.error(error);
        });
}
