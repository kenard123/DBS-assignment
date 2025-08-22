const discountsModel = require('../models/discountsModel');
const { EMPTY_RESULT_ERROR, UNIQUE_VIOLATION_ERROR } = require('../errors');

module.exports.getDiscounts = function(req, res) {
  const memberId = req.user.memberId;
  const shippingMethod = req.header('X-Shipping-Method');

  discountsModel.getDiscounts(memberId, shippingMethod)
    .then(discounts => res.json({ discounts }))
    .catch(error => {
      console.error(error);
      if (error instanceof EMPTY_RESULT_ERROR) return res.status(404).json({ error: error.message });
      return res.status(500).json({ error: error.message });
    });
};

module.exports.showDiscountsList = function (req, res) {
    return discountsModel
        .getAllDiscounts()
        .then(function (discounts) {
            return res.json(discounts);
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
};

module.exports.createDiscounts = function (req, res) {
    const {
        type,
        triggerType,
        triggerValue,
        discountType,
        discountValue,
        productId,
        productType,
        active
    } = req.body;

    return discountsModel
        .createDiscount({
            type,
            triggerType,
            triggerValue,
            discountType,
            discountValue,
            productId,
            productType,
            active
        })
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
};

module.exports.deleteDiscounts = function (req, res) {
    const id = req.params.id;

    return discountsModel
        .deleteById(id)
        .then(function () {
            return res.status(200).json({ msg: "deleted!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
};

module.exports.updateDiscounts = function (req, res) {
    const id = req.params.id;
    const updates = req.body; // expect partial updates

    return discountsModel
        .updateById(id, updates)
        .then(function () {
            return res.status(200).json({ msg: "updated!" });
        })
        .catch(function (error) {
            console.error(error);
            if (error instanceof EMPTY_RESULT_ERROR) {
                return res.status(404).json({ error: error.message });
            }
            return res.status(500).json({ error: error.message });
        });
};
