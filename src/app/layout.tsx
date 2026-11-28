import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata={title:"CRISPALA — The Ultimate Crunch",description:"Premium banana chips, packed for the perfect crunch."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
