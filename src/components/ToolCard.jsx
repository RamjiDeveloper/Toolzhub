import { Link } from "react-router-dom";

function ToolCard({ icon, title, description, path }) {
  return (
    <Link
      to={path}
      className="group block rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-red-300 hover:shadow-xl hover:shadow-red-100/50"
      style={{ padding: "10px" }}
      >
      <div className="flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl transition ">
          {typeof icon === "string" &&
          (icon.endsWith(".svg") || icon.startsWith("/")) ? (
            <img src={icon} alt="" className="h-8 w-8 object-contain" />
          ) : (
            <span className="text-2xl">{icon}</span>
          )}
        </div>

        
      </div>

      <h3 className="mt-6 text-lg font-bold text-slate-900">{title}</h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>

      <div className="mt-5 text-sm font-semibold text-red-600">Open Tool →</div>
    </Link>
  );
}

export default ToolCard;
