import { describe, it, expect, vi } from "vitest";
import sendEmail from "../../../src/config/brevoConfig.js";
import { CLIENT_URL } from "../../../src/config/envConfig.js";

const mockSend = vi.hoisted(() => vi.fn());
const mockReportError = vi.hoisted(() => vi.fn());

vi.mock("@getbrevo/brevo", () => ({
  BrevoClient: class {
    transactionalEmails = { sendTransacEmail: mockSend };
  },
}));
vi.mock("../../../src/utils/reportError.js", () => ({
  reportError: mockReportError,
}));

describe("sendEmail", () => {
  const user = { name: "Rares", email: "rares@example.com" };

  it("sends the reset-password email with the reset link", async () => {
    const validationToken = "token-123";
    await sendEmail({ type: "reset-password", validationToken, user });
    expect(mockSend).toHaveBeenCalledWith({
      to: [{ email: user.email }],
      templateId: 3,
      params: {
        name: user.name,
        clientUrl: CLIENT_URL,
        resetLink: `${CLIENT_URL}/reset-password?validationToken=${validationToken}`,
      },
      tags: ["TaskPro_reset-password"],
    });
  });

  it("sends the reach-support email with the user's comment", async () => {
    const comment = "I can't upload the profile photo";
    await sendEmail({ type: "reach-support", comment, user });
    expect(mockSend).toHaveBeenCalledWith({
      to: [{ email: user.email }],
      templateId: 12,
      params: { name: user.name, clientUrl: CLIENT_URL, comment },
      tags: ["TaskPro_reach-support"],
    });
  });

  it("reports the original error when the sending fails", async () => {
    const error = new Error("Sending failed");
    mockSend.mockRejectedValue(error);
    await expect(
      sendEmail({ type: "reach-support", user, comment: "Help" }),
    ).rejects.toThrow();
    expect(mockReportError).toHaveBeenCalledWith(
      error,
      "❌ [Brevo] Email not sent",
    );
  });

  it("throws a BadGatewayError when the sending fails", async () => {
    mockSend.mockRejectedValue(new Error("Sending failed"));
    await expect(
      sendEmail({ type: "reach-support", user, comment: "Help" }),
    ).rejects.toHaveProperty("name", "BadGatewayError");
  });
});
