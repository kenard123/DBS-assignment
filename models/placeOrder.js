const pool = require('../database');
const { SQL_ERROR_CODE, RAISE_EXCEPTION } = require('../errors');

module.exports.placeOrder = async function placeOrder(memberId) {
  try {
    // 1. Call the wrapper function to get the p_message directly
    const messageResult = await pool.query(
      'SELECT public.place_orders_with_msg($1) AS message',
      [memberId]
    );

    const message = messageResult.rows[0]?.message || 'Order placed successfully';

    // 2. Get the most recent order for this member
    const orderResult = await pool.query(
      `SELECT id AS order_id
       FROM sale_order
       WHERE member_id = $1
       ORDER BY order_datetime DESC
       LIMIT 1`,
      [memberId]
    );

    return {
      message,
      orderId: orderResult.rows[0]?.order_id
    };

  } catch (error) {
    if (error.code === SQL_ERROR_CODE.RAISE_EXCEPTION || error.code === 'P0001') {
      throw new RAISE_EXCEPTION(error.message);
    }
    throw error;
  }
};
