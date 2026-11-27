
import express from "express";
import jwt from "jsonwebtoken";

import admin from "../../config/firebase.js";
import User from "../users/user.model.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = express.Router();

const createToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { userId: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  avatar: user.avatar || "",
  role: user.role,
  isActive: user.isActive,
});

// GOOGLE SIGN-IN
router.post("/google", async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Firebase ID token is required.",
      });
    }

    // Verify the Firebase ID token
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    const {
      uid,
      email,
      email_verified,
      name,
      picture,
    } = decodedToken;

    if (!email || !email_verified) {
      return res.status(403).json({
        success: false,
        message: "Please use a verified Google account.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find an existing account by Firebase UID or verified email
    let user = await User.findOne({
      $or: [
        { firebaseUid: uid },
        { email: normalizedEmail },
      ],
    });

    if (user) {
      if (!user.isActive) {
        return res.status(403).json({
          success: false,
          message: "Your account is inactive.",
        });
      }

      // Link an existing account to its verified Google identity
      user.firebaseUid = uid;
      user.name = name || user.name;
      user.avatar = picture || user.avatar || "";

      await user.save();
    } else {
      user = await User.create({
        firebaseUid: uid,
        name: name || "SmartPark User",
        email: normalizedEmail,
        avatar: picture || "",
        phone: "",
      });
    }

    const token = createToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Google sign-in successful.",
      token,
      user: safeUser(user),
    });
  } catch (error) {
    console.error("Google authentication error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This Google account is already linked.",
      });
    }

    if (
      error.code?.startsWith("auth/") ||
      error.code === "auth/id-token-expired"
    ) {
      return res.status(401).json({
        success: false,
        message: "Google authentication failed. Please sign in again.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to authenticate with Google.",
    });
  }
});

// GET CURRENT USER
router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user: safeUser(user),
    });
  } catch (error) {
    console.error("Profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your profile.",
    });
  }
});

// UPDATE CURRENT USER PROFILE
router.patch("/me", authenticate, async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 60
      ) {
        return res.status(400).json({
          success: false,
          message: "Name must be between 2 and 60 characters.",
        });
      }

      updates.name = name.trim();
    }

    if (phone !== undefined) {
      updates.phone = String(phone).trim();
    }

    if (avatar !== undefined) {
      updates.avatar = String(avatar).trim();
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: safeUser(user),
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update your profile.",
    });
  }
});

export default router;
