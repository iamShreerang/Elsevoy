const demo = process.env.NEXT_PUBLIC_MODE !== "server";
export default {
  devIndicators: false,
  ...(demo
    ? { output: "export", trailingSlash: true }
    : {
        async rewrites() {
          return [
            {
              source: "/api/:path*",
              destination:
                (process.env.API_ORIGIN || "http://127.0.0.1:8000") + "/:path*",
            },
          ];
        },
      }),
};
