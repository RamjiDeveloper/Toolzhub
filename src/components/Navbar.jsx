import { Link } from "react-router-dom";
import assets from "../assets/assets";

function Navbar() {
  return (
    <>
    <nav className="sticky mt-5 top-0 max-w-full z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between" style={{padding:"8px 50px"}} >

        <div>
          {/* Logo */}
        <Link
          to="/"
          
        >
          <img src={assets.logo} alt="" className="h-11 w-auto "/>
        </Link>
        </div>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-8 md:flex">

          <Link
            to="/"
            className="text-sm font-medium text-slate-600 transition hover:text-red-600"
          >
            Home
          </Link>

          <Link
            to="/tools/image"
            className="text-sm font-medium text-slate-600 transition hover:text-red-600"
          >
            Image Tools
          </Link>

          <a
            href="/#categories"
            className="text-sm font-medium text-slate-600 transition hover:text-red-600"
          >
            Categories
          </a>

          <a
            href="/#about"
            className="text-sm font-medium text-slate-600 transition hover:text-red-600"
          >
            About
          </a>

        </div>

        {/* Mobile Button */}
        <button
          className="rounded-lg p-2 text-2xl text-slate-700 md:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>

      </div>
    </nav>
    
    </>
  );
}

export default Navbar;