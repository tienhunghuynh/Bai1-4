const sequelize = require('../utils/db');
const User = require('./User');
const Role = require('./Role');
const Category = require('./Category');
const Product = require('./Product');
const Inventory = require('./Inventory');
const Cart = require('./Cart');
const Payment = require('./Payment');
const Reservation = require('./Reservation');
const Message = require('./Message');

// Định nghĩa quan hệ
User.belongsTo(Role, { foreignKey: 'roleId' });
Role.hasMany(User, { foreignKey: 'roleId' });

Product.belongsTo(Category, { foreignKey: 'categoryId' });
Category.hasMany(Product, { foreignKey: 'categoryId' });

Inventory.belongsTo(Product, { foreignKey: 'productId' });
Product.hasOne(Inventory, { foreignKey: 'productId' });

Cart.belongsTo(User, { foreignKey: 'userId' });
User.hasOne(Cart, { foreignKey: 'userId' });

Payment.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Payment, { foreignKey: 'userId' });

Payment.belongsTo(Reservation, { foreignKey: 'reservationId' });
Reservation.hasMany(Payment, { foreignKey: 'reservationId' });

Reservation.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Reservation, { foreignKey: 'userId' });

// Message relationships
Message.belongsTo(User, { foreignKey: 'fromId', as: 'fromUser' });
Message.belongsTo(User, { foreignKey: 'toId', as: 'toUser' });
User.hasMany(Message, { foreignKey: 'fromId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'toId', as: 'receivedMessages' });

module.exports = {
  sequelize,
  User,
  Role,
  Category,
  Product,
  Inventory,
  Cart,
  Payment,
  Reservation,
  Message
};
