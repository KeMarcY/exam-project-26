
//? Loads information about a sculpture based on the body ID
fetch("json/sculptures.json")
    .then((res) => res.json())
    .then((sculptures) => {
        const art = sculptures.find((item) => item.id === document.body.id);
        if (!art) return;

        document.title = `${art.name} - AAS`;
        document.querySelector(".art-heading").textContent = art.name;

        const mainImg = document.getElementById("art-img");
        mainImg.src = art.images[0];
        mainImg.alt = art.name;

        document.querySelector(".art-gallery-btn").innerHTML = art.images
            .map((src) => `<img class="btn-img" src="${src}" alt="${art.name}">`)
            .join("");

        document.querySelector(".art-table table").innerHTML = `
            <tr><td>Artist</td><td>${art.artist}</td></tr>
            <tr><td>Date</td><td>${art.date}</td></tr>
            <tr><td>Location</td><td><a class="hoverable" href="${art.locationUrl}" target="_blank"><img src="assets/icons/navigation.svg" alt="Location" title="Open in Google Maps">${art.location}</a></td></tr>
        `;

        const snippets = [
            ["About the artist", art.aboutTheArtist],
            ["Inspiration", art.inspiration],
            ["Creation", art.creation],
            ["Placement", art.placement],
            ["Fun fact", art.extra]
        ];

        document.querySelector(".snippets-container").innerHTML = snippets
            .map(([title, text]) => `<details><summary>${title}</summary><p>${text}</p></details>`)
            .join("");
    });
