
import { useState } from "react";

type ImageViewerProps = {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
};

function ImageViewer({
  beforeImage,
  afterImage,
  beforeLabel = "Before",
  afterLabel = "After",
}: ImageViewerProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const openImage = (image: string) => {
    setSelectedImage(image);
    setZoom(1);
  };

  const closeImage = () => {
    setSelectedImage(null);
    setZoom(1);
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <div className="mx-auto grid w-full grid-cols-1 justify-items-center gap-6 md:grid-cols-2">
        <div className="w-full max-w-xl space-y-2">
          <h3 className="text-center font-semibold text-gray-800">
            {beforeLabel}
          </h3>

          <button
            type="button"
            onClick={() => openImage(beforeImage)}
            className="group relative mx-auto block h-64 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
            aria-label={`Zoom ${beforeLabel} image`}
          >
            <img
              src={beforeImage}
              alt={beforeLabel}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute bottom-3 right-3 rounded-md bg-black/70 px-3 py-1 text-sm text-white">
              Click to Zoom
            </span>
          </button>
        </div>

        <div className="w-full max-w-xl space-y-2">
          <h3 className="text-center font-semibold text-gray-800">
            {afterLabel}
          </h3>

          <button
            type="button"
            onClick={() => openImage(afterImage)}
            className="group relative mx-auto block h-64 w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
            aria-label={`Zoom ${afterLabel} image`}
          >
            <img
              src={afterImage}
              alt={afterLabel}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="absolute bottom-3 right-3 rounded-md bg-black/70 px-3 py-1 text-sm text-white">
              Click to Zoom
            </span>
          </button>
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={closeImage}
        >
          <div
            className="flex h-full w-full max-w-5xl flex-col items-center justify-center gap-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setZoom((value) => Math.max(0.5, value - 0.25))}
                className="rounded-md bg-white px-4 py-2 font-semibold text-gray-800 hover:bg-gray-200"
              >
                − Zoom Out
              </button>

              <button
                type="button"
                onClick={() => setZoom(1)}
                className="rounded-md bg-white px-4 py-2 font-semibold text-gray-800 hover:bg-gray-200"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={() => setZoom((value) => Math.min(3, value + 0.25))}
                className="rounded-md bg-white px-4 py-2 font-semibold text-gray-800 hover:bg-gray-200"
              >
                + Zoom In
              </button>

              <button
                type="button"
                onClick={closeImage}
                className="rounded-md bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
              >
                Close ✕
              </button>
            </div>

            <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-auto">
              <img
                src={selectedImage}
                alt="Zoomed preview"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "center center",
                }}
                className="mx-auto block max-h-[70vh] max-w-[90vw] object-contain transition-transform duration-200"
              />
            </div>

            <p className="shrink-0 text-sm text-white">
              Zoom: {Math.round(zoom * 100)}%
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageViewer;
