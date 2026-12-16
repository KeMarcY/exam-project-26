const snippetStates = new WeakMap();

document.addEventListener("click", (e) => {
    const summary = e.target.closest(".snippets-container summary");
    if (!summary) return;

    const details = summary.parentElement;
    if (!details || details.tagName !== "DETAILS") return;

    e.preventDefault();
    details.style.overflow = "hidden";

    let state = snippetStates.get(details);
    if (!state) {
        state = { animation: null, isClosing: false, isExpanding: false };
        snippetStates.set(details, state);
    }

    if (state.isClosing || !details.open) {
        expand(details, state);
    } else if (state.isExpanding || details.open) {
        shrink(details, state);
    }
});

function shrink(details, state) {
    state.isClosing = true;
    state.isExpanding = false;
    details.classList.add("is-closing");

    const startHeight = `${details.offsetHeight}px`;
    details.open = false;
    const endHeight = `${details.offsetHeight}px`;
    details.open = true;

    if (state.animation) state.animation.cancel();

    state.animation = details.animate(
        { height: [startHeight, endHeight] },
        { duration: 300, easing: "ease-out" }
    );

    state.animation.onfinish = () => finish(details, state, false);
    state.animation.oncancel = () => { state.isClosing = false; };
}

function expand(details, state) {
    state.isExpanding = true;
    state.isClosing = false;
    details.classList.remove("is-closing");

    const startHeight = `${details.offsetHeight}px`;
    details.open = true;
    const endHeight = `${details.offsetHeight}px`;

    if (state.animation) state.animation.cancel();

    state.animation = details.animate(
        { height: [startHeight, endHeight] },
        { duration: 300, easing: "ease-out" }
    );

    state.animation.onfinish = () => finish(details, state, true);
    state.animation.oncancel = () => { state.isExpanding = false; };
}

function finish(details, state, open) {
    details.open = open;
    details.classList.remove("is-closing");
    state.animation = null;
    state.isClosing = false;
    state.isExpanding = false;
    details.style.height = "";
    details.style.overflow = "";
}
