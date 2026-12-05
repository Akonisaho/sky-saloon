export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm rounded-[2rem] border-4 border-white bg-white p-8 text-center shadow-[0_30px_60px_-30px_rgba(255,79,154,.7)]">
        <p className="font-script text-6xl text-hot">Sky</p>
        <h1 className="font-display text-2xl">{title}</h1>
        <p className="mt-1 text-sm text-plum/60">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
