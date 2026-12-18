// src/App.tsx
import { ThemeProvider } from './app/components/ThemeProvider';
import { LanguageProvider } from '@/context/LanguageContext';
import Header from './app/components/Header';
import Footer from './app/components/Footer';
import ServiceWorkerRegister from './app/components/ServiceWorkerRegister';
import Home from './app/page';

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <ServiceWorkerRegister />
        <Header />
        <main className="flex-1 w-full bg-slate-50/50 dark:bg-slate-950/20">
          <Home />
        </main>
        <Footer />
      </ThemeProvider>
    </LanguageProvider>
  );
}
