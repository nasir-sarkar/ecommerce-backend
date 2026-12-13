import bcrypt from 'bcryptjs';
import Admin  from '../models/Admin.js';
import User   from '../models/User.js';
import Seller from '../models/Seller.js';
import { generateToken } from '../middleware/auth.js';

// ROLE-SPECIFIC LOGIN HELPER
const loginAs = (allowedRole) => async (req, res) => {
  try {
    const { email: identifier, password } = req.body;
    if (!identifier || !password)
      return res.status(400).json({ success: false, message: 'Email/phone and password required' });

    let account = null;
    const role  = allowedRole;

    if (role === 'admin') {
      account = await Admin.findOne({ email: identifier });
    } else if (role === 'seller') {
      account = await Seller.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
    } else if (role === 'user') {
      account = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
    }

    if (!account)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const payload = {
      id: account._id.toString(),
      role,
      email: account.email || '',
      fullName: account.fullName,
      phone: account.phone || '',
      avatar: account.avatar || '',
      ...(role === 'seller' && { shopName: account.shopName }),
    };
    const token = generateToken(payload);

    return res.json({
      success: true,
      token,
      role,
      user: {
        id: account._id.toString(),
        fullName: account.fullName,
        email: account.email || '',
        phone: account.phone || '',
        avatar: account.avatar || '',
        ...(role === 'seller' && { shopName: account.shopName }),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const loginAdmin  = loginAs('admin');
export const loginUser   = loginAs('user');
export const loginSeller = loginAs('seller');

// UNIFIED LOGIN
export const login = async (req, res) => {
  try {
    const { email: identifier, password } = req.body;
    if (!identifier || !password)
      return res.status(400).json({ success: false, message: 'Email/phone and password required' });

    let account = null;
    let role    = null;

    const admin = await Admin.findOne({ email: identifier });
    if (admin) { account = admin; role = 'admin'; }

    if (!account) {
      const seller = await Seller.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
      if (seller) { account = seller; role = 'seller'; }
    }

    if (!account) {
      const user = await User.findOne({ $or: [{ email: identifier }, { phone: identifier }] });
      if (user) { account = user; role = 'user'; }
    }

    if (!account)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const payload = {
      id: account._id.toString(),
      role,
      email: account.email || '',
      fullName: account.fullName,
      phone: account.phone || '',
      avatar: account.avatar || '',
      ...(role === 'seller' && { shopName: account.shopName }),
    };
    const token = generateToken(payload);

    return res.json({
      success: true,
      token,
      role,
      user: {
        id: account._id.toString(),
        fullName: account.fullName,
        email: account.email || '',
        phone: account.phone || '',
        avatar: account.avatar || '',
        ...(role === 'seller' && { shopName: account.shopName }),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// USER SELF-REGISTRATION
export const registerUser = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;
    if (!fullName || !password)
      return res.status(400).json({ success: false, message: 'Full name and password are required' });
    if (!email && !phone)
      return res.status(400).json({ success: false, message: 'Email or phone is required' });

    if (email) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    if (phone) {
      const exists = await User.findOne({ phone });
      if (exists) return res.status(400).json({ success: false, message: 'Phone already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user   = await User.create({ 
      fullName, 
      email: email || '', 
      phone: phone || '', 
      password: hashed,
      avatar: '',
      addresses: []
    });

    const payload = { 
      id: user._id.toString(), 
      role: 'user', 
      email: user.email || '', 
      fullName: user.fullName,
      phone: user.phone || '',
      avatar: user.avatar || ''
    };
    const token = generateToken(payload);
    
    res.status(201).json({
      success: true,
      token,
      role: 'user',
      user: { 
        id: user._id.toString(), 
        fullName: user.fullName, 
        email: user.email || '', 
        phone: user.phone || '',
        avatar: user.avatar || ''
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// SELLER SELF-REGISTRATION
export const registerSeller = async (req, res) => {
  try {
    const { fullName, shopName, email, address, phone, password } = req.body;
    if (!fullName || !shopName || !email || !phone || !password)
      return res.status(400).json({ success: false, message: 'Full name, shop name, email, phone, and password are required' });

    const exists = await Seller.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const seller = await Seller.create({
      fullName,
      shopName,
      email,
      phone,
      password: hashed,
      avatar: '',
    });

    const payload = {
      id: seller._id.toString(),
      role: 'seller',
      email: seller.email || '',
      fullName: seller.fullName,
      shopName: seller.shopName,
      phone: seller.phone || '',
      avatar: seller.avatar || '',
    };
    const token = generateToken(payload);

    res.status(201).json({
      success: true,
      token,
      role: 'seller',
      user: {
        id: seller._id.toString(),
        fullName: seller.fullName,
        email: seller.email || '',
        shopName: seller.shopName,
        phone: seller.phone || '',
        avatar: seller.avatar || '',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
