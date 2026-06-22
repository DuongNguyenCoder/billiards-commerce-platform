// app/api/upload/sign/route.ts
import { getCloudinary } from "@/config/cloudinary";
import { NextResponse } from "next/server";

export async function POST() {
  const cloudinary = getCloudinary();
  const timestamp = Math.floor(Date.now() / 1000);

  const folder = "bills";

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    process.env.CLOUDINARY_API_SECRET!,
  );

  return NextResponse.json({
    timestamp,
    signature,
    folder,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
}
