export default function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Base deep gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#150b33] via-[#1c0e3d] to-[#3b0f4e]" />

      {/* Floating glow blobs */}
      <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-violet-600/40 blur-3xl animate-float" />
      <div
        className="absolute right-0 top-1/4 h-96 w-96 rounded-full bg-fuchsia-600/25 blur-3xl animate-float"
        style={{ animationDelay: "-2s" }}
      />
      <div
        className="absolute bottom-0 left-1/4 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl animate-float"
        style={{ animationDelay: "-4s" }}
      />
      <div
        className="absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-amber-500/20 blur-3xl animate-float"
        style={{ animationDelay: "-6s" }}
      />
    </div>
  );
}
