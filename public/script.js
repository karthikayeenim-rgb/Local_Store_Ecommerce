// Display products from MySQL database
async function loadProducts() {
    const container = document.getElementById("productsList");

    if (!container) return;

    try {
        const response = await fetch("/api/products");
        const products = await response.json();

        container.innerHTML = "";

        products.forEach(product => {
            const card = document.createElement("div");
            card.className = "product-card";

            card.innerHTML = `
                <h2>🛍️</h2>
                <h3>${product.name}</h3>
                <p>${product.description || ""}</p>
                <p><strong>Price: ₹${product.price}</strong></p>
                <p>Available: ${product.stock}</p>
                <button onclick="addToCart(${product.id})">
                    Add to Cart
                </button>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        container.innerHTML = "<p>Unable to load products.</p>";
        console.error(error);
    }
}

// Add product to cart
function addToCart(id) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    const existingProduct = cart.find(item => item.id === id);

    if (existingProduct) {
        existingProduct.quantity++;
    } else {
        cart.push({
            id: id,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    alert("Product added to cart!");
}

// Load products when page opens
document.addEventListener("DOMContentLoaded", loadProducts);