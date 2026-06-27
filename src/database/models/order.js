module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define("Order", {
    order_id: DataTypes.STRING,
    user_id: DataTypes.INTEGER,
    order_date: DataTypes.DATE,
    total_amount: DataTypes.FLOAT,
    status: DataTypes.STRING,
  });

  return Order;
};