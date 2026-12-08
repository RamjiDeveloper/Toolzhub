import ToolCard from "../components/ToolCard";
import { imageTools } from "../data/imageTools";

function ImageTools() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-16 lg:px-8" style={{padding: "35px"}}>

      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-12 text-center ">

          <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl" style={{padding: "20px"}}>
            🖼️
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Image Tools
          </h1>

          <p className="text-lg leading-7 text-slate-500" style={{margin:"20px 0px"}}>
            Convert, compress, resize and enhance your images it's powerful browser-based tools.
          </p>

        </div>

        {/* Tools */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {imageTools.map((tool) => (
            <ToolCard
              key={tool.path}
              {...tool}
            />
          ))}

        </div>

      </div>

    </main>
  );
}

export default ImageTools;