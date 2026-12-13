
const orderForm = document.getElementById("orderForm");

orderForm.addEventListener("submit", async function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get student name
    const studentName =
        document.getElementById("studentName").value;

    // Get food quantities
    const biryaniQuantity =
        Number(document.getElementById("biryaniQuantity").value);

    const dosaQuantity =
        Number(document.getElementById("dosaQuantity").value);

    const teaQuantity =
        Number(document.getElementById("teaQuantity").value);

    // Prepare order data
    const orderData = {
        studentName,
        biryaniQuantity,
        dosaQuantity,
        teaQuantity
    };

    try {

        // Send order to backend
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(orderData)
        });

        // Read backend response
        const result = await response.json();

        // Check for errors
        if (!response.ok) {
            alert(result.message);
            return;
        }

        // Redirect to bill page
        window.location.href =
            "/bill?orderId=" + encodeURIComponent(result.order.orderId);

    } catch (error) {

        console.error("Error:", error);
        alert("Unable to connect to the server!");

    }

});
