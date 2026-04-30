document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("searchInput");
    const searchButton = document.getElementById("searchButton");
    const products = document.querySelectorAll(".product-card");
    const kategory = document.querySelector(".categories-nav"); 
    const carousel = document.querySelector(".karusel-konteyner"); 
    
    function searchProducts() {
        const query = searchInput.value.toLowerCase().trim();

        products.forEach(product => {
            const description = product.querySelector(".product-description").textContent.toLowerCase();

            // Agar matn mos bo'lsa — ko'rsatamiz, aks holda yashiramiz
            if (description.includes(query) || query === "") {
                product.style.display = "block";
            } else {
                product.style.display = "none";
            }
        });

        // Karuselni boshqarish
        if (carousel || kategory) {
            if (query === "") {
                carousel.style.display = "block"; 
                kategory.style.display = "block"; 
            } else {
                carousel.style.display = "none";
                kategory.style.display = "none"; 
            }
        }
    }

    searchButton.addEventListener("click", searchProducts);
    searchInput.addEventListener("input", searchProducts);
});
