window.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");

    const checkoutButton = document.getElementById("checkout-button");
    checkoutButton.addEventListener("click", function () {
        window.location.href = "/checkout";
    });

    fetchCartItems(token)
        .then(function () {
            return fetchCartSummary(token);
        });
});

function fetchCartItems(token) {
  return fetch('/carts', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
  .then(response => response.json())
  .then(body => {
    if (body.error) throw new Error(body.error);

    const tbody = document.querySelector("#cart-items-tbody");
    tbody.innerHTML = ""; // clear previous rows

    if (!body.products || body.products.length === 0) {
      console.log("No products found in cart");
      return;
    }

    body.products.forEach(cartItem => {
      const row = document.createElement("tr");
      row.classList.add("product");

      const descriptionCell = document.createElement("td");
      const countryCell = document.createElement("td");
      const quantityCell = document.createElement("td");
      const unitPriceCell = document.createElement("td");
      const subTotalCell = document.createElement("td");
      const updateButtonCell = document.createElement("td");
      const deleteButtonCell = document.createElement("td");
      const updateButton = document.createElement("button");
      const deleteButton = document.createElement("button");

      descriptionCell.textContent = cartItem.description || '';
      countryCell.textContent = cartItem.country || '';
      unitPriceCell.textContent = cartItem.unit_price || 0;

      // Editable quantity input
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.value = cartItem.quantity;
      quantityInput.min = "1";
      quantityInput.addEventListener("input", function () {
        this.value = this.value.replace(/[^0-9]/g, "");
      });
      quantityCell.appendChild(quantityInput);

      const subTotal = (cartItem.unit_price || 0) * cartItem.quantity;
      subTotalCell.textContent = subTotal.toFixed(2);

      updateButton.textContent = "Update";
      deleteButton.textContent = "Delete";

      updateButton.addEventListener("click", function () {
        const updatedQuantity = Number(quantityInput.value);
        fetch(`/carts/${cartItem.cart_item_id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ quantity: updatedQuantity })
        })
        .then(response => {
          if (!response.ok) throw new Error("Failed to update cart item");
          return response.json();
        })
        .then(() => {
          subTotalCell.textContent = (cartItem.unit_price * updatedQuantity).toFixed(2);
          alert("Quantity updated successfully!");
          window.location.reload();
        })
        .catch(error => {
          console.error(error);
          alert("Update failed");
        });
      });

      deleteButton.addEventListener('click', function () {
        fetch(`/carts/${cartItem.cart_item_id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
        .then(response => {
          if (!response.ok) throw new Error("Failed to delete cart item");
          alert("Deleted successfully!");
          window.location.reload();
        })
        .catch(error => {
          console.error(error);
          alert("Delete failed");
        });
      });

      updateButtonCell.appendChild(updateButton);
      deleteButtonCell.appendChild(deleteButton);

      row.appendChild(descriptionCell);
      row.appendChild(countryCell);
      row.appendChild(subTotalCell);
      row.appendChild(unitPriceCell);
      row.appendChild(quantityCell);
      row.appendChild(updateButtonCell);
      row.appendChild(deleteButtonCell);

      tbody.appendChild(row);
    });
  })
  .catch(error => {
    console.error(error);
  });
}

function fetchCartSummary(token) {
    return fetch('/carts/summary', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(function (response) {
            return response.json();
        })
        .then(function (body) {
            if (body.error) throw new Error(body.error);
            const cartSummary = body.cartSummary;
            const cartSummaryDiv = document.querySelector("#cart-summary");
            const cartSummaryLabel1 = document.createElement("label");
            cartSummaryLabel1.textContent = "Total Quantity: ";
            cartSummaryLabel1.classList.add("label");
            const cartSummaryValue1 = document.createElement("span");
            cartSummaryValue1.textContent = cartSummary.totalQuantity;
            cartSummaryValue1.classList.add("value");
            const cartSummaryLabel2 = document.createElement("label");
            cartSummaryLabel2.textContent = "Total Checkout Price: ";
            cartSummaryLabel2.classList.add("label");
            const cartSummaryValue2 = document.createElement("span");
            cartSummaryValue2.textContent = cartSummary.totalPrice;
            cartSummaryValue2.classList.add("value");

            cartSummaryDiv.appendChild(cartSummaryLabel1);
            cartSummaryDiv.appendChild(cartSummaryValue1);
            cartSummaryDiv.appendChild(document.createElement("br"));
            cartSummaryDiv.appendChild(cartSummaryLabel2);
            cartSummaryDiv.appendChild(cartSummaryValue2);
        })
        .catch(function (error) {
            console.error(error);
        });
}

