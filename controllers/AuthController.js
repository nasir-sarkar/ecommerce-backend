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
