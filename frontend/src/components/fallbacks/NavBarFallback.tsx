export default function NavBarFallback() {
  return (
    <nav className="min-w-12 h-full bg-cst-gray-750 text-font-primary font-[prompt] p-1.5 items-center overflow-y-auto overflow-x-hidden">
      <div className="w-full flex flex-col justify-between gap-y-2.5">
        <div className="flex gap-y-1.5 flex-col">
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
          <div className="min-h-[48px] aspect-square bg-cst-gray-600 rounded-lg"></div>
        </div>
      </div>
    </nav>
  );
}
