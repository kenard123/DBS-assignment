// you can modify the code below to suit your needs
const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR } = require('../errors');
const cartsModel = require('../models/carts');

module.exports.createCartItems = function (req, res) {
    const memberId = req.user.memberId;
    const productId = req.body.productId;
    const quantity = req.body.quantity;

    return cartsModel
        .createCartItems(memberId, productId, quantity)
        .then(function () {
            return res.sendStatus(201);
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof UNIQUE_VIOLATION_ERROR) {
                return res.status(400).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.updateCartItems = function (req, res) {
    console.log("req.params: ", req.params);
    // You can decide where you want to put the Credit in the Request
    // Implement Update module by Code and the credit is in req.body
    const cartId = req.params.id;
    const quantity = req.body.quantity;
    return cartsModel
        .updateById(cartId, quantity)
        .then(function () {
            console.log("update ok!");
            return res.status(200).json({ msg: "updated!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.getCartItems = function (req, res) {
    const memberId = req.user.memberId;

    return cartsModel
        .getCartItems(memberId)
        .then(function (products) {
            return res.json({ products: products });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.deleteCartItems = function (req, res) {
    // Delete cart by id
    const id = req.params.id;
    return cartsModel
        .deleteById(id)
        .then(function () {
            console.log("delete ok!");
            return res.status(200).json({ msg: "deleted!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                // return res.status(404).json({ error: error.message });
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
}

module.exports.getCartSummary = function (req, res) {
    const memberId = req.user.memberId;
    const shippingMethod = req.header("X-Shipping-Method"); // ✅ get shipping method from frontend

    return cartsModel
        .getCartSummary(memberId, shippingMethod) // ✅ pass it to the model
        .then(function (products) {
            return res.json({ cartSummary: products });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
};


