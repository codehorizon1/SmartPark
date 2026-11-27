
import { Router } from "express";
import mongoose from "mongoose";

import Wallet from "./wallet.model.js";
import WalletTransaction from "./wallet-transaction.model.js";
import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

// GET /api/wallet
// Get the logged-in user's wallet
router.get("/", async (req, res) => {
  try {
    let wallet = await Wallet.findOne({
      userId: req.user.userId,
    });

    if (!wallet) {
      wallet = await Wallet.create({
        userId: req.user.userId,
        balance: 0,
      });
    }

    return res.status(200).json({
      success: true,
      wallet,
    });
  } catch (error) {
    console.error("Wallet retrieval error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve wallet.",
    });
  }
});

// GET /api/wallet/transactions
// Get wallet transaction history
router.get("/transactions", async (req, res) => {
  try {
    const transactions = await WalletTransaction.find({
      userId: req.user.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error("Wallet transaction error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve transactions.",
    });
  }
});

// POST /api/wallet/demo-credit
// Add demo credits for project testing only
router.post("/demo-credit", async (req, res) => {
  const amount = Number(req.body.amount);

  if (!Number.isFinite(amount) || amount < 1 || amount > 10000) {
    return res.status(400).json({
      success: false,
      message: "Enter a demo credit amount between ₹1 and ₹10,000.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let updatedWallet;
    let transaction;

    await session.withTransaction(async () => {
      let wallet = await Wallet.findOne({
        userId: req.user.userId,
      }).session(session);

      if (!wallet) {
        [wallet] = await Wallet.create(
          [{
            userId: req.user.userId,
            balance: 0,
          }],
          { session }
        );
      }

      if (!wallet.isActive) {
        throw new Error("Wallet is inactive.");
      }

      wallet.balance += amount;
      await wallet.save({ session });

      [transaction] = await WalletTransaction.create(
        [{
          userId: req.user.userId,
          walletId: wallet._id,
          type: "credit",
          amount,
          description: "SmartPark demo wallet credit",
          reference: `DEMO-${new mongoose.Types.ObjectId()}`,
          status: "completed",
          balanceAfter: wallet.balance,
        }],
        { session }
      );

      updatedWallet = wallet;
    });

    return res.status(200).json({
      success: true,
      message: "Demo credits added successfully.",
      wallet: updatedWallet,
      transaction,
    });
  } catch (error) {
    console.error("Demo wallet credit error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to add demo credits.",
    });
  } finally {
    await session.endSession();
  }
});

export default router;
