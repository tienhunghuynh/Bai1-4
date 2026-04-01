const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  items: {
    type: DataTypes.JSON,
    defaultValue: []
  },
  status: {
    type: DataTypes.ENUM('active', 'cancelled', 'expired', 'transferred'),
    defaultValue: 'active'
  },
  expiredAt: {
    type: DataTypes.DATE
  },
  promotion: {
    type: DataTypes.STRING(255)
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2)
  },
  idempotency: {
    type: DataTypes.STRING(255)
  }
}, {
  timestamps: true,
  tableName: 'reservations'
});

module.exports = Reservation;
