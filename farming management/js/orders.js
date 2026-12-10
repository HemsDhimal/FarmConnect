
// ================================
// FARMCONNECT CUSTOMER ORDER SYSTEM
// ================================

// Get selected product from browser storage

const savedProduct =
    localStorage.getItem("selectedProduct");

const selectedProductBox =
    document.getElementById("selectedProduct");

const orderForm =
    document.getElementById("orderForm");

const confirmation =
    document.getElementById("confirmation");

const orderMessage =
    document.getElementById("orderMessage");


// Check whether a product was selected

let product = null;

try {
    product = savedProduct
        ? JSON.parse(savedProduct)
        : null;
} catch (error) {
    product = null;
}


// Check product information

if (
    !product ||
    !Number.isFinite(Number(product.price)) ||
    !Number.isFinite(Number(product.quantity)) ||
    Number(product.price) <= 0 ||
    Number(product.quantity) <= 0
) {

    selectedProductBox.innerHTML =
        "<h3>No valid product selected.</h3>" +
        "<p>Please return to the marketplace and choose a product.</p>";

    orderForm.hidden = true;

} else {

    // Display selected product

    const productHeading =
        document.createElement("h3");

    productHeading.textContent = product.name;

    const farmerInfo =
        document.createElement("p");

    farmerInfo.textContent =
        "Farmer: " + product.farmer;

    const priceInfo =
        document.createElement("p");

    priceInfo.textContent =
        "Price: Rs. " + product.price + " per kg";

    const stockInfo =
        document.createElement("p");

    stockInfo.textContent =
        "Available: " + product.quantity + " kg";

    // Display product image

const productImage = document.createElement("img");

productImage.src = product.image;
productImage.alt = product.name;
productImage.style.width = "150px";
productImage.style.borderRadius = "10px";

productImage.onerror = function() {
    this.style.display = "none";
};

// Display farmer location

const locationInfo = document.createElement("p");

locationInfo.textContent =
    "📍 Location: " + product.location;

// Display complete product information

selectedProductBox.replaceChildren(
    productImage,
    productHeading,
    farmerInfo,
    locationInfo,
    priceInfo,
    stockInfo
);


    // Get form elements

    const quantityInput =
        document.getElementById("orderQuantity");

    const unitPrice =
        document.getElementById("unitPrice");

    const summaryQuantity =
        document.getElementById("summaryQuantity");

    const totalPrice =
        document.getElementById("totalPrice");


    // Set maximum available quantity

    quantityInput.max = product.quantity;

    // Display price

    unitPrice.textContent =
        "Rs. " + product.price;
        
// Calculate total price automatically

function calculateTotal() {

    const quantity = Number(quantityInput.value);

    const validQuantity =
        Number.isInteger(quantity) &&
        quantity > 0 &&
        quantity <= product.quantity;

    if (!validQuantity) {

        summaryQuantity.textContent = "0 kg";
        totalPrice.textContent = "Rs. 0";

        return;
    }

    const subtotal = quantity * product.price;

    summaryQuantity.textContent =
        quantity + " kg";

    totalPrice.textContent =
        "Rs. " + subtotal.toLocaleString("en-IN");

}



    // Submit order request

    orderForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const customerName =
            document.getElementById("customerName")
            .value.trim();

        const customerPhone =
            document.getElementById("customerPhone")
            .value.trim();

        const quantity =
            Number(quantityInput.value);

        const deliveryLocation =
            document.getElementById("deliveryLocation")
            .value.trim();


        // Validate information

        if (
            !customerName ||
            !/^[0-9+ -]{7,20}$/.test(customerPhone) ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > product.quantity ||
            !deliveryLocation
        ) {

            orderMessage.textContent =
                "Please check your information and available quantity.";

            return;

        }


        // Calculate final amount

        const total =
            quantity * product.price;


        // Create order object

        const newOrder = {

            orderId: "FC" + Date.now(),

            customer: customerName,

            phone: customerPhone,

            product: product.name,

            farmer: product.farmer,

            quantity: quantity,

            price: product.price,

            total: total,

            location: deliveryLocation,

            status: "Pending",

            date: new Date().toLocaleString()

        };


        // Save order in browser storage

        let orders = [];

        try {

            orders = JSON.parse(
                localStorage.getItem("farmConnectOrders") || "[]"
            );

            if (!Array.isArray(orders)) {
                orders = [];
            }

        } catch (error) {

            orders = [];

        }


        
// =====================================
// AUTOMATIC PRODUCT STOCK DEDUCTION
// =====================================

let farmerProducts = [];

try {
    farmerProducts = JSON.parse(
        localStorage.getItem("farmConnectProducts") || "[]"
    );

    if (!Array.isArray(farmerProducts)) {
        throw new Error("Invalid product data");
    }

} catch (error) {

    orderMessage.textContent =
        "Could not load farmer products. Please try again.";

    return;
}


// Find the correct farmer product

const productIndex = farmerProducts.findIndex(function(item) {

    if (product.id != null && item.id != null) {
        return String(item.id) === String(product.id);
    }

    return (
        item.name === product.name &&
        item.farmer === product.farmer
    );

});


// Check whether product exists

if (productIndex === -1) {

    orderMessage.textContent =
        "Product not found. Please return to the marketplace.";

    return;

}


// Check latest available stock

const latestStock =
    Number(farmerProducts[productIndex].quantity);

if (
    !Number.isInteger(latestStock) ||
    latestStock < quantity
) {

    orderMessage.textContent =
        "Insufficient stock. Only " +
        latestStock +
        " kg available.";

    return;

}


// Deduct ordered quantity

const originalProducts =
    JSON.stringify(farmerProducts);

farmerProducts[productIndex].quantity =
    latestStock - quantity;


// Save updated stock and order

try {

    localStorage.setItem(
        "farmConnectProducts",
        JSON.stringify(farmerProducts)
    );

    orders.push(newOrder);

    localStorage.setItem(
        "farmConnectOrders",
        JSON.stringify(orders)
    );

} catch (error) {

    // Restore original stock if order saving fails

    localStorage.setItem(
        "farmConnectProducts",
        originalProducts
    );

    orderMessage.textContent =
        "Could not save your order. Please try again.";

    return;

}



        // Display confirmation

        const details =
            document.getElementById("confirmationDetails");

        details.replaceChildren();

        const orderDetails = [
            ["Order ID", newOrder.orderId],
            ["Customer", newOrder.customer],
            ["Product", newOrder.product],
            ["Farmer", newOrder.farmer],
            ["Quantity", newOrder.quantity + " kg"],
            ["Total", "Rs. " + newOrder.total],
            ["Delivery", newOrder.location],
            ["Status", newOrder.status]
        ];

        orderDetails.forEach(function(item) {

            const paragraph =
                document.createElement("p");

            const label =
                document.createElement("strong");

            label.textContent = item[0] + ": ";

            paragraph.append(
                label,
                document.createTextNode(item[1])
            );

            details.appendChild(paragraph);

        });


        // Hide form and show confirmation

        orderForm.hidden = true;

        selectedProductBox.hidden = true;

        confirmation.hidden = false;

        confirmation.scrollIntoView({
            behavior: "smooth"
        });

    });

}
