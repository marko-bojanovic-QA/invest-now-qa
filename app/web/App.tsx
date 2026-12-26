import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, errorCode, type Portfolio, type Stock, type Transaction } from './api.ts';
import { AuthPage } from './AuthPage.tsx';
import { Dashboard } from './Dashboard.tsx';
import { createTranslator, type Language, loadLanguage, saveLanguage, TranslatorContext } from './i18n.ts';
import { pageLink, PAGES, parseRoute, useHash } from './route.ts';

export interface AccountData {
  stocks: Stock[];
  portfolio: Portfolio;
  transactions: Transaction[];
}

type State =
  | { view: 'loading' }
  | { view: 'failed'; error: string }
  | { view: 'signedOut'; error?: string }
  | { view: 'signedIn'; data: AccountData };

export function App() {
  const [language, setLanguage] = useState<Language>(loadLanguage);
  const [state, setState] = useState<State>({ view: 'loading' });
  const translator = useMemo(() => createTranslator(language), [language]);
  const { t } = translator;
  const hash = useHash();
  const route = parseRoute(hash);
  // A stock belongs to the market.
  const currentPage = route.page === 'stock' ? 'market' : route.page;

  useEffect(() => {
    document.documentElement.lang = language;
    saveLanguage(language);
  }, [language]);

  const refresh = useCallback(async () => {
    try {
      const [stocks, portfolio, transactions] = await Promise.all([api.stocks(), api.portfolio(), api.transactions()]);
      setState({ view: 'signedIn', data: { stocks, portfolio, transactions } });
    } catch (error) {
      const code = errorCode(error);
      if (code !== 'UNAUTHENTICATED') {
        setState({ view: 'failed', error: code });
        return;
      }
      // On the first visit there was no session to lose, so there is nothing to report.
      setState((previous) => ({ view: 'signedOut', error: previous.view === 'signedIn' ? code : undefined }));
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const signOut = async () => {
    try {
      await api.logout();
      window.location.hash = '';
      setState({ view: 'signedOut' });
    } catch (error) {
      setState({ view: 'failed', error: errorCode(error) });
    }
  };

  return (
    <TranslatorContext value={translator}>
      <header className="topbar">
        <div className="topbar-inner">
          <span className="brand">Invest Now</span>
          {state.view === 'signedIn' && (
            <nav aria-label={t('nav.label')}>
              {PAGES.map((page) => (
                <a key={page} href={pageLink(page)} aria-current={currentPage === page ? 'page' : undefined}>
                  {t(`nav.${page}`)}
                </a>
              ))}
            </nav>
          )}
          <div className="topbar-actions">
            <div className="languages" role="group" aria-label={t('language.label')}>
              <button type="button" lang="en" aria-label="English" aria-pressed={language === 'en'} onClick={() => setLanguage('en')}>
                EN
              </button>
              <button type="button" lang="da" aria-label="Dansk" aria-pressed={language === 'da'} onClick={() => setLanguage('da')}>
                DA
              </button>
            </div>
            {state.view === 'signedIn' && (
              <button type="button" className="quiet" onClick={signOut}>
                {t('auth.logout')}
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        {state.view === 'loading' && <p role="status">{t('app.loading')}</p>}
        {state.view === 'failed' && (
          <div className="failed">
            <p role="alert" className="message error">
              {translator.errorText(state.error)}
            </p>
            <button type="button" className="primary" onClick={refresh}>
              {t('app.retry')}
            </button>
          </div>
        )}
        {state.view === 'signedOut' && <AuthPage initialError={state.error} onSignedIn={refresh} />}
        {state.view === 'signedIn' && <Dashboard data={state.data} hash={hash} refresh={refresh} />}
      </main>

      <footer>{t('app.disclaimer')}</footer>
    </TranslatorContext>
  );
}
