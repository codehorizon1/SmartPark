
import {
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  ReceiptText,
} from "lucide-react";

function TransactionList({ transactions = [] }) {
  const getTransactionStyle = (type) => {
    switch (type) {
      case "credit":
        return {
          icon: ArrowDownLeft,
          color: "text-emerald-600",
          background: "bg-emerald-50",
          label: "Money added",
          sign: "+",
        };

      case "refund":
        return {
          icon: RotateCcw,
          color: "text-blue-600",
          background: "bg-blue-50",
          label: "Refund",
          sign: "+",
        };

      default:
        return {
          icon: ArrowUpRight,
          color: "text-orange-600",
          background: "bg-orange-50",
          label: "Payment",
          sign: "-",
        };
    }
  };

  return (
    <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Recent transactions
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Your wallet activity
          </p>
        </div>

        <ReceiptText className="text-gray-400" size={22} />
      </div>

      {transactions.length === 0 ? (
        <div className="py-12 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50">
            <ReceiptText size={25} className="text-gray-400" />
          </div>

          <p className="font-semibold text-gray-700">
            No transactions yet
          </p>
          <p className="mt-1 text-sm text-gray-400">
            Your wallet activity will appear here.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {transactions.map((transaction) => {
            const style = getTransactionStyle(transaction.type);
            const Icon = style.icon;

            return (
              <div
                key={transaction._id}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${style.background} ${style.color}`}
                  >
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {transaction.description || style.label}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {transaction.createdAt
                        ? new Date(transaction.createdAt).toLocaleString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )
                        : "Date unavailable"}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className={`text-sm font-bold ${style.color}`}>
                    {style.sign}₹
                    {Number(transaction.amount || 0).toLocaleString(
                      "en-IN",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}
                  </p>

                  <p className="mt-1 text-xs capitalize text-gray-400">
                    {transaction.status || "completed"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default TransactionList;
