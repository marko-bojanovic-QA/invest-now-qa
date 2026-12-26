import { useEffect, useRef, useState } from 'react';
import { api, errorCode, type Side, type Stock, type Transaction } from './api.ts';
import { CompanyMark } from './CompanyMark.tsx';
import { useTranslator } from './i18n.ts';

export interface Order {
  clientOrderId: string;
  side: Side;
  stock: Stock;
  quantity: number;
  totalCents: number;
  cashAfterCents: number;
}

interface Props {
  order: Order;
  onDone: (transaction: Transaction) => Promise<void>;
  onRejected: (code: string) => void;
  onClose: () => void;
  refresh: () => Promise<void>;
}

export function OrderDialog({ order, onDone, onRejected, onClose, refresh }: Props) {
  const { t, errorText, money, number } = useTranslator();
  const dialog = useRef<HTMLDialogElement>(null);
  const isSending = useRef(false);
  const [isBusy, setIsBusy] = useState(false);
  const [isUnsure, setIsUnsure] = useState(false);
  const { side, stock, quantity } = order;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  const confirm = async () => {
    // A ref, because a second click can come before the button is drawn as disabled.
    if (isSending.current) return;
    isSending.current = true;
    setIsBusy(true);
    try {
      const { clientOrderId } = order;
      await onDone(await api.placeOrder({ clientOrderId, side, symbol: stock.symbol, quantity }));
    } catch (error) {
      isSending.current = false;
      setIsBusy(false);
      const code = errorCode(error);
      // With no answer the order may still have gone through. The dialog stays open,
      // and trying again sends the same clientOrderId, so it cannot be executed twice.
      if (code === 'NETWORK') setIsUnsure(true);
      else onRejected(code);
    }
  };

  const close = () => {
    if (isBusy) return;
    onClose();
    if (isUnsure) void refresh();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="dialog-head">
        <CompanyMark symbol={stock.symbol} />
        <h2 id="dialog-title">{t(side === 'BUY' ? 'order.buyStock' : 'order.sellStock', { name: stock.name })}</h2>
      </div>
      <dl className="lines">
        <div>
          <dt>{t('table.quantity')}</dt>
          <dd>{number(quantity)}</dd>
        </div>
        <div>
          <dt>{t('table.price')}</dt>
          <dd>{money(stock.priceCents)}</dd>
        </div>
        <div className="lines-total">
          <dt>{t('table.total')}</dt>
          <dd data-testid="dialog-total">{money(order.totalCents)}</dd>
        </div>
        <div>
          <dt>{t('dialog.cashAfter')}</dt>
          <dd data-testid="cash-after">{money(order.cashAfterCents)}</dd>
        </div>
      </dl>
      {isUnsure && (
        <p role="alert" className="message error">
          {errorText('NETWORK')} {t('dialog.safeRetry')}
        </p>
      )}
      <div className="dialog-actions">
        <button type="button" className="secondary" disabled={isBusy} onClick={close}>
          {t('dialog.cancel')}
        </button>
        <button type="button" className="primary" disabled={isBusy} onClick={confirm}>
          {t(side === 'BUY' ? 'dialog.confirmBuy' : 'dialog.confirmSell')}
        </button>
      </div>
    </dialog>
  );
}
