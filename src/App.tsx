import { Routes, Route, NavLink } from 'react-router-dom';
import { RosterDataProvider } from './context/RosterDataContext';
import { MainRosterPage } from './pages/MainRosterPage';
import { NewEmployeeRosterPage } from './pages/NewEmployeeRosterPage';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `flex min-h-11 items-center border-b-[3px] px-1 pt-[3px] text-[15px] font-medium transition-colors focus-visible:outline-white ${
    isActive ? 'border-shift-day text-white' : 'border-transparent text-slate-300 hover:text-white'
  }`;

function App() {
  return (
    <RosterDataProvider>
      <header className="bg-ink">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-10 px-4 sm:px-6">
          <div className="flex min-h-12 items-center gap-2.5 text-lg font-bold text-white">
            <svg viewBox="0 0 20 16" className="h-4 w-5" aria-hidden="true">
              <path d="M0 0h12v4H0z" fill="#E3A008" />
              <path d="M0 6h20v4H0z" fill="#34B08F" />
              <path d="M9 12h11v4H9z" fill="#9C85EA" />
            </svg>
            AI Roster Generator
          </div>
          <nav aria-label="Main" className="flex gap-6">
            <NavLink to="/" end className={navClass}>Monthly roster</NavLink>
            <NavLink to="/new-employee-roster" className={navClass}>New employees</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8">
        <Routes>
          <Route path="/" element={<MainRosterPage />} />
          <Route path="/new-employee-roster" element={<NewEmployeeRosterPage />} />
        </Routes>
      </main>
    </RosterDataProvider>
  );
}

export default App;
