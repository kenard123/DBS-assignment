window.addEventListener('DOMContentLoaded', function () {
    const token = localStorage.getItem("token");
    const cartProductId = localStorage.getItem("cartProductId");
    const memberId = localStorage.getItem("memberId")

    const form = document.querySelector("form");
    const productIdInput = document.querySelector("input[name='productId']");
    const productQuantity = document.querySelector("input[name='quantity']");

    productIdInput.value = cartProductId;

form.onsubmit = function (e) {
    e.preventDefault();

    if (!productIdInput.value) {
        alert("Product ID cannot be empty!");
        return;
    }
    if (!productQuantity.value) {
        alert("Product Quantity cannot be empty!");
        return;
    }

    const allInput = form.querySelectorAll('input, button[type=submit], textarea');
    allInput.forEach(input => input.disabled = true);

    fetch('/carts', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            quantity: productQuantity.value,
            productId: productIdInput.value
        }),
    })
    .then(response => {
        if (response.status !== 201) return response.json();

        allInput.forEach(input => {
            if (input.type !== 'submit') input.value = '';
            if (input.tagName === 'TEXTAREA') input.value = '';
        });

        alert('Add to cart successfully');
        window.location.href = '/product/retrieve/all/';
        return null;
    })
    .then(body => {
        if (!body) return;
        alert(body.error);
    })
    .finally(() => {
        allInput.forEach(input => input.disabled = false);
    });
};

});

