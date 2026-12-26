import { NavLink, Outlet } from 'react-router-dom';
import { BUSINESS } from '../config';

const links = [
  { to: '/', label: 'Inicio' },
  { to: '/workshops', label: 'Talleres' },
  { to: '/admin', label: 'Administrar' },
];

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-800">
      <header className="border-b border-stone-200 bg-white">
        <nav className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xl font-semibold text-amber-800">{BUSINESS.name}</span>
          <ul className="flex gap-5">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    isActive ? 'font-semibold text-amber-800' : 'text-stone-600 hover:text-amber-800'
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 py-4 text-center text-sm text-stone-500">
        {BUSINESS.name} · {BUSINESS.tagline}
      </footer>
    </div>
  );
}
