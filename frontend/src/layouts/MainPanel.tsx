type PropTypes = {
  children: React.ReactNode;
};

export default function MainPanel({ children }: PropTypes) {
  return (
    <div className="w-full h-full bg-cst-gray-700 flex flex-col relative flex-1 min-w-0">
      {children}
    </div>
  );
}
