// // middleware.ts
// import { NextRequest, NextResponse } from "next/server";

// const ALLOWED_ORIGINS = new Set([
//   process.env.NEXT_PUBLIC_FRONTEND_URL,
//   "https://billiards-commerce-platform.vercel.app",
//   "http://localhost:3000",
// ]);

// export function middleware(req: NextRequest) {
//   const origin = req.headers.get("origin") || "";

//   // chỉ áp dụng cho API
//   if (req.nextUrl.pathname.startsWith("/api")) {
//     const isAllowed = ALLOWED_ORIGINS.has(origin);
//     if (!origin) {
//       console.log("NO ORIGIN (likely same-origin or server request)");
//     }

//     if (!isAllowed) {
//       return new NextResponse("CORS blocked", { status: 403 });
//     }

//     const res = NextResponse.next();

//     if (isAllowed) {
//       res.headers.set("Access-Control-Allow-Origin", origin);
//       res.headers.set("Access-Control-Allow-Credentials", "true");
//       res.headers.set(
//         "Access-Control-Allow-Methods",
//         "GET,POST,PUT,PATCH,DELETE,OPTIONS",
//       );
//       res.headers.set(
//         "Access-Control-Allow-Headers",
//         "Content-Type, Authorization",
//       );
//     }

//     return res;
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/api/:path*"],
// };
