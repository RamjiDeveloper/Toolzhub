import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ImageTools from "./pages/ImageTools";
import ImageConverter from "./components/ImageConverter";
// import ToolPlaceholder from "./components/ToolPlaceholder";
import BackgroundRemover from "./components/BackgroundRemover";
import PngToJpg from "./components/PngToJpg";
import CategoryMenu from "./components/CategoryMenu";
import JpgToWebp from "./components/JpgToWebp";
import PngToWebp from "./components/PngToWebp";
import ImageCompressor from "./components/ImageCompressor";
import ImageResizer from "./components/ImageResizer";
import ImageToPdf from "./components/ImageToPdf";
// import FullHdImage from "./components/FullHdImage";
import MergePdf from "./components/MergePdf";
import SplitPdf from "./components/SplitPdf";
import CompressPdf from "./components/CompressPdf";
import PdfToJpg from "./components/PdfToJpg";
import PdfRotator from "./components/PdfRotator";
import PdfToWord from "./components/PdfToWord";
import PdfToExcel from "./components/PdfToExcel";
import JpgToPdf from "./components/JpgToPdf";
import ProtectPdf from "./pages/ProtectPdf";
import UnlockPdf from "./components/UnlockPdf";
import QRCodeGenerator from "./components/QRCodeGenerator";
import QRScanner from "./components/QRScanner";
import BarcodeGenerator from "./components/BarcodeGenerator";
import BarcodeScanner from "./components/BarcodeScanner";

import IPYNBConverter from "./components/IPYNBConverter";

function App() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50">
      <Navbar />
      <CategoryMenu />
      <Routes>
        {/* HOME */}
        <Route path="/" element={<Home />} />

        {/* IMAGE TOOLS */}
        <Route path="/tools/image" element={<ImageTools />} />

        {/* JPG TO PNG */}
        <Route path="/tools/image/jpg-to-png" element={<ImageConverter />} />

        {/* PNG TO JPG */}
        <Route path="/tools/image/png-to-jpg" element={<PngToJpg />} />

        {/* JPG TO WEBP */}
        <Route path="/tools/image/jpg-to-webp" element={<JpgToWebp />} />

        {/* PNG TO WEBP */}
        <Route path="/tools/image/png-to-webp" element={<PngToWebp />} />

        {/* COMPRESSOR */}
        <Route path="/tools/image/compressor" element={<ImageCompressor />} />

        {/* RESIZER */}
        <Route path="/tools/image/resizer" element={<ImageResizer />} />

        {/* IMAGE TO PDF npm install jspdf*/}
        <Route path="/tools/image/image-to-pdf" element={<ImageToPdf />} />

        {/* FULL HD */}
        {/* <Route
          path="/tools/image/full-hd"
          element={
            <ToolPlaceholder
              title="Full HD Image Converter"
              description="Enhance and upscale images for better resolution."
            />
          }
        /> */}
        <Route
          path="/tools/image/background-remover"
          element={<BackgroundRemover />}
        />

        {/* merge PDF npm install pdf-lib*/}

        <Route path="/tools/pdf/merge" element={<MergePdf />} />

        {/* split PDF */}

        <Route path="/tools/pdf/split" element={<SplitPdf />} />

        {/* compress PDF npm install pdfjs-dist jspdf*/}

        <Route path="/tools/pdf/compress" element={<CompressPdf />} />

        {/*  PDF to jpg  npm install jszip*/}
        <Route path="tools/pdf/pdf-to-jpg" element={<PdfToJpg />} />

        {/* pdf rotator npm install pdf-lib */}

        <Route path="tools/pdf/pdf-rotate" element={<PdfRotator />} />

        {/* pdf rotator npm install docx, pdfjs-dist */}
        {/* OCR   npm install tesseract.js */}

        <Route path="tools/pdf/pdf-to-word" element={<PdfToWord />} />

        {/* pdf-to excel  npm install xlsx pdfjs-dist */}
        <Route path="tools/pdf/pdf-to-excel" element={<PdfToExcel />} />

        {/* jpg to pdf npm install jspdf */}

        <Route path="tools/pdf/jpg-to-pdf" element={<JpgToPdf />} />

        {/* protect pdf npm install pdfstudio */}

        <Route path="tools/pdf/protect" element={<ProtectPdf />} />

        {/* unlock pdf npm install pdfstudio */}
        <Route path="tools/pdf/unlock-pdf" element={<UnlockPdf />} />

        {/* Qr Generator npm install qrcode */}
        <Route
          path="tools/QR-barcode/ QR-Generator"
          element={<QRCodeGenerator />}
        />

        {/* Qr code scanner npm install html5-qrcode */}
        <Route path="tools/QR-barcode/QR-scanner" element={<QRScanner />} />

        {/* Qr code scanner npm install bwip-js html5-qrcode */}
        <Route
          path="tools/QR-barcode/BarcodeGenerator"
          element={<BarcodeGenerator />}
        />

        {/* Qr code scanner npm install bwip-js html5-qrcode */}
        <Route
          path="tools/QR-barcode/BarcodeScanner"
          element={<BarcodeScanner />}
        />

        {/* IPYNB CONVERTER */}
<Route
  path="/tools/developer/ipynb-converter"
  element={<IPYNBConverter />}
/>
      </Routes>
    </div>
  );
}

export default App;
