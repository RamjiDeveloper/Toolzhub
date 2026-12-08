function ToolPlaceholder({ title, description }) {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-3xl">

        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-lg">

          <div className="text-5xl">
            🛠️
          </div>

          <h1 className="mt-6 text-4xl font-extrabold text-slate-900">
            {title}
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-slate-500">
            {description}
          </p>

          <div className="mt-8 rounded-xl bg-blue-50 px-5 py-4 text-sm font-medium text-blue-700">
            This tool is coming soon.
          </div>

        </div>

      </div>
    </main>
  );
}

export default ToolPlaceholder;