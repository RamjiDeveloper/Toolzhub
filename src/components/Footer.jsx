function Footer() {
  return (
    <footer
      id="about"
      className="border-t border-slate-800 bg-slate-950 px-5 py-14 text-white"
    >
      <div className="mx-auto max-w-7xl text-center">

        <h2 className="text-2xl font-extrabold">
          Toolz<span className="text-blue-500">Hub</span>
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
          Simple, powerful and useful online tools
          for everyone.
        </p>

        <div className="mt-8 border-t border-slate-800 pt-6">
          <p className="text-xs text-slate-500">
            © 2026 ToolzHub. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;