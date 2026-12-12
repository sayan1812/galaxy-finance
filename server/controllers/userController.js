import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';
import User from '../models/User.js';

/**
 * Permanently erase all user-scoped financial data from MongoDB Atlas
 * while preserving the user's authentication credentials and account profile.
 */
export const eraseAllFinancialData = async (req, res) => {
  try {
    const userId = req.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    // Execute parallel deletion across all user-scoped financial collections
    const [deletedTransactions, deletedAccounts] = await Promise.all([
      Transaction.deleteMany({ userId }),
      Account.deleteMany({ userId }),
    ]);

    // Reset any user-level custom categories or cached financial balances
    await User.findByIdAndUpdate(userId, {
      $set: {
        customCategories: [],
      },
    });

    console.log(
      `[Financial Data Erase]: Wiped user ${userId} (${deletedAccounts.deletedCount || 0} accounts, ${deletedTransactions.deletedCount || 0} transactions)`
    );

    return res.status(200).json({
      success: true,
      message: 'All financial data permanently erased from cloud database.',
      erased: {
        transactions: deletedTransactions.deletedCount || 0,
        accounts: deletedAccounts.deletedCount || 0,
      },
    });
  } catch (error) {
    console.error('Failed to erase financial data:', error);
    return res.status(500).json({
      error: 'Failed to erase financial data. Please try again.',
    });
  }
};
