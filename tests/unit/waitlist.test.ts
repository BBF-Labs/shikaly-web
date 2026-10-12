import { expect, test } from "@playwright/test";
import { waitlistSchema } from "@/lib/validators";

test("waitlistSchema accepts valid Ghanaian business registration", () => {
  const result = waitlistSchema.safeParse({
    fullName: "Kwame Mensah",
    email: "kwame@accrabarcode.com",
    phone: "+233 24 123 4567",
    businessName: "Accra Barcode Supplies",
    businessType: "retail",
    branchesCount: "1",
    city: "Accra",
  });

  expect(result.success).toBe(true);
});

test("waitlistSchema rejects invalid email and short phone numbers", () => {
  const result = waitlistSchema.safeParse({
    fullName: "K",
    email: "invalid-email",
    phone: "123",
    businessName: "",
    businessType: "supermarket",
    branchesCount: "2-5",
    city: "",
  });

  expect(result.success).toBe(false);
  if (!result.success) {
    const fieldErrors = result.error.flatten().fieldErrors;
    expect(fieldErrors.email).toBeDefined();
    expect(fieldErrors.phone).toBeDefined();
    expect(fieldErrors.businessName).toBeDefined();
  }
});
