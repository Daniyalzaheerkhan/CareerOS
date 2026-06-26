const User = require('../models/User');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id)
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, password, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (email) user.email = email;

    if (newPassword) {
      if (!password || !(await user.comparePassword(password, user.password))) {
        return res.status(401).json({ message: 'Incorrect current password' });
      }
      user.password = newPassword;
    }

    await user.save();
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.githubAuth = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: 'No authorization code provided' });

    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      },
      {
        headers: { Accept: 'application/json' },
      }
    );

    console.log('GitHub /access_token response:', tokenResponse.data);

    const accessToken = tokenResponse.data.access_token;
    if (!accessToken) {
       return res.status(400).json({ message: 'Failed to obtain access token' });
    }

    console.log('Got access token:', accessToken);

    const { data: githubUser } = await axios.get('https://api.github.com/user', {
      headers: { 
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'CareerOS-App/1.0',
        'X-GitHub-Api-Version': '2022-11-28'
      },
    });

    let { data: emails } = await axios.get('https://api.github.com/user/emails', {
      headers: { 
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'CareerOS-App/1.0',
        'X-GitHub-Api-Version': '2022-11-28'
      },
    });

    const primaryEmail = emails.find((e) => e.primary)?.email || emails[0]?.email;
    if (!primaryEmail) return res.status(400).json({ message: 'GitHub account has no email' });

    let user = await User.findOne({ 
      $or: [{ githubId: githubUser.id.toString() }, { email: primaryEmail }] 
    });

    if (!user) {
      user = await User.create({
        name: githubUser.name || githubUser.login,
        email: primaryEmail,
        githubId: githubUser.id.toString(),
        profileImage: githubUser.avatar_url
      });
    } else if (!user.githubId) {
      user.githubId = githubUser.id.toString();
      if (!user.profileImage) user.profileImage = githubUser.avatar_url;
      await user.save();
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
      token: generateToken(user._id)
    });
  } catch (error) {
    console.error('GitHub Auth Error:', error.response?.data || error.message);
    res.status(500).json({ message: 'Authentication failed' });
  }
};
