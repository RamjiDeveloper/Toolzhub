import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

/* =========================================================
   CATEGORY DATA
========================================================= */

const menuCategories = [
  /* =======================================================
     IMAGE TOOLS
  ======================================================= */

  {
    title: "Image Tools",
    icon: "/category-icons/image-tools.svg",
    path: "/tools/image",

    items: [
      {
        name: "JPG to PNG",
        path: "/tools/image/jpg-to-png",
        icon: "/category-icons/jpg-to-png.svg",
      },
      {
        name: "PNG to JPG",
        path: "/tools/image/png-to-jpg",
        icon: "/category-icons/png-to-jpg.svg",
      },
      {
        name: "JPG to WebP",
        path: "/tools/image/jpg-to-webp",
        icon: "/category-icons/jpg-to-webp.svg",
      },
      {
        name: "PNG to WebP",
        path: "/tools/image/png-to-webp",
        icon: "/category-icons/png-to-webp.svg",
      },
      {
        name: "Image Compressor",
        path: "/tools/image/compressor",
        icon: "/category-icons/image-compressor.svg",
      },
      {
        name: "Image Resizer",
        path: "/tools/image/resizer",
        icon: "/category-icons/image-resizer.svg",
      },
      {
        name: "Image to PDF",
        path: "/tools/image/image-to-pdf",
        icon: "/category-icons/image-to-pdf.svg",
      },
      {
        name: "Background Remover",
        path: "/tools/image/background-remover",
        icon: "/category-icons/background-remover.svg",
      },
    ],
  },

  /* =======================================================
     PDF TOOLS
  ======================================================= */

  {
    title: "PDF Tools",
    icon: "/category-icons/pdf-tools.svg",
    path: "/tools/pdf",

    items: [
      {
        name: "Merge PDF",
        path: "/tools/pdf/merge",
        icon: "/category-icons/merge.svg",
      },
      {
        name: "Split PDF",
        path: "/tools/pdf/split",
        icon: "/category-icons/split.svg",
      },
      {
        name: "Compress PDF",
        path: "/tools/pdf/compress",
        icon: "/category-icons/compress-pdf.svg",
      },
      {
        name: "PDF to JPG",
        path: "/tools/pdf/pdf-to-jpg",
        icon: "/category-icons/pdf-to-jpg.svg",
      },
      {
        name: "JPG to PDF",
        path: "/tools/pdf/jpg-to-pdf",
        icon: "/category-icons/jpg-to-pdf.svg",
      },
      {
        name: "PDF Rotation",
        path: "/tools/pdf/pdf-rotate",
        icon: "/category-icons/pdf-rotation.svg",
      },
      {
        name: "PDF to Word",
        path: "/tools/pdf/pdf-to-word",
        icon: "/category-icons/pdf-to-word.svg",
      },
      {
        name: "PDF to Excel",
        path: "/tools/pdf/pdf-to-excel",
        icon: "/category-icons/pdf-to-excel.svg",
      },
      {
        name: "Protect PDF",
        path: "/tools/pdf/protect",
        icon: "/category-icons/protect-pdf.svg",
      },
      {
        name: "Unlock PDF",
        path: "/tools/pdf/unlock-pdf",
        icon: "/category-icons/unlock-pdf.svg",
      },
    ],
  },

  /* =======================================================
     QR & BARCODE
  ======================================================= */

  {
    title: "QR & Barcode",
    icon: "/category-icons/qr-barcode.svg",
    path: "/tools/qr",

    items: [
      {
        name: "QR Code Generator",
        path: "/tools/qr/generator",
        icon: "/category-icons/qr-code-generator.svg",
      },
      {
        name: "QR Code Scanner",
        path: "/tools/qr/scanner",
        icon: "/category-icons/qr-code-scanner.svg",
      },
      {
        name: "Barcode Generator",
        path: "/tools/barcode/generator",
        icon: "/category-icons/barcode-generator.svg",
      },
      {
        name: "Barcode Scanner",
        path: "/tools/barcode/scanner",
        icon: "/category-icons/barcode-scanner.svg",
      },
    ],
  },

  /* =======================================================
     DEVELOPER
  ======================================================= */

  {
    title: "Developer",
    icon: "/category-icons/developer-tools.svg",
    path: "/tools/developer",

    items: [
      {
        name: "JSON Formatter",
        path: "/tools/developer/json",
        icon: "/category-icons/json-formatter.svg",
      },
      {
        name: "JSON Validator",
        path: "/tools/developer/json-validator",
        icon: "/category-icons/json-validator.svg",
      },
      {
        name: "Base64 Encoder",
        path: "/tools/developer/base64",
        icon: "/category-icons/base64.svg",
      },
      {
        name: "URL Encoder",
        path: "/tools/developer/url-encoder",
        icon: "/category-icons/url-encoder.svg",
      },
      {
        name: "UUID Generator",
        path: "/tools/developer/uuid",
        icon: "/category-icons/uuid.svg",
      },
      {
        name: "HTML Formatter",
        path: "/tools/developer/html",
        icon: "/category-icons/html-formatter.svg",
      },
      {
        name: "CSS Formatter",
        path: "/tools/developer/css",
        icon: "/category-icons/css-formatter.svg",
      },
      {
        name: "IPYNB Converter",
        path: "/tools/developer/ipynb-converter",
        icon: "/category-icons/ipynb.svg",
      },
    ],
  },

  /* =======================================================
     CONVERTERS
  ======================================================= */

  {
    title: "Converters",
    icon: "/category-icons/converters.svg",
    path: "/tools/converters",

    items: [
      {
        name: "Unit Converter",
        path: "/tools/converters/unit",
        icon: "/category-icons/unit-converter.svg",
      },
      {
        name: "Length Converter",
        path: "/tools/converters/length",
        icon: "/category-icons/length.svg",
      },
      {
        name: "Weight Converter",
        path: "/tools/converters/weight",
        icon: "/category-icons/weight.svg",
      },
      {
        name: "Temperature",
        path: "/tools/converters/temperature",
        icon: "/category-icons/temperature.svg",
      },
      {
        name: "Time Converter",
        path: "/tools/converters/time",
        icon: "/category-icons/time.svg",
      },
      {
        name: "Number System",
        path: "/tools/converters/number-system",
        icon: "/category-icons/number-system.svg",
      },
      {
        name: "Currency Converter",
        path: "/tools/converters/currency",
        icon: "/category-icons/currency.svg",
      },
    ],
  },
];

