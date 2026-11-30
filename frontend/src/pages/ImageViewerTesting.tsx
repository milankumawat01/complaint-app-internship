
import ImageViewer from "@/components/ImageViewer";

function ImageViewerTesting() {
  return (
    <div className="flex min-h-screen w-full justify-center bg-gray-100 px-4 py-10 sm:px-6">
      <div className="mx-auto h-fit w-full max-w-5xl space-y-6 rounded-xl bg-white p-5 shadow-md sm:p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800">
            Image Viewer Testing
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Compare before and after images. Click any image to zoom.
          </p>
        </div>

        <ImageViewer
          beforeImage="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000"
          afterImage="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1000"
          beforeLabel="Before Repair"
          afterLabel="After Repair"
        />
      </div>
    </div>
  );
}

export default ImageViewerTesting;
