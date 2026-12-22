import { describe, expect, it } from "vitest";
import { passwordProblem } from "@/lib/password";
import { habitInput, registerInput } from "@/lib/validation";

const habit = {
  name: "  Read  ",
  description: "",
  time: "",
  color: "indigo",
  frequency: "daily",
  goal: 1,
  difficulty: "easy",
  priority: "low",
  category: "learning",
};

describe("habit input", () => {
  it("trims text and turns blanks into null", () => {
    expect(habitInput.parse(habit)).toMatchObject({ name: "Read", description: null, time: null });
  });

  it("drops fields a client may not set", () => {
    expect(habitInput.parse({ ...habit, userId: "someone-else" })).not.toHaveProperty("userId");
  });

  it("rejects bad times and goals", () => {
    expect(habitInput.safeParse({ ...habit, time: "25:00" }).success).toBe(false);
    expect(habitInput.safeParse({ ...habit, goal: 8 }).success).toBe(false);
  });
});

describe("sign-up", () => {
  it("normalises the email", () => {
    const parsed = registerInput.parse({ name: "Asha", email: " Asha@Example.com ", password: "x" });
    expect(parsed.email).toBe("asha@example.com");
  });

  it("requires a password that is long enough and hard to guess", () => {
    expect(passwordProblem("Ab1!", "a@b.co", "Asha")).toMatch(/8 characters/);
    expect(passwordProblem("password", "a@b.co", "Asha")).toMatch(/stronger/);
    expect(passwordProblem("Long-enough-7", "a@b.co", "Asha")).toBeNull();
    expect(passwordProblem("Aa1!".repeat(19), "a@b.co", "Asha")).toMatch(/too long/);
  });
});
