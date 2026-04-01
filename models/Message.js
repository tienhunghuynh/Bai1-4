const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fromId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  toId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  messageContent: {
    type: DataTypes.JSON,
    defaultValue: null,
    // Structure: {
    //   type: 'file' | 'text',
    //   text: 'content or file path'
    // }
  }
}, {
  timestamps: true,
  tableName: 'messages'
});

module.exports = Message;
