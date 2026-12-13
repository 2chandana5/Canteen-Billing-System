
const billOutput = document.getElementById("billOutput");

// Check whether the bill page is being refreshed
const navigationEntry = performance.getEntriesByType("navigation")[0];

if (navigationEntry && navigationEntry.type === "reload") {
    window.location.replace("/");
} else {

    // Get Order ID from URL
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get("orderId");

    // Format currency
    function formatPrice(amount) {
        return Number(amount).toFixed(2);
    }

    // Safely display student name
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];
        });
    }

    // Retrieve order details
    async function displayBill() {

        if (!orderId) {
            billOutput.innerHTML = "<h2>Order ID is missing.</h2>";
            return;
        }

        try {

            const response = await fetch(
                "/api/orders/" + encodeURIComponent(orderId)
            );

            const order = await response.json();

            if (!response.ok) {
                billOutput.innerHTML = "<h2>Order not found.</h2>";
                return;
            }

            // Display generated bill
            billOutput.innerHTML = `
                <h2>Bill ${escapeHTML(order.orderId)}</h2>

                <p>${escapeHTML(order.studentName)}</p>

                <div class="bill-item">
                    <span>Veg Biryani × ${order.biryaniQuantity}</span>
                    <span>₹${formatPrice(order.biryaniTotal)}</span>
                </div>

                <div class="bill-item">
                    <span>Masala Dosa × ${order.dosaQuantity}</span>
                    <span>₹${formatPrice(order.dosaTotal)}</span>
                </div>

                <div class="bill-item">
                    <span>Tea × ${order.teaQuantity}</span>
                    <span>₹${formatPrice(order.teaTotal)}</span>
                </div>

                <hr>

                <div class="bill-item">
                    <span>Subtotal</span>
                    <span>₹${formatPrice(order.subtotal)}</span>
                </div>

                <div class="bill-item">
                    <span>GST 5%</span>
                    <span>₹${formatPrice(order.gst)}</span>
                </div>

                <div class="bill-item total">
                    <span>Total</span>
                    <span>₹${formatPrice(order.total)}</span>
                </div>

                <p class="saved">✓ Order saved</p>

                <a href="/" class="new-order">New order</a>
            `;

        } catch (error) {

            console.error("Error:", error);

            billOutput.innerHTML = `
                <h2>Unable to load bill.</h2>
                <a href="/">Return to canteen</a>
            `;

        }
    }

    // Display bill
    displayBill();
}
