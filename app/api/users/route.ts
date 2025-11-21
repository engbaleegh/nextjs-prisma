import prisma from "@/app/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  // Fetch users from the database
  const users = await prisma.user.findMany({ orderBy: { id: "desc" } });
  return new Response(JSON.stringify(users), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const { name, age, images } = await req.json();
    const user = await prisma.user.create({
      data: { name, age: Number(age), images: images || null },
    });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
