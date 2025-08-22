const { query } = require('../database');
const { EMPTY_RESULT_ERROR, SQL_ERROR_CODE, UNIQUE_VIOLATION_ERROR } = require('../errors');

module.exports.create = function create(memberId, productId, rating, reviewText) {
    return query('CALL create_review($1, $2, $3, $4)', [memberId, productId, rating, reviewText])
    .then(function () {
        console.log('Review created successfully');
    })
    .catch(function (error) {
        throw error;
    });
};

module.exports.deleteById = function deleteById(id) {
    return query('CALL delete_review($1)', [id])
    .then(function () {
        console.log('Review deleted successfully');
    })
    .catch(function (error) {
        throw error;
    });
};

module.exports.updateById = function updateById(reviewId, rating, reviewText) {
    return query('CALL update_review($1, $2, $3)', [reviewId, rating, reviewText])
    .then(function () {
        console.log('Review updated successfully');
    })
    .catch(function (error) {
        throw error;
    });
};

module.exports.retrieveAllByMemberId = function retrieveAllByMemberId(memberId) {
    const sql = `SELECT * FROM get_reviews_by_member($1)`;
    return query(sql, [memberId]).then(function (result) {
        return result.rows;
    });
};

module.exports.retrieveAllByProductId = function retrieveAllByProductId(productId) {
    const sql = `SELECT * FROM get_reviews_by_product($1)`;
    return query(sql, [productId]).then(function (result) {
        return result.rows;
    });
};

