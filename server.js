require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const path = require('path');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json()); // To handle JSON requests
app.use(cors());

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/userDB', );

const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String
});

const User = mongoose.model('User', userSchema);
app.use(express.static(path.join(__dirname, 'public')));

// Email transporter setup with Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS // Use App Password if 2FA is enabled
  }
});

// Serve main page
app.get('/web.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'web.html'));
});

// Serve login page
app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Serve register page
app.get('/register.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.post('/register', (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  User.findOne({ email: email })
    .then(existingUser => {
      if (existingUser) {
        return res.status(400).json({ success: false, message: 'User already exists' });
      }
      bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ success: false, message: 'Error occurred' });
        }
        const verificationToken = crypto.randomBytes(20).toString('hex');
        const newUser = new User({
          firstName,
          lastName,
          email,
          password: hashedPassword,
          verificationToken
        });
        newUser.save()
          .then(() => {
            const verificationUrl = `http://localhost:3000/verify-email?token=${verificationToken}`;
            const mailOptions = {
              from: process.env.EMAIL_USER,
              to: email,
              subject: 'Email Verification',
              text: `Hello ${firstName},\n\nPlease verify your email by clicking the link below:\n${verificationUrl}\n\nBest Regards,\nYour Website Team`
            };
            transporter.sendMail(mailOptions, (error, info) => {
              if (error) {
                console.error(error);
                return res.status(500).json({ success: false, message: 'Error occurred while sending email' });
              } else {
                console.log('Email sent: ' + info.response);
                res.status(200).json({ success: true, message: 'Please check your email for verification.' });
              }
            });
          })
          .catch(err => {
            console.error(err);
            res.status(500).json({ success: false, message: 'Error occurred' });
          });
      });
    })
    .catch(err => {
      console.error(err);
      res.status(500).json({ success: false, message: 'Error occurred' });
    });
});

app.get('/verify-email', (req, res) => {
  const { token } = req.query;
  User.findOneAndUpdate({ verificationToken: token }, { verificationToken: null }, { new: true })
    .then(user => {
      if (!user) {
        return res.status(400).send('Invalid or expired token.');
      }
      res.redirect('/dashboard.html'); // Redirect to the dashboard
    })
    .catch(err => {
      console.error(err);
      res.status(500).send('Error occurred');
    });
});



// Handle user login
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  User.findOne({ email: email })
    .then(foundUser => {
      if (!foundUser) {
        return res.status(401).send('Invalid login credentials');
      }
      bcrypt.compare(password, foundUser.password, (err, isMatch) => {
        if (err) {
          console.log(err);
          res.status(500).send('Error occurred');
        } else if (isMatch) {
          res.redirect('/dashboard.html');
        } else {
          res.status(401).send('Invalid login credentials');
        }
      });
    })
    .catch(err => {
      console.error(err);
      res.status(500).send('Error occurred');
    });
});

// Serve dashboard page
app.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});
