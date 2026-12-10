
// =================================
// FARMCONNECT PRODUCT DATABASE
// =================================

// Sample products for our demonstration

const sampleProducts = [
    {
        id: 1,
        name: "Fresh Tomatoes",
        category: "Vegetables",
        price: 80,
        quantity: 50,
        farmer: "Ram Thapa",
        location: "Kathmandu",
        phone: "9800000001",
        image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600"
    },

    {
        id: 2,
        name: "Fresh Potatoes",
        category: "Vegetables",
        price: 45,
        quantity: 100,
        farmer: "Hari Sharma",
        location: "Bhaktapur",
        phone: "9800000002",
        image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600"
    },

    {
        id: 3,
        name: "Fresh Apples",
        category: "Fruits",
        price: 180,
        quantity: 30,
        farmer: "Sita Gurung",
        location: "Mustang",
        phone: "9800000003",
        image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600"
    },

    {
        id: 4,
        name: "Fresh Cauliflower",
        category: "Vegetables",
        price: 60,
        quantity: 40,
        farmer: "Bikash Rai",
        location: "Lalitpur",
        phone: "9800000004",
        image: "https://images.unsplash.com/photo-1568584711271-6c929fb49a98?w=600"
    },

    {
        id: 5,
        name: "Fresh Rice",
        category: "Grains",
        price: 90,
        quantity: 200,
        farmer: "Mohan Karki",
        location: "Chitwan",
        phone: "9800000005",
        image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600"
    },

    {
        id: 6,
        name: "Fresh Milk",
        category: "Dairy",
        price: 100,
        quantity: 25,
        farmer: "Anita Tamang",
        location: "Kavre",
        phone: "9800000006",
        image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600"
    }
];

const productsKey = "farmConnectProducts";

function saveProducts() {
    localStorage.setItem(
        productsKey,
        JSON.stringify(products)
    );
}

function loadProducts() {
    try {
        const saved = localStorage.getItem(productsKey);

        if (saved !== null) {
            const parsed = JSON.parse(saved);

            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (error) {
        console.error("Could not load products:", error);
    }

    return [...sampleProducts];
}

let products = loadProducts();

saveProducts();


// =================================
// DISPLAY PRODUCTS
// =================================

const productList = document.getElementById("productList");

function displayProducts(productArray) {

    productList.innerHTML = "";

    const emptyMessage =
        document.getElementById("emptyMessage");

    emptyMessage.hidden = productArray.length !== 0;

    productArray.forEach(function(product) {

        const card = document.createElement("article");
        card.className = "product-card";

        // Build product card safely using textContent

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";

        image.onerror = function() {
            this.src = "https://placehold.co/600x400?text=FarmConnect";
        };

        const info = document.createElement("div");
        info.className = "product-info";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = "Rs. " + product.price + " / kg";

        const quantity = document.createElement("p");
        quantity.className = "stock";
        quantity.textContent =
            "Available: " + product.quantity + " kg";

        const farmer = document.createElement("p");
        farmer.textContent = "Farmer: " + product.farmer;

        const location = document.createElement("p");
        location.textContent = "📍 " + product.location;

        
const contact = document.createElement("a");

contact.className = "contact-button";
contact.textContent = "Contact Farmer";

// WhatsApp contact
if (/^[0-9+ -]{7,20}$/.test(product.phone)) {

    // Remove spaces, + and other symbols
    const phoneNumber = product.phone.replace(/\D/g, "");

    // Nepal country code
    const whatsappNumber =
        phoneNumber.startsWith("977")
            ? phoneNumber
            : "977" + phoneNumber;

    const message =
        "Hello " + product.farmer +
        ", I am interested in your product: " +
        product.name + ".";

    contact.href =
        "https://wa.me/" + whatsappNumber +
        "?text=" + encodeURIComponent(message);

    contact.target = "_blank";
    contact.rel = "noopener noreferrer";

} else {

    contact.href = "#";
    contact.textContent = "Contact unavailable";

}


// CREATE ORDER NOW BUTTON

const orderButton = document.createElement("button");

orderButton.className = "order-button";
orderButton.textContent = "Order Now";

// Check product availability

if (product.quantity <= 0) {
    orderButton.disabled = true;
    orderButton.textContent = "Out of Stock";
}

orderButton.addEventListener("click", function() {

    // Save selected product in browser storage

    localStorage.setItem(
        "selectedProduct",
        JSON.stringify(product)
    );

    // Open customer order page

    window.location.href = "order.html";

});


        info.append
        (
         name,
         category,
         price,
         quantity,
         farmer,
         location,
         contact,
         orderButton
         );

        card.append(image, info);

        productList.appendChild(card);
    });
}

// Display products when the page opens
displayProducts(products);


// =================================
// SEARCH PRODUCTS
// =================================

const searchInput =
    document.getElementById("searchInput");

const categoryFilter =
    document.getElementById("categoryFilter");


function filterProducts() {

    const searchText =
        searchInput.value.toLowerCase().trim();

    const selectedCategory =
        categoryFilter.value;

    const filteredProducts = products.filter(function(product) {

        // Search by product name, farmer or location
        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.farmer.toLowerCase().includes(searchText) ||
            product.location.toLowerCase().includes(searchText);

        // Filter by category
        const matchesCategory =
            selectedCategory === "All" ||
            product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}

searchInput.addEventListener("input", filterProducts);

categoryFilter.addEventListener("change", filterProducts);


// =================================
// CATEGORY BUTTONS
// =================================

const categoryButtons =
    document.querySelectorAll(".category-card");

categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const category = button.dataset.category;

        categoryFilter.value = category;

        filterProducts();

        document.getElementById("products").scrollIntoView({
            behavior: "smooth"
        });
    });

});


