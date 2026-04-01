const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db');

const Payment = sequelize.define('Payment', {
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
  reservationId: {
    type: DataTypes.INTEGER,
    references: {
      model: 'Reservations',
      key: 'id'
    }
  },
  method: {
    type: DataTypes.STRING(50),
    defaultValue: 'COD'
  },
  transactionId: {
    type: DataTypes.STRING(255)
  },
  status: {
    type: DataTypes.ENUM('pending', 'failed', 'paid', 'refunded'),
    defaultValue: 'pending'
  },
  currency: {
    type: DataTypes.STRING(10),
    defaultValue: 'VND'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2)
  },
  providerResponse: {
    type: DataTypes.JSON
  },
  pendingAt: {
    type: DataTypes.DATE
  },
  failedAt: {
    type: DataTypes.DATE
  },
  paidAt: {
    type: DataTypes.DATE
  },
  refundedAt: {
    type: DataTypes.DATE
  },
  idempotency: {
    type: DataTypes.STRING(255)
  }
}, {
  timestamps: true,
  tableName: 'payments'
});

module.exports = Payment;
