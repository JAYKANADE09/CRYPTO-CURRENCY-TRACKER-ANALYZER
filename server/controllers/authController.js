const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Portfolio = require('../models/Portfolio');
const Watchlist = require('../models/Watchlist');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email and password.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const user = await User.create({ name, email, password });

    // Create empty portfolio and watchlist for new user
    await Portfolio.create({ user: user._id, holdings: [] });
    await Watchlist.create({ user: user._id, coins: [] });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      preferredCurrency: user.preferredCurrency,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      preferredCurrency: user.preferredCurrency,
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me  (protected)
const getMe = async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    preferredCurrency: req.user.preferredCurrency,
    createdAt: req.user.createdAt,
  });
};

// PUT /api/auth/currency  (protected)
const updateCurrency = async (req, res, next) => {
  try {
    const { currency } = req.body;
    if (!['USD', 'INR'].includes(currency)) {
      return res.status(400).json({ message: 'Currency must be USD or INR.' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { preferredCurrency: currency },
      { new: true }
    );
    res.json({ preferredCurrency: user.preferredCurrency });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, updateCurrency };
