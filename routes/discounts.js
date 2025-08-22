const express = require('express');
const discountsController = require('../controllers/discountsController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

router.use(jwtMiddleware.verifyToken);

router.get('/', discountsController.getDiscounts);

router.get('/list', discountsController.showDiscountsList);

router.post('/', discountsController.createDiscounts);

router.delete('/:id', discountsController.deleteDiscounts);

router.put('/:id', discountsController.updateDiscounts);

module.exports = router;
