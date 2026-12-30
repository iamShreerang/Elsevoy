import "./style.css";
export const metadata = {
  title: "Elsevoy • Try a decision",
  description: "Compare the money and time behind a life choice.",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
