import express from 'express';
import { signup, login } from '../controllers/authController.js'; // Assuming you have these controllers

const router = express.Router();

// Define signup and login routes
router.post('/signup', signup);
router.post('/login', login);

export default router;
