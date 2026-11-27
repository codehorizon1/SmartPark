
import { Wallet, ShieldCheck, IndianRupee } from "lucide-react";

function WalletBalance({ wallet }) {
  const balance = Number(wallet?.balance || 0);

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#102b63] via-[#17418c] to-[#2563c7] p-7 text-white shadow-xl shadow-blue-900/10">
      <div className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/5" />
      <div className="absolute -bottom-20 right-20 h-48 w-48 rounded-full bg-white/5" />

      <div className="relative z-10 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-blue-100">
            <Wallet size={18} />
            SmartPark Wallet
          </div>

          <p className="mt-7 text-sm text-blue-100">
            Available balance
          </p>

          <div className="mt-2 flex items-center gap-1">
            <IndianRupee size={30} strokeWidth={2.5} />
            <h2 className="text-4xl font-bold tracking-tight">
              {balance.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h2>
          </div>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 p-3">
          <Wallet size={25} />
        </div>
      </div>

      <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/15 pt-5">
        <div className="flex items-center gap-2 text-xs text-blue-100">
          <ShieldCheck size={16} />
          Secure wallet
        </div>

        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
          {wallet?.isActive === false ? "Inactive" : "Active"}
        </span>
      </div>
    </section>
  );
}

export default WalletBalance;
