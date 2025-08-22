// See https://expressjs.com/en/guide/routing.html for routing

const express = require('express');
const reviewsController = require('../controllers/reviewsController');
const jwtMiddleware = require('../middleware/jwtMiddleware');

const router = express.Router();

// All routes in this file will use the jwtMiddleware to verify the token
// Here the jwtMiddleware is applied at the router level to apply to all routes in this file eg. router.use(...)

router.use(jwtMiddleware.verifyToken);

router.post('/', reviewsController.create);

router.get('/', reviewsController.retrieveAllByMemberId);

router.get('/:productId', reviewsController.retrieveAllByProductId);

router.delete('/:id', reviewsController.deleteById);

router.put('/:id', reviewsController.updateById);

module.exports = router;