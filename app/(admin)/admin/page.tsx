import { getSession } from '@/lib/auth';
import { getAdminPublications, getInfo, getMessages, getServices, getSettings } from '@/lib/queries';
import LoginForm from '@/components/admin/LoginForm';
import AdminApp from '@/components/admin/AdminApp';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getSession();
  if (!session) return <LoginForm />;
  const [publications, info, services, messages, settings] = await Promise.all([
    getAdminPublications(), getInfo(true), getServices(true), getMessages(), getSettings(),
  ]);
  return <AdminApp email={session.email} publications={publications} info={info} services={services} messages={messages} settings={settings} />;
}
