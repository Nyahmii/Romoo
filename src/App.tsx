import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Page, UserProfile, DailyCheckIn, SleepLog, Goal, Hobby, Movement, ToothLog, ShowerLog } from './types';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import GoalsPage from './components/GoalsPage';
import RecipesPage from './components/RecipesPage';
import HistoryPage from './components/HistoryPage';
import SettingsPage from './components/SettingsPage';
import StatisticsPage from './components/StatisticsPage';
import MedicationsPage from './components/MedicationsPage';
import TrickLibraryPage from './components/TrickLibraryPage';
import StatsPage from './components/StatsPage';
import Onboarding from './components/Onboarding';
import LockScreen from './components/LockScreen';
import { TEETH_KEY } from './utils/teeth';
import { SHOWERS_KEY } from './utils/showers';
import BackupReminder from './components/BackupReminder';
import { hasPin } from './services/appLock';
import { syncWidget } from './services/widgetSync';

type Freq = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'interval';
interface Med { id: string; name: string; emoji: string; dose: string; pillsLeft: number | null; refillAt: number; start: string; end: string; freq: Freq; times: string[]; weekdays: number[]; monthDay: number; intervalDays?: number; remind: boolean; note: string; }
interface Intake { medId: string; date: string; time: string; status: 'taken' | 'skipped'; note: string; }

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isLocked, setIsLocked] = useState(hasPin);
  const [hasOpened, setHasOpened] = useState(!isLocked);
  const hiddenAt = useRef(0);
  const [, refreshDay] = useState(0);
  const [profile, setProfile] = useLocalStorage<UserProfile>('romo-profile', {
    name: '',
    hasCompletedOnboarding: false,
    theme: 'light',
  });
  const [checkIns, setCheckIns] = useLocalStorage<DailyCheckIn[]>('romo-checkins', []);
  const [sleepLogs, setSleepLogs] = useLocalStorage<SleepLog[]>('romo-sleep', []);
  const [goals, setGoals] = useLocalStorage<Goal[]>('romo-goals', []);
  const [hobbies, setHobbies] = useLocalStorage<Hobby[]>('romo-hobbies', []);
  const [movements, setMovements] = useLocalStorage<Movement[]>('romo-movements', []);
  const [showers, setShowers] = useLocalStorage<ShowerLog[]>(SHOWERS_KEY, []);
  const [teeth, setTeeth] = useLocalStorage<ToothLog[]>(TEETH_KEY, []);
  
  const [meds, setMeds] = useLocalStorage<Med[]>('romo-meds-v2', []);
  const [intakes, setIntakes] = useLocalStorage<Intake[]>('romo-intakes-v2', []);

  // Lock again once the app has been out of sight for a minute.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') { hiddenAt.current = Date.now(); return; }
      if (hiddenAt.current && Date.now() - hiddenAt.current > 60_000 && hasPin()) setIsLocked(true);
      hiddenAt.current = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Keep the home-screen widget's snapshot fresh.
  useEffect(() => {
    void syncWidget();
    const onVisibility = () => {
      void syncWidget();
      // The app can stay open overnight, so redraw with the right "today" on return.
      if (document.visibilityState === 'visible') refreshDay((n) => n + 1);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [currentPage, checkIns, meds, intakes]);

  const handleUnlock = useCallback(() => {
    setIsLocked(false);
    setHasOpened(true);
  }, []);

  const openBackups = () => {
    setCurrentPage('settings');
    window.setTimeout(() => document.getElementById('backup')?.scrollIntoView(), 50);
  };

  if (!profile.hasCompletedOnboarding) {
    return <Onboarding onComplete={(name) => setProfile({ ...profile, name, hasCompletedOnboarding: true })} />;
  }

  // Nothing private is drawn until the first unlock.
  if (isLocked && !hasOpened) return <LockScreen onUnlock={handleUnlock} />;

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            checkIns={checkIns}
            setCheckIns={setCheckIns}
            sleepLogs={sleepLogs}
            setSleepLogs={setSleepLogs}
            movements={movements}
            setMovements={setMovements}
            showers={showers}
            setShowers={setShowers}
            teeth={teeth}
            setTeeth={setTeeth}
            profileName={profile.name}
            meds={meds}
            setMeds={setMeds}
            intakes={intakes}
            setIntakes={setIntakes}
          />
        );
      case 'goals':
        return <GoalsPage />;
      case 'recipes':
        return <RecipesPage profile={profile} />;
      case 'history':
        return (
          <HistoryPage
            checkIns={checkIns}
            sleepLogs={sleepLogs}
            movements={movements}
            showers={showers}
            teeth={teeth}
            goals={goals}
            hobbies={hobbies}
          />
        );
      case 'statistics':
        return (
          <StatisticsPage
            checkIns={checkIns}
            sleepLogs={sleepLogs}
            movements={movements}
            goals={goals}
          />
        );
      case 'meds':
        return <MedicationsPage />;
      case 'tricks':
        return <TrickLibraryPage />;
      case 'stats':
        return <StatsPage />;
      case 'settings':
        return (
          <SettingsPage
            profile={profile}
            setProfile={setProfile}
            setCheckIns={setCheckIns}
            setSleepLogs={setSleepLogs}
            setGoals={setGoals}
            setHobbies={setHobbies}
            setMovements={setMovements}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      {isLocked && <LockScreen onUnlock={handleUnlock} />}
      {/* Kept but hidden while locked, so a half-written entry isn't lost. */}
      <div hidden={isLocked}>
        <Layout currentPage={currentPage} setCurrentPage={setCurrentPage} profileName={profile.name}>
          {currentPage === 'dashboard' && <BackupReminder onOpen={openBackups} />}
          {renderPage()}
        </Layout>
      </div>
    </>
  );
}
