const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: 'Credenciales incorrectas' });
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role }, 
      process.env.JWT_SECRET || 'secreto', 
      { expiresIn: '4h' }
    );
    
    res.json({ success: true, token, role: user.role });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error en el servidor', error: error.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { password, ...userData } = req.body;
    const pwd = await bcrypt.hash(password, 10);
    
    // Aquí se crea el usuario. 
    // Como quitamos el "role: 'ADMIN'", por defecto será CUSTOMER.
    await User.create({ ...userData, password: pwd });
    
    res.json({ success: true, message: 'Usuario registrado exitosamente' });
  } catch (error) {
    // Esto captura errores como "Correo ya registrado"
    res.status(500).json({ success: false, message: 'Error al registrar usuario', error: error.message });
  }
};