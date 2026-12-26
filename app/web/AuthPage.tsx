import { type FormEvent, useState } from 'react';
import { DEMO_ACCOUNT } from '../shared/demo-account.ts';
import { api, errorCode } from './api.ts';
import { CompanyMark } from './CompanyMark.tsx';
import { useTranslator } from './i18n.ts';

interface Props {
  initialError?: string;
  onSignedIn: () => Promise<void>;
}

export function AuthPage({ initialError, onSignedIn }: Props) {
  const { t, errorText } = useTranslator();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [isBusy, setIsBusy] = useState(false);
  const isLogin = mode === 'login';

  const signIn = async (send: () => Promise<unknown>) => {
    setIsBusy(true);
    setError(undefined);
    try {
      await send();
      await onSignedIn();
    } catch (caught) {
      setError(errorCode(caught));
    } finally {
      setIsBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void signIn(() => (isLogin ? api.login(email, password) : api.register(email, password)));
  };

  const switchMode = () => {
    setMode(isLogin ? 'register' : 'login');
    setError(undefined);
  };

  return (
    <section className="auth">
      <div className="poster" aria-hidden="true">
        {['NLYS', 'HAVN', 'SMRB', 'CYKL', 'KOBR'].map((symbol) => (
          <CompanyMark key={symbol} symbol={symbol} />
        ))}
      </div>
      <div>
        <h1>{t(isLogin ? 'auth.login' : 'auth.register')}</h1>
        <p className="muted">{t('app.tagline')}</p>
        {/* noValidate: the browser's own messages would follow the browser's language, not the app's. */}
        <form onSubmit={submit} noValidate>
          <label htmlFor="email">{t('auth.email')}</label>
          <input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="password">{t('auth.password')}</label>
          <input
            id="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            aria-describedby={isLogin ? undefined : 'password-hint'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {!isLogin && (
            <small id="password-hint" className="muted">
              {t('auth.passwordHint')}
            </small>
          )}
          {error && (
            <p role="alert" className="message error">
              {errorText(error)}
            </p>
          )}
          <button type="submit" className="primary" disabled={isBusy}>
            {t(isLogin ? 'auth.login' : 'auth.register')}
          </button>
        </form>
        <button
          type="button"
          className="secondary"
          disabled={isBusy}
          onClick={() => signIn(() => api.login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password))}
        >
          {t('auth.demo')}
        </button>
        <button type="button" className="link" onClick={switchMode}>
          {t(isLogin ? 'auth.toRegister' : 'auth.toLogin')}
        </button>
      </div>
    </section>
  );
}
