export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-60 border-r border-neutral-800 p-4">Sidebar</aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