// =================================
// FARMER PRODUCT LISTING
// =================================

const farmerForm =
    document.getElementById("farmerForm");

farmerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const farmerName =
        document.getElementById("farmerName").value.trim();

    const productName =
        document.getElementById("productName").value.trim();

    const category =
        document.getElementById("productCategory").value;

    const price =
        Number(document.getElementById("productPrice").value);

    const quantity =
        Number(document.getElementById("productQuantity").value);

    const location =
        document.getElementById("farmerLocation").value.trim();

    const phone =
        document.getElementById("farmerPhone").value.trim();

    const imageInput =
        document.getElementById("productImage").value.trim();

    const message =
        document.getElementById("formMessage");

    // Basic validation

    if (
        !farmerName ||
        !productName ||
        !category ||
        !location ||
        !phone ||
        price <= 0 ||
        quantity <= 0 ||
        !/^[0-9+ -]{7,20}$/.test(phone)
    ) {
        message.textContent =
            "Please enter valid information in all fields.";

        return;
    }

    // Validate image URL if provided

    let image =
        "https://placehold.co/600x400?text=FarmConnect";

    if (imageInput) {
        try {
            const url = new URL(imageInput);

            if (url.protocol !== "https:" &&
                url.protocol !== "http:") {
                throw new Error("Invalid image URL");
            }

            image = url.href;

        } catch (error) {
            message.textContent =
                "Please enter a valid image URL.";

            return;
        }
    }

    // Create new product

    const newProduct = {

        id: Date.now(),

        name: productName,

        category: category,

        price: price,

        quantity: quantity,

        farmer: farmerName,

        location: location,

        phone: phone,

        image: image
    };

    // Add product to product array

    products.push(newProduct);
    saveProducts();

    // Refresh marketplace

    searchInput.value = "";
    categoryFilter.value = "All";

    displayProducts(products);

    // Show success message

    message.textContent =
        "Success! Your product has been listed.";

    // Reset form

    farmerForm.reset();

    // Move to marketplace

    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });

});



