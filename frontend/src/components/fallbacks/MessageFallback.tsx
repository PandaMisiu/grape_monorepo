export default function MessageFallback() {
  return (
    <div className="w-full bg-transparent text-text-primary py-3 flex">
      <div className="max-w-20 min-w-18 flex justify-center">
        <div className="bg-cst-gray-800 h-12 aspect-square rounded-full"></div>
      </div>
      <div className="w-full flex flex-col  overflow-x-hidden gap-y-1 pr-12">
        <div className="bg-cst-gray-800 max-w-32 h-8 rounded-lg"></div>
        <div className="bg-cst-gray-800 w-full h-16 rounded-lg"></div>
      </div>
    </div>
  );
}
