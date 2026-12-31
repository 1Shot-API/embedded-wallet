import type { ReactNode } from "react";

export interface IPaymentFeeLayoutProps {
  title: string;
  error?: string | null;
  /** Muted line under the title. */
  notice?: string | null;
  feeLabel: string;
  /** Fee amount and its token. */
  fee: ReactNode;
  payWithLabel?: string;
  /** The "Pay with" control or summary; omitted when there is no choice. */
  payWith?: ReactNode;
}

/** Layout of the network fee section shared by the EVM and Solana fee pickers. */
export function PaymentFeeLayout({
  title,
  error,
  notice,
  feeLabel,
  fee,
  payWithLabel,
  payWith,
}: IPaymentFeeLayoutProps) {
  return (
    <div className="mt-4 flex flex-col gap-2 border-t pt-3">
      <p className="text-muted-foreground text-[0.8rem] font-medium">{title}</p>
      {error ? <p className="text-destructive text-sm">{error}</p> : null}
      {notice ? (
        <p className="text-muted-foreground text-[0.8rem]">{notice}</p>
      ) : null}
      <p className="flex flex-wrap items-center gap-2 text-sm">
        <span>{feeLabel}</span>
        <span className="inline-flex flex-wrap items-center gap-1.5">
          {fee}
        </span>
      </p>
      {payWith ? (
        <div className="text-muted-foreground flex flex-col gap-1 text-[0.8rem]">
          {payWithLabel ? <span>{payWithLabel}</span> : null}
          {payWith}
        </div>
      ) : null}
    </div>
  );
}