/* =========================================================
   CATEGORY MENU COMPONENT
========================================================= */

function CategoryMenu() {
  /* =======================================================
     MOBILE STATES
  ======================================================= */

  const [mobileOpen, setMobileOpen] = useState(false);

  const [openCategory, setOpenCategory] = useState(null);

  /* =======================================================
     DESKTOP MEGA MENU STATES
  ======================================================= */

  const [hoveredCategory, setHoveredCategory] = useState(null);

  const [megaMenuPosition, setMegaMenuPosition] = useState({
    left: 16,
    top: 0,
  });

  /* =======================================================
     REFS
  ======================================================= */

  const categoryRefs = useRef({});

  const closeTimeoutRef = useRef(null);

  /* =======================================================
     MOBILE CATEGORY OPEN / CLOSE
  ======================================================= */

  const toggleCategory = (title) => {
    setOpenCategory((current) => (current === title ? null : title));
  };

  /* =======================================================
     CLOSE DESKTOP MENU WITH SMALL DELAY
  ======================================================= */

  const scheduleDesktopClose = () => {
    clearTimeout(closeTimeoutRef.current);

    closeTimeoutRef.current = setTimeout(() => {
      setHoveredCategory(null);
    }, 120);
  };

  /* =======================================================
     CANCEL DESKTOP CLOSE
  ======================================================= */

  const cancelDesktopClose = () => {
    clearTimeout(closeTimeoutRef.current);
  };

  /* =======================================================
     CALCULATE MEGA MENU POSITION
  ======================================================= */

  const calculateMegaMenuPosition = (categoryTitle) => {
    const categoryElement = categoryRefs.current[categoryTitle];

    if (!categoryElement) {
      return;
    }

    const rect = categoryElement.getBoundingClientRect();

    /*
      Maximum menu width = 1100px

      But if viewport is smaller,
      menu automatically becomes smaller.

      Example:

      1366px screen
      1100px menu
      16px left
      16px right
    */

    const viewportPadding = 16;

    const menuWidth = Math.min(1100, window.innerWidth - viewportPadding * 2);

    /*
      Center menu according to
      hovered category.
    */

    let left = rect.left + rect.width / 2 - menuWidth / 2;

    /*
      LEFT SIDE PROTECTION
    */

    if (left < viewportPadding) {
      left = viewportPadding;
    }

    /*
      RIGHT SIDE PROTECTION

      This is the important fix
      for Converters.
    */

    const maxLeft = window.innerWidth - menuWidth - viewportPadding;

    if (left > maxLeft) {
      left = maxLeft;
    }

    /*
      Safety check
    */

    if (left < viewportPadding) {
      left = viewportPadding;
    }

    setMegaMenuPosition({
      left,
      top: rect.bottom,
    });
  };

  /* =======================================================
     DESKTOP HOVER
  ======================================================= */

  const handleDesktopHover = (category) => {
    cancelDesktopClose();

    setHoveredCategory(category.title);

    /*
      Wait one frame so browser has
      updated layout before measuring.
    */

    requestAnimationFrame(() => {
      calculateMegaMenuPosition(category.title);
    });
  };

  /* =======================================================
     RECALCULATE ON RESIZE / SCROLL
  ======================================================= */

  useEffect(() => {
    const updateMegaMenuPosition = () => {
      if (!hoveredCategory) {
        return;
      }

      calculateMegaMenuPosition(hoveredCategory);
    };

    window.addEventListener("resize", updateMegaMenuPosition);

    window.addEventListener("scroll", updateMegaMenuPosition, true);

    return () => {
      window.removeEventListener("resize", updateMegaMenuPosition);

      window.removeEventListener("scroll", updateMegaMenuPosition, true);
    };
  }, [hoveredCategory]);

  /* =======================================================
     CLEANUP TIMEOUT
  ======================================================= */

  useEffect(() => {
    return () => {
      clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  /* =======================================================
     GET ACTIVE CATEGORY
  ======================================================= */

  const activeCategory = menuCategories.find(
    (category) => category.title === hoveredCategory,
  );

  /* =======================================================
     RENDER
  ======================================================= */

  return (
    <div
      className="
        sticky
        top-[72px]
        z-40
        w-full
        border-b
        border-slate-200
        bg-white
        shadow-sm
      "
    >
      {/* ===================================================
          DESKTOP MENU
          lg = 1024px and above
      =================================================== */}

      <div className="hidden lg:block">
        <div
          className="
            flex
            h-14
            w-full
            items-center
            justify-center
            gap-2
            px-4
            xl:gap-5
            xl:px-8
          "
        >
          {menuCategories.map((category) => (
            <div
              key={category.title}
              ref={(element) => {
                categoryRefs.current[category.title] = element;
              }}
              className="shrink-0"
              onMouseEnter={() => handleDesktopHover(category)}
              onMouseLeave={() => scheduleDesktopClose()}
            >
              {/* =================================================
                  MAIN CATEGORY BUTTON
              ================================================= */}

              <Link
                to={category.path}
                aria-expanded={hoveredCategory === category.title}
                className="
                  flex
                  h-14
                  items-center
                  gap-2
                  whitespace-nowrap
                  rounded-lg
                  px-3
                  text-sm
                  font-semibold
                  text-slate-600
                  transition
                  duration-200
                  hover:bg-red-50
                  hover:text-red-600
                  xl:px-4
                "
              >
                {/* Category Icon */}

                <span
                  className="
                    flex
                    h-6
                    w-6
                    shrink-0
                    items-center
                    justify-center
                  "
                >
                  <img
                    src={category.icon}
                    alt=""
                    className="
                      h-4
                      w-4
                      object-contain
                    "
                  />
                </span>

                {/* Category Name */}

                <span>{category.title}</span>

                {/* Arrow */}

                <span
                  className={`
                    text-[10px]
                    text-slate-400
                    transition
                    duration-200
                    ${hoveredCategory === category.title ? "rotate-180" : ""}
                  `}
                >
                  ▼
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* ===================================================
          DESKTOP FIXED MEGA MENU

          IMPORTANT:
          This is OUTSIDE the category element.

          Therefore it is positioned relative
          to the viewport instead of the category.
      =================================================== */}

      <div
        className={`
          hidden
          lg:block
          fixed
          z-[9999]
          rounded-2xl
          border
          border-slate-200
          bg-white
          shadow-2xl
          transition-all
          duration-200
          ${
            hoveredCategory
              ? "visible translate-y-0 opacity-100"
              : "invisible translate-y-2 opacity-0"
          }
        `}
        style={{
          left: `${megaMenuPosition.left}px`,
          top: `${megaMenuPosition.top}px`,
          width: "min(1100px, calc(100vw - 32px))",
        }}
        onMouseEnter={() => {
          cancelDesktopClose();
        }}
        onMouseLeave={() => {
          scheduleDesktopClose();
        }}
      >
        {activeCategory && (
          <div className="p-5">
            {/* =================================================
                MEGA MENU HEADER
            ================================================= */}

            <div
              className="
                mb-4
                flex
                items-center
                justify-between
                border-b
                border-slate-100
                
              "
              style={{ padding: "10px 20px" }}
            >
              <div>
                <p
                  className="
                    mt-1
                    text-base
                    font-bold
                    text-slate-800
                  "
                >
                  {activeCategory.title}
                </p>
              </div>

              <Link
                to={activeCategory.path}
                className="
                  rounded-lg
                  px-3
                  py-2
                  text-sm
                  font-semibold
                  text-red-600
                  transition
                  hover:bg-red-50
                "
              >
                View All
              </Link>
            </div>

            {/* =================================================
                TOOL GRID
            ================================================= */}

            <div
              className="
                grid
                grid-cols-2
                gap-x-6
                gap-y-1
                lg:grid-cols-4
                xl:grid-cols-5
              "
            >
              {activeCategory.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="
                      flex
                      min-h-[52px]
                      min-w-0
                      items-center
                      justify-center
                      gap-3
                      rounded-lg
                      px-3
                      py-2
                      transition
                      duration-150
                      hover:bg-red-50
                    "
                >
                  {/* Tool Icon */}

                  <span
                    className="
                        flex
                        h-5
                        w-5
                        shrink-0
                        items-center
                        justify-center
                      "
                  >
                    <img
                      src={item.icon}
                      alt=""
                      className="
                          h-8
                          w-8
                          object-contain
                        "
                    />
                  </span>

                  {/* Tool Name */}

                  <span
                    className="
                        min-w-0
                        text-sm
                        font-semibold
                        leading-5
                        text-slate-700
                        transition
                        hover:text-red-600
                      "
                  >
                    {item.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ===================================================
          MOBILE + TABLET
          Below lg
      =================================================== */}

      <div className="block lg:hidden">
        {/* =================================================
            CATEGORY BUTTON
        ================================================= */}

        <button
          type="button"
          onClick={() => {
            setMobileOpen((current) => !current);

            if (mobileOpen) {
              setOpenCategory(null);
            }
          }}
          className="
            flex
            h-12
            w-full
            items-center
            justify-between
            px-5
            text-sm
            font-semibold
            text-slate-700
            transition
            hover:bg-slate-50
          "
        >
          <span
            className="
              flex
              items-center
              gap-2
            "
          >
            <span className="text-lg">☰</span>

            <span>Categories</span>
          </span>

          <span
            className={`
              text-xs
              text-slate-400
              transition-transform
              duration-200
              ${mobileOpen ? "rotate-180" : ""}
            `}
          >
            ▼
          </span>
        </button>

        {/* =================================================
            MOBILE CATEGORY PANEL
        ================================================= */}

        {mobileOpen && (
          <div
            className="
              max-h-[70vh]
              overflow-y-auto
              border-t
              border-slate-200
              bg-white
              shadow-lg
            "
          >
            {menuCategories.map((category) => {
              const isOpen = openCategory === category.title;

              return (
                <div
                  key={category.title}
                  className="
                      border-b
                      border-slate-100
                    "
                >
                  {/* =====================================
                        MOBILE CATEGORY
                    ===================================== */}

                  <button
                    type="button"
                    onClick={() => toggleCategory(category.title)}
                    className="
                        flex
                        w-full
                        items-center
                        justify-between
                        px-5
                        py-4
                        text-left
                        text-sm
                        font-semibold
                        text-slate-700
                        transition
                        hover:bg-slate-50
                      "
                  >
                    <span
                      className="
                          flex
                          items-center
                          gap-3
                        "
                    >
                      {/* Category Icon */}

                      <span
                        className="
                            flex
                            h-7
                            w-7
                            items-center
                            justify-center
                          "
                      >
                        <img
                          src={category.icon}
                          alt=""
                          className="
                              h-6
                              w-6
                              object-contain
                            "
                        />
                      </span>

                      <span>{category.title}</span>
                    </span>

                    <span
                      className={`
                          text-slate-400
                          transition-transform
                          duration-200
                          ${isOpen ? "rotate-90" : ""}
                        `}
                    >
                      →
                    </span>
                  </button>

                  {/* =====================================
                        MOBILE TOOLS
                    ===================================== */}

                  {isOpen && (
                    <div
                      className="
                          bg-slate-50
                          px-5
                          pb-3
                        "
                    >
                      {/* View All */}

                      <Link
                        to={category.path}
                        onClick={() => {
                          setMobileOpen(false);
                          setOpenCategory(null);
                        }}
                        className="
                            flex
                            items-center
                            justify-between
                            border-b
                            border-slate-200
                            px-3
                            py-3
                            text-sm
                            font-semibold
                            text-red-600
                          "
                      >
                        <span>View All {category.title}</span>

                        <span>→</span>
                      </Link>

                      {/* Tool List */}

                      {category.items.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => {
                            setMobileOpen(false);
                            setOpenCategory(null);
                          }}
                          className="
                                flex
                                items-center
                                justify-between
                                gap-3
                                rounded-lg
                                px-3
                                py-3
                                text-sm
                                text-slate-600
                                transition
                                hover:bg-white
                                hover:text-red-600
                              "
                        >
                          <span
                            className="
                                  flex
                                  min-w-0
                                  items-center
                                  gap-3
                                "
                          >
                            {/* Tool Icon */}

                            <span
                              className="
                                    flex
                                    h-7
                                    w-7
                                    shrink-0
                                    items-center
                                    justify-center
                                  "
                            >
                              <img
                                src={item.icon}
                                alt=""
                                className="
                                      h-6
                                      w-6
                                      object-contain
                                    "
                              />
                            </span>

                            <span>{item.name}</span>
                          </span>

                          <span
                            className="
                                  shrink-0
                                  text-slate-300
                                "
                          >
                            →
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default CategoryMenu;
