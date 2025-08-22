const express = require('express');
const placeOrderController = require('../controllers/placeOrderController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

router.use(jwtMiddleware.verifyToken);

// POST /checkout/place-order
router.post('/place', placeOrderController.placeOrder);

module.exports = router;
