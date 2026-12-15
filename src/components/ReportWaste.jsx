import { useState } from "react";
import { Upload, MapPin, LoaderCircle, ImagePlus } from "lucide-react";

const API_BASE = "https://5do76hf5s2.execute-api.ap-south-1.amazonaws.com";

function ReportWaste({ onReportCreated }) {
  const [file, setFile] = useState(null);
  const [location, setLocation] = useState("");
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState(null);

  function handleFileChange(event) {
    const selectedFile = event.target.files[0];

    if (!selectedFile) return;

    if (!["image/jpeg", "image/png"].includes(selectedFile.type)) {
      setError("Please select a JPEG or PNG image.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setReport(null);
    setError("");
  }

  async function handleAnalyze() {
    if (!file) {
      setError("Please select a waste image first.");
      return;
    }

    if (!location.trim()) {
      setError("Please enter the waste location.");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);

    try {
      // STEP 1: Generate S3 upload URL
      const uploadResponse = await fetch(`${API_BASE}/upload-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
        }),
      });

      if (!uploadResponse.ok) {
        throw new Error("Unable to generate upload URL.");
      }

      const uploadData = await uploadResponse.json();

      // STEP 2: Upload image directly to S3
      const s3Response = await fetch(uploadData.uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!s3Response.ok) {
        throw new Error("Image upload to S3 failed.");
      }

      // STEP 3: Send image key for AI analysis
      const analyzeResponse = await fetch(`${API_BASE}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageKey: uploadData.imageKey,
          location: location.trim(),
        }),
      });

      if (!analyzeResponse.ok) {
        throw new Error("Waste analysis failed.");
      }

      const reportData = await analyzeResponse.json();

      setReport(reportData);

      if (onReportCreated) {
        onReportCreated();
      }
    } catch (err) {
      console.error(err);
      setError(
        err.message +
          " Check API Gateway and S3 CORS settings if this persists.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-slate-800">Report Waste</h2>
        <p className="text-slate-500 mt-2">
          Upload an image and let AI identify the waste category.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8">
        <label className="block font-semibold text-slate-700 mb-3">
          Upload Waste Image
        </label>

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-green-300 rounded-2xl p-8 cursor-pointer hover:bg-green-50 transition">
          {preview ? (
            <img
              src={preview}
              alt="Selected waste"
              className="max-h-64 rounded-xl object-contain"
            />
          ) : (
            <>
              <ImagePlus size={45} className="text-green-600 mb-3" />
              <p className="font-medium text-slate-700">
                Click to select an image
              </p>
              <p className="text-sm text-slate-400 mt-2">
                JPEG or PNG supported
              </p>
            </>
          )}

          <input
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        {file && (
          <p className="text-sm text-green-700 mt-3">Selected: {file.name}</p>
        )}

        <div className="mt-7">
          <label className="block font-semibold text-slate-700 mb-3">
            Waste Location
          </label>

          <div className="flex items-center border border-slate-300 rounded-xl px-4">
            <MapPin size={20} className="text-green-600" />

            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter location, e.g. College Main Gate"
              className="w-full p-4 outline-none bg-transparent"
            />
          </div>
        </div>

        {error && (
          <div className="mt-5 bg-red-50 text-red-700 p-4 rounded-xl text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="mt-7 w-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-semibold py-4 rounded-xl flex justify-center items-center gap-2"
        >
          {loading ? (
            <>
              <LoaderCircle className="animate-spin" size={20} />
              Analyzing Waste...
            </>
          ) : (
            <>
              <Upload size={20} />
              Analyze Waste
            </>
          )}
        </button>
      </div>

      {report && (
        <div className="mt-7 bg-white border border-green-200 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-slate-800 mb-5">
            AI Analysis Result
          </h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-green-50 p-4 rounded-xl">
              <p className="text-sm text-slate-500">Waste Category</p>
              <p className="text-xl font-bold text-green-800 mt-2">
                {report.wasteType}
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl">
              <p className="text-sm text-slate-500">Report Status</p>
              <p className="text-xl font-bold text-slate-800 mt-2">
                {report.status}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <p className="font-semibold text-slate-700">AI Explanation</p>
            <p className="text-slate-600 mt-2">{report.explanation}</p>
          </div>

          <div className="mt-5">
            <p className="font-semibold text-slate-700">Detected Labels</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {report.detectedLabels?.map((label) => (
                <span
                  key={label}
                  className="bg-green-100 text-green-800 px-3 py-2 rounded-full text-sm"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-5 break-all">
            Report ID: {report.reportId}
          </p>
        </div>
      )}
    </div>
  );
}

export default ReportWaste;
