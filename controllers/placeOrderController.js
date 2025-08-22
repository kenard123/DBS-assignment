const { EMPTY_RESULT_ERROR, RAISE_EXCEPTION } = require('../errors');
const placeOrderModel = require('../models/placeOrder');

module.exports.placeOrder = function (req, res) {
  const memberId = req.user.memberId;
  console.log("req.user.memberId:", memberId);

  placeOrderModel.placeOrder(memberId)
    .then(result => {
      res.status(201).json({
        message: result.message,
        orderId: result.orderId
      });
    })
    .catch(error => {
      console.error(error);

      if (error instanceof EMPTY_RESULT_ERROR || error instanceof RAISE_EXCEPTION) {
        return res.status(400).json({
          error: `Order placement failed: ${error.message}`
        });
      }

      res.status(500).json({
        error: 'Internal server error during order placement'
      });
    });
};
