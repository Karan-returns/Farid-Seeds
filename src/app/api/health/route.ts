import { NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import mongoose from "mongoose";

export async function GET() {
  try {
    await connectMongo();
    const state = mongoose.connection.readyState;
    return NextResponse.json({
      ok: true,
      mongo: state === 1 ? "connected" : state,
      ts: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 },
    );
  }
}
