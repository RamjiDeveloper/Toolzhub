
import { Link } from "react-router-dom";
function CategoryCard({ icon, title, description, path }) {
  return (
    <Link to={path} className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-xl hover:shadow-red-100/50 relative hidden" style={{margin: "0px", display: "block", padding: "10px 20px", position: "relative", zIndex: "2", fontWeight: "400"}}>

      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl text-2xl transition group-hover:text-white">
        <img
          src={icon}
          alt={title}
          className="h-10 w-10 object-contain"
        />
      </div>

      <h3 className="text-xl font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>

      <button className="mt-6 text-sm font-semibold text-red-600 transition hover:text-red-800">
        Explore Tools →
      </button>

    </Link>
  );
}

export default CategoryCard;