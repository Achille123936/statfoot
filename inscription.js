document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("registration-form");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const formData = {
            nom: document.getElementById("nom").value,
            prenom: document.getElementById("prenom").value,
            email: document.getElementById("email").value,
            motdepasse: document.getElementById("motdepasse").value,
        };

        try {
            // Ou ka voye sa sou yon API si ou gen backend
            console.log("Enskripsyon anvòye:", formData);

            alert("Mèsi pou enskripsyon ou!");
            form.reset();
        } catch (error) {
            console.error("Erè pandan enskripsyon:", error);
            alert("Enskripsyon pa reyalize, tanpri eseye ankò.");
        }
    });
});
