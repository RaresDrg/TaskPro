import { describe, it, expect, vi } from "vitest";
import { Types } from "mongoose";
import { uploadProfilePhoto } from "../../../src/utils/uploadProfilePhoto.js";

const mockUploadOnCloudinary = vi.hoisted(() => vi.fn());

vi.mock("../../../src/config/index.js", () => ({
  uploadOnCloudinary: mockUploadOnCloudinary,
}));

describe("uploadProfilePhoto", () => {
  const source = { url: "https://example.com/photo.jpg" };
  const user = { _id: new Types.ObjectId(), name: "Rares" };
  const version = 1700000000;
  const publicId = user._id.toString();
  const profilePhotoId = `v${version}/${publicId}`;

  it("returns the profile photo id built from the file version and public id", async () => {
    mockUploadOnCloudinary.mockResolvedValue({ version, public_id: publicId });
    const result = await uploadProfilePhoto({ source, user });
    expect(result).toBe(profilePhotoId);
  });

  it("uploads the given source with the user's image options", async () => {
    mockUploadOnCloudinary.mockResolvedValue({ version, public_id: publicId });
    await uploadProfilePhoto({ source, user });
    expect(mockUploadOnCloudinary).toHaveBeenCalledWith({
      source,
      options: {
        display_name: user.name,
        public_id: publicId,
        overwrite: true,
        resource_type: "image",
        asset_folder: "TaskPro/users",
      },
    });
  });
});
