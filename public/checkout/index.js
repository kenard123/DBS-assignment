window.addEventListener("DOMContentLoaded", function () {
  const token = localStorage.getItem("token");
  const shippingSelect = document.getElementById("shipping-method");
  const placeOrderButton = document.getElementById("place-order-button");

  // Restore selected shipping method
  const savedShippingMethod = localStorage.getItem("selectedShippingMethod");
  if (savedShippingMethod) shippingSelect.value = savedShippingMethod;

  // Initial fetch
  fetchCartSummary(token).then(summary => {
    fetchDiscounts(token, shippingSelect.value, summary);
  });

  // Shipping change: fetch discounts again
  shippingSelect.addEventListener("change", () => {
    localStorage.setItem("selectedShippingMethod", shippingSelect.value);
    fetchCartSummary(token).then(summary => {
      fetchDiscounts(token, shippingSelect.value, summary);
    });
  });

  // Place order handler
  placeOrderButton.addEventListener("click", () => {
    placeOrderButton.disabled = true;
    fetch("/placeOrder/place", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    })
      .then(res => res.json().then(data => {
        if (!res.ok) throw new Error(data.error || "Failed to place order");
        return data;
      }))
      .then(data => {
        alert(`Order - ${data.message}`);
        localStorage.removeItem('cart');
        window.location.reload();
      })
      .catch(err => {
        console.error("Checkout error:", err);
        alert(err.message || "Failed to place order");
      })
      .finally(() => { placeOrderButton.disabled = false; });
  });

  // ------------------------
  // Fetch raw cart totals
  function fetchCartSummary(token) {
    return fetch("/carts/summary", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(body => {
        if (body.error) throw new Error(body.error);
        renderCartTotals(body.cartSummary);
        return body.cartSummary;
      })
      .catch(error => console.error("Failed to fetch cart summary:", error));
  }

  // Fetch discounts based on cart summary & shipping
  function fetchDiscounts(token, shippingMethod, cartSummary) {
    fetch("/discounts", {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Shipping-Method": shippingMethod
      }
    })
      .then(res => res.json())
      .then(body => {
        if (body.error) throw new Error(body.error);
        renderDiscounts(body.discounts, cartSummary);
      })
      .catch(error => console.error("Failed to fetch discounts:", error));
  }

// Render raw cart totals
function renderCartTotals(summary) {
  const container = document.querySelector("#cart-summary");
  container.innerHTML = "";

  const originalDiv = document.createElement("div");
  originalDiv.className = "cart-totals-card"; // add class for CSS styling
  originalDiv.innerHTML = `
    <h3>Cart Totals</h3>
    <p><strong>Total Quantity:</strong> ${summary.totalQuantity || 0}</p>
    <p><strong>Total Before Discount:</strong> $${(summary.totalPrice || 0).toFixed(2)}</p>
  `;
  container.appendChild(originalDiv);
}

// Render discounts and final totals
function renderDiscounts(data) {
  const productDiscounts = data.productDiscounts || {};
  const shippingDiscounts = data.shippingDiscounts || {};

  const discountAmount = Number(productDiscounts.discountAmount ?? 0);
  const subtotalAfterProductDiscounts = Number(productDiscounts.subtotalAfterProductDiscounts ?? 0);
  const totalPriceAfterDiscount = Number(data.totalPriceAfterDiscount ?? 0);
  const shippingFee = Number(shippingDiscounts.shippingFee ?? 0);
  const shippingDiscountAmount = Number(shippingDiscounts.discountAmount ?? 0);

  const container = document.querySelector("#discount-summary");
  if (!container) return;

  // Main card
  const discountCard = document.createElement("div");
  discountCard.className = "discount-card"; // for CSS
  discountCard.innerHTML = `
    <h3>Discount Summary</h3>
    <div class="discount-row">
      <span>Discount Amount:</span>
      <span>-$${discountAmount.toFixed(2)}</span>
    </div>
    <div class="discount-row">
      <span>Subtotal After Product Discounts:</span>
      <span>$${subtotalAfterProductDiscounts.toFixed(2)}</span>
    </div>
    <div class="discount-row">
      <span>Shipping Fee:</span>
      <span>$${shippingFee.toFixed(2)}</span>
    </div>
    <div class="discount-row">
      <span>Shipping Discount:</span>
      <span>-$${shippingDiscountAmount.toFixed(2)}</span>
    </div>
    <div class="discount-row total">
      <strong>Total After Discount:</strong>
      <strong>$${totalPriceAfterDiscount.toFixed(2)}</strong>
    </div>
  `;

  // Applied product discounts list
  if (productDiscounts.appliedDiscounts && productDiscounts.appliedDiscounts.length > 0) {
    const appliedDiv = document.createElement("div");
    appliedDiv.className = "applied-discounts";
    appliedDiv.innerHTML = `<h4>Applied Discounts:</h4>`;
    const ul = document.createElement("ul");

    productDiscounts.appliedDiscounts.forEach(discount => {
      const li = document.createElement("li");
      li.textContent = `${discount.description} - Saved $${(discount.discountValue ?? 0).toFixed(2)}`;
      ul.appendChild(li);
    });
    appliedDiv.appendChild(ul);
    discountCard.appendChild(appliedDiv);
  }

  container.innerHTML = ""; // clear previous
  container.appendChild(discountCard);
}
});
