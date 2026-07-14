import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";

function isStrongPassword(password: string, email: string, name: string) {
  const normalizedPassword = password.toLowerCase();
  const emailName = email.split("@")[0]?.toLowerCase() ?? "";
  const nameParts = name.toLowerCase().split(/\s+/).filter(Boolean);

  const score = [
    password.length >= 8,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
    (!emailName || !normalizedPassword.includes(emailName)) &&
      !nameParts.some((part) => part.length > 2 && normalizedPassword.includes(part)),
  ].filter(Boolean).length;

  return score >= 4;
}

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedName || !normalizedEmail || !password) {
      return new NextResponse("Missing name, email, or password", { status: 400 });
    }

    if (!isStrongPassword(password, normalizedEmail, trimmedName)) {
      return new NextResponse("Please choose a stronger password", { status: 400 });
    }

    const exist = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (exist) {
      return new NextResponse("User already exists", { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: trimmedName,
        email: normalizedEmail,
        password: hashedPassword,
      },
    });

    return NextResponse.json(user);
  } catch {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
