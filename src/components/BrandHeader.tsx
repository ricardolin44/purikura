import { Link } from "react-router-dom";
import { BRAND_NAME } from "../lib/config";

export default function BrandHeader() {
  return (
    <header className="flex items-center justify-between px-6 py-5 sm:px-10">
      <Link to="/" className="font-mono text-sm tracking-tight text-ink">
        {BRAND_NAME} <span className="text-pink-strong">♡</span>
      </Link>
    </header>
  );
}
