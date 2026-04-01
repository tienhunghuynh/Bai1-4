const { sequelize, User, Role, Category, Product, Inventory, Cart, Payment, Reservation, Message } = require('../models');

async function initDatabase() {
  try {
    // Authenticate connection
    await sequelize.authenticate();
    console.log('✓ Kết nối database thành công');

    // Sync models in specific order to avoid foreign key constraints
    // Create parent tables first
    await Role.sync({ alter: false });
    console.log('✓ Table Roles được tạo');

    await Category.sync({ alter: false });
    console.log('✓ Table Categories được tạo');

    // Then create child tables
    await User.sync({ alter: false });
    console.log('✓ Table Users được tạo');

    await Product.sync({ alter: false });
    console.log('✓ Table Products được tạo');

    await Inventory.sync({ alter: false });
    console.log('✓ Table Inventories được tạo');

    await Cart.sync({ alter: false });
    console.log('✓ Table Carts được tạo');

    await Reservation.sync({ alter: false });
    console.log('✓ Table Reservations được tạo');

    await Payment.sync({ alter: false });
    console.log('✓ Table Payments được tạo');

    await Message.sync({ alter: false });
    console.log('✓ Table Messages được tạo');

    // Create default roles if not exist
    const adminRole = await Role.findOrCreate({
      where: { name: 'ADMIN' },
      defaults: { description: 'Administrator' }
    });
    console.log('✓ Role ADMIN đã tồn tại hoặc được tạo');

    const userRole = await Role.findOrCreate({
      where: { name: 'USER' },
      defaults: { description: 'Normal User' }
    });
    console.log('✓ Role USER đã tồn tại hoặc được tạo');

    console.log('\n✓✓✓ Database initialization completed successfully! ✓✓✓');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    console.error('Lỗi chi tiết:', error);
    process.exit(1);
  }
}

initDatabase();
