"use client";

import Image from "next/image";
import { useState, useEffect } from "react";

type FileObject = {
  originalName: string;
  name: string;
  url: string;
  size: number;
  time: string;
};

const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp"];

export default function StoragePage() {
  const [files, setFiles] = useState<FileObject[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [selectedFileNames, setSelectedFileNames] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);

  const backend = "http://localhost:4000";
  // const backend = "http://192.168.1.3:4001";
  // const backend = "https://bucket.umangsailor.com";

  const fetchFiles = async (bucketName?: string, folderName?: string) => {
    setFetchLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("bucket", bucketName || "testing");
      if (folderName) params.append("folder", folderName);

      const res = await fetch(`${backend}/files?${params.toString()}`);
      const data = await res.json();

      setFiles(data.files || []);
    } catch (err) {
      console.error(err);
    } finally {
      setFetchLoading(false);
    }
  };

  const upload = async () => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const formData = new FormData();
    for (const file of Array.from(selectedFiles)) {
      formData.append("files", file);
    }
    formData.append("bucket", "testing");
    // formData.append("randomName", "false"); // Uncomment to preserve original filenames

    setLoading(true);
    try {
      const response = await fetch(`${backend}/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      console.log("Upload response:", data);
      setSelectedFiles(null);
      await fetchFiles();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (name: string) => {
    setSelectedFileNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );
  };

  const toggleSelectAll = () => {
    setSelectedFileNames((prev) =>
      prev.length === files.length ? [] : files.map((f) => f.name),
    );
  };

  const deleteFiles = async (names: string[]) => {
    if (names.length === 0) return;
    setDeleteLoading(true);
    try {
      await fetch(`${backend}/files`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bucket: "testing", names }),
      });
      setSelectedFileNames([]);
      await fetchFiles();
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  const deleteFile = async (name: string) => {
    await deleteFiles([name]);
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  const isImage = (name: string) =>
    imageExtensions.some((ext) => name.toLowerCase().endsWith(ext));

  return (
    <div className="max-w-6xl mx-auto p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">
        MinIO File Manager
      </h1>

      {/* Upload Section */}
      <div className="bg-white shadow-lg rounded-xl p-6 mb-8 border border-gray-200">
        <h2 className="text-xl font-semibold mb-4 text-gray-700">
          Upload Files
        </h2>
        <input
          type="file"
          multiple
          onChange={(e) => setSelectedFiles(e.target.files)}
          className="mb-4 p-2 border border-gray-300 rounded-lg w-full"
        />
        {selectedFiles && selectedFiles.length > 0 && (
          <div className="mb-4 p-3 bg-gray-100 rounded-lg">
            <p className="text-sm text-gray-600">
              Selected {selectedFiles.length} file(s):
            </p>
            <ul className="list-disc list-inside text-sm text-gray-500">
              {Array.from(selectedFiles).map((file, index) => (
                <li key={index}>
                  {file.name} ({(file.size / 1024).toFixed(2)} KB)
                </li>
              ))}
            </ul>
          </div>
        )}
        <button
          onClick={upload}
          disabled={loading || !selectedFiles?.length}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg disabled:opacity-50 hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-md"
        >
          {loading ? "Uploading..." : "Upload"}
        </button>
      </div>

      {/* File List */}
      <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-700">Files</h2>
          <div className="flex items-center space-x-4">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={
                  selectedFileNames.length === files.length && files.length > 0
                }
                onChange={toggleSelectAll}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600">Select All</span>
            </label>
            <button
              onClick={() => deleteFiles(selectedFileNames)}
              disabled={selectedFileNames.length === 0 || deleteLoading}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-lg disabled:opacity-50 hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md"
            >
              {deleteLoading
                ? "Deleting..."
                : `Delete Selected (${selectedFileNames.length})`}
            </button>
          </div>
        </div>
        {fetchLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <div
                key={index}
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm animate-pulse"
              >
                <div className="flex items-start space-x-3">
                  <div className="w-4 h-4 bg-gray-300 rounded mt-1"></div>
                  <div className="flex-1">
                    <div className="w-full h-48 bg-gray-300 rounded-lg mb-3"></div>
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : files.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No files found</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {files.map((f) => (
              <div
                key={f.name}
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-lg transition-shadow duration-300 relative"
              >
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={selectedFileNames.includes(f.name)}
                    onChange={() => toggleSelection(f.name)}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 mt-1"
                  />
                  <div className="flex-1">
                    {isImage(f.name) ? (
                      <Image
                        width={340}
                        height={200}
                        src={f.url}
                        alt={f.name}
                        className="w-full h-48 object-cover rounded-lg mb-3 shadow-sm"
                      />
                    ) : (
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 hover:text-blue-800 underline text-lg font-medium"
                      >
                        {f.name}
                      </a>
                    )}
                    <p className="text-sm text-gray-700 font-medium mb-1">
                      {f.originalName !== f.name && (
                        <span className="text-gray-500">Original: {f.originalName}</span>
                      )}
                    </p>
                    <p className="text-sm text-gray-500 mb-1">
                      Size: {(f.size / 1024).toFixed(2)} KB
                    </p>
                    <p className="text-xs text-gray-400 mb-2">
                      Uploaded: {new Date(f.time).toLocaleString()}
                    </p>
                    <button
                      onClick={() => deleteFile(f.name)}
                      className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition-colors duration-300 text-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
