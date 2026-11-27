
import { useEffect, useState } from "react";
import { Plus, RefreshCw, Wallet as WalletIcon, Info } from "lucide-react";
import walletService from "../services/walletService";
import WalletBalance from "../components/WalletBalance";
import TransactionList from "../components/TransactionList";

function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadWalletData = async () => {
    try {
      setError("");

      const [walletResponse, transactionResponse] = await Promise.all([
        walletService.getWallet(),
        walletService.getTransactions(),
      ]);

      setWallet(walletResponse.wallet || walletResponse);
      setTransactions(transactionResponse.transactions || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load wallet details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWalletData();
  }, []);

  const handleAddMoney = async (event) => {
    event.preventDefault();

    const value = Number(amount);

    if (!Number.isFinite(value) || value < 1 || value > 10000) {
      setError("Enter an amount between ₹1 and ₹10,000.");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setMessage("");

      await walletService.addDemoCredit(value);

      setAmount("");
      setMessage("Demo money added successfully!");
      await loadWalletData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to add money. Please try again."
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-blue-600" size={30} />
          <p className="mt-3 text-sm text-gray-500">Loading your wallet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
              <WalletIcon size={17} />
              SmartPark Account
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-gray-950">
              My Wallet
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your parking payments and wallet activity.
            </p>
          </div>

          <button
            onClick={loadWalletData}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 sm:self-auto"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <WalletBalance wallet={wallet} />

            <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-gray-900">
                  Add money
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Add demo funds to test SmartPark wallet payments.
                </p>
              </div>

              <form onSubmit={handleAddMoney}>
                <label
                  htmlFor="walletAmount"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Amount (INR)
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-gray-500">
                      ₹
                    </span>

                    <input
                      id="walletAmount"
                      type="number"
                      min="1"
                      max="10000"
                      step="0.01"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="Enter amount"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={adding || !amount}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {adding ? (
                      <RefreshCw size={17} className="animate-spin" />
                    ) : (
                      <Plus size={18} />
                    )}
                    {adding ? "Adding..." : "Add money"}
                  </button>
                </div>

                <p className="mt-3 text-xs text-gray-400">
                  Minimum ₹1 · Maximum ₹10,000 per demo top-up
                </p>
              </form>
            </div>

            <div className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
              <Info className="mt-0.5 shrink-0 text-blue-600" size={19} />
              <p className="text-xs leading-5 text-blue-800">
                <strong>Demo mode:</strong> Adding money here only credits
                test funds to your SmartPark wallet. It does not process a
                real payment or charge your bank account.
              </p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <TransactionList transactions={transactions} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default WalletPage;
