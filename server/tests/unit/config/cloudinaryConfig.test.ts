import { describe, it, expect, vi } from "vitest";
import uploadOnCloudinary from "../../../src/config/cloudinaryConfig.js";

const mockUpload = vi.hoisted(() => vi.fn());
const mockReportError = vi.hoisted(() => vi.fn());

vi.mock("cloudinary", () => ({ v2: { uploader: { upload: mockUpload } } }));
vi.mock("../../../src/utils/reportError.js", () => ({
  reportError: mockReportError,
}));

describe("uploadOnCloudinary", () => {
  const source = { url: "https://example.com/photo.jpg" };
  const options = { public_id: "user-1", overwrite: true };
  const uploadResult = { version: 1700000000, public_id: options.public_id };

  it("returns the Cloudinary result when uploading from a URL", async () => {
    mockUpload.mockResolvedValue(uploadResult);
    const result = await uploadOnCloudinary({ source, options });
    expect(result).toBe(uploadResult);
  });

  it("uploads the given url with the given options", async () => {
    mockUpload.mockResolvedValue(uploadResult);
    await uploadOnCloudinary({ source, options });
    expect(mockUpload).toHaveBeenCalledWith(source.url, options);
  });

  it("reports the original error when the upload fails", async () => {
    const error = new Error("Upload failed");
    mockUpload.mockRejectedValue(error);
    await expect(uploadOnCloudinary({ source, options })).rejects.toThrow();
    expect(mockReportError).toHaveBeenCalledWith(
      error,
      "❌ [Cloudinary] Upload failed",
    );
  });

  it("throws a BadGatewayError when the upload fails", async () => {
    mockUpload.mockRejectedValue(new Error("Upload failed"));
    await expect(
      uploadOnCloudinary({ source, options }),
    ).rejects.toHaveProperty("name", "BadGatewayError");
  });
});
