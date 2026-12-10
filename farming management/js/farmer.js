
// ================================
// FARMCONNECT FARMER DASHBOARD
// ================================

// Get orders from browser storage

function getOrders() {

    try {

        const savedOrders =
            JSON.parse(
                localStorage.getItem("farmConnectOrders") || "[]"
            );

        return Array.isArray(savedOrders)
            ? savedOrders
            : [];

    } catch (error) {

        return [];

    }

}


// Display dashboard statistics

function updateStatistics(orders) {

    const total =
        orders.length;

    const pending =
        orders.filter(order =>
            order.status === "Pending"
        ).length;

    const accepted =
        orders.filter(order =>
            order.status === "Accepted"
        ).length;

    document.getElementById("totalOrders")
        .textContent = total;

    document.getElementById("pendingOrders")
        .textContent = pending;

    document.getElementById("acceptedOrders")
        .textContent = accepted;

}


// Display orders

function displayOrders() {

    const orders = getOrders();

    const tableBody =
        document.getElementById("ordersTableBody");

    const noOrders =
        document.getElementById("noOrders");

    tableBody.replaceChildren();

    noOrders.hidden = orders.length !== 0;

    updateStatistics(orders);


    orders.forEach(function(order, index) {

        const row =
            document.createElement("tr");


        // Create table cells safely

        const values = [

            order.orderId,
            order.customer,
            order.phone,
            order.product,
            order.quantity + " kg",
            "Rs. " + order.total,
            order.location

        ];


        values.forEach(function(value) {

            const cell =
                document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        // Order status

        const statusCell =
            document.createElement("td");

        const status =
            document.createElement("span");

        status.className =
            "status-label";

        status.textContent =
            order.status;

        if (order.status === "Accepted") {
            status.classList.add("status-accepted");
        }

        if (order.status === "Rejected") {
            status.classList.add("status-rejected");
        }

        statusCell.appendChild(status);

        row.appendChild(statusCell);


        // Action buttons

        const actionCell =
            document.createElement("td");

        const acceptButton =
            document.createElement("button");

        acceptButton.textContent = "Accept";

        acceptButton.type = "button";

        acceptButton.className =
            "action-button accept-button";

        const rejectButton =
            document.createElement("button");

        rejectButton.textContent = "Reject";
        rejectButton.type = "button";

        rejectButton.className =
            "action-button reject-button";


        // Accept order

        acceptButton.addEventListener("click", function() {

            updateOrderStatus(index, "Accepted");

        });


        // Reject order

        rejectButton.addEventListener("click", function() {

            updateOrderStatus(index, "Rejected");

        });


        // Prevent repeated decisions

        if (order.status !== "Pending") {

            acceptButton.disabled = true;

            rejectButton.disabled = true;

        }


        actionCell.append(
            acceptButton,
            rejectButton
        );

        row.appendChild(actionCell);

        tableBody.appendChild(row);

    });

}



// Update order status and restore rejected stock

function updateOrderStatus(index, newStatus) {

    const orders = getOrders();

    if (
        !orders[index] ||
        orders[index].status !== "Pending" ||
        !["Accepted", "Rejected"].includes(newStatus)
    ) {
        return;
    }

    const order = orders[index];

    // Restore stock only when an order is rejected

    if (newStatus === "Rejected") {

        let products = [];

        try {

            products = JSON.parse(
                localStorage.getItem("farmConnectProducts") || "[]"
            );

            if (!Array.isArray(products)) {
                throw new Error("Invalid product data");
            }

        } catch (error) {

            alert("Could not load products. Please try again.");
            return;

        }

        // Find the original product

        const productIndex = products.findIndex(function(item) {

    if (order.productId != null && item.id != null) {
        return String(item.id) === String(order.productId);
    }

    return (
        item.name === order.product &&
        item.farmer === order.farmer
    );

});

        if (productIndex === -1) {

            alert("Original product not found. Stock was not restored.");
            return;

        }

        const currentStock =
            Number(products[productIndex].quantity);

        const orderedQuantity =
            Number(order.quantity);

        if (
            !Number.isInteger(currentStock) ||
            !Number.isInteger(orderedQuantity) ||
            currentStock < 0 ||
            orderedQuantity <= 0
        ) {

            alert("Invalid stock information.");
            return;

        }

        // Save original products for rollback

        const originalProducts =
            JSON.stringify(products);

        // Return rejected quantity to stock

        products[productIndex].quantity =
            currentStock + orderedQuantity;

        try {

            localStorage.setItem(
                "farmConnectProducts",
                JSON.stringify(products)
            );

        } catch (error) {

            alert("Could not restore stock. Please try again.");
            return;

        }

        // Update order status

        order.status = "Rejected";

        try {

            localStorage.setItem(
                "farmConnectOrders",
                JSON.stringify(orders)
            );

        } catch (error) {

            // Restore original product data

            try {
                localStorage.setItem(
                    "farmConnectProducts",
                    originalProducts
                );
            } catch (rollbackError) {
                console.error("Stock rollback failed:", rollbackError);
            }

            alert("Could not update order status. Please try again.");
            return;

        }

    } else {

        // Accept order without changing stock again

        order.status = "Accepted";

        try {

            localStorage.setItem(
                "farmConnectOrders",
                JSON.stringify(orders)
            );

        } catch (error) {

            alert("Could not update order status.");
            return;

        }

    }

    displayOrders();
    displayFarmerProducts();

}


// FARMER PRODUCT MANAGEMENT

const productsKey = "farmConnectProducts";

function getFarmerProducts() {
    try {
        const saved = localStorage.getItem(productsKey);

        if (!saved) {
            return [];
        }

        const products = JSON.parse(saved);

        return Array.isArray(products) ? products : [];

    } catch (error) {
        console.error("Could not load farmer products:", error);
        return [];
    }
}

function displayFarmerProducts() {
  const container = document.getElementById(
    "farmerProductsList"
  );

  if (!container) return;

  const products = getFarmerProducts();

  if (products.length === 0) {
    container.innerHTML = "<p>No products found.</p>";
    return;
  }

  container.innerHTML = products.map((product, index) => `
    <div class="product-card">
      <h3>${product.name}</h3>

      <label>Price (Rs.)</label>
      <input
        type="number"
        id="price-${index}"
        value="${product.price}"
        min="1"
      >

      <label>Available Quantity</label>
      <input
        type="number"
        id="quantity-${index}"
        value="${product.quantity}"
        min="0"
      >

      <button onclick="updateProduct(${index})">
        Save Changes
      </button>

      <button onclick="deleteProduct(${index})">
        Delete Product
      </button>
    </div>
  `).join("");
}

function updateProduct(index) {
  const products = getFarmerProducts();

  const price = Number(
    document.getElementById(`price-${index}`).value
  );

  const quantity = Number(
    document.getElementById(`quantity-${index}`).value
  );

  if (!Number.isFinite(price) || price <= 0 ||
      !Number.isInteger(quantity) || quantity < 0) {
    alert("Enter a valid price and quantity.");
    return;
  }

  products[index].price = price;
  products[index].quantity = quantity;

  localStorage.setItem(
    productsKey,
    JSON.stringify(products)
  );

  // Load farmer dashboard

displayOrders();

displayFarmerProducts();
  alert("Product updated successfully!");
}

function deleteProduct(index) {
  if (!confirm("Are you sure you want to delete this product?")) {
    return;
  }

  const products = getFarmerProducts();

  products.splice(index, 1);

  localStorage.setItem(
    productsKey,
    JSON.stringify(products)
  );

  displayFarmerProducts();
}

// Load farmer dashboard

displayOrders();
displayFarmerProducts();
