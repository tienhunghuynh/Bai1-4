const { Sequelize } = require('sequelize');

// Kết nối tới database Bai28 trên Laragon
const sequelize = new Sequelize('Bai28', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  port: 3306,
  logging: false, // Đặt thành console.log nếu muốn xem các query
});

module.exports = sequelize;
