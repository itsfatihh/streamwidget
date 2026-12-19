export default function Overlay({ children }: { children: React.ReactNode }) {
  return <main className="obs-overlay w-screen h-screen overflow-hidden">{children}</main>;
}
