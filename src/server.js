const app = require('./app');
const sequelize = require('./config/database');
const Product = require('./models/Product');
const Category = require('./models/Category');
const User = require('./models/User');
const bcrypt = require('bcryptjs'); // ¡Necesario para la contraseña!
require('dotenv').config();

// Relaciones
Category.hasMany(Product);
Product.belongsTo(Category);

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    // 1. Conectar a la Base de Datos
    await sequelize.authenticate();
    console.log('✅ Conexión exitosa a la base de datos.');

    // 2. Sincronizar Tablas
    await sequelize.sync({ alter: true });
    console.log('✅ Tablas sincronizadas.');

    // 3. AUTO-CREAR CATEGORÍAS (Si no existen)
    if (await Category.count() === 0) {
      await Category.bulkCreate([
        { nombre: 'Tecnología' },
        { nombre: 'Ropa' },
        { nombre: 'Hogar' }
      ]);
      console.log('📦 Categorías creadas.');
    }

    // 4. AUTO-CREAR ADMIN (¡La parte importante!)
    const adminEmail = 'admin@tienda.com';
    const adminExists = await User.findOne({ where: { email: adminEmail } });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('123456', 10);
      await User.create({
        email: adminEmail,
        password: hashedPassword,
        role: 'ADMIN'
      });
      console.log('👮‍♂️ ¡USUARIO ADMIN CREADO AUTOMÁTICAMENTE!');
      console.log('📧 Email: admin@tienda.com');
      console.log('🔑 Pass: 123456');
    }

    // 5. Iniciar Servidor
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error('❌ Error al iniciar:', error);
  }
};

startServer();