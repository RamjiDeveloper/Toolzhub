import { useState } from "react";



function Hero({ search, setSearch }) {
  return (
    <>
      <section
        id="home"
        className="bg-gradient-to-br from-red-50 via-white to-slate-50 px-5 py-24 lg:py-32"
      >
        <div
          className="responsive-padding mx-auto max-w-full"
          style={{ textAlign: "-webkit-center" }}
        >
          {/* Badge */}
          <div className="mb-6 inline-flex items-center rounded-full border border-red-100 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700">
            ⚡ Free Online Tools
          </div>

          {/* Heading */}
          <h1
            className="text-3xl font-extrabold leading-tight tracking-tight sm:text-2xl lg:text-4xl"
            style={{
              marginTop: "10px",
              fontFamily: "Graphik,Arial,sans-serif",
              color: "#33333B",
            }}
          >
            <span className="text-red-600">One Simple Hub.</span>
            <br />
            Every tool you need to work with PDFs in one place
          </h1>

          {/* Description */}
          <p
            className="mx-auto w-full max-w-5xl px-4 text-sm sm:leading-6 md:leading-6 text-slate-500 sm:mt-5 sm:px-6 sm:text-base md:mt-6 md:text-lg lg:mt-7 lg:px-0 lg:text-lg"
            style={{
              marginTop: "10px",
              fontFamily: "Graphik,Arial,sans-serif",
            }}
          >
            Compress, edit and organize your documents using efficient online
            applications. Rapid, straightforward and totally free. All are
            COMPLETELY FREE and very easy to use! Merge, split, compress,
            convert, rotate your PDF files in a few clicks.
          </p>

          {/* Search */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="mx-auto flex w-full max-w-2xl items-center gap-2 border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/50"
        style={{ borderRadius: "20px 0 20px 20px", marginTop: "15px" }}
      >
        <span className="pl-3 text-xl" aria-hidden="true">
          🔍
        </span>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for a tool..."
          aria-label="Search for a tool"
          className="h-12 min-w-0 flex-1 bg-transparent px-2 text-base text-slate-800 outline-none placeholder:text-slate-400"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            className="px-2 text-slate-400 hover:text-red-600"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}

        <button
          type="submit"
          className="flex h-12 shrink-0 items-center justify-center bg-red-600 px-4 font-semibold text-white transition hover:bg-red-700 sm:px-6"
          style={{ borderRadius: "20px 0 20px 0" }}
        >
          Search
        </button>
      </form>
        </div>
      </section>
    </>
  );
}

export default Hero;
