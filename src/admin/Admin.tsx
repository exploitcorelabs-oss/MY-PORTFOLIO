import { ExternalLink, FolderKanban, Inbox, LayoutDashboard, LogOut, SlidersHorizontal, UserRound, Wrench } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Navigate, NavLink, Route, Routes } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { hasDatabase } from '../lib/env';
import { AuthProvider, useAuth } from './auth';
import { InquiriesPage } from './Inquiries';
import { Gate, Login, NewPassword } from './Login';
import { Overview } from './Overview';
import { ProfilePage } from './Profile';
import { ProjectEditor } from './ProjectEditor';
import { ProjectsPage } from './Projects';
import { ServiceEditor, ServicesPage } from './Services';
import { SettingsPage } from './Settings';

const LINKS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/services', label: 'Services', icon: Wrench },
  { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox },
  { to: '/admin/profile', label: 'Profile', icon: UserRound },
  { to: '/admin/settings', label: 'Site settings', icon: SlidersHorizontal },
];

export default function Admin() {
  return (
    <>
      <Helmet>
        <title>Dashboard | Dickson Emmanuel</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {hasDatabase ? (
        <AuthProvider>
          <Guard />
        </AuthProvider>
      ) : (
        <Gate title="No database is connected">
          <p className="mt-4 text-mute">
            Set <code className="tech text-fg">VITE_SUPABASE_URL</code> and{' '}
            <code className="tech text-fg">VITE_SUPABASE_ANON_KEY</code>, then build the site again. The README lists the steps.
          </p>
          <Button to="/" variant="outline" className="mt-7">
            Go to the site
          </Button>
        </Gate>
      )}
    </>
  );
}

function Guard() {
  const { access, email, signOut } = useAuth();
  if (access === 'checking')
    return (
      <Gate title="Checking your access">
        <div role="status" className="skeleton mt-6 h-3 w-full" />
      </Gate>
    );
  if (access === 'error')
    return (
      <Gate title="The dashboard could not connect">
        <p className="mt-4 text-mute">Check your connection. If it keeps happening, check that the Supabase project is running.</p>
        <Button className="mt-7" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </Gate>
    );
  if (access === 'signed_out') return <Login />;
  if (access === 'refused')
    return (
      <Gate title="This account is not an administrator">
        <p className="mt-4 text-mute">You are signed in as {email}. Sign in with an account that has the admin role.</p>
        <Button className="mt-7" onClick={signOut}>
          Use another account
        </Button>
      </Gate>
    );
  return (
    <Routes>
      <Route path="new-password" element={<NewPassword />} />
      <Route path="*" element={<Shell />} />
    </Routes>
  );
}

function Shell() {
  const { email, signOut } = useAuth();
  return (
    <div className="min-h-svh bg-ink lg:grid lg:grid-cols-[15.5rem_1fr]">
      <header className="sticky top-0 z-30 border-line bg-panel max-lg:border-b lg:h-svh lg:border-r">
        <div className="flex h-full flex-col lg:p-5">
          <div className="flex items-center justify-between px-5 py-3 lg:px-3 lg:py-2">
            <p className="font-display font-semibold tracking-tight">Dashboard</p>
            <div className="flex lg:hidden">
              <a href="/" aria-label="View site" className="p-3 text-mute hover:text-fg">
                <ExternalLink className="size-4" aria-hidden />
              </a>
              <button type="button" onClick={signOut} aria-label="Sign out" className="p-3 text-mute hover:text-fg">
                <LogOut className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <nav aria-label="Dashboard" className="overflow-x-auto max-lg:px-3 lg:mt-7">
            <ul className="flex gap-1 lg:flex-col">
              {LINKS.map(({ to, label, icon: Icon, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 border-b-2 px-3 py-2.5 text-[0.925rem] whitespace-nowrap transition-colors lg:rounded-md lg:border-b-0 ${
                        isActive ? 'border-accent text-fg lg:bg-fg/[0.07]' : 'border-transparent text-mute hover:text-fg'
                      }`
                    }
                  >
                    <Icon className="size-4 max-sm:hidden" aria-hidden />
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto hidden space-y-1 border-t border-line pt-4 text-sm lg:block">
            <p className="truncate px-3 pb-2 text-mute" title={email}>
              {email}
            </p>
            <a href="/" className="flex items-center gap-3 rounded-md px-3 py-2 text-mute hover:text-fg">
              <ExternalLink className="size-4" aria-hidden />
              View site
            </a>
            <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-mute hover:text-fg">
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl min-w-0 px-5 py-9 sm:px-8 lg:py-12">
        <Routes>
          <Route index element={<Overview />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:id" element={<ProjectEditor />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="services/:id" element={<ServiceEditor />} />
          <Route path="inquiries" element={<InquiriesPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
