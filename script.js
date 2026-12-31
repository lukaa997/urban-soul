let currentLanguage = "ka";
let cart = JSON.parse(localStorage.getItem("urbanSoulCart")) || [];
let favorites = JSON.parse(localStorage.getItem("urbanSoulFavorites")) || [];

const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

const cartButton = $("#cartButton");
const cartCount = $("#cartCount");
const cartModal = $("#cartModal");
const cartItems = $("#cartItems");
const cartTotal = $("#cartTotal");

function translate(ka, en) {
    return currentLanguage === "en" ? en : ka;
}

function updateCart() {
    localStorage.setItem("urbanSoulCart", JSON.stringify(cart));

    cartCount.textContent = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    cartItems.innerHTML = "";
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.quantity;

        const element = document.createElement("div");
        element.className = "cart-item";

        element.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <p>${translate("ზომა:", "Size:")} ${item.size}</p>

                <div class="cart-quantity">
                    <button class="quantity-minus"
                            data-index="${index}">−</button>

                    <span>${item.quantity}</span>

                    <button class="quantity-plus"
                            data-index="${index}">+</button>
                </div>

                <p>
                    ${translate("რაოდენობა:", "Quantity:")}
                    ${item.quantity}
                </p>

                <p>${item.price * item.quantity} ₾</p>
            </div>

            <button class="remove-item" data-index="${index}">
                ${translate("წაშლა", "Remove")}
            </button>
        `;

        cartItems.appendChild(element);
    });

    cartTotal.textContent = `${total} ₾`;
}

$$(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
        const product = button.closest(".product-card");

        cart.push({
            name: product.querySelector("h3").textContent.trim(),
            price: Number(
                product.querySelector("strong").textContent
                    .replace("₾", "")
                    .trim()
            ),
            size: product.querySelector(".size-select").value,
            quantity: Number(
                product.querySelector(".quantity-input").value
            )
        });

        updateCart();

        button.textContent = translate(
            "დამატებულია ✓",
            "Added ✓"
        );

        setTimeout(() => {
            button.textContent = translate(
                "კალათაში დამატება",
                "Add to Cart"
            );
        }, 1000);
    });
});

cartItems.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;

    const index = Number(button.dataset.index);

    if (button.classList.contains("quantity-plus")) {
        cart[index].quantity++;
    }

    if (
        button.classList.contains("quantity-minus") &&
        cart[index].quantity > 1
    ) {
        cart[index].quantity--;
    }

    if (button.classList.contains("remove-item")) {
        cart.splice(index, 1);
    }

    updateCart();
});

cartButton.addEventListener("click", () => {
    cartModal.classList.add("active");
});

$("#closeCart").addEventListener("click", () => {
    cartModal.classList.remove("active");
});
/* შეკვეთის ფანჯარა */

const checkoutButton = $("#checkoutButton");
const orderModal = $("#orderModal");
const closeOrder = $("#closeOrder");
const orderForm = $("#orderForm");
const orderMessage = $("#orderMessage");

checkoutButton.addEventListener("click", () => {
    if (cart.length === 0) {
        alert(translate("კალათა ცარიელია.", "Your cart is empty."));
        return;
    }

    orderModal.classList.add("active");
});

closeOrder.addEventListener("click", () => {
    orderModal.classList.remove("active");
});

orderForm.addEventListener("submit", event => {
    event.preventDefault();

    if (cart.length === 0) {
        alert(translate("კალათა ცარიელია.", "Your cart is empty."));
        return;
    }

    const orderData = new FormData(orderForm);

    const orderDetails = cart.map(item => {
        return `${item.name} | ${
            translate("ზომა", "Size")
        }: ${item.size} | ${
            translate("რაოდენობა", "Quantity")
        }: ${item.quantity} | ${
            item.price * item.quantity
        } ₾`;
    }).join("\n");

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    orderData.append("products", orderDetails);
    orderData.append("total", `${total} ₾`);

    fetch(orderForm.action, {
        method: "POST",
        body: orderData,
        headers: {
            Accept: "application/json"
        }
    })
        .then(response => {
            if (!response.ok) {
                throw new Error("Order failed");
            }

            orderMessage.textContent = translate(
                "შეკვეთა წარმატებით გაიგზავნა.",
                "Your order was sent successfully."
            );

            cart = [];
            updateCart();
            orderForm.reset();
        })
        .catch(() => {
            orderMessage.textContent = translate(
                "შეკვეთის გაგზავნა ვერ მოხერხდა.",
                "The order could not be sent."
            );
        });
});

/* ძებნა და კატეგორიები */

const searchInput = $("#searchInput");
const categoryFilter = $("#categoryFilter");

function filterProducts() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;

    $$(".product-card").forEach(card => {
        const matchesText = card.textContent
            .toLowerCase()
            .includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            card.dataset.category === selectedCategory;

        card.classList.toggle(
            "hidden",
            !(matchesText && matchesCategory)
        );
    });
}

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);


/* მობილური მენიუ */

const menuToggle = $("#menuToggle");
const nav = document.querySelector(".nav");

menuToggle.addEventListener("click", () => {
    nav.classList.toggle("active");
});


/* ფავორიტები */

const favoriteButtons = $$(".favorite-button");

favoriteButtons.forEach((button, index) => {
    if (favorites.includes(index)) {
        button.classList.add("active");
        button.textContent = "♥";
    }

    button.addEventListener("click", () => {
        if (favorites.includes(index)) {
            favorites = favorites.filter(item => item !== index);
            button.classList.remove("active");
            button.textContent = "♡";
        } else {
            favorites.push(index);
            button.classList.add("active");
            button.textContent = "♥";
        }

        localStorage.setItem(
            "urbanSoulFavorites",
            JSON.stringify(favorites)
        );
    });
});


/* პროდუქტის დეტალური ფანჯარა */

const productModal = $("#productModal");
const closeProduct = $("#closeProduct");
const modalProductImage = $("#modalProductImage");
const modalProductName = $("#modalProductName");
const modalProductDescription = $("#modalProductDescription");
const modalProductPrice = $("#modalProductPrice");

$$(".product-image img").forEach(image => {
    image.addEventListener("click", () => {
        const product = image.closest(".product-card");

        modalProductImage.src = image.src;
        modalProductName.textContent =
            product.querySelector("h3").textContent.trim();

        modalProductDescription.textContent =
            product.querySelector(".product-info p").textContent.trim();

        modalProductPrice.textContent =
            product.querySelector("strong").textContent;

        productModal.classList.add("active");
    });
});

closeProduct.addEventListener("click", () => {
    productModal.classList.remove("active");
});

productModal.addEventListener("click", event => {
    if (event.target === productModal) {
        productModal.classList.remove("active");
    }
});


/* ქართული და ინგლისური ენა */

const languageButton = $("#languageButton");

languageButton.addEventListener("click", () => {
    currentLanguage = currentLanguage === "ka" ? "en" : "ka";

    $$("[data-ka]").forEach(element => {
        element.textContent = element.dataset[currentLanguage];
    });

    document.querySelectorAll("[data-placeholder-ka]").forEach(input => {
        input.placeholder =
            currentLanguage === "ka"
                ? input.dataset.placeholderKa
                : input.dataset.placeholderEn;
    });

    $$("#categoryFilter option").forEach(option => {
        if (option.dataset[currentLanguage]) {
            option.textContent = option.dataset[currentLanguage];
        }
    });

    $("#cartLabel").textContent =
        translate("კალათა", "Cart");

    languageButton.textContent =
        currentLanguage === "ka" ? "EN" : "ქარ";

    updateCart();
});

/* გვერდის ჩატვირთვისას კალათის ჩვენება */

updateCart();


/* Formspree საკონტაქტო ფორმა */

const contactForm = $("#contactForm");
const contactMessage = $("#contactMessage");

contactForm?.addEventListener("submit", event => {
    event.preventDefault();

    const formData = new FormData(contactForm);

    fetch(contactForm.action, {
        method: "POST",
        body: formData,
        headers: {
            Accept: "application/json"
        }
    })
        .then(response => {
            if (response.ok) {
                contactMessage.textContent = translate(
                    "შეტყობინება წარმატებით გაიგზავნა.",
                    "Your message has been sent successfully."
                );

                contactForm.reset();
            } else {
                throw new Error("Sending failed");
            }
        })
        .catch(() => {
            contactMessage.textContent = translate(
                "შეტყობინების გაგზავნა ვერ მოხერხდა.",
                "The message could not be sent."
            );
        });
});
