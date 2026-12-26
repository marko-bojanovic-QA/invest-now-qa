import { type FormEvent, useEffect, useState } from 'react';
import { api, errorCode } from './api.ts';
import { type TextKey, useTranslator } from './i18n.ts';

const EXAMPLES: TextKey[] = ['assistant.example1', 'assistant.example2', 'assistant.example3', 'assistant.example4'];

export interface Exchange {
  id: number;
  question: string;
  answer?: string;
  error?: string;
}

interface Props {
  exchanges: Exchange[];
  setExchanges: (update: (previous: Exchange[]) => Exchange[]) => void;
  onSignedOut: () => void;
}

export function Assistant({ exchanges, setExchanges, onSignedOut }: Props) {
  const { t, errorText, language } = useTranslator();
  const [question, setQuestion] = useState('');
  const [mode, setMode] = useState<'demo' | 'claude'>();
  const isBusy = exchanges.some((exchange) => exchange.answer === undefined && exchange.error === undefined);

  useEffect(() => {
    // If this fails, only the note about the mode is missing.
    api.assistantMode().then((result) => setMode(result.mode), () => {});
  }, []);

  const ask = async (text: string) => {
    if (isBusy) return;
    const id = Date.now();
    const finish = (result: Partial<Exchange>) =>
      setExchanges((previous) => previous.map((item) => (item.id === id ? { ...item, ...result } : item)));
    setExchanges((previous) => [...previous, { id, question: text }]);
    try {
      const { answer } = await api.ask(text, language);
      finish({ answer });
    } catch (error) {
      const code = errorCode(error);
      finish({ error: code });
      if (code === 'UNAUTHENTICATED') onSignedOut();
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || isBusy) return;
    setQuestion('');
    void ask(text);
  };

  return (
    <section className="assistant">
      <p className="muted">
        {t('assistant.intro')} {mode && t(`assistant.mode.${mode}`)}
      </p>

      <div role="log" aria-label={t('assistant.conversation')} className="conversation">
        {exchanges.map((exchange) => (
          <article key={exchange.id}>
            <p className="question">{exchange.question}</p>
            {exchange.error ? (
              <p role="alert" className="message error">
                {errorText(exchange.error)}
              </p>
            ) : (
              <p className="answer" data-testid="answer">
                {exchange.answer ?? t('assistant.thinking')}
              </p>
            )}
          </article>
        ))}
      </div>

      <div className="examples" role="group" aria-label={t('assistant.examples')}>
        {EXAMPLES.map((key) => (
          <button key={key} type="button" disabled={isBusy} onClick={() => ask(t(key))}>
            {t(key)}
          </button>
        ))}
      </div>

      <form onSubmit={submit}>
        <label htmlFor="question">{t('assistant.question')}</label>
        <div className="ask">
          <input
            id="question"
            type="text"
            autoComplete="off"
            maxLength={500}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
          <button type="submit" className="primary" disabled={isBusy}>
            {t('assistant.ask')}
          </button>
        </div>
      </form>
    </section>
  );
}
